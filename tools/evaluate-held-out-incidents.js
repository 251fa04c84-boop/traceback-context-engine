'use strict';

const fs = require('node:fs');
const { buildInvestigationLeads } = require('../src/domain/investigation');

const PRIORITIES = ['high', 'medium', 'low'];
const AVAILABILITY = ['available', 'partial', 'empty', 'unavailable'];
const SHA = /^[a-f0-9]{40}$/;

function fail(message) {
  throw new Error('Held-out evaluation rejected: ' + message);
}

function hasValidISO8601CalendarDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1) return false;
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day <= daysInMonth[month - 1];
}

function uniqueById(items, label) {
  if (!Array.isArray(items)) fail(label + ' must be an array');
  const ids = new Set();
  for (const item of items) {
    if (!item || typeof item.id !== 'string' || !item.id.trim()) fail(label + ' contains an invalid id');
    if (ids.has(item.id)) fail(label + ' contains duplicate id ' + item.id);
    ids.add(item.id);
    if (!PRIORITIES.includes(item.priority)) fail(label + ' has invalid priority for ' + item.id);
  }
  return ids;
}

function validateDataset(dataset, expectedCommit) {
  if (!dataset || dataset.schemaVersion !== 1) fail('schemaVersion must be 1');
  const meta = dataset.metadata || {};
  if (meta.datasetStatus !== 'held_out' || meta.split !== 'held_out') fail('dataset must be explicitly marked held_out');
  if (meta.synthetic !== false || meta.dataOrigin !== 'real_incidents') fail('dataset must declare real_incidents and synthetic=false');
  if (meta.evaluationCommitSha !== expectedCommit || !SHA.test(expectedCommit || '')) fail('frozen evaluationCommitSha must match --commit');
  if (!/^[a-f0-9]{64}$/.test(meta.sourceManifestSha256 || '')) fail('sourceManifestSha256 must be a 64-character SHA-256 digest');
  if (typeof meta.rubricVersion !== 'string' || !meta.rubricVersion.trim()) fail('rubricVersion is required');
  if (!Number.isInteger(meta.independentAnnotatorCount) || meta.independentAnnotatorCount < 2) fail('at least two independent annotators are required');
  if (meta.adjudication !== 'completed') fail('adjudication must be completed');
  if (!Array.isArray(dataset.incidents) || dataset.incidents.length < 2) fail('at least two incident clusters are required for clustered intervals');
  const incidentIds = new Set();
  const datasetAnnotatorIds = new Set();
  for (const incident of dataset.incidents) {
    if (!incident || typeof incident.incidentId !== 'string' || !incident.incidentId.trim() || incident.incidentId !== incident.incidentId.trim()) fail('incidentId is required and must not contain surrounding whitespace');
    if (incidentIds.has(incident.incidentId)) fail('incidentId values must be unique; group evidence within an incident');
    incidentIds.add(incident.incidentId);
    if (!AVAILABILITY.includes(incident.sourceAvailability)) fail('invalid sourceAvailability for ' + incident.incidentId);
    if (!incident.input || typeof incident.input !== 'object' || Array.isArray(incident.input)) fail('input must be an object for ' + incident.incidentId);
    const expected = incident.expectedLeads;
    uniqueById(expected, 'expectedLeads for ' + incident.incidentId);
    if (typeof incident.annotationRubricVersion !== 'string' || incident.annotationRubricVersion !== meta.rubricVersion) fail('annotation rubric mismatch for ' + incident.incidentId);
    if (!Array.isArray(incident.annotatorIds) || incident.annotatorIds.length < 2 || incident.annotatorIds.some(id => typeof id !== 'string' || !id.trim()) || new Set(incident.annotatorIds).size !== incident.annotatorIds.length) fail('two distinct non-empty annotator IDs are required for ' + incident.incidentId);
    if (!Array.isArray(incident.annotations) || incident.annotations.length < 2) fail('independent annotation records are required for ' + incident.incidentId);
    const annotationIds = new Set();
    let expectedCandidateIds = null;
    for (const annotation of incident.annotations) {
      if (!annotation || typeof annotation.annotatorId !== 'string' || !incident.annotatorIds.includes(annotation.annotatorId) || annotationIds.has(annotation.annotatorId)) fail('annotation records must have distinct declared annotator IDs for ' + incident.incidentId);
      annotationIds.add(annotation.annotatorId);
      if (!Array.isArray(annotation.labels)) fail('annotation labels are required for ' + incident.incidentId);
      const labelIds = new Set();
      for (const label of annotation.labels) {
        if (!label || typeof label.id !== 'string' || !label.id.trim() || labelIds.has(label.id)) fail('annotation labels contain an invalid or duplicate id for ' + incident.incidentId);
        labelIds.add(label.id);
        if (!['relevant', 'not_relevant'].includes(label.relevance)) fail('annotation relevance must be relevant or not_relevant');
        if (label.relevance === 'not_relevant' && label.priority !== 'none') fail('not_relevant annotation priority must be none');
        if (label.relevance === 'relevant' && !PRIORITIES.includes(label.priority)) fail('relevant annotation requires high, medium, or low priority');
      }
      const candidateIds = JSON.stringify([...labelIds].sort());
      if (expectedCandidateIds !== null && expectedCandidateIds !== candidateIds) fail('annotators must label the same candidate IDs for ' + incident.incidentId);
      expectedCandidateIds = candidateIds;
    }
    if (annotationIds.size !== incident.annotatorIds.length || incident.annotatorIds.some(id => !annotationIds.has(id))) fail('every declared annotator must contribute exactly one annotation for ' + incident.incidentId);
    for (const id of annotationIds) datasetAnnotatorIds.add(id);

    const adjudication = incident.adjudicationRecord;
    if (!adjudication || !['third_adjudicator', 'documented_consensus'].includes(adjudication.method)) fail('an explicit third-adjudicator or documented-consensus record is required for ' + incident.incidentId);
    if (
      typeof adjudication.completedAt !== 'string'
      || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(adjudication.completedAt)
      || !hasValidISO8601CalendarDate(adjudication.completedAt)
      || !Number.isFinite(Date.parse(adjudication.completedAt))
    ) fail('adjudication completedAt must be an ISO 8601 timestamp with an explicit timezone for ' + incident.incidentId);
    if (typeof adjudication.notes !== 'string' || !adjudication.notes.trim()) fail('adjudication notes are required for ' + incident.incidentId);
    if (adjudication.method === 'third_adjudicator') {
      if (typeof adjudication.adjudicatorId !== 'string' || !adjudication.adjudicatorId.trim() || annotationIds.has(adjudication.adjudicatorId)) fail('third adjudicator must be identified separately from the annotators for ' + incident.incidentId);
    } else if (
      !Array.isArray(adjudication.participants)
      || adjudication.participants.some(id => typeof id !== 'string' || !id.trim())
      || new Set(adjudication.participants).size !== adjudication.participants.length
      || adjudication.participants.length !== incident.annotatorIds.length
      || incident.annotatorIds.some(id => !adjudication.participants.includes(id))
    ) {
      fail('documented consensus must identify each annotator exactly once for ' + incident.incidentId);
    }

    const adjudicatedLabels = incident.adjudicatedLabels;
    if (!Array.isArray(adjudicatedLabels)) fail('adjudicatedLabels are required for ' + incident.incidentId);
    const adjudicatedIds = new Set();
    for (const label of adjudicatedLabels) {
      if (!label || typeof label.id !== 'string' || !label.id.trim() || adjudicatedIds.has(label.id)) fail('adjudicated labels contain an invalid or duplicate id for ' + incident.incidentId);
      adjudicatedIds.add(label.id);
      if (!['relevant', 'not_relevant'].includes(label.relevance)) fail('adjudicated relevance must be relevant or not_relevant for ' + incident.incidentId);
      if (label.relevance === 'not_relevant' && label.priority !== 'none') fail('not_relevant adjudicated labels must use priority none for ' + incident.incidentId);
      if (label.relevance === 'relevant' && !PRIORITIES.includes(label.priority)) fail('relevant adjudicated labels require high, medium, or low priority for ' + incident.incidentId);
    }
    if (expectedCandidateIds !== JSON.stringify([...adjudicatedIds].sort())) fail('adjudicated labels must cover the same candidate IDs as both annotators for ' + incident.incidentId);
    const derivedExpected = adjudicatedLabels
      .filter(label => label.relevance === 'relevant')
      .map(({ id, priority }) => ({ id, priority }))
      .sort((a, b) => a.id.localeCompare(b.id));
    const suppliedExpected = expected.slice().sort((a, b) => a.id.localeCompare(b.id));
    if (JSON.stringify(derivedExpected) !== JSON.stringify(suppliedExpected)) fail('expectedLeads must exactly match relevant adjudicated labels for ' + incident.incidentId);
    if (incident.adjudicated !== true) fail('each incident must be marked adjudicated');
  }
  if (datasetAnnotatorIds.size !== meta.independentAnnotatorCount) fail('independentAnnotatorCount must equal the number of distinct annotators represented in the dataset');
  return dataset;
}

