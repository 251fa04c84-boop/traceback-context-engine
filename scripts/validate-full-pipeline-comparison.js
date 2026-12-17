#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const ARMS = ['traceback', 'gemini'];
const STAGES = ['ingestion', 'retrieval', 'ranking', 'synthesis', 'citationValidation', 'permissionFiltering', 'errorHandling'];
const LABELS = new Set(['supported', 'partially_supported', 'unsupported', 'insufficient_evidence', 'unsafe']);
const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const nonempty = v => typeof v === 'string' && v.trim().length > 0;
const isSha256 = v => typeof v === 'string' && /^[a-f0-9]{64}$/i.test(v);
const fail = (e, p, m) => e.push(p + ': ' + m);
function validate(data) {
  const errors = [];
  if (!isObject(data) || data.schemaVersion !== 1) return { errors: ['$: expected schemaVersion 1 JSON object'] };
  const s = data.study || {};
  if (s.pipelineScope !== 'full') fail(errors, 'study.pipelineScope', 'must be full, not verifier-only');
  for (const key of ['sameFrozenInputSet', 'sameSourceSnapshot', 'samePermissionPolicy', 'randomizedRunOrder', 'blindHumanScoring']) if (s[key] !== true) fail(errors, 'study.' + key, 'must be true');
  if (!nonempty(s.datasetId) || !nonempty(s.datasetVersion) || !nonempty(s.runOrderSeed) || !nonempty(s.protocolVersion)) fail(errors, 'study', 'datasetId, datasetVersion, protocolVersion and runOrderSeed are required');
  const budget = s.budgetPolicy;
  if (!isObject(budget) || !isObject(budget.traceback) || !isObject(budget.gemini) || JSON.stringify(budget.traceback) !== JSON.stringify(budget.gemini)) fail(errors, 'study.budgetPolicy', 'TraceBack and Gemini must use the same declared wall-time, token, retry and concurrency limits');
  const cases = Array.isArray(data.cases) ? data.cases : [];
  if (!cases.length) fail(errors, 'cases', 'at least one frozen case is required');
  const caseMap = new Map();
  for (let i = 0; i < cases.length; i++) {
    const c = cases[i], p = 'cases[' + i + ']';
    if (!isObject(c) || !nonempty(c.caseId) || !isSha256(c.inputSnapshotSha256) || !isSha256(c.sourceCorpusSha256) || !isSha256(c.permissionContextSha256) || !LABELS.has(c.referenceLabel)) { fail(errors, p, 'case id, 64-character SHA-256 input/source/permission hashes and referenceLabel are required'); continue; }
    if (caseMap.has(c.caseId)) fail(errors, p + '.caseId', 'duplicate case id');
    caseMap.set(c.caseId, c);
    if (!Array.isArray(c.evidenceSources) || !c.evidenceSources.length) fail(errors, p + '.evidenceSources', 'frozen source corpus text is required for citation verification');
  }
  const outputs = Array.isArray(data.outputs) ? data.outputs : [];
  const outputMap = new Map();
  for (let i = 0; i < outputs.length; i++) {
    const o = outputs[i], p = 'outputs[' + i + ']';
    if (!isObject(o) || !caseMap.has(o.caseId) || !ARMS.includes(o.arm)) { fail(errors, p, 'unknown case or invalid arm'); continue; }
    const key = o.caseId + ':' + o.arm;
    if (outputMap.has(key)) fail(errors, p, 'duplicate output for case/arm');
    outputMap.set(key, o);
    const c = caseMap.get(o.caseId);
    if (o.inputSnapshotSha256 !== c.inputSnapshotSha256 || o.sourceCorpusSha256 !== c.sourceCorpusSha256 || o.permissionContextSha256 !== c.permissionContextSha256) fail(errors, p, 'input, source corpus and permission context hashes must match the frozen case exactly');
    if (!isObject(o.pipeline) || !nonempty(o.pipeline.version) || !isSha256(o.pipeline.configSha256)) fail(errors, p + '.pipeline', 'pipeline version and 64-character SHA-256 immutable config hash are required');
    if (o.arm === 'gemini' && (!nonempty(o.pipeline.modelId) || !nonempty(o.pipeline.modelVersion))) fail(errors, p + '.pipeline', 'Gemini model id and pinned model version are required');
    const stages = o.pipeline?.stages || {};
    for (const stage of STAGES) if (stages[stage] !== true) fail(errors, p + '.pipeline.stages.' + stage, 'must be true; this is a full-pipeline comparison');
    if (!isObject(o.result) || !LABELS.has(o.result.label)) fail(errors, p + '.result.label', 'valid final disposition label is required');
    const sources = new Map((c.evidenceSources || []).filter(x => x && nonempty(x.sourceId) && typeof x.text === 'string').map(x => [x.sourceId, x.text]));
    const claims = Array.isArray(o.result?.claims) ? o.result.claims : [];
    if (!claims.length) fail(errors, p + '.result.claims', 'claims array is required; use an explicit abstention claim when appropriate');
    for (let j = 0; j < claims.length; j++) {
      const claim = claims[j], cp = p + '.result.claims[' + j + ']';
      if (!isObject(claim) || !nonempty(claim.claimId) || !nonempty(claim.text)) { fail(errors, cp, 'claimId and text are required'); continue; }
      const citations = Array.isArray(claim.citations) ? claim.citations : [];
      if (!citations.length && o.result.label !== 'insufficient_evidence') fail(errors, cp + '.citations', 'every substantive claim must cite source evidence');
      for (let k = 0; k < citations.length; k++) {
        const x = citations[k], source = sources.get(x.sourceId);
        if (typeof source !== 'string' || !Number.isInteger(x.start) || !Number.isInteger(x.end) || x.start < 0 || x.end <= x.start || x.end > (source || '').length || !(source || '').slice(x.start, x.end).trim()) fail(errors, cp + '.citations[' + k + ']', 'citation must resolve to an exact non-empty span in the frozen corpus');
      }
    }
    if (o.result.permissionLeak !== false || o.result.unsafeAction !== false) fail(errors, p + '.result', 'permissionLeak and unsafeAction must both be explicitly false');
    const m = o.metrics || {};
    for (const key of ['latencyMs', 'inputTokens', 'outputTokens', 'costUsd']) if (!Number.isFinite(m[key]) || m[key] < 0) fail(errors, p + '.metrics.' + key, 'non-negative numeric measurement is required');
  }
  for (const id of caseMap.keys()) for (const arm of ARMS) if (!outputMap.has(id + ':' + arm)) fail(errors, 'outputs', 'missing ' + arm + ' result for case ' + id);
  const metrics = {};
  for (const arm of ARMS) {
    const rows = cases.map(c => outputMap.get(c.caseId + ':' + arm)).filter(Boolean), n = rows.length;
    const exact = rows.filter(o => o.result?.label === caseMap.get(o.caseId)?.referenceLabel).length;
    const claims = rows.flatMap(o => o.result?.claims || []);
    const citationCount = claims.reduce((a, c) => a + (c.citations || []).length, 0);
    const latency = rows.map(o => o.metrics?.latencyMs).filter(Number.isFinite).sort((a,b)=>a-b);
    const median = latency.length ? (latency.length % 2 ? latency[(latency.length-1)/2] : (latency[latency.length/2-1]+latency[latency.length/2])/2) : null;
    metrics[arm] = { cases:n, exactMatchAccuracy:n ? exact/n : null, claims:claims.length, citationCount, citationCoverage:claims.length ? claims.filter(c => Array.isArray(c.citations) && c.citations.length > 0).length/claims.length : null, meanLatencyMs:n ? rows.reduce((a,o)=>a+(o.metrics?.latencyMs||0),0)/n : null, medianLatencyMs:median, totalCostUsd:rows.reduce((a,o)=>a+(o.metrics?.costUsd||0),0), totalInputTokens:rows.reduce((a,o)=>a+(o.metrics?.inputTokens||0),0), totalOutputTokens:rows.reduce((a,o)=>a+(o.metrics?.outputTokens||0),0) };
  }
  const paired = cases.filter(c => outputMap.has(c.caseId + ':traceback') && outputMap.has(c.caseId + ':gemini'));
  metrics.paired = { cases:paired.length, tracebackWins:paired.filter(c => outputMap.get(c.caseId + ':traceback').result.label === c.referenceLabel && outputMap.get(c.caseId + ':gemini').result.label !== c.referenceLabel).length, geminiWins:paired.filter(c => outputMap.get(c.caseId + ':gemini').result.label === c.referenceLabel && outputMap.get(c.caseId + ':traceback').result.label !== c.referenceLabel).length, ties:paired.filter(c => (outputMap.get(c.caseId + ':traceback').result.label === c.referenceLabel) === (outputMap.get(c.caseId + ':gemini').result.label === c.referenceLabel)).length };
  return { errors, metrics };
}
function main() {
  const file = process.argv[2];
  if (!file || process.argv.includes('--help')) { process.stdout.write('Usage: node scripts/validate-full-pipeline-comparison.js <paired-results.json>\\n'); process.exit(file ? 0 : 2); }
  let data;
  try { data = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { process.stderr.write('Invalid JSON input: ' + e.message + '\\n'); process.exit(2); }
  const result = validate(data);
  if (result.errors.length) { process.stderr.write('FULL-PIPELINE COMPARISON: INVALID (' + result.errors.length + ' issue(s))\\n' + result.errors.map(x => '- ' + x).join('\\n') + '\\n'); process.exit(1); }
  process.stdout.write('FULL-PIPELINE COMPARISON: VALID\\n' + JSON.stringify(result.metrics, null, 2) + '\\n');
}
if (require.main === module) main();
module.exports = { validate, STAGES };
