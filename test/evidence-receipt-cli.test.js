'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const {
  buildEvidenceReceipt,
  buildEvidenceSnapshot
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
