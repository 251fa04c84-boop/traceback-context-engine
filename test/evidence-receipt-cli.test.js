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
const { buildInvestigationResult } = require('../src/domain/investigation-result');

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

test('offline receipt verifier accepts and detects tampering in the exact Jira panel export envelope', () => {
  const investigation = buildInvestigationResult({
    issue: { key: 'PAY-EXPORT-1', summary: 'Synthetic panel export issue' },
    teamworkGraph: { status: 'empty', goals: [], deployments: [], pullRequests: [] },
    changelog: { status: 'empty', histories: [], total: 0, truncated: false },
    capturedAt: '2026-12-20T09:00:00.000Z'
  });
  const exported = {
    schemaVersion: 1,
    evidenceSnapshot: investigation.evidenceSnapshot,
    evidenceReceipt: investigation.evidenceReceipt
  };

  const valid = runVerifier(exported);
  assert.equal(valid.status, 0);
  assert.match(valid.stdout, /PASS: receipt is internally consistent/);
  assert.match(valid.stdout, /does not authenticate the source/);

  const tampered = structuredClone(exported);
  tampered.evidenceSnapshot.issue.summary = 'Tampered panel export issue';
  const rejected = runVerifier(tampered);
  assert.equal(rejected.status, 1);
  assert.match(rejected.stderr, /FAIL: receipt does not match/);
  assert.equal(exported.evidenceSnapshot.issue.summary, 'Synthetic panel export issue');
});

test('offline receipt verifier rejects missing or unsupported Jira panel export schema versions', () => {
  const investigation = buildInvestigationResult({
    issue: { key: 'PAY-EXPORT-VERSION-1', summary: 'Synthetic schema version issue' },
    teamworkGraph: { status: 'empty', goals: [], deployments: [], pullRequests: [] },
    changelog: { status: 'empty', histories: [], total: 0, truncated: false },
    capturedAt: '2026-12-20T09:00:00.000Z'
  });
  const exported = {
    schemaVersion: 1,
    evidenceSnapshot: investigation.evidenceSnapshot,
    evidenceReceipt: investigation.evidenceReceipt
  };

  for (const schemaVersion of [undefined, 0, 2, '1', null]) {
    const invalid = { ...exported };
    if (schemaVersion === undefined) delete invalid.schemaVersion;
    else invalid.schemaVersion = schemaVersion;
    const result = runVerifier(invalid);
    assert.equal(result.status, 2, `schemaVersion ${String(schemaVersion)} should be rejected`);
    assert.match(result.stderr, /INVALID: unsupported Jira panel export schemaVersion/);
  }
});

test('offline receipt verifier rejects extra fields and null panel export objects as invalid input', () => {
  const investigation = buildInvestigationResult({
    issue: { key: 'PAY-EXPORT-STRICT-1', summary: 'Synthetic strict envelope issue' },
    teamworkGraph: { status: 'empty', goals: [], deployments: [], pullRequests: [] },
    changelog: { status: 'empty', histories: [], total: 0, truncated: false },
    capturedAt: '2026-12-20T09:00:00.000Z'
  });
  const exported = {
    schemaVersion: 1,
    evidenceSnapshot: investigation.evidenceSnapshot,
    evidenceReceipt: investigation.evidenceReceipt
  };

  const extraField = runVerifier({ ...exported, unexpected: true });
  assert.equal(extraField.status, 2);
  assert.match(extraField.stderr, /INVALID: unexpected field/);

  const nullSnapshot = runVerifier({ ...exported, evidenceSnapshot: null });
  assert.equal(nullSnapshot.status, 2);
  assert.match(nullSnapshot.stderr, /INVALID: Jira panel export snapshot and receipt/);

  const nullReceipt = runVerifier({ ...exported, evidenceReceipt: null });
  assert.equal(nullReceipt.status, 2);
  assert.match(nullReceipt.stderr, /INVALID: Jira panel export snapshot and receipt/);
});

