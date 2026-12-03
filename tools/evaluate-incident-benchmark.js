'use strict';

const { evaluate } = require('./incident-benchmark-lib');

const result = evaluate();
const summary = {
  benchmark: 'TraceBack synthetic incident regression fixtures',
  version: '1.1.0',
  scenarioCount: result.scenarioCount,
  truePositives: result.truePositives,
  falsePositives: result.falsePositives,
  falseNegatives: result.falseNegatives,
  priorityMismatches: result.priorityMismatches,
  precision: Number(result.precision.toFixed(4)),
  recall: Number(result.recall.toFixed(4)),
  f1: Number(result.f1.toFixed(4)),
  bySourceType: Object.fromEntries(Object.entries(result.bySourceType).map(([type, metrics]) => [
    type,
    {
      truePositives: metrics.truePositives,
      falsePositives: metrics.falsePositives,
      falseNegatives: metrics.falseNegatives,
      precision: Number(metrics.precision.toFixed(4)),
      recall: Number(metrics.recall.toFixed(4)),
      f1: Number(metrics.f1.toFixed(4))
    }
  ])),
  scenarios: result.details,
  interpretation: 'Synthetic regression consistency only; not a measurement of real-world root-cause accuracy, customer outcomes, or production precision.'
};
process.stdout.write(JSON.stringify(summary, null, 2) + '\n');
if (result.falsePositives || result.falseNegatives || result.priorityMismatches) process.exitCode = 1;
