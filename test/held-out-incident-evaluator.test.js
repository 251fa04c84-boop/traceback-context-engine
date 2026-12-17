'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { evaluate, validateDataset, countsFor, intervalByIncident, recencyRank, annotatorAgreement, pairedDeltaInterval } = require('../tools/evaluate-held-out-incidents');
const { buildInvestigationLeads } = require('../src/domain/investigation');

const COMMIT = 'a'.repeat(40);
const DIGEST = 'b'.repeat(64);
function dataset() {
  return {
    schemaVersion: 1,
    metadata: {
      datasetStatus: 'held_out', split: 'held_out', synthetic: false,
      dataOrigin: 'real_incidents', evaluationCommitSha: COMMIT,
      sourceManifestSha256: DIGEST, rubricVersion: '1.0',
      independentAnnotatorCount: 3, adjudication: 'completed'
    },
    incidents: [
      { incidentId: 'inc-1', sourceAvailability: 'available', input: { issue: { created: '2026-12-01T10:00:00Z' }, teamworkGraph: { status: 'empty', deployments: [], pullRequests: [], goals: [] } }, expectedLeads: [{ id: 'availability:teamwork-graph', priority: 'low' }], adjudicatedLabels: [{ id: 'availability:teamwork-graph', relevance: 'relevant', priority: 'low' }], adjudicationRecord: { method: 'third_adjudicator', adjudicatorId: 'adjudicator-x', completedAt: '2026-12-06T10:00:00Z', notes: 'Resolved priority disagreement using the frozen rubric.' }, annotationRubricVersion: '1.0', annotatorIds: ['ann-a', 'ann-b'], annotations: [{ annotatorId: 'ann-a', labels: [{ id: 'availability:teamwork-graph', relevance: 'relevant', priority: 'high' }] }, { annotatorId: 'ann-b', labels: [{ id: 'availability:teamwork-graph', relevance: 'relevant', priority: 'medium' }] }], adjudicated: true },
      { incidentId: 'inc-2', sourceAvailability: 'partial', input: { issue: { created: '2026-12-02T10:00:00Z' }, teamworkGraph: { status: 'unavailable', deployments: [], pullRequests: [], goals: [] } }, expectedLeads: [{ id: 'availability:teamwork-graph', priority: 'low' }], adjudicatedLabels: [{ id: 'availability:teamwork-graph', relevance: 'relevant', priority: 'low' }], adjudicationRecord: { method: 'third_adjudicator', adjudicatorId: 'adjudicator-x', completedAt: '2026-12-06T10:00:00Z', notes: 'Resolved relevance disagreement using the frozen rubric.' }, annotationRubricVersion: '1.0', annotatorIds: ['ann-a', 'ann-c'], annotations: [{ annotatorId: 'ann-a', labels: [{ id: 'availability:teamwork-graph', relevance: 'relevant', priority: 'low' }] }, { annotatorId: 'ann-c', labels: [{ id: 'availability:teamwork-graph', relevance: 'not_relevant', priority: 'none' }] }], adjudicated: true }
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

test('requires every declared annotator to contribute and metadata to match the dataset roster', () => {
  const missing = dataset();
  missing.incidents[0].annotatorIds.push('ann-unused');
  assert.throws(() => validateDataset(missing, COMMIT), /every declared annotator must contribute exactly one annotation/);
  const mismatch = dataset();
  mismatch.metadata.independentAnnotatorCount = 2;
  assert.throws(() => validateDataset(mismatch, COMMIT), /must equal the number of distinct annotators represented/);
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
  assert.equal(result.declaredSourceManifestSha256, DIGEST);
  assert.equal(result.sourceManifestDigestVerified, false);
  assert.equal(Object.hasOwn(result, 'datasetDigest'), false);
  assert.match(result.limitations[1], /does not recompute or independently verify/);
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

test('reports recency-only ranking separately from the model ranking', () => {
  const input = { teamworkGraph: { deployments: [
    { id: 'older', state: 'FAILED', createdAt: '2026-12-01T09:00:00Z' },
    { id: 'newer', state: 'FAILED', createdAt: '2026-12-01T11:00:00Z' }
  ] } };
  const ranked = recencyRank(input, [
    { id: 'deployment:older', sourceType: 'deployment', sourceId: 'older', priority: 'high' },
    { id: 'deployment:newer', sourceType: 'deployment', sourceId: 'newer', priority: 'high' }
  ]);
  assert.deepEqual(ranked.map(item => item.id), ['deployment:newer', 'deployment:older']);
  const value = dataset();
  value.incidents[0].input.teamworkGraph.deployments = [
    { id: 'a-old', state: 'FAILED', environment: 'production', createdAt: '2026-12-01T09:00:00Z' },
    { id: 'z-new', state: 'FAILED', environment: 'production', createdAt: '2026-12-01T11:00:00Z' }
  ];
  value.incidents[0].expectedLeads = [{ id: 'deployment:z-new', priority: 'medium' }];
  const candidateIds = buildInvestigationLeads(value.incidents[0].input).map(lead => lead.id);
  value.incidents[0].adjudicatedLabels = candidateIds.map(id => id === 'deployment:z-new'
    ? { id, relevance: 'relevant', priority: 'medium' }
    : { id, relevance: 'not_relevant', priority: 'none' });
  value.incidents[0].annotations = [
    { annotatorId: 'ann-a', labels: candidateIds.map(id => id === 'deployment:z-new'
      ? { id, relevance: 'relevant', priority: 'high' }
      : { id, relevance: 'not_relevant', priority: 'none' }) },
    { annotatorId: 'ann-b', labels: candidateIds.map(id => id === 'deployment:z-new'
      ? { id, relevance: 'relevant', priority: 'medium' }
      : { id, relevance: 'not_relevant', priority: 'none' }) }
  ];
  const report = evaluate(value, COMMIT);
  assert.equal(report.recencyOnlyBaseline.ranking.includes('newest source timestamp first'), true);
  assert.equal(report.recencyOnlyBaseline.metrics.incidents, 2);
  assert.equal(report.recencyOnlyBaseline.metrics.precisionAt1, 1);
  assert.equal(report.overall.precisionAt1, 0.5);
});

test('recency baseline resolves timestamps for every supported lead source and leaves unknown times last', () => {
  const input = {
    issue: { changelog: { histories: [{ id: 'history-1', created: '2026-12-02T10:00:00Z' }] } },
    relatedWorkItems: [{ key: 'OPS-9', updatedAt: '2026-12-03T10:00:00Z' }],
    teamworkGraph: {
      deployments: [{ id: 'dep-1', createdAt: '2026-12-01T10:00:00Z' }],
      pullRequests: [{ id: 'pr-1', updatedAt: '2026-12-05T10:00:00Z' }],
      goals: [{ id: 'goal-1', updatedAt: '2026-12-04T10:00:00Z' }]
    }
  };
  const leads = [
    { id: 'deployment:dep-1', sourceType: 'deployment', sourceId: 'dep-1' },
    { id: 'jiraChangelog:history-1:reopened', sourceType: 'jiraChangelog', sourceId: 'history-1:reopened' },
    { id: 'jiraIssue:OPS-9', sourceType: 'jiraIssue', sourceId: 'OPS-9' },
    { id: 'goal:goal-1', sourceType: 'goal', sourceId: 'goal-1' },
    { id: 'pullRequest:pr-1', sourceType: 'pullRequest', sourceId: 'pr-1' },
    { id: 'unknown:missing', sourceType: 'unknown', sourceId: 'missing' }
  ];
  assert.deepEqual(recencyRank(input, leads).map(item => item.id), [
    'pullRequest:pr-1', 'goal:goal-1', 'jiraIssue:OPS-9',
    'jiraChangelog:history-1:reopened', 'deployment:dep-1', 'unknown:missing'
  ]);
});

test('recency timestamp lookup falls back when the preferred source timestamp is malformed', () => {
  const input = { teamworkGraph: { pullRequests: [
    { id: 'pr-fallback', updatedAt: 'not-a-date', createdAt: '2026-12-03T10:00:00Z' }
  ] } };
  const ranked = recencyRank(input, [
    { id: 'pullRequest:pr-fallback', sourceType: 'pullRequest', sourceId: 'pr-fallback' },
    { id: 'pullRequest:unknown', sourceType: 'pullRequest', sourceId: 'unknown' }
  ]);
  assert.equal(ranked[0].id, 'pullRequest:pr-fallback');
});

test('computes pairwise annotator agreement and distinguishes relevance from priority', () => {
  const result = annotatorAgreement(dataset().incidents);
  assert.equal(result.annotatorPairCount, 2);
  const sharedPair = result.byAnnotatorPair.find(pair => pair.annotators.join(',') === 'ann-a,ann-b');
  assert.equal(sharedPair.relevance.decisions, 1);
  assert.equal(sharedPair.relevance.observedAgreement, 1);
  assert.equal(sharedPair.priorityAmongMutuallyRelevant.decisions, 1);
  assert.equal(sharedPair.priorityAmongMutuallyRelevant.observedAgreement, 0);
  assert.equal(result.method.includes('stable annotator pair'), true);
});

test('keeps Cohen kappa rater orientation stable when annotation order changes between incidents', () => {
  const incidents = [
    { annotations: [
      { annotatorId: 'ann-a', labels: [{ id: 'candidate-1', relevance: 'relevant', priority: 'high' }] },
      { annotatorId: 'ann-b', labels: [{ id: 'candidate-1', relevance: 'not_relevant', priority: 'none' }] }
    ] },
    { annotations: [
      { annotatorId: 'ann-b', labels: [{ id: 'candidate-2', relevance: 'relevant', priority: 'high' }] },
      { annotatorId: 'ann-a', labels: [{ id: 'candidate-2', relevance: 'not_relevant', priority: 'none' }] }
    ] }
  ];
  const result = annotatorAgreement(incidents);
  assert.equal(result.annotatorPairCount, 1);
  assert.equal(result.byAnnotatorPair[0].relevance.decisions, 2);
  assert.equal(result.byAnnotatorPair[0].relevance.observedAgreement, 0);
  assert.equal(result.byAnnotatorPair[0].relevance.cohensKappa, -1);
});

test('rejects annotators who omit candidate labels or use invalid relevance classes', () => {
  const value = dataset();
  value.incidents[0].annotations[1].labels.pop();
  assert.throws(() => validateDataset(value, COMMIT), /same candidate IDs/);
  const invalid = dataset();
  invalid.incidents[0].annotations[0].labels[0].relevance = 'maybe';
  assert.throws(() => validateDataset(invalid, COMMIT), /relevance must be/);
});

test('requires adjudication timestamps to include an explicit ISO 8601 timezone', () => {
  const timezoneLess = dataset();
  timezoneLess.incidents[0].adjudicationRecord.completedAt = '2026-12-06T10:00:00';
  assert.throws(() => validateDataset(timezoneLess, COMMIT), /ISO 8601 timestamp with an explicit timezone/);

  const dateOnly = dataset();
  dateOnly.incidents[0].adjudicationRecord.completedAt = '2026-12-06';
  assert.throws(() => validateDataset(dateOnly, COMMIT), /ISO 8601 timestamp with an explicit timezone/);

  const offset = dataset();
  offset.incidents[0].adjudicationRecord.completedAt = '2026-12-06T15:30:00+05:30';
  assert.doesNotThrow(() => validateDataset(offset, COMMIT));
});

test('rejects impossible ISO 8601 adjudication calendar dates', () => {
  for (const completedAt of ['2026-02-29T10:00:00Z', '2026-04-31T10:00:00Z', '2026-13-01T10:00:00Z']) {
    const value = dataset();
    value.incidents[0].adjudicationRecord.completedAt = completedAt;
    assert.throws(() => validateDataset(value, COMMIT), /ISO 8601 timestamp with an explicit timezone/);
  }

  const leapDay = dataset();
  leapDay.incidents[0].adjudicationRecord.completedAt = '2024-02-29T10:00:00Z';
  assert.doesNotThrow(() => validateDataset(leapDay, COMMIT));
});

test('rejects incident identifiers with surrounding whitespace', () => {
  const value = dataset();
  value.incidents[0].incidentId = ' inc-1 ';
  assert.throws(() => validateDataset(value, COMMIT), /surrounding whitespace/);
});

test('accepts documented consensus when all annotators are identified', () => {
  const value = dataset();
  value.incidents[0].adjudicationRecord = {
    method: 'documented_consensus',
    participants: ['ann-a', 'ann-b'],
    completedAt: '2026-12-06T10:30:00Z',
    notes: 'Consensus reached after reviewing the frozen rubric.'
  };
  assert.doesNotThrow(() => validateDataset(value, COMMIT));
});

test('rejects held-out predictions that annotators did not label', () => {
  const value = dataset();
  value.incidents[0].expectedLeads = [];
  value.incidents[0].adjudicatedLabels = [];
  value.incidents[0].annotations = [
    { annotatorId: 'ann-a', labels: [] },
    { annotatorId: 'ann-b', labels: [] }
  ];
  assert.throws(() => evaluate(value, COMMIT), /every predicted candidate must have independent and adjudicated labels/);
});

test('rejects expected leads that do not match adjudicated labels', () => {
  const value = dataset();
  value.incidents[0].expectedLeads = [];
  assert.throws(() => validateDataset(value, COMMIT), /must exactly match relevant adjudicated labels/);
});

test('requires an explicit adjudication record separate from independent annotations', () => {
  const missing = dataset();
  delete missing.incidents[0].adjudicationRecord;
  assert.throws(() => validateDataset(missing, COMMIT), /explicit third-adjudicator or documented-consensus record/);
  const selfAdjudicated = dataset();
  selfAdjudicated.incidents[0].adjudicationRecord.adjudicatorId = 'ann-a';
  assert.throws(() => validateDataset(selfAdjudicated, COMMIT), /identified separately from the annotators/);
});

test('does not turn undefined denominators into zero or perfect overall metrics', () => {
  const empty = countsFor([{ predicted: [], expected: [] }]);
  assert.equal(empty.precision, null);
  assert.equal(empty.recall, null);
  assert.equal(empty.f1, null);
  assert.equal(empty.precisionDenominator, 0);
  assert.equal(empty.recallDenominator, 0);
  assert.equal(empty.recallAt3, null);
  assert.equal(empty.recallAt3EligibleIncidents, 0);
  assert.equal(empty.falseHighRate, null);
  assert.equal(empty.falseHighRateDenominator, 0);
  assert.equal(intervalByIncident([
    { predicted: [], expected: [] }, { predicted: [], expected: [] }
  ], 'precision'), null);

  const noPredictions = countsFor([{ predicted: [], expected: [{ id: 'missed', priority: 'high' }] }]);
  assert.equal(noPredictions.precision, null);
  assert.equal(noPredictions.recall, 0);
  assert.equal(noPredictions.f1, null);

  const noExpected = countsFor([{ predicted: [{ id: 'extra', priority: 'low' }], expected: [] }]);
  assert.equal(noExpected.precision, 0);
  assert.equal(noExpected.recall, null);
  assert.equal(noExpected.f1, null);
});

test('paired bootstrap returns no interval for undefined or non-finite metrics', () => {
  const rows = [
    { predicted: [], expected: [], recencyPredicted: [] },
    { predicted: [], expected: [], recencyPredicted: [] }
  ];

  assert.equal(pairedDeltaInterval(rows, 'unknownMetric'), null);
  assert.equal(pairedDeltaInterval(rows, 'recallAt3'), null);
});

test('paired baseline interval resamples the same incidents for both systems', () => {
  const rows = [
    { predicted: [{ id: 'a', priority: 'high' }], expected: [{ id: 'a', priority: 'high' }], recencyPredicted: [{ id: 'a', priority: 'high' }] },
    { predicted: [{ id: 'b', priority: 'high' }], expected: [{ id: 'b', priority: 'high' }], recencyPredicted: [] }
  ];
  const interval = pairedDeltaInterval(rows, 'f1');
  assert.equal(interval.method, 'paired incident-cluster percentile bootstrap');
  assert.equal(interval.lower, 0);
  assert.ok(Math.abs(interval.upper - (1 / 3)) < 1e-12);
  assert.equal(interval.iterations, 1490);
  assert.equal(interval.requestedIterations, 2000);
});


test('rejects array-shaped incident inputs and malformed consensus participant rosters', () => {
  const arrayInput = dataset();
  arrayInput.incidents[0].input = [];
  assert.throws(() => validateDataset(arrayInput, COMMIT), /input must be an object/);

  const duplicateParticipants = dataset();
  duplicateParticipants.incidents[0].adjudicationRecord = {
    method: 'documented_consensus',
    participants: ['ann-a', 'ann-a', 'ann-b'],
    completedAt: '2026-12-06T10:30:00Z',
    notes: 'Consensus reached after reviewing the frozen rubric.'
  };
  assert.throws(() => validateDataset(duplicateParticipants, COMMIT), /identify each annotator exactly once/);

  const extraParticipant = dataset();
  extraParticipant.incidents[0].adjudicationRecord = {
    method: 'documented_consensus',
    participants: ['ann-a', 'ann-b', 'unlisted-reviewer'],
    completedAt: '2026-12-06T10:30:00Z',
    notes: 'Consensus reached after reviewing the frozen rubric.'
  };
  assert.throws(() => validateDataset(extraParticipant, COMMIT), /identify each annotator exactly once/);

  const exactRoster = dataset();
  exactRoster.incidents[0].adjudicationRecord = {
    method: 'documented_consensus',
    participants: ['ann-b', 'ann-a'],
    completedAt: '2026-12-06T10:30:00Z',
    notes: 'Consensus reached after reviewing the frozen rubric.'
  };
  assert.doesNotThrow(() => validateDataset(exactRoster, COMMIT));
});


test('empty metric collections return null for undefined top-k metrics', () => {
  const result = countsFor([]);
  assert.equal(result.incidents, 0);
  assert.equal(result.precision, null);
  assert.equal(result.recall, null);
  assert.equal(result.f1, null);
  assert.equal(result.precisionAt1, null);
  assert.equal(result.precisionAt3, null);
  assert.equal(result.recallAt3, null);
  assert.equal(result.falseHighRate, null);
  assert.equal(result.precisionAt1Denominator, 0);
  assert.equal(result.precisionAt3Denominator, 0);
});

test('bootstrap helpers reject invalid or excessive iteration configuration', () => {
  const rows = [
    { predicted: [{ id: 'a', priority: 'high' }], expected: [{ id: 'a', priority: 'high' }], recencyPredicted: [{ id: 'a', priority: 'high' }] },
    { predicted: [{ id: 'b', priority: 'low' }], expected: [{ id: 'b', priority: 'low' }], recencyPredicted: [{ id: 'b', priority: 'low' }] }
  ];
  for (const iterations of [0, -1, 1.5, Number.MAX_SAFE_INTEGER, 100001]) {
    assert.equal(intervalByIncident(rows, 'f1', 20261204, iterations), null);
    assert.equal(pairedDeltaInterval(rows, 'f1', 20261204, iterations), null);
  }
  for (const seed of [NaN, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
    assert.equal(intervalByIncident(rows, 'f1', seed, 10), null);
    assert.equal(pairedDeltaInterval(rows, 'f1', seed, 10), null);
  }
  assert.equal(intervalByIncident([], 'f1'), null);
  assert.equal(pairedDeltaInterval([], 'f1'), null);
  assert.equal(intervalByIncident(rows, 'f1', 20261204, 10).requestedIterations, 10);
  assert.equal(pairedDeltaInterval(rows, 'f1', 20261204, 10).requestedIterations, 10);
  assert.equal(intervalByIncident(rows, 'f1', 0, 10).requestedIterations, 10);
  assert.equal(pairedDeltaInterval(rows, 'f1', 0, 10).requestedIterations, 10);
});
