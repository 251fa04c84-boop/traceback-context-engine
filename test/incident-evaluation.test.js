'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const scenarios = require('./fixtures/incident-evaluation.v1.json').scenarios;
const { buildInvestigationLeads } = require('../src/domain/investigation');

function evaluate() {
  let truePositives = 0;
  let falsePositives = 0;
  let falseNegatives = 0;
  const details = [];
  for (const scenario of scenarios) {
    const actual = buildInvestigationLeads(scenario.input).map(({ id, priority }) => ({ id, priority }));
    const expected = scenario.expected;
    const actualKeys = new Set(actual.map((item) => item.id));
    const expectedKeys = new Set(expected.map((item) => item.id));
    truePositives += expected.filter((item) => actualKeys.has(item.id)).length;
    falsePositives += actual.filter((item) => !expectedKeys.has(item.id)).length;
    falseNegatives += expected.filter((item) => !actualKeys.has(item.id)).length;
    details.push({ id: scenario.id, expected, actual });
  }
  const precision = truePositives + falsePositives === 0 ? 1 : truePositives / (truePositives + falsePositives);
  const recall = truePositives + falseNegatives === 0 ? 1 : truePositives / (truePositives + falseNegatives);
  const f1 = precision + recall === 0 ? 0 : 2 * precision * recall / (precision + recall);
  return { scenarioCount: scenarios.length, truePositives, falsePositives, falseNegatives, precision, recall, f1, details };
}

test('versioned incident fixtures match labelled lead identities and priorities', () => {
  for (const scenario of scenarios) {
    const actual = buildInvestigationLeads(scenario.input).map(({ id, priority }) => ({ id, priority }));
    assert.deepEqual(actual, scenario.expected, scenario.id);
  }
});

test('every emitted investigation lead includes a verification step and falsifier', () => {
  for (const scenario of scenarios) {
    const leads = buildInvestigationLeads(scenario.input);
    for (const lead of leads) {
      assert.ok(lead.rationale, scenario.id + ': missing rationale');
      assert.ok(lead.verificationStep, scenario.id + ': missing verification step');
      assert.ok(lead.falsifier, scenario.id + ': missing falsifier');
      if (['deployment', 'pullRequest'].includes(lead.sourceType)) {
        assert.match(lead.rationale, /does not establish|not proof|not independent proof/i, scenario.id + ': causal boundary missing');
      }
    }
  }
});

test('deployment and open-PR priority decays when source records are stale', () => {
  const staleDeployment = buildInvestigationLeads(scenarios.find((item) => item.id === 'failed-prod-stale').input)[0];
  const stalePullRequest = buildInvestigationLeads(scenarios.find((item) => item.id === 'open-pr-stale').input)[0];
  assert.equal(staleDeployment.priority, 'low');
  assert.equal(stalePullRequest.priority, 'low');
});

test('fixture evaluation metrics are computed from explicit labels, not claimed production accuracy', () => {
  const result = evaluate();
  assert.equal(result.scenarioCount, 15);
  assert.equal(result.falsePositives, 0);
  assert.equal(result.falseNegatives, 0);
  assert.equal(result.precision, 1);
  assert.equal(result.recall, 1);
});

module.exports = { evaluate };