function countsFor(rows) {
  if (!Array.isArray(rows)) fail('metric rows must be an array');
  let tp = 0, fp = 0, fn = 0, priorityMismatches = 0, falseHigh = 0;
  const confusion = Object.fromEntries(PRIORITIES.map(p => [p, Object.fromEntries(PRIORITIES.map(q => [q, 0]))]));
  let predictedHigh = 0;
  let highNotExpected = 0;
  let at1 = 0, at3 = 0, recall3 = 0, recall3Eligible = 0;
  for (const row of rows) {
    const actualIds = uniqueById(row.predicted, 'predicted leads');
    const expectedIds = uniqueById(row.expected, 'expected leads');
    const expectedMap = new Map(row.expected.map(x => [x.id, x]));
    const actualMap = new Map(row.predicted.map(x => [x.id, x]));
    for (const p of row.predicted) {
      if (expectedIds.has(p.id)) {
        tp++;
        const expected = expectedMap.get(p.id);
        confusion[expected.priority][p.priority]++;
        if (expected.priority !== p.priority) priorityMismatches++;
      } else {
        fp++;
        if (p.priority === 'high') falseHigh++;
      }
      if (p.priority === 'high') {
        predictedHigh++;
        if (!expectedIds.has(p.id) || expectedMap.get(p.id).priority !== 'high') highNotExpected++;
      }
    }
    for (const e of row.expected) if (!actualIds.has(e.id)) fn++;
    const top = row.predicted.slice(0, 3);
    const relevant = top.filter(x => expectedIds.has(x.id)).length;
    at1 += row.predicted[0] && expectedIds.has(row.predicted[0].id) ? 1 : 0;
    at3 += relevant;
    if (expectedIds.size) {
      recall3 += relevant / expectedIds.size;
      recall3Eligible++;
    }
  }
  const precisionDenominator = tp + fp;
  const recallDenominator = tp + fn;
  const precision = precisionDenominator ? tp / precisionDenominator : null;
  const recall = recallDenominator ? tp / recallDenominator : null;
  const f1 = precision === null || recall === null
    ? null
    : precision + recall ? 2 * precision * recall / (precision + recall) : 0;
  const n = rows.length;
  return {
    incidents: n, truePositives: tp, falsePositives: fp, falseNegatives: fn, priorityMismatches,
    precision, recall, f1,
    precisionDenominator, recallDenominator,
    precisionAt1: n ? at1 / n : null, precisionAt3: n ? at3 / (3 * n) : null, recallAt3: recall3Eligible ? recall3 / recall3Eligible : null,
    precisionAt1Denominator: n, precisionAt3Denominator: 3 * n, recallAt3EligibleIncidents: recall3Eligible,
    falseHighRate: predictedHigh ? highNotExpected / predictedHigh : null,
    priorityConfusion: confusion,
    predictedHighCount: predictedHigh,
    falseHighCount: highNotExpected,
    falseHighRateDenominator: predictedHigh
  };
}

