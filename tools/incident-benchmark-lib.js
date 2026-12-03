'use strict';

const scenarios = require('../test/fixtures/incident-evaluation.v1.json').scenarios;
const { buildInvestigationLeads } = require('../src/domain/investigation');

function sourceType(id) {
  return String(id).split(':', 1)[0] || 'unknown';
}

function evaluate() {
  let truePositives = 0;
  let falsePositives = 0;
  let falseNegatives = 0;
  let priorityMismatches = 0;
  const details = [];
  const bySourceType = Object.create(null);

  function bucket(type) {
    if (!bySourceType[type]) {
      bySourceType[type] = { truePositives: 0, falsePositives: 0, falseNegatives: 0 };
    }
    return bySourceType[type];
  }

  for (const scenario of scenarios) {
    const actual = buildInvestigationLeads(scenario.input).map(({ id, priority }) => ({ id, priority }));
    const expected = scenario.expected;
    const actualById = new Map(actual.map((item) => [item.id, item]));
    const expectedById = new Map(expected.map((item) => [item.id, item]));
    let scenarioPriorityMismatches = 0;

    for (const item of expected) {
      const found = actualById.get(item.id);
      if (found) {
        truePositives += 1;
        bucket(sourceType(item.id)).truePositives += 1;
        if (found.priority !== item.priority) {
          priorityMismatches += 1;
          scenarioPriorityMismatches += 1;
        }
      } else {
        falseNegatives += 1;
        bucket(sourceType(item.id)).falseNegatives += 1;
      }
    }

    for (const item of actual) {
      if (!expectedById.has(item.id)) {
        falsePositives += 1;
        bucket(sourceType(item.id)).falsePositives += 1;
      }
    }

    details.push({
      id: scenario.id,
      expected,
      actual,
      priorityMismatches: scenarioPriorityMismatches
    });
  }

  const precision = truePositives + falsePositives === 0 ? 1 : truePositives / (truePositives + falsePositives);
  const recall = truePositives + falseNegatives === 0 ? 1 : truePositives / (truePositives + falseNegatives);
  const f1 = precision + recall === 0 ? 0 : 2 * precision * recall / (precision + recall);
  const sourceTypeMetrics = Object.fromEntries(Object.entries(bySourceType).sort(([a], [b]) => a.localeCompare(b)).map(([type, counts]) => {
    const typePrecision = counts.truePositives + counts.falsePositives === 0
      ? 1
      : counts.truePositives / (counts.truePositives + counts.falsePositives);
    const typeRecall = counts.truePositives + counts.falseNegatives === 0
      ? 1
      : counts.truePositives / (counts.truePositives + counts.falseNegatives);
    const typeF1 = typePrecision + typeRecall === 0
      ? 0
      : 2 * typePrecision * typeRecall / (typePrecision + typeRecall);
    return [type, {
      ...counts,
      precision: typePrecision,
      recall: typeRecall,
      f1: typeF1
    }];
  }));

  return {
    scenarioCount: scenarios.length,
    truePositives,
    falsePositives,
    falseNegatives,
    priorityMismatches,
    precision,
    recall,
    f1,
    bySourceType: sourceTypeMetrics,
    details
  };
}

module.exports = { evaluate };
