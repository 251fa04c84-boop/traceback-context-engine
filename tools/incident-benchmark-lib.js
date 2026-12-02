'use strict';

const scenarios = require('../test/fixtures/incident-evaluation.v1.json').scenarios;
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

module.exports = { evaluate };
