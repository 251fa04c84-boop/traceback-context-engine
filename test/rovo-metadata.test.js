'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const manifest = fs.readFileSync(path.join(__dirname, '..', 'manifest.yml'), 'utf8');

test('Rovo MCP apps declare valid app-level discovery metadata', () => {
  assert.match(manifest, /^  rovo:mcp:\s*$/m, 'manifest must expose its Rovo MCP module');

  const metadata = manifest.match(/^  rovo:\s*\n((?:    [^\n]*\n)+)/m);
  assert.ok(metadata, 'app.rovo metadata must be declared');

  const tag = metadata[1].match(/^    tag:\s*([a-z0-9_-]+)\s*$/m);
  const description = metadata[1].match(/^    description:\s*(.+?)\s*$/m);
  const keywords = [...metadata[1].matchAll(/^      -\s*([^\s#]+)\s*$/gm)]
    .map((match) => match[1]);

  assert.ok(tag, 'app.rovo.tag must be a non-empty lowercase identifier');
  assert.ok(tag[1].length <= 8, 'app.rovo.tag must not exceed 8 characters');
  assert.ok(description, 'app.rovo.description must be non-empty');
  assert.ok(description[1].length <= 100, 'app.rovo.description must not exceed 100 characters');
  assert.ok(keywords.length > 0, 'app.rovo.keywords must contain at least one keyword');
  assert.ok(
    keywords.reduce((total, keyword) => total + keyword.length, 0) <= 50,
    'combined app.rovo keyword length must not exceed 50 characters'
  );
});
