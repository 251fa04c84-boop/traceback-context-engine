'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const frontend = fs.readFileSync(
  path.join(__dirname, '../src/frontend/index.jsx'),
  'utf8'
);

test('presents heuristic investigation ordering without a pseudo-calibrated numeric score', () => {
  assert.match(frontend, /Deterministic review scores rank what to inspect first/);
  assert.match(frontend, /lead\.priority/);
  assert.match(frontend, /lead\.evidenceKind/);
  assert.match(frontend, /lead\.scoreMeaning/);
  assert.doesNotMatch(frontend, /Review score:\s*\{lead\.rankScore\}\/100/);
});