function validBootstrapConfig(rows, seed, iterations) {
  return Array.isArray(rows)
    && rows.length >= 2
    && Number.isSafeInteger(seed)
    && Number.isSafeInteger(iterations)
    && iterations >= 1
    && iterations <= 100000;
}

function intervalByIncident(rows, metric, seed = 20261204, iterations = 2000) {
  if (!validBootstrapConfig(rows, seed, iterations)) return null;
  let state = seed >>> 0;
  const random = () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const values = [];
  for (let i = 0; i < iterations; i++) {
    const sample = Array.from({ length: rows.length }, () => rows[Math.floor(random() * rows.length)]);
    const value = countsFor(sample)[metric];
    if (typeof value === 'number' && Number.isFinite(value)) values.push(value);
  }
  if (!values.length) return null;
  values.sort((a, b) => a - b);
  return { method: 'incident-cluster percentile bootstrap', confidenceLevel: 0.95, lower: values[Math.floor(values.length * 0.025)], upper: values[Math.min(values.length - 1, Math.floor(values.length * 0.975))], iterations: values.length, requestedIterations: iterations };
}



function pairedDeltaInterval(rows, metric, seed = 20261204, iterations = 2000) {
  if (!validBootstrapConfig(rows, seed, iterations)) return null;
  let state = seed >>> 0;
  const random = () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const values = [];
  for (let i = 0; i < iterations; i++) {
    const sample = Array.from({ length: rows.length }, () => rows[Math.floor(random() * rows.length)]);
    const model = countsFor(sample)[metric];
    const baseline = countsFor(sample.map(row => ({ ...row, predicted: row.recencyPredicted })))[metric];
    // Undefined, null, and non-finite metrics are not valid bootstrap samples.
    // Keep model/baseline pairing intact by discarding the same sampled cluster
    // whenever either side cannot estimate the requested metric.
    if (Number.isFinite(model) && Number.isFinite(baseline)) values.push(model - baseline);
  }
  if (!values.length) return null;
  values.sort((a, b) => a - b);
  return { method: 'paired incident-cluster percentile bootstrap', comparison: 'TraceBack minus recency-only baseline', confidenceLevel: 0.95, lower: values[Math.floor(values.length * 0.025)], upper: values[Math.min(values.length - 1, Math.floor(values.length * 0.975))], iterations: values.length, requestedIterations: iterations };
}

