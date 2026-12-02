'use strict';

const { evaluate } = require('../test/incident-evaluation.test');

const result = evaluate();
const summary = {
  benchmark: 'TraceBack synthetic incident regression fixtures',
  version: '1.0.0',
  scenarioCount: result.scenarioCount,
  truePositives: result.truePositives,
  falsePositives: result.falsePositives,
  falseNegatives: result.falseNegatives,
  precision: Number(result.precision.toFixed(4)),
  recall: Number(result.recall.toFixed(4)),
  f1: Number(result.f1.toFixed(4)),
  interpretation: 'Synthetic regression consistency only; not a measurement of real-world root-cause accuracy, customer outcomes, or production precision.'
};
process.stdout.write(JSON.stringify(summary, null, 2) + '\n');
if (result.falsePositives || result.falseNegatives) process.exitCode = 1;
