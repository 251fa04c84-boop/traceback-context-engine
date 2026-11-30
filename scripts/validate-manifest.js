'use strict';

// Offline Forge manifest contract guard. YAML syntax is parsed by eemeli/yaml;
// this supplements, but never replaces, the authenticated Forge CLI validator.
const fs = require('node:fs');
const path = require('node:path');
const { parseAllDocuments } = require('yaml');

const APP_ARI = /^ari:cloud:ecosystem::app\/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validateManifest(text, options = {}) {
  const root = options.root || process.cwd();
  const errors = [];
  const warnings = [];
  let documents;

  try {
    documents = parseAllDocuments(String(text), { version: '1.2', uniqueKeys: true });
  } catch (error) {
    return { errors: ['YAML parsing failed: ' + error.message], warnings, scopes: [], functions: [], actions: [], resources: [] };
  }

  if (documents.length !== 1) errors.push('manifest.yml must contain exactly one YAML document.');
  for (const document of documents) {
    for (const error of document.errors || []) {
      const position = error.linePos && error.linePos[0];
      const prefix = /unique/i.test(error.message) ? 'Duplicate key in YAML mapping' : 'YAML error';
      errors.push(prefix + (position ? ' at line ' + position.line + ', column ' + position.col : '') + ': ' + error.message);
    }
    for (const warning of document.warnings || []) warnings.push(warning.message);
  }
  if (errors.length) return { errors, warnings, scopes: [], functions: [], actions: [], resources: [] };

  let manifest;
  try {
    manifest = documents[0].toJS({ maxAliasCount: 20 });
  } catch (error) {
    return { errors: ['YAML conversion failed: ' + error.message], warnings, scopes: [], functions: [], actions: [], resources: [] };
  }
  if (!isRecord(manifest)) {
    errors.push('The manifest root must be a YAML mapping.');
    return { errors, warnings, scopes: [], functions: [], actions: [], resources: [] };
  }

  if (!isRecord(manifest.app) || typeof manifest.app.id !== 'string' || !APP_ARI.test(manifest.app.id)) {
    errors.push('app.id must be a registered Forge app ARI.');
  }

  const permissions = isRecord(manifest.permissions) ? manifest.permissions : {};
  const scopes = Array.isArray(permissions.scopes) ? permissions.scopes : [];
  if (!Array.isArray(permissions.scopes) || scopes.length === 0) errors.push('permissions.scopes must be a non-empty sequence.');
  if (scopes.some(scope => typeof scope !== 'string' || !scope.trim())) errors.push('Every permission scope must be a non-empty string.');
  const normalizedScopes = scopes.filter(scope => typeof scope === 'string').map(scope => scope.trim());
  if (new Set(normalizedScopes).size !== normalizedScopes.length) errors.push('Duplicate permission scopes are not allowed.');
  for (const scope of normalizedScopes) {
    if (!scope.startsWith('read:')) errors.push('Non-read scope is not allowed for this read-only app: ' + scope);
  }
  if (Object.prototype.hasOwnProperty.call(permissions, 'external')) errors.push('External egress permissions are not allowed for this read-only app.');
  if (Object.prototype.hasOwnProperty.call(manifest, 'remotes')) errors.push('Remote declarations are not allowed for this read-only app.');

  const modules = isRecord(manifest.modules) ? manifest.modules : {};
  if (!isRecord(manifest.modules)) errors.push('modules must be a mapping.');

  const moduleKeys = new Set();
  const functions = new Map();
  const actions = new Set();
  const resources = new Map();
  const referencedFunctions = [];
  const referencedActions = [];

  if (!Array.isArray(manifest.resources)) {
    errors.push('resources must be a sequence.');
  } else {
    for (const resource of manifest.resources) {
      if (!isRecord(resource) || typeof resource.key !== 'string' || !resource.key.trim()) {
        errors.push('Every resource must have a non-empty key.');
        continue;
      }
      if (resources.has(resource.key)) errors.push('Duplicate resource key: ' + resource.key);
      resources.set(resource.key, resource);
      if (typeof resource.path !== 'string' || !resource.path.trim()) {
        errors.push('Resource ' + resource.key + ' must declare a path.');
        continue;
      }
      const projectRoot = path.resolve(root);
      const resourcePath = path.resolve(projectRoot, resource.path);
      if (!resourcePath.startsWith(projectRoot + path.sep) && resourcePath !== projectRoot) {
        errors.push('Resource ' + resource.key + ' path escapes the project root.');
        continue;
      }
      if (!fs.existsSync(resourcePath) || !fs.statSync(resourcePath).isDirectory()) {
        errors.push('Resource ' + resource.key + ' directory does not exist: ' + resource.path);
        continue;
      }
      if (resource.entry !== undefined) {
        if (!isRecord(resource.entry) || typeof resource.entry.entry !== 'string' || !resource.entry.entry.trim()) {
          errors.push('Resource ' + resource.key + ' entry.entry must be a non-empty path.');
        } else {
          const entryPath = path.resolve(resourcePath, resource.entry.entry);
          if (!entryPath.startsWith(resourcePath + path.sep) && entryPath !== resourcePath) {
            errors.push('Resource ' + resource.key + ' entry escapes its resource directory.');
          } else if (!fs.existsSync(entryPath) || !fs.statSync(entryPath).isFile()) {
            errors.push('Resource ' + resource.key + ' entry file does not exist: ' + resource.path + '/' + resource.entry.entry);
          }
        }
      }
    }
  }

  for (const [moduleType, entries] of Object.entries(modules)) {
    if (!Array.isArray(entries)) {
      errors.push('modules.' + moduleType + ' must be a sequence.');
      continue;
    }
    for (const entry of entries) {
      if (!isRecord(entry)) {
        errors.push('Every modules.' + moduleType + ' entry must be a mapping.');
        continue;
      }
      if (typeof entry.key !== 'string' || !entry.key.trim()) {
        errors.push('Every modules.' + moduleType + ' entry must have a non-empty key.');
      } else if (moduleKeys.has(entry.key)) {
        errors.push('Duplicate module key: ' + entry.key);
      } else {
        moduleKeys.add(entry.key);
      }

      if (entry.resource !== undefined) {
        const resourceReference = typeof entry.resource === 'string' ? entry.resource.split('/') : [];
        const resourceKey = resourceReference[0];
        if (!resourceKey || !resources.has(resourceKey)) {
          errors.push('Module ' + (entry.key || moduleType) + ' references an undefined resource: ' + String(entry.resource));
        }
      }
      if (isRecord(entry.resolver) && typeof entry.resolver.function === 'string') {
        referencedFunctions.push({ module: entry.key || moduleType, key: entry.resolver.function });
      }
      if (typeof entry.function === 'string' && moduleType !== 'function') {
        referencedFunctions.push({ module: entry.key || moduleType, key: entry.function });
      }
      if (moduleType === 'function') {
        if (typeof entry.handler !== 'string' || !/^[A-Za-z0-9_./-]+\.[A-Za-z_$][A-Za-z0-9_$]*$/.test(entry.handler)) {
          errors.push('Function ' + (entry.key || '(unnamed)') + ' must use a valid file.export handler.');
        } else if (typeof entry.key === 'string') {
          functions.set(entry.key, entry.handler);
        }
      }
      if (moduleType === 'action') {
        if (typeof entry.key === 'string') actions.add(entry.key);
        if (entry.actionVerb !== 'GET') errors.push('Read-only action ' + (entry.key || '(unnamed)') + ' must use actionVerb GET.');
      }
      if (moduleType === 'rovo:agent' && Array.isArray(entry.actions)) {
        for (const action of entry.actions) if (typeof action === 'string') referencedActions.push({ module: entry.key || moduleType, key: action });
      }
      if (moduleType === 'rovo:mcp' && Array.isArray(entry.tools)) {
        for (const tool of entry.tools) {
          if (typeof tool === 'string') referencedActions.push({ module: entry.key || moduleType, key: tool });
          else if (isRecord(tool) && typeof tool.key === 'string') referencedActions.push({ module: entry.key || moduleType, key: tool.key });
        }
      }
    }
  }

  for (const reference of referencedFunctions) {
    if (!functions.has(reference.key)) errors.push('Module ' + reference.module + ' references undefined function "' + reference.key + '".');
  }
  for (const reference of referencedActions) {
    if (!actions.has(reference.key)) errors.push('Module ' + reference.module + ' references undefined action "' + reference.key + '".');
  }

  for (const [key, handler] of functions.entries()) {
    const split = handler.lastIndexOf('.');
    const fileName = handler.slice(0, split);
    const exportName = handler.slice(split + 1);
    const sourcePath = path.resolve(root, 'src', fileName + '.js');
    const sourceRoot = path.resolve(root, 'src');
    if (!sourcePath.startsWith(sourceRoot + path.sep) || !fs.existsSync(sourcePath)) {
      errors.push('Function "' + key + '" handler file does not exist: src/' + fileName + '.js');
      continue;
    }
    let source;
    try {
      source = fileName === 'index' && typeof options.indexSource === 'string'
        ? options.indexSource
        : fs.readFileSync(sourcePath, 'utf8');
    } catch (error) {
      errors.push('Unable to read handler source for "' + key + '": ' + error.message);
      continue;
    }
    const exported = source.split(/\r?\n/).some(line => {
      const trimmed = line.trim();
      return trimmed.startsWith('exports.' + exportName + ' =') ||
        trimmed.startsWith('module.exports.' + exportName + ' =');
    });
    if (!exported) errors.push('Function "' + key + '" points to ' + handler + ', which is not exported by src/' + fileName + '.js.');
  }

  return {
    errors,
    warnings,
    scopes: normalizedScopes,
    functions: [...functions.keys()],
    actions: [...actions],
    resources: [...resources.keys()]
  };
}

if (require.main === module) {
  const root = process.cwd();
  const manifestPath = path.join(root, 'manifest.yml');
  const result = validateManifest(fs.readFileSync(manifestPath, 'utf8'), { root });
  for (const warning of result.warnings) console.warn('::warning title=Manifest YAML::' + warning);
  if (result.errors.length) {
    for (const error of result.errors) console.error('::error title=Manifest contract::' + error);
    process.exit(1);
  }
  console.log('Manifest contract OK: ' + result.scopes.length + ' read-only scopes, ' +
    result.functions.length + ' functions, ' + result.actions.length + ' actions, ' +
    result.resources.length + ' resources. This is not forge lint.');
}

module.exports = { validateManifest };
