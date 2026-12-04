'use strict';

const fs = require('node:fs');
const { buildInvestigationLeads } = require('../src/domain/investigation');

const PRIORITIES = ['high', 'medium', 'low'];
const AVAILABILITY = ['available', 'partial', 'empty', 'unavailable'];
const SHA = /^[a-f0-9]{40}$/;

function fail(message) {
  throw new Error('Held-out evaluation rejected: ' + message);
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
  for (const incident of dataset.incidents) {
    if (!incident || typeof incident.incidentId !== 'string' || !incident.incidentId.trim()) fail('incidentId is required');
    if (incidentIds.has(incident.incidentId)) fail('incidentId values must be unique; group evidence within an incident');
    incidentIds.add(incident.incidentId);
    if (!AVAILABILITY.includes(incident.sourceAvailability)) fail('invalid sourceAvailability for ' + incident.incidentId);
    if (!incident.input || typeof incident.input !== 'object') fail('input is required for ' + incident.incidentId);
    const expected = incident.expectedLeads;
    uniqueById(expected, 'expectedLeads for ' + incident.incidentId);
    if (typeof incident.annotationRubricVersion !== 'string' || incident.annotationRubricVersion !== meta.rubricVersion) fail('annotation rubric mismatch for ' + incident.incidentId);
    if (!Array.isArray(incident.annotatorIds) || incident.annotatorIds.length < 2 || new Set(incident.annotatorIds).size < 2) fail('two distinct annotator IDs are required for ' + incident.incidentId);
    if (incident.adjudicated !== true) fail('each incident must be adjudicated');
  }
  return dataset;
}

function countsFor(rows) {
  let tp = 0, fp = 0, fn = 0, priorityMismatches = 0, falseHigh = 0;
  const confusion = Object.fromEntries(PRIORITIES.map(p => [p, Object.fromEntries(PRIORITIES.map(q => [q, 0]))]));
  let predictedHigh = 0;
  let highNotExpected = 0;
  let at1 = 0, at3 = 0, recall3 = 0, relevantInTop3 = 0;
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
    const topIds = new Set(top.map(x => x.id));
    const relevant = top.filter(x => expectedIds.has(x.id)).length;
    at1 += row.predicted[0] && expectedIds.has(row.predicted[0].id) ? 1 : 0;
    at3 += relevant;
    relevantInTop3 += relevant;
    recall3 += expectedIds.size ? relevant / expectedIds.size : 1;
  }
  const precision = tp + fp ? tp / (tp + fp) : 0;
  const recall = tp + fn ? tp / (tp + fn) : 0;
  const f1 = precision + recall ? 2 * precision * recall / (precision + recall) : 0;
  const n = rows.length;
  return {
    incidents: n, truePositives: tp, falsePositives: fp, falseNegatives: fn, priorityMismatches,
    precision, recall, f1,
    precisionAt1: at1 / n, precisionAt3: at3 / (3 * n), recallAt3: recall3 / n,
    falseHighRate: predictedHigh ? highNotExpected / predictedHigh : 0,
    priorityConfusion: confusion,
    predictedHighCount: predictedHigh,
    falseHighCount: highNotExpected
  };
}

function intervalByIncident(rows, metric, seed = 20261204, iterations = 2000) {
  if (rows.length < 2) return null;
  let state = seed >>> 0;
  const random = () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const values = [];
  for (let i = 0; i < iterations; i++) {
    const sample = Array.from({ length: rows.length }, () => rows[Math.floor(random() * rows.length)]);
    values.push(countsFor(sample)[metric]);
  }
  values.sort((a, b) => a - b);
  return { method: 'incident-cluster percentile bootstrap', confidenceLevel: 0.95, lower: values[Math.floor(iterations * 0.025)], upper: values[Math.min(iterations - 1, Math.floor(iterations * 0.975))], iterations };
}

function evaluate(dataset, commit) {
  validateDataset(dataset, commit);
  const rows = dataset.incidents.map(incident => ({
    incidentId: incident.incidentId,
    sourceAvailability: incident.sourceAvailability,
    expected: incident.expectedLeads,
    predicted: buildInvestigationLeads(incident.input).map(({ id, sourceType, priority }) => ({ id, sourceType, priority }))
  }));
  const overall = countsFor(rows);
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
    datasetDigest: dataset.metadata.sourceManifestSha256,
    rubricVersion: dataset.metadata.rubricVersion,
    incidentCount: rows.length,
    overall,
    confidenceIntervals: {
      precision: intervalByIncident(rows, 'precision'),
      recall: intervalByIncident(rows, 'recall'),
      f1: intervalByIncident(rows, 'f1'),
      precisionAt1: intervalByIncident(rows, 'precisionAt1'),
      precisionAt3: intervalByIncident(rows, 'precisionAt3'),
      recallAt3: intervalByIncident(rows, 'recallAt3')
    },
    bySourceType,
    byAvailability,
    limitations: [
      'This evaluator does not independently verify source authorization, provenance, annotation independence, or the truth of dataset metadata.',
      'The supplied source-manifest digest is an integrity reference, not proof of origin or authenticity.',
      'A recency-only baseline and annotator agreement statistic are not computed by this version; report them separately before claiming protocol-complete evaluation.',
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

module.exports = { evaluate, validateDataset, countsFor, intervalByIncident };
