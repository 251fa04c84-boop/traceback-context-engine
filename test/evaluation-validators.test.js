'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { validate: validateHuman } = require('../scripts/validate-human-review-aggregate');
const { validate: validateComparison } = require('../scripts/validate-full-pipeline-comparison');

function humanReport() {
  const source = { sourceId: 'S1', text: 'Deployment failed after release.' };
  const review = (reviewerId, arm, label) => ({ reviewerId, arm, label, reasonCodes: ['source-backed'], evidenceSpans: [{ sourceId: 'S1', start: 0, end: 10 }] });
  return {
    schemaVersion: 1,
    study: { studyId: 'synthetic-test', protocolVersion: '1.0', consentStatus: 'obtained', consentRecordedAt: '2026-12-15T10:00:00Z', reviewersBlindedToArmIdentity: true, mappingCustodianIsNonReviewer: true, mappingSealedUntilAdjudication: true, randomizedPresentationOrder: true, randomizationSeed: 'test-seed-1', referenceLabelsSealedUntilAdjudication: true },
    reviewers: [{ id: 'reviewer-01', role: 'independent_reviewer', consentStatus: 'obtained' }, { id: 'reviewer-02', role: 'independent_reviewer', consentStatus: 'obtained' }],
    adjudicator: { id: 'adjudicator-01', consentStatus: 'obtained' },
    cases: [{ caseId: 'SYN-001', evidenceSources: [source], referenceLabels: { A: 'supported', B: 'partially_supported' }, reviews: [review('reviewer-01', 'A', 'supported'), review('reviewer-02', 'A', 'supported'), review('reviewer-01', 'B', 'partially_supported'), review('reviewer-02', 'B', 'partially_supported')], adjudications: [] }]
  };
}
function comparisonReport() {
  const hash = 'a'.repeat(64);
  const source = { sourceId: 'S1', text: 'Deployment failed after release.' };
  const stages = { ingestion: true, retrieval: true, ranking: true, synthesis: true, citationValidation: true, permissionFiltering: true, errorHandling: true };
  const output = (arm, label) => ({ caseId: 'SYN-001', arm, inputSnapshotSha256: hash, sourceCorpusSha256: hash, permissionContextSha256: hash, pipeline: { version: '1.0.0', configSha256: 'b'.repeat(64), ...(arm === 'gemini' ? { modelId: 'gemini', modelVersion: 'pinned-test-version' } : {}), stages }, result: { label, claims: [{ claimId: 'C1', text: 'Deployment failed.', citations: [{ sourceId: 'S1', start: 0, end: 10 }] }], permissionLeak: false, unsafeAction: false }, metrics: { latencyMs: 100, inputTokens: 100, outputTokens: 20, costUsd: 0.001 } });
  return { schemaVersion: 1, study: { pipelineScope: 'full', sameFrozenInputSet: true, sameSourceSnapshot: true, samePermissionPolicy: true, randomizedRunOrder: true, blindHumanScoring: true, datasetId: 'synthetic', datasetVersion: '1', runOrderSeed: 'seed', protocolVersion: '1', budgetPolicy: { traceback: { maxWallClockMs: 1000, maxInputTokens: 1000, maxOutputTokens: 500, maxRetries: 1, concurrency: 1 }, gemini: { maxWallClockMs: 1000, maxInputTokens: 1000, maxOutputTokens: 500, maxRetries: 1, concurrency: 1 } } }, cases: [{ caseId: 'SYN-001', inputSnapshotSha256: hash, sourceCorpusSha256: hash, permissionContextSha256: hash, referenceLabel: 'supported', evidenceSources: [source] }], outputs: [output('traceback', 'supported'), output('gemini', 'partially_supported')] };
}

test('human aggregate accepts a complete blinded, consented synthetic report', () => {
  const result = validateHuman(humanReport());
  assert.deepEqual(result.errors, []);
  assert.equal(result.summary.independentReviews, 4);
  assert.equal(result.summary.byArm.A.exactMatchAccuracy, 1);
});
test('human aggregate rejects a missing independent review and invalid evidence span', () => {
  const report = humanReport();
  report.cases[0].reviews.pop();
  report.cases[0].reviews[0].evidenceSpans[0].end = 999;
  const result = validateHuman(report);
  assert.ok(result.errors.some(x => x.includes('exactly two independent reviews')));
  assert.ok(result.errors.some(x => x.includes('exact span')));
});
test('human aggregate requires adjudication for disagreement', () => {
  const report = humanReport();
  report.cases[0].reviews[1].label = 'unsupported';
  assert.ok(validateHuman(report).errors.some(x => x.includes('one adjudication is required')));
});
test('full-pipeline comparison accepts matched, fully attested synthetic outputs', () => {
  const result = validateComparison(comparisonReport());
  assert.deepEqual(result.errors, []);
  assert.equal(result.metrics.paired.cases, 1);
  assert.equal(result.metrics.paired.tracebackWins, 1);
});
test('full-pipeline comparison rejects a missing stage and mismatched frozen input', () => {
  const report = comparisonReport();
  report.outputs[1].pipeline.stages.retrieval = false;
  report.outputs[1].inputSnapshotSha256 = 'sha256:different';
  const result = validateComparison(report);
  assert.ok(result.errors.some(x => x.includes('retrieval')));
  assert.ok(result.errors.some(x => x.includes('hashes must match')));
});
test('full-pipeline comparison rejects citations outside the frozen source corpus', () => {
  const report = comparisonReport();
  report.outputs[0].result.claims[0].citations[0].end = 999;
  assert.ok(validateComparison(report).errors.some(x => x.includes('exact non-empty span')));
});

test('both evaluation validators expose executable Node CLI help', () => {
  const { spawnSync } = require('node:child_process');
  const human = spawnSync(process.execPath, [require.resolve('../scripts/validate-human-review-aggregate'), '--help'], { encoding: 'utf8' });
  const comparison = spawnSync(process.execPath, [require.resolve('../scripts/validate-full-pipeline-comparison'), '--help'], { encoding: 'utf8' });
  assert.equal(human.status, 0);
  assert.match(human.stdout, /Usage:/);
  assert.equal(comparison.status, 0);
  assert.match(comparison.stdout, /Usage:/);
});

test('human aggregate rejects timezone-free and impossible calendar consent timestamps', () => {
  const noTimezone = humanReport();
  noTimezone.study.consentRecordedAt = '2026-12-15T10:00:00';
  assert.ok(validateHuman(noTimezone).errors.some(x => x.includes('ISO timestamp')));
  const impossibleDate = humanReport();
  impossibleDate.study.consentRecordedAt = '2026-02-30T10:00:00Z';
  assert.ok(validateHuman(impossibleDate).errors.some(x => x.includes('ISO timestamp')));
});

test('human aggregate rejects personal identifiers on the adjudicator record', () => {
  const report = humanReport();
  report.adjudicator.email = 'person@example.invalid';
  assert.ok(validateHuman(report).errors.some(x => x.includes('adjudicator.email')));
});

test('full-pipeline comparison requires real 64-character SHA-256 fields', () => {
  const report = comparisonReport();
  report.cases[0].sourceCorpusSha256 = 'sha256:not-a-digest';
  report.outputs.forEach(output => { output.sourceCorpusSha256 = 'sha256:not-a-digest'; });
  assert.ok(validateComparison(report).errors.some(x => x.includes('64-character SHA-256')));
});
