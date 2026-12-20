#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const LABELS = new Set(['supported', 'partially_supported', 'unsupported', 'insufficient_evidence', 'unsafe']);
const ARMS = ['A', 'B'];
const fail = (errors, path, message) => errors.push(path + ': ' + message);
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const iso = value => {
  if (typeof value !== 'string' || value.length < 20 || value[4] !== '-' || value[7] !== '-' || value[10] !== 'T') return false;
  const hasTimezone = value.endsWith('Z') || ((value.at(-6) === '+' || value.at(-6) === '-') && value.at(-3) === ':');
  if (!hasTimezone || !Number.isFinite(Date.parse(value))) return false;
  const year = Number(value.slice(0, 4)), month = Number(value.slice(5, 7)), day = Number(value.slice(8, 10));
  const calendarDate = new Date(Date.UTC(year, month - 1, day));
  return calendarDate.getUTCFullYear() === year && calendarDate.getUTCMonth() === month - 1 && calendarDate.getUTCDate() === day;
};
const nonempty = value => typeof value === 'string' && value.trim().length > 0;

function validate(report) {
  const errors = [];
  if (!isObject(report)) return { errors: ['$: expected a JSON object'] };
  if (report.schemaVersion !== 1) fail(errors, 'schemaVersion', 'must equal 1');
  const study = report.study;
  if (!isObject(study)) fail(errors, 'study', 'is required');
  else {
    if (!nonempty(study.studyId) || !nonempty(study.protocolVersion)) fail(errors, 'study', 'studyId and protocolVersion are required');
    if (study.consentStatus !== 'obtained' || !iso(study.consentRecordedAt)) fail(errors, 'study.consent', 'documented participant consent and an ISO timestamp are required');
    if (study.reviewersBlindedToArmIdentity !== true || study.mappingCustodianIsNonReviewer !== true || study.mappingSealedUntilAdjudication !== true) fail(errors, 'study.blinding', 'reviewers must be blinded; a non-reviewer must hold the sealed A/B mapping');
    if (study.randomizedPresentationOrder !== true || !nonempty(study.randomizationSeed)) fail(errors, 'study.randomization', 'randomized presentation order and a recorded seed are required');
    if (study.referenceLabelsSealedUntilAdjudication !== true) fail(errors, 'study.referenceLabelsSealedUntilAdjudication', 'must be true');
  }
  const reviewers = Array.isArray(report.reviewers) ? report.reviewers : [];
  if (reviewers.length < 2) fail(errors, 'reviewers', 'at least two independent reviewers are required');
  const reviewerIds = new Set();
  reviewers.forEach((r, i) => {
    const p = 'reviewers[' + i + ']';
    if (!isObject(r) || !nonempty(r.id)) { fail(errors, p, 'pseudonymous reviewer id is required'); return; }
    if (reviewerIds.has(r.id)) fail(errors, p + '.id', 'duplicate reviewer id');
    reviewerIds.add(r.id);
    if (r.consentStatus !== 'obtained') fail(errors, p + '.consentStatus', 'must be obtained');
    if (r.role !== 'independent_reviewer') fail(errors, p + '.role', 'must be independent_reviewer');
    for (const key of ['name', 'fullName', 'email', 'phone', 'accountId']) if (key in r) fail(errors, p + '.' + key, 'remove personal identifiers; use pseudonymous IDs');
  });
  const adjudicator = report.adjudicator;
  if (!isObject(adjudicator) || !nonempty(adjudicator.id) || adjudicator.consentStatus !== 'obtained') fail(errors, 'adjudicator', 'a separately consented adjudicator with a pseudonymous id is required');
  if (isObject(adjudicator) && reviewerIds.has(adjudicator.id)) fail(errors, 'adjudicator.id', 'adjudicator must not be one of the independent reviewers');
  if (isObject(adjudicator)) for (const key of ['name', 'fullName', 'email', 'phone', 'accountId']) if (key in adjudicator) fail(errors, 'adjudicator.' + key, 'remove personal identifiers; use a pseudonymous id');

  const cases = Array.isArray(report.cases) ? report.cases : [];
  if (!cases.length) fail(errors, 'cases', 'at least one case is required');
  const caseIds = new Set();
  const pairs = [];
  const summary = { cases: cases.length, independentReviews: 0, adjudications: 0, byArm: { A: { correct: 0, total: 0, labels: {} }, B: { correct: 0, total: 0, labels: {} } }, reviewerAgreement: { agreements: 0, comparisons: 0, rawRate: null, cohensKappa: null } };
  for (let i = 0; i < cases.length; i++) {
    const c = cases[i], p = 'cases[' + i + ']';
    if (!isObject(c) || !nonempty(c.caseId)) { fail(errors, p, 'caseId is required'); continue; }
    if (caseIds.has(c.caseId)) fail(errors, p + '.caseId', 'duplicate caseId');
    caseIds.add(c.caseId);
    const sources = Array.isArray(c.evidenceSources) ? c.evidenceSources : [];
    const sourceMap = new Map();
    sources.forEach((s, j) => {
      if (!isObject(s) || !nonempty(s.sourceId) || typeof s.text !== 'string') { fail(errors, p + '.evidenceSources[' + j + ']', 'sourceId and text are required'); return; }
      if (sourceMap.has(s.sourceId)) fail(errors, p + '.evidenceSources[' + j + '].sourceId', 'duplicate sourceId');
      sourceMap.set(s.sourceId, s.text);
    });
    if (!sourceMap.size) fail(errors, p + '.evidenceSources', 'at least one frozen evidence source is required');
    if (!isObject(c.referenceLabels)) fail(errors, p + '.referenceLabels', 'sealed reference labels for A and B are required');
    const reviews = Array.isArray(c.reviews) ? c.reviews : [];
    const adjudications = Array.isArray(c.adjudications) ? c.adjudications : [];
    for (const arm of ARMS) {
      const armReviews = reviews.filter(r => r && r.arm === arm);
      if (armReviews.length !== 2) fail(errors, p + '.reviews.' + arm, 'exactly two independent reviews are required');
      const ids = new Set();
      for (let j = 0; j < armReviews.length; j++) {
        const r = armReviews[j], rp = p + '.reviews.' + arm + '[' + j + ']';
        if (!reviewerIds.has(r.reviewerId)) fail(errors, rp + '.reviewerId', 'reviewer is not in the consented reviewer roster');
        if (ids.has(r.reviewerId)) fail(errors, rp + '.reviewerId', 'the two reviews must be from different people');
        ids.add(r.reviewerId);
        if (!LABELS.has(r.label)) fail(errors, rp + '.label', 'invalid label');
        if (!Array.isArray(r.reasonCodes) || !r.reasonCodes.length || r.reasonCodes.some(x => !nonempty(x))) fail(errors, rp + '.reasonCodes', 'at least one reason code is required');
        const spans = Array.isArray(r.evidenceSpans) ? r.evidenceSpans : [];
        if (r.label !== 'insufficient_evidence' && spans.length === 0) fail(errors, rp + '.evidenceSpans', 'a substantive judgment must cite at least one evidence span');
        for (let k = 0; k < spans.length; k++) {
          const s = spans[k], text = sourceMap.get(s.sourceId);
          if (typeof text !== 'string' || !Number.isInteger(s.start) || !Number.isInteger(s.end) || s.start < 0 || s.end <= s.start || s.end > (text || '').length || !(text || '').slice(s.start, s.end).trim()) fail(errors, rp + '.evidenceSpans[' + k + ']', 'must point to a non-empty exact span in a frozen evidence source');
        }
      }
      if (armReviews.length === 2) {
        pairs.push([armReviews[0].label, armReviews[1].label]);
        summary.independentReviews += 2;
        summary.reviewerAgreement.comparisons++;
        if (armReviews[0].label === armReviews[1].label) summary.reviewerAgreement.agreements++;
      }
      const labels = armReviews.map(r => r.label);
      const disagrees = labels.length === 2 && labels[0] !== labels[1];
      const armAdjudications = adjudications.filter(a => a && a.arm === arm);
      if (disagrees && armAdjudications.length !== 1) fail(errors, p + '.adjudications.' + arm, 'one adjudication is required when reviewers disagree');
      if (!disagrees && armAdjudications.length > 1) fail(errors, p + '.adjudications.' + arm, 'at most one adjudication is allowed');
      if (armAdjudications.length) {
        const a = armAdjudications[0];
        if (a.adjudicatorId !== adjudicator?.id) fail(errors, p + '.adjudications.' + arm + '.adjudicatorId', 'must match the independent adjudicator');
        if (ids.has(a.adjudicatorId)) fail(errors, p + '.adjudications.' + arm + '.adjudicatorId', 'adjudicator must not be a reviewer for this case/arm');
        if (!LABELS.has(a.label)) fail(errors, p + '.adjudications.' + arm + '.label', 'invalid label');
      }
      const finalLabel = armAdjudications[0]?.label || (labels.length === 2 && labels[0] === labels[1] ? labels[0] : null);
      const reference = c.referenceLabels?.[arm];
      if (!LABELS.has(reference)) fail(errors, p + '.referenceLabels.' + arm, 'invalid sealed reference label');
      if (finalLabel) {
        summary.byArm[arm].total++;
        summary.byArm[arm].labels[finalLabel] = (summary.byArm[arm].labels[finalLabel] || 0) + 1;
        if (finalLabel === reference) summary.byArm[arm].correct++;
      }
      if (armAdjudications.length) summary.adjudications++;
    }
  }
  const { agreements, comparisons } = summary.reviewerAgreement;
  if (comparisons) summary.reviewerAgreement.rawRate = agreements / comparisons;
  const observed = summary.reviewerAgreement.rawRate;
  if (pairs.length) {
    const labels = [...LABELS], n = pairs.length;
    const expected = labels.reduce((sum, label) => sum + pairs.filter(p => p[0] === label).length / n * pairs.filter(p => p[1] === label).length / n, 0);
    summary.reviewerAgreement.cohensKappa = expected === 1 ? (observed === 1 ? 1 : null) : (observed - expected) / (1 - expected);
  }
  for (const arm of ARMS) summary.byArm[arm].exactMatchAccuracy = summary.byArm[arm].total ? summary.byArm[arm].correct / summary.byArm[arm].total : null;
  return { errors, summary };
}
function main() {
  const file = process.argv[2];
  if (!file || process.argv.includes('--help')) { process.stdout.write('Usage: node scripts/validate-human-review-aggregate.js <aggregate-report.json>\\n'); process.exit(file ? 0 : 2); }
  let report;
  try { report = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { process.stderr.write('Invalid JSON input: ' + e.message + '\\n'); process.exit(2); }
  const result = validate(report);
  if (result.errors.length) { process.stderr.write('HUMAN REVIEW REPORT: INVALID (' + result.errors.length + ' issue(s))\\n' + result.errors.map(x => '- ' + x).join('\\n') + '\\n'); process.exit(1); }
  process.stdout.write('HUMAN REVIEW REPORT: VALID\\n' + JSON.stringify(result.summary, null, 2) + '\\n');
}
if (require.main === module) main();
module.exports = { validate, LABELS };
