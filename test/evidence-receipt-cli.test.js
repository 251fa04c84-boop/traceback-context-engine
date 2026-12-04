'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const {
  buildEvidenceReceipt,
  buildEvidenceSnapshot,
  canonicalJSON
} = require('../src/domain/evidence-receipt');

const verifierPath = path.join(__dirname, '..', 'tools', 'verify-evidence-receipt.js');

function payload() {
  const input = {
    issue: { key: 'PAY-1', summary: 'Synthetic validation issue' },
    teamworkGraph: {
      status: 'empty',
      goals: [],
      deployments: [],
      pullRequests: []
    },
    evidenceTimeline: {
      status: 'empty',
      events: [],
      eventCount: 0,
      truncated: false,
      coverage: {}
    }
  };
  return {
    snapshot: buildEvidenceSnapshot(input),
    receipt: buildEvidenceReceipt(input)
  };
}

function runVerifier(value) {
  return spawnSync(process.execPath, [verifierPath], {
    input: JSON.stringify(value),
    encoding: 'utf8',
    timeout: 5000
  });
}

test('offline receipt verifier accepts a matching normalized snapshot', () => {
  const result = runVerifier(payload());
  assert.equal(result.status, 0);
  assert.equal(result.signal, null);
  assert.match(result.stdout, /PASS: receipt is internally consistent/);
  assert.match(result.stdout, /does not authenticate the source/);
});

test('offline receipt verifier accepts a full Jira/Rovo investigation result shape', () => {
  const input = {
    issue: { key: 'PAY-2', summary: 'Synthetic investigation response' },
    teamworkGraph: { status: 'empty', goals: [], deployments: [], pullRequests: [] },
    evidenceTimeline: { status: 'empty', events: [], eventCount: 0, truncated: false, coverage: {} },
    relatedPastWork: {
      source: 'Jira related past work',
      status: 'partial',
      total: 30,
      truncated: true,
      warning: 'Results capped.',
      items: [{ key: 'PAY-3', summary: 'Related synthetic issue', factors: {
        textOverlap: { matchedTerms: ['retry'], count: 1, issueTermCount: 1 },
        sharedLabels: [], sharedComponents: [],
        recency: { updatedAt: null, distanceMs: null, description: 'Timing unknown' }
      } }]
    }
  };
  const result = runVerifier({
    ...input.issue,
    teamworkGraph: input.teamworkGraph,
    evidenceTimeline: input.evidenceTimeline,
    relatedPastWork: input.relatedPastWork,
    evidenceReceipt: buildEvidenceReceipt(input)
  });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /PASS: receipt is internally consistent/);
});

test('offline receipt verifier accepts a legacy full investigation result with a v3 receipt', () => {
  const issue = {
    key: 'PAY-LEGACY-1',
    summary: 'Legacy synthetic issue',
    relatedWorkItems: [],
    changelog: { status: 'empty', histories: [], total: 0, truncated: false }
  };
  const teamworkGraph = { status: 'empty', goals: [], deployments: [], pullRequests: [] };
  const evidenceTimeline = { status: 'empty', events: [], eventCount: 0, truncated: false, coverage: {} };
  const snapshot = buildEvidenceSnapshot({ issue, teamworkGraph, evidenceTimeline, schemaVersion: 2 });
  const receipt = {
    schemaVersion: 3,
    algorithm: 'SHA-256',
    evidenceDigest: createHash('sha256').update(canonicalJSON(snapshot), 'utf8').digest('hex'),
    capturedAt: '2026-12-02T08:00:00.000Z',
    issueKey: issue.key,
    sourceStates: {
      jiraIssue: 'available',
      jiraChangelog: 'empty',
      teamworkGraph: 'empty'
    },
    recordCounts: {
      relatedJiraIssues: 0,
      jiraChangelogHistories: 0,
      jiraChangelogTotal: 0,
      goals: 0,
      deployments: 0,
      pullRequests: 0,
      timelineEvents: 0
    },
    truncated: false,
    integrityNote: 'This SHA-256 fingerprint identifies the normalized evidence snapshot returned in this invocation. It is not a digital signature, immutable audit log, proof of source authenticity, or proof of causation.'
  };
  const metadata = {
    schemaVersion: receipt.schemaVersion,
    algorithm: receipt.algorithm,
    evidenceDigest: receipt.evidenceDigest,
    capturedAt: receipt.capturedAt,
    issueKey: receipt.issueKey,
    sourceStates: receipt.sourceStates,
    recordCounts: receipt.recordCounts,
    truncated: receipt.truncated,
    integrityNote: receipt.integrityNote
  };
  receipt.metadataDigest = createHash('sha256').update(canonicalJSON(metadata), 'utf8').digest('hex');

  const result = runVerifier({ ...issue, teamworkGraph, evidenceTimeline, evidenceReceipt: receipt });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /PASS: receipt is internally consistent/);
});

test('offline receipt verifier rejects a modified snapshot', () => {
  const value = payload();
  value.snapshot.issue.summary = 'Tampered issue summary';
  const result = runVerifier(value);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /FAIL: receipt does not match/);
});

test('offline receipt verifier rejects malformed input', () => {
  const result = spawnSync(process.execPath, [verifierPath], {
    input: '{not-json',
    encoding: 'utf8',
    timeout: 5000
  });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /INVALID: provide one JSON object/);
});