function sourceTimestamp(input, lead) {
  const issue = input.issue || {};
  const find = (items, predicate, fields) => {
    const item = (Array.isArray(items) ? items : []).find(predicate);
    if (!item) return null;
    for (const field of fields) {
      if (!item[field]) continue;
      const timestamp = Date.parse(item[field]);
      if (Number.isFinite(timestamp)) return timestamp;
    }
    return null;
  };
  if (lead.sourceType === 'deployment') return find(input.teamworkGraph?.deployments, item => String(item.id || item.title || 'failed-deployment') === String(lead.sourceId), ['createdAt', 'updatedAt']);
  if (lead.sourceType === 'pullRequest') return find(input.teamworkGraph?.pullRequests, item => String(item.id || item.displayId || item.title || 'open-pull-request') === String(lead.sourceId), ['updatedAt', 'createdAt']);
  if (lead.sourceType === 'jiraChangelog') {
    const historyId = String(lead.sourceId).replace(/:(reopened|priority-escalation)$/, '');
    return find(issue.changelog?.histories, item => String(item.id || item.created || 'unknown-history') === historyId, ['created']);
  }
  if (lead.sourceType === 'jiraIssue') return find(input.relatedWorkItems, item => String(item.key || item.summary || 'related-issue') === String(lead.sourceId), ['updatedAt', 'createdAt']);
  if (lead.sourceType === 'goal') return find(input.teamworkGraph?.goals, item => String(item.id || item.key || item.name || 'archived-goal') === String(lead.sourceId), ['updatedAt', 'createdAt']);
  return null;
}

