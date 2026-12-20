'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { buildCustomUi } = require('../tools/build-custom-ui');
const { buildInvestigationResult } = require('../src/domain/investigation-result');

const root = path.join(__dirname, '..');

function collectFiles(dir) {
  return fs.readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return fs.statSync(full).isDirectory()
      ? collectFiles(full)
      : /\.(js|jsx)$/.test(name) ? [full] : [];
  });
}

test('manifest preserves exact 5 approved read-only scopes and Custom UI resource binding', () => {
  const manifest = fs.readFileSync(path.join(root, 'manifest.yml'), 'utf8').replace(/\r\n/g, '\n');
  const scopesBlock = manifest.split('  scopes:\n')[1] || '';
  const declaredScopes = [...scopesBlock.matchAll(/^    - ([^\s]+)$/gm)].map((m) => m[1]);

  assert.deepEqual(declaredScopes, [
    'read:jira-work',
    'read:graph:issue:jira',
    'read:graph:goal:atlassian',
    'read:graph:deployment:external',
    'read:graph:pull-request:external'
  ]);
  assert.doesNotMatch(manifest, /write:|bitbucket/i);
  assert.match(manifest, /resource:\s*traceback-custom-ui/);
});

test('runtime source files never invoke asApp, eval, new Function, or DOM HTML injection sinks', () => {
  const files = collectFiles(path.join(root, 'src'));
  for (const file of files) {
    const src = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(src, /\.asApp\s*\(/, `${file} must remain strictly asUser`);
    assert.doesNotMatch(src, /\beval\s*\(|new\s+Function\s*\(/, `${file} must not evaluate dynamic code`);
    assert.doesNotMatch(src, /\.innerHTML\b|\.outerHTML\b|document\.write\b/, `${file} must not use HTML injection sinks`);
  }
});

test('built Custom UI bundle excludes build-time cheerio/css-what dependencies and dangerous sinks', () => {
  const tempOutDir = fs.mkdtempSync(path.join(os.tmpdir(), 'traceback-ui-bundle-'));
  try {
    const buildInfo = buildCustomUi({ rootDir: root, outDir: tempOutDir });
    const bundle = fs.readFileSync(path.join(buildInfo.outDir, 'app.bundle.js'), 'utf8');

    assert.doesNotMatch(bundle, /\bcheerio-select\b|\bcss-select\b|\bcss-what\b/);
    assert.doesNotMatch(bundle, /\.asApp\s*\(/);
    assert.doesNotMatch(bundle, /\beval\s*\(/);
  } finally {
    fs.rmSync(tempOutDir, { recursive: true, force: true });
  }
});

test('investigation synthesis never states unsupported causal certainty', () => {
  const result = buildInvestigationResult({
    issue: {
      key: 'SEC-10',
      summary: 'API outage after deploy',
      status: 'Open',
      priority: 'High',
      created: '2026-12-01T10:00:00Z',
      relatedWorkItems: [],
      changelog: { status: 'available', histories: [], total: 0, truncated: false }
    },
    teamworkGraph: {
      status: 'available',
      goals: [],
      deployments: [{
        id: 'dep-1',
        title: 'API deploy',
        state: 'FAILED',
        environment: 'Production',
        environmentType: 'PRODUCTION',
        createdAt: '2026-12-01T09:50:00Z'
      }],
      pullRequests: [{
        id: 'pr-1',
        title: 'Timeout change',
        status: 'MERGED',
        updatedAt: '2026-12-01T09:40:00Z'
      }],
      truncatedCategories: []
    },
    capturedAt: '2026-12-01T10:05:00Z'
  });

  const serialized = JSON.stringify(result.investigationSynthesis);
  assert.doesNotMatch(serialized, /\broot cause is\b|\bcaused the incident\b|\b100%\s*certain\b/i);
  assert.notEqual(result.investigationSynthesis.confidence.level, 'high');
});
