'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { readdirSync, readFileSync, statSync } = require('node:fs');
const { join } = require('node:path');

const root = join(__dirname, '..');

function sourceFiles(directory) {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory()
      ? sourceFiles(path)
      : /\.(js|jsx|ts|tsx)$/.test(name) ? [path] : [];
  });
}

const sources = sourceFiles(join(root, 'src')).map((path) => ({
  path,
  source: readFileSync(path, 'utf8')
}));

test('application source does not introduce direct arbitrary network clients', () => {
  const forbidden = [
    /\bfetch\s*\(/,
    /\bXMLHttpRequest\b|\bWebSocket\b/,
    /\binvokeRemote\b/,
    /from\s+['"](?:node:)?(?:http|https|net|tls|axios|node-fetch|undici)['"]/,
    /require\(\s*['"](?:node:)?(?:http|https|net|tls|axios|node-fetch|undici)['"]\s*\)/
  ];

  for (const { path, source } of sources) {
    for (const pattern of forbidden) {
      assert.doesNotMatch(source, pattern, path + ' must use the approved Forge API boundary');
    }
  }
});

test('Forge manifest does not request arbitrary external fetch permissions', () => {
  const manifest = readFileSync(join(root, 'manifest.yml'), 'utf8');
  assert.doesNotMatch(manifest, /^\s*external\s*:/m);
  assert.doesNotMatch(manifest, /^\s*fetch\s*:\s*\n\s*backend\s*:/m);
});