function recencyRank(input, predicted) {
  return predicted.slice().sort((a, b) => {
    const first = sourceTimestamp(input, a);
    const second = sourceTimestamp(input, b);
    if (first === null && second !== null) return 1;
    if (first !== null && second === null) return -1;
    if (first !== null && second !== null && first !== second) return second - first;
    return String(a.id).localeCompare(String(b.id));
  });
}

function nominalAgreement(pairs, field) {
  const left = [], right = [];
  for (const pair of pairs) {
    left.push(pair[0][field]);
    right.push(pair[1][field]);
  }
  if (!left.length) return { decisions: 0, observedAgreement: null, cohensKappa: null };
  let observed = 0;
  const categories = new Set(left.concat(right));
  const leftCounts = new Map(), rightCounts = new Map();
  for (let i = 0; i < left.length; i++) {
    if (left[i] === right[i]) observed++;
    leftCounts.set(left[i], (leftCounts.get(left[i]) || 0) + 1);
    rightCounts.set(right[i], (rightCounts.get(right[i]) || 0) + 1);
  }
  const po = observed / left.length;
  const pe = [...categories].reduce((sum, category) => sum + ((leftCounts.get(category) || 0) / left.length) * ((rightCounts.get(category) || 0) / right.length), 0);
  return { decisions: left.length, observedAgreement: po, cohensKappa: 1 - pe === 0 ? null : (po - pe) / (1 - pe) };
}

function annotatorAgreement(incidents) {
  const groups = new Map();
  for (const incident of incidents) {
    const annotations = incident.annotations;
    for (let i = 0; i < annotations.length; i++) {
      for (let j = i + 1; j < annotations.length; j++) {
        // Keep each pair's rater orientation stable across incidents. Without this,
        // input annotation order can flip the left/right marginals and distort Cohen's kappa.
        const [leftAnnotation, rightAnnotation] = [annotations[i], annotations[j]]
          .sort((a, b) => a.annotatorId < b.annotatorId ? -1 : a.annotatorId > b.annotatorId ? 1 : 0);
        const ids = [leftAnnotation.annotatorId, rightAnnotation.annotatorId];
        const key = ids.join('::');
        if (!groups.has(key)) groups.set(key, { annotators: ids, relevancePairs: [], priorityPairs: [] });
        const group = groups.get(key);
        const right = new Map(rightAnnotation.labels.map(label => [label.id, label]));
        for (const leftLabel of leftAnnotation.labels) {
          const rightLabel = right.get(leftLabel.id);
          group.relevancePairs.push([leftLabel, rightLabel]);
          if (leftLabel.relevance === 'relevant' && rightLabel.relevance === 'relevant') {
            group.priorityPairs.push([leftLabel, rightLabel]);
          }
        }
      }
    }
  }
  const byAnnotatorPair = [...groups.values()].map(group => ({
    annotators: group.annotators,
    relevance: nominalAgreement(group.relevancePairs, 'relevance'),
    priorityAmongMutuallyRelevant: nominalAgreement(group.priorityPairs, 'priority')
  }));
  return {
    method: 'Cohen kappa calculated separately for each stable annotator pair; priority agreement restricted to candidates both marked relevant',
    annotatorPairCount: byAnnotatorPair.length,
    byAnnotatorPair
  };
}

