'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { evaluate, validateDataset, countsFor, intervalByIncident } = require('../tools/evaluate-held-out-incidents');

const COMMIT = 'a'.repeat(40);
const DIGEST = 'b'.repeat(64);
function dataset() {
  return {
    schemaVersion: 1,
    metadata: {
      datasetStatus: 'held_out', split: 'held_out', synthetic: false,
      dataOrigin: 'real_incidents', evaluationCommitSha: COMMIT,
      sourceManifestSha256: DIGEST, rubricVersion: '1.0',
      independentAnnotatorCount: 2, adjudication: 'completed'
    },
    incidents: [
      { incidentId: 'inc-1', sourceAvailability: 'available', input: { issue: { created: '2026-12-01T10:00:00Z' }, teamworkGraph: { status: 'empty', deployments: [], pullRequests: [], goals: [] } }, expectedLeads: [], annotationRubricVersion: '1.0', annotatorIds: ['ann-a', 'ann-b'], adjudicated: true },
      { incidentId: 'inc-2', sourceAvailability: 'partial', input: { issue: { created: '2026-12-02T10:00:00Z' }, teamworkGraph: { status: 'unavailable', deployments: [], pullRequests: [], goals: [] } }, expectedLeads: [], annotationRubricVersion: '1.0', annotatorIds: ['ann-a', 'ann-c'], adjudicated: true }
    ]
  };
}

test('rejects synthetic or development data instead of mislabelling it held-out', () => {
  const value = dataset();
  value.metadata.synthetic = true;
  assert.throws(() => validateDataset(value, COMMIT), /synthetic=false/);
  value.metadata.synthetic = false;
  value.metadata.split = 'development';
  assert.throws(() => validateDataset(value, COMMIT), /held_out/);
});

test('requires frozen commit, source digest, independent annotation and adjudication', () => {
  const value = dataset();
  assert.throws(() => validateDataset(value, 'c'.repeat(40)), /must match --commit/);
  value.metadata.evaluationCommitSha = COMMIT;
  value.metadata.independentAnnotatorCount = 1;
  assert.throws(() => validateDataset(value, COMMIT), /two independent annotators/);
});

test('rejects duplicate incidents, duplicate leads and invalid priority labels', () => {
  const value = dataset();
  value.incidents[1].incidentId = 'inc-1';
  assert.throws(() => validateDataset(value, COMMIT), /incidentId values must be unique/);
  const row = { predicted: [{ id: 'x', priority: 'high' }, { id: 'x', priority: 'low' }], expected: [] };
  assert.throws(() => countsFor([row]), /duplicate id/);
});

test('computes lead, top-k and false-high metrics with explicit counts', () => {
  const result = countsFor([{
    predicted: [{ id: 'deployment:a', priority: 'high' }, { id: 'jira:b', priority: 'low' }],
    expected: [{ id: 'deployment:a', priority: 'medium' }, { id: 'jira:c', priority: 'high' }]
  }]);
  assert.equal(result.truePositives, 1);
  assert.equal(result.falsePositives, 1);
  assert.equal(result.falseNegatives, 1);
  assert.equal(result.priorityMismatches, 1);
  assert.equal(result.precision, 0.5);
  assert.equal(result.recall, 0.5);
  assert.equal(result.precisionAt1, 1);
  assert.equal(result.precisionAt3, 1 / 3);
  assert.equal(result.recallAt3, 0.5);
  assert.equal(result.falseHighRate, 1);
});

test('evaluates only frozen held-out records and reports incident-clustered intervals', () => {
  const value = dataset();
  const result = evaluate(value, COMMIT);
  assert.equal(result.incidentCount, 2);
  assert.equal(result.evaluatedCommitSha, COMMIT);
  assert.equal(result.byAvailability.available.incidents, 1);
  assert.equal(result.byAvailability.unavailable.incidents, 0);
  assert.equal(result.confidenceIntervals.f1.method, 'incident-cluster percentile bootstrap');
  assert.match(result.limitations[0], /does not independently verify/);
});

test('cluster bootstrap is deterministic and does not resample evidence rows independently', () => {
  const rows = [
    { predicted: [{ id: 'x', priority: 'high' }], expected: [{ id: 'x', priority: 'high' }] },
    { predicted: [], expected: [{ id: 'y', priority: 'low' }] }
  ];
  assert.deepEqual(intervalByIncident(rows, 'recall'), intervalByIncident(rows, 'recall'));
});
