'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const YAML = require('yaml');
const { validateManifest } = require('../scripts/validate-manifest');

const manifestText = fs.readFileSync('manifest.yml', 'utf8');
const base = YAML.parse(manifestText);

function render(change) {
  const value = structuredClone(base);
  change(value);
  return YAML.stringify(value);
}

test('committed Forge manifest satisfies the offline structural contract', () => {
  const result = validateManifest(manifestText);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.scopes, [
    'read:jira-work',
    'read:graph:issue:jira',
    'read:graph:goal:atlassian',
    'read:graph:deployment:external',
    'read:graph:pull-request:external'
  ]);
  assert.deepEqual(result.functions, ['resolver', 'rovo-investigation']);
  assert.deepEqual(result.actions, ['get-traceback-investigation']);
  assert.deepEqual(result.resources, ['main-ui-kit']);
});

test('rejects malformed YAML instead of partially interpreting it', () => {
  const result = validateManifest(manifestText + '\npermissions:\n  scopes: [read:jira-work\n');
  assert.ok(result.errors.some(error => /YAML error|YAML parsing failed/i.test(error)));
});

test('rejects duplicate YAML mapping keys', () => {
  const result = validateManifest(manifestText.replace('app:\n', 'app:\n  id: ari:cloud:ecosystem::app/00000000-0000-4000-8000-000000000000\n'));
  assert.ok(result.errors.some(error => /duplicate key/i.test(error)));
});

test('rejects multiple YAML documents', () => {
  const result = validateManifest(manifestText + '\n---\n{}\n');
  assert.ok(result.errors.some(error => /exactly one YAML document/i.test(error)));
});

test('rejects non-read scopes', () => {
  const result = validateManifest(render(value => { value.permissions.scopes[0] = 'write:jira-work'; }));
  assert.ok(result.errors.some(error => /Non-read scope/i.test(error)));
});

test('rejects duplicate permission scopes', () => {
  const result = validateManifest(render(value => { value.permissions.scopes.push(value.permissions.scopes[0]); }));
  assert.ok(result.errors.some(error => /Duplicate permission scopes/i.test(error)));
});

test('rejects external egress and remote declarations', () => {
  const egress = validateManifest(render(value => { value.permissions.external = { fetch: [] }; }));
  assert.ok(egress.errors.some(error => /External egress/i.test(error)));
  const remotes = validateManifest(render(value => { value.remotes = []; }));
  assert.ok(remotes.errors.some(error => /Remote declarations/i.test(error)));
});

test('rejects an invalid or missing Forge app id', () => {
  const result = validateManifest(render(value => { value.app.id = 'not-an-app-ari'; }));
  assert.ok(result.errors.some(error => /app.id/i.test(error)));
});

test('rejects a resolver that references an undefined function key', () => {
  const result = validateManifest(render(value => { value.modules['jira:issueContext'][0].resolver.function = 'missing-resolver'; }));
  assert.ok(result.errors.some(error => /undefined function "missing-resolver"/i.test(error)));
});

test('rejects a handler that src/index.js does not export', () => {
  const result = validateManifest(manifestText, { indexSource: 'exports.handler = {};' });
  assert.ok(result.errors.some(error => /does not export/i.test(error)));
});

test('rejects an MCP tool that does not reference a declared action', () => {
  const result = validateManifest(render(value => { value.modules['rovo:mcp'][0].tools = ['missing-action']; }));
  assert.ok(result.errors.some(error => /undefined action "missing-action"/i.test(error)));
});

test('rejects a Rovo action reference without a declared action module', () => {
  const result = validateManifest(render(value => { value.modules['rovo:agent'][0].actions = ['missing-action']; }));
  assert.ok(result.errors.some(error => /undefined action "missing-action"/i.test(error)));
});

test('rejects an action that is not explicitly read-only', () => {
  const result = validateManifest(render(value => { value.modules.action[0].actionVerb = 'POST'; }));
  assert.ok(result.errors.some(error => /actionVerb GET/i.test(error)));
});

test('rejects module references to missing resources', () => {
  const result = validateManifest(render(value => { value.modules['jira:issueContext'][0].resource = 'missing-resource'; }));
  assert.ok(result.errors.some(error => /undefined resource/i.test(error)));
});

test('rejects missing resource entry files', () => {
  const result = validateManifest(render(value => { value.resources[0].entry.entry = 'missing.jsx'; }));
  assert.ok(result.errors.some(error => /entry file does not exist/i.test(error)));
});