function evaluate(dataset, commit) {
  validateDataset(dataset, commit);
  const rows = dataset.incidents.map(incident => {
    const predicted = buildInvestigationLeads(incident.input).map(({ id, sourceType, sourceId, priority }) => ({ id, sourceType, sourceId, priority }));
    const annotatedIds = new Set(incident.annotations[0].labels.map(label => label.id));
    const unannotatedPredictions = predicted.filter(lead => !annotatedIds.has(lead.id)).map(lead => lead.id);
    if (unannotatedPredictions.length) fail('every predicted candidate must have independent and adjudicated labels for ' + incident.incidentId + ': ' + unannotatedPredictions.join(', '));
    return {
      incidentId: incident.incidentId,
      sourceAvailability: incident.sourceAvailability,
      expected: incident.expectedLeads,
      predicted,
      recencyPredicted: null
    };
  });
  rows.forEach((row, index) => { row.recencyPredicted = recencyRank(dataset.incidents[index].input, row.predicted); });
  const overall = countsFor(rows);
  const recencyBaseline = countsFor(rows.map(row => ({ ...row, predicted: row.recencyPredicted })));
  const byAvailability = Object.fromEntries(AVAILABILITY.map(state => {
    const group = rows.filter(row => row.sourceAvailability === state);
    return [state, group.length ? countsFor(group) : { incidents: 0, note: 'No incidents in this stratum; metric not estimable.' }];
  }));
  const sourceTypes = [...new Set(rows.flatMap(row => row.predicted.concat(row.expected).map(item => item.sourceType || String(item.id).split(':', 1)[0] || 'unknown')))].sort();
  const bySourceType = Object.fromEntries(sourceTypes.map(type => {
    const group = rows.map(row => ({
      ...row,
      predicted: row.predicted.filter(item => (item.sourceType || String(item.id).split(':', 1)[0] || 'unknown') === type),
      expected: row.expected.filter(item => (item.sourceType || String(item.id).split(':', 1)[0] || 'unknown') === type)
    }));
    return [type, countsFor(group)];
  }));
  return {
    benchmark: 'TraceBack held-out incident investigation leads',
    schemaVersion: 1,
    evaluatedCommitSha: commit,
    declaredSourceManifestSha256: dataset.metadata.sourceManifestSha256,
    sourceManifestDigestVerified: false,
    rubricVersion: dataset.metadata.rubricVersion,
    incidentCount: rows.length,
    overall,
    recencyOnlyBaseline: { ranking: 'newest source timestamp first; unknown timestamps last; stable ID tie-break', metrics: recencyBaseline },
    annotatorAgreement: annotatorAgreement(dataset.incidents),
    confidenceIntervals: {
      precision: intervalByIncident(rows, 'precision'),
      recall: intervalByIncident(rows, 'recall'),
      f1: intervalByIncident(rows, 'f1'),
      precisionAt1: intervalByIncident(rows, 'precisionAt1'),
      precisionAt3: intervalByIncident(rows, 'precisionAt3'),
      recallAt3: intervalByIncident(rows, 'recallAt3'),
      pairedDeltaF1: pairedDeltaInterval(rows, 'f1'),
      pairedDeltaPrecisionAt3: pairedDeltaInterval(rows, 'precisionAt3'),
      pairedDeltaRecallAt3: pairedDeltaInterval(rows, 'recallAt3')
    },
    bySourceType,
    byAvailability,
    limitations: [
      'This evaluator does not independently verify source authorization, provenance, annotation independence, or the truth of dataset metadata.',
      'sourceManifestSha256 is reported as a dataset-declared value only; this evaluator does not recompute or independently verify the source-manifest digest.',
      'The recency-only baseline reorders the same candidate set using source timestamps; it is not an independent candidate-generation system.',
      'Annotator agreement is calculated separately for each stable annotator pair; it is not a substitute for adjudication or a measure of annotator expertise.',
      'Results measure agreement with next-check annotations, not root-cause accuracy or causal attribution.'
    ]
  };
}

function main(argv) {
  const file = argv[2];
  const commit = argv[3];
  if (!file || !commit) fail('usage: node tools/evaluate-held-out-incidents.js <dataset.json> <40-character-commit-sha>');
  const dataset = JSON.parse(fs.readFileSync(file, 'utf8'));
  process.stdout.write(JSON.stringify(evaluate(dataset, commit), null, 2) + '\n');
}

if (require.main === module) {
  try { main(process.argv); } catch (error) {
    process.stderr.write(error.message + '\n');
    process.exitCode = 1;
  }
}

module.exports = { evaluate, validateDataset, countsFor, intervalByIncident, recencyRank, annotatorAgreement, nominalAgreement, pairedDeltaInterval };
