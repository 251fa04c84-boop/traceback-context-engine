'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const skill = fs.readFileSync(
  path.join(__dirname, '../skills/incident-investigation-playbook/SKILL.md'),
  'utf8'
);

test('Rovo skill treats related-work scores as bounded relative ranking signals', () => {
  assert.match(skill, /relative ranking signal over this bounded candidate set only/i);
  assert.match(skill, /not a probability, confidence estimate, duplicate likelihood, causal likelihood/i);
  assert.match(skill, /Do not compare numeric match values between different incidents or searches/i);
  assert.match(skill, /A high-ranked past issue is a lead to inspect/i);
  assert.match(skill, /Unknowns, limitations & evidence completeness/i);
  assert.doesNotMatch(skill, /Unknowns, limitations & confidence/i);
  assert.match(skill, /legacy `confidence` object.*evidence completeness/i);
});