test('offline receipt verifier rejects partial or extended Jira panel envelope candidates', () => {
  const investigation = buildInvestigationResult({
    issue: { key: 'PAY-EXPORT-SHAPE-1', summary: 'Synthetic envelope shape issue' },
    teamworkGraph: { status: 'empty', goals: [], deployments: [], pullRequests: [] },
    changelog: { status: 'empty', histories: [], total: 0, truncated: false },
    capturedAt: '2026-12-20T09:00:00.000Z'
  });
  const exported = {
    schemaVersion: 1,
    evidenceSnapshot: investigation.evidenceSnapshot,
    evidenceReceipt: investigation.evidenceReceipt
  };

  const withTeamworkGraph = {
    ...exported,
    teamworkGraph: { status: 'empty', goals: [], deployments: [], pullRequests: [] }
  };
  const extended = runVerifier(withTeamworkGraph);
  assert.equal(extended.status, 2);
  assert.match(extended.stderr, /INVALID: unexpected field/);

  const missingSnapshot = { ...exported };
  delete missingSnapshot.evidenceSnapshot;
  const noSnapshot = runVerifier(missingSnapshot);
  assert.equal(noSnapshot.status, 2);
  assert.match(noSnapshot.stderr, /INVALID: Jira panel export snapshot and receipt/);

  const missingReceipt = { ...exported };
  delete missingReceipt.evidenceReceipt;
  const noReceipt = runVerifier(missingReceipt);
  assert.equal(noReceipt.status, 2);
  assert.match(noReceipt.stderr, /INVALID: Jira panel export snapshot and receipt/);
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

test('offline verifier accepts the exact shared investigation result returned to the Jira panel', () => {
  const { buildInvestigationResult } = require('../src/domain/investigation-result');
  const result = buildInvestigationResult({
    issue: {
      key: 'PAY-42',
      summary: 'Payment retry queue incident',
      description: 'Synthetic regression fixture',
      issueType: 'Bug',
      status: 'In Progress',
      priority: 'High',
      created: '2026-12-01T10:00:00.000Z',
      updated: '2026-12-01T11:00:00.000Z',
      projectKey: 'PAY',
      labels: ['payments'],
      components: ['Retry Engine'],
      relatedWorkItems: [{ key: 'PAY-41', summary: 'Earlier retry issue', status: 'Done', issueType: 'Bug', priority: 'Medium', relationship: 'relates to', url: '/browse/PAY-41' }]
    },
    teamworkGraph: {
      source: 'Atlassian Teamwork Graph',
      status: 'partial',
      warning: 'One category is unavailable.',
      truncatedCategories: [],
      goals: [],
      deployments: [{ id: 'deployment-1', title: 'Retry worker rollout', state: 'SUCCESSFUL', environment: 'Production', provider: 'Example', url: 'https://example.test/deployment/1', createdAt: '2026-12-01T09:30:00.000Z' }],
      pullRequests: []
    },
    changelog: {
      status: 'available',
      histories: [{ id: 'history-1', created: '2026-12-01T10:30:00.000Z', items: [{ field: 'status', from: 'Open', to: 'In Progress' }] }],
      total: 1,
      startAt: 0,
      maxResults: 50,
      truncated: false
    },
    relatedPastWork: {
      source: 'Jira related past work',
      status: 'available',
      items: [{
        key: 'PAY-40',
        summary: 'Payment retry handling',
        status: 'Done',
        issueType: 'Bug',
        priority: 'High',
        url: '/browse/PAY-40',
        relationship: 'related past work',
        factors: {
          textOverlap: { matchedTerms: ['payment', 'retry'], count: 2, issueTermCount: 2 },
          sharedLabels: ['payments'],
          sharedComponents: ['Retry Engine'],
          recency: { updatedAt: '2026-11-30T10:00:00.000Z', distanceMs: 86400000, description: 'Updated 1 day(s) before Jira issue creation' }
        }
      }],
      total: 1,
      truncated: false,
      warning: ''
    },
    capturedAt: '2026-12-02T08:00:00.000Z'
  });

  const verified = runVerifier(result);
  assert.equal(verified.status, 0);
  assert.match(verified.stdout, /PASS: receipt is internally consistent/);
  assert.match(verified.stdout, /does not authenticate the source/);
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
