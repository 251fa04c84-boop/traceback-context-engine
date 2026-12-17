'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { buildEvidenceReceipt, buildEvidenceSnapshot, canonicalJSON, verifyEvidenceReceipt } = require('../src/domain/evidence-receipt');

function fixture(overrides = {}) {
  return {
    issue: {
      key: 'PAY-123',
      summary: 'Checkout failures',
      status: 'In Progress',
      created: '2026-12-01T10:00:00Z',
      relatedWorkItems: [
        { key: 'PAY-125', summary: 'Retry queue', status: 'Open', url: '/browse/PAY-125' },
        { key: 'PAY-124', summary: 'Payment timeout', status: 'Done', url: '/browse/PAY-124' }
      ]
    },
    teamworkGraph: {
      source: 'Atlassian Teamwork Graph',
      status: 'partial',
      warning: 'Pull request pages were truncated.',
      truncatedCategories: ['pullRequests'],
      goals: [{ id: 'goal-1', name: 'Checkout reliability', updatedAt: '2026-12-01T11:00:00Z' }],
      deployments: [{ id: 'dep-1', title: 'Production rollout', state: 'FAILED', createdAt: '2026-12-01T09:00:00Z' }],
      pullRequests: [{ id: 'pr-1', title: 'Retry payment', status: 'MERGED', createdAt: '2026-12-01T09:30:00Z' }]
    },
    relatedPastWork: {
      source: 'Jira related past work',
      status: 'partial',
      total: 30,
      truncated: true,
      warning: 'Jira search results were capped at 25 issues.',
      items: [{
        key: 'PAY-126',
        summary: 'Retry queue investigation',
        status: 'Open',
        issueType: 'Bug',
        priority: 'High',
        createdAt: '2026-11-29T09:00:00Z',
        updatedAt: '2026-12-01T09:00:00Z',
        url: '/browse/PAY-126',
        relationship: 'related past work',
        factors: {
          textOverlap: { matchedTerms: ['checkout', 'retry'], count: 2, issueTermCount: 3 },
          sharedLabels: ['payments'],
          sharedComponents: ['checkout'],
          recency: { updatedAt: '2026-12-01T09:00:00.000Z', distanceMs: 3600000, description: 'Updated 0 day(s) before Jira issue creation' }
        }
      }]
    },
    evidenceTimeline: {
      status: 'partial',
      incidentTimestamp: '2026-12-01T10:00:00.000Z',
      events: [{ id: 'deployment:dep-1:created', sourceType: 'deployment', sourceId: 'dep-1', timestamp: '2026-12-01T09:00:00.000Z', title: 'Deployment recorded' }],
      eventCount: 1,
      truncated: false,
      coverage: { deployments: { status: 'partial', records: 1, timestampedRecords: 1 } }
    },
    capturedAt: '2026-12-02T07:00:00Z',
    ...overrides
  };
}

test('creates a 64-character SHA-256 fingerprint with source states and record counts', () => {
  const result = buildEvidenceReceipt(fixture());
  assert.match(result.evidenceDigest, /^[a-f0-9]{64}$/);
  assert.equal(result.algorithm, 'SHA-256');
  assert.equal(result.sourceStates.jiraIssue, 'available');
  assert.equal(result.sourceStates.jiraChangelog, 'unavailable');
  assert.equal(result.sourceStates.teamworkGraph, 'partial');
  assert.equal(result.sourceStates.relatedPastWork, 'partial');
  assert.equal(result.schemaVersion, 4);
  assert.deepEqual(result.recordCounts, {
    relatedJiraIssues: 2,
    relatedPastWorkMatches: 1,
    relatedPastWorkTotal: 30,
    goals: 1,
    deployments: 1,
    pullRequests: 1,
    timelineEvents: 1,
    jiraChangelogHistories: 0,
    jiraChangelogTotal: 0
  });
  assert.equal(result.truncated, true);
  assert.equal(result.capturedAt, '2026-12-02T07:00:00.000Z');
  assert.match(result.integrityNote, /not a digital signature/i);
});

test('fingerprint is stable across object key order and record retrieval order', () => {
  const one = fixture();
  const two = fixture({
    issue: {
      relatedWorkItems: [...one.issue.relatedWorkItems].reverse(),
      created: one.issue.created,
      status: one.issue.status,
      summary: one.issue.summary,
      key: one.issue.key
    },
    teamworkGraph: {
      ...one.teamworkGraph,
      deployments: [...one.teamworkGraph.deployments].reverse(),
      goals: [...one.teamworkGraph.goals].reverse(),
      pullRequests: [...one.teamworkGraph.pullRequests].reverse()
    }
  });
  assert.equal(
    buildEvidenceReceipt(one).evidenceDigest,
    buildEvidenceReceipt(two).evidenceDigest
  );
});

test('fingerprint changes when evidence content or source completeness changes', () => {
  const original = buildEvidenceReceipt(fixture()).evidenceDigest;
  const changedEvidence = buildEvidenceReceipt(fixture({
    issue: { ...fixture().issue, summary: 'Different incident summary' }
  })).evidenceDigest;
  const changedState = buildEvidenceReceipt(fixture({
    teamworkGraph: { ...fixture().teamworkGraph, status: 'unavailable' }
  })).evidenceDigest;
  assert.notEqual(original, changedEvidence);
  assert.notEqual(original, changedState);
});

test('capture time does not alter the evidence fingerprint', () => {
  const first = buildEvidenceReceipt(fixture({ capturedAt: '2026-12-02T07:00:00Z' }));
  const second = buildEvidenceReceipt(fixture({ capturedAt: '2026-12-02T08:00:00Z' }));
  assert.equal(first.evidenceDigest, second.evidenceDigest);
  assert.notEqual(first.capturedAt, second.capturedAt);
});

test('snapshot allowlist excludes unknown fields and canonical JSON sorts nested keys', () => {
  const input = fixture({
    issue: { ...fixture().issue, accessToken: 'must-not-enter-snapshot' },
    teamworkGraph: { ...fixture().teamworkGraph, secret: 'must-not-enter-snapshot' }
  });
  const snapshot = buildEvidenceSnapshot(input);
  const serialized = canonicalJSON(snapshot);
  assert.equal(serialized.includes('must-not-enter-snapshot'), false);
  assert.equal(serialized.includes('accessToken'), false);
  assert.equal(serialized.includes('secret'), false);
});

test('invalid capture timestamps are represented as unknown, not fabricated', () => {
  const result = buildEvidenceReceipt(fixture({ capturedAt: 'not-a-time' }));
  assert.equal(result.capturedAt, null);
});



test('receipt snapshot preserves malformed Jira changelog counts and timeline coverage', () => {
  const input = fixture({
    issue: {
      ...fixture().issue,
      changelog: {
        status: 'partial',
        total: 10,
        startAt: 5,
        maxResults: 5,
        truncated: true,
        malformedRecords: 2,
        histories: [{ id: 'history-1', created: '2026-12-01T09:00:00Z', items: [] }]
      }
    },
    evidenceTimeline: {
      ...fixture().evidenceTimeline,
      coverage: {
        jiraChangelog: {
          status: 'partial',
          records: 10,
          timestampedEvents: 1,
          unobservedRecords: 3,
          malformedRecords: 2,
          truncated: true
        }
      }
    }
  });
  const snapshot = buildEvidenceSnapshot(input);
  assert.equal(snapshot.jiraChangelog.malformedRecords, 2);
  assert.equal(snapshot.timeline.coverage.jiraChangelog.malformedRecords, 2);
  assert.equal(verifyEvidenceReceipt(snapshot, buildEvidenceReceipt(input)), true);
  const changed = fixture({
    ...input,
    issue: { ...input.issue, changelog: { ...input.issue.changelog, malformedRecords: 1 } }
  });
  assert.notEqual(buildEvidenceReceipt(input).evidenceDigest, buildEvidenceReceipt(changed).evidenceDigest);
});

test('fingerprint is independent of event order and duplicate-identity record order', () => {
  const original = fixture();
  const duplicateRecords = [
    { id: 'dep-duplicate', title: 'Zulu deployment', state: 'FAILED' },
    { id: 'dep-duplicate', title: 'Alpha deployment', state: 'SUCCESSFUL' }
  ];
  original.teamworkGraph.deployments.push(...duplicateRecords);
  original.evidenceTimeline.events.push(
    { id: 'event-z', timestamp: '2026-12-01T09:00:00.000Z', sourceType: 'deployment', sourceId: 'dep-z', title: 'Z' },
    { id: 'event-a', timestamp: '2026-12-01T09:00:00.000Z', sourceType: 'deployment', sourceId: 'dep-a', title: 'A' }
  );
  const reordered = fixture();
  reordered.teamworkGraph.deployments.push(...duplicateRecords.slice().reverse());
  reordered.evidenceTimeline.events = original.evidenceTimeline.events.slice().reverse();
  assert.equal(
    buildEvidenceReceipt(original).evidenceDigest,
    buildEvidenceReceipt(reordered).evidenceDigest
  );
});

test('coverage fingerprint allowlist excludes arbitrary nested metadata and invalid counters', () => {
  const input = fixture({
    evidenceTimeline: {
      ...fixture().evidenceTimeline,
      coverage: {
        deployments: {
          status: 'partial',
          records: 3,
          timestampedRecords: 2,
          untimedRecords: 0,
          unobservedRecords: 1,
          malformedRecords: 2,
          secret: 'must-not-enter-digest',
          nested: { accessToken: 'must-not-enter-digest' }
        },
        arbitrarySource: { records: 999, secret: 'must-not-enter-digest' },
        goals: { status: 'unknown', records: -1, timestampedRecords: 1.5 }
      }
    }
  });
  const snapshot = buildEvidenceSnapshot(input);
  const serialized = canonicalJSON(snapshot);
  assert.equal(serialized.includes('must-not-enter-digest'), false);
  assert.equal(serialized.includes('arbitrarySource'), false);
  assert.deepEqual(snapshot.timeline.coverage, {
    deployments: { status: 'partial', records: 3, timestampedRecords: 2, untimedRecords: 0, unobservedRecords: 1, malformedRecords: 2 },
    goals: {}
  });
});


test('fingerprints only normalized Jira changelog fields and records its coverage state', () => {
  const issue = {
    ...fixture().issue,
    changelog: {
      status: 'partial',
      total: 60,
      startAt: 0,
      maxResults: 50,
      truncated: true,
      histories: [{
        id: '1001',
        created: '2026-12-01T09:30:00Z',
        author: { displayName: 'Private name', accountId: 'private-account' },
        items: [
          { field: 'status', from: '1', to: '3', fromString: 'Open', toString: 'In Progress', secret: 'drop' }
        ]
      }]
    }
  };
  const snapshot = buildEvidenceSnapshot({ ...fixture(), issue });
  const serialized = canonicalJSON(snapshot);
  assert.equal(snapshot.schemaVersion, 3);
  assert.equal(snapshot.jiraChangelog.status, 'partial');
  assert.equal(snapshot.jiraChangelog.histories[0].items[0].field, 'status');
  assert.equal(serialized.includes('Private name'), false);
  assert.equal(serialized.includes('private-account'), false);
  assert.equal(serialized.includes('secret'), false);
  const receipt = buildEvidenceReceipt({ ...fixture(), issue });
  assert.equal(receipt.sourceStates.jiraChangelog, 'partial');
  assert.equal(receipt.recordCounts.jiraChangelogHistories, 1);
  assert.equal(receipt.recordCounts.jiraChangelogTotal, 60);
  assert.equal(receipt.truncated, true);
});


test('canonicalizes Jira changelog history and field-item order while preserving evidence changes', () => {
  const histories = [
    { id: '1002', created: '2026-12-01T10:00:00Z', items: [
      { field: 'priority', from: 'Low', to: 'High' },
      { field: 'status', from: 'Open', to: 'In Progress' }
    ] },
    { id: '1001', created: '2026-12-01T09:00:00Z', items: [
      { field: 'resolution', from: '', to: 'Fixed' }
    ] }
  ];
  const one = fixture({
    issue: {
      ...fixture().issue,
      changelog: { status: 'available', total: 2, startAt: 0, maxResults: 50, truncated: false, histories }
    }
  });
  const two = fixture({
    issue: {
      ...fixture().issue,
      changelog: {
        status: 'available',
        total: 2,
        startAt: 0,
        maxResults: 50,
        truncated: false,
        histories: histories.slice().reverse().map((history) => ({
          ...history,
          items: history.items.slice().reverse()
        }))
      }
    }
  });
  assert.equal(buildEvidenceReceipt(one).evidenceDigest, buildEvidenceReceipt(two).evidenceDigest);

  const changed = fixture({
    issue: {
      ...fixture().issue,
      changelog: {
        ...one.issue.changelog,
        histories: [
          { ...histories[0], items: [{ field: 'status', from: 'Open', to: 'Done' }] },
          histories[1]
        ]
      }
    }
  });
  assert.notEqual(buildEvidenceReceipt(one).evidenceDigest, buildEvidenceReceipt(changed).evidenceDigest);
});


test('receipt preserves bounded IDF ranking evidence and rejects invalid score values', () => {
  const input = fixture({
    relatedPastWork: {
      ...fixture().relatedPastWork,
      items: fixture().relatedPastWork.items.map((item) => ({
        ...item,
        factors: {
          ...item.factors,
          textOverlap: {
            ...item.factors.textOverlap,
            weightedScore: 0.73129,
            weighting: 'inverse-document-frequency',
            scoreMeaning: 'attacker-controlled text'
          }
        }
      }))
    }
  });
  const snapshot = buildEvidenceSnapshot(input);
  const overlap = snapshot.relatedPastWork.items[0].factors.textOverlap;
  assert.equal(overlap.weightedScore, 0.7313);
  assert.equal(overlap.weighting, 'inverse-document-frequency');
  assert.equal(overlap.scoreMeaning, 'Relative ranking signal only; not a probability or confidence estimate.');
  const originalDigest = buildEvidenceReceipt(input).evidenceDigest;
  const changedScore = {
    ...input,
    relatedPastWork: {
      ...input.relatedPastWork,
      items: input.relatedPastWork.items.map((item) => ({
        ...item,
        factors: {
          ...item.factors,
          textOverlap: { ...item.factors.textOverlap, weightedScore: 0.9 }
        }
      }))
    }
  };
  assert.notEqual(originalDigest, buildEvidenceReceipt(changedScore).evidenceDigest);

  const invalid = buildEvidenceSnapshot({
    ...input,
    relatedPastWork: {
      ...input.relatedPastWork,
      items: input.relatedPastWork.items.map((item) => ({
        ...item,
        factors: {
          ...item.factors,
          textOverlap: { ...item.factors.textOverlap, weightedScore: 0.5, weighting: 'custom' }
        }
      }))
    }
  });
  assert.equal('weightedScore' in invalid.relatedPastWork.items[0].factors.textOverlap, false);
  assert.equal('weighting' in invalid.relatedPastWork.items[0].factors.textOverlap, false);
});

test('related-past-work content, ranking factors and partial status are fingerprinted', () => {
  const original = fixture();
  const digest = buildEvidenceReceipt(original).evidenceDigest;
  const changedFactor = fixture({
    relatedPastWork: {
      ...original.relatedPastWork,
      items: original.relatedPastWork.items.map((item) => ({
        ...item,
        factors: { ...item.factors, sharedLabels: ['payments', 'retry'] }
      }))
    }
  });
  const changedCoverage = fixture({
    relatedPastWork: { ...original.relatedPastWork, status: 'unavailable', items: [], total: 0, truncated: false }
  });
  assert.notEqual(digest, buildEvidenceReceipt(changedFactor).evidenceDigest);
  assert.notEqual(digest, buildEvidenceReceipt(changedCoverage).evidenceDigest);
});

test('related-past-work ordering does not alter the evidence fingerprint', () => {
  const one = fixture();
  const two = fixture({
    relatedPastWork: {
      ...one.relatedPastWork,
      items: [...one.relatedPastWork.items].reverse()
    }
  });
  assert.equal(buildEvidenceReceipt(one).evidenceDigest, buildEvidenceReceipt(two).evidenceDigest);
});

test('related-past-work factor arrays are canonicalized before the five-value cap', () => {
  const one = fixture();
  const item = one.relatedPastWork.items[0];
  item.factors.textOverlap.matchedTerms = ['zeta', 'alpha', 'theta', 'beta', 'eta', 'gamma'];
  item.factors.sharedLabels = ['zeta', 'alpha', 'theta', 'beta', 'eta', 'gamma'];
  item.factors.sharedComponents = ['zeta', 'alpha', 'theta', 'beta', 'eta', 'gamma'];

  const two = fixture();
  const reordered = two.relatedPastWork.items[0];
  reordered.factors.textOverlap.matchedTerms = [...item.factors.textOverlap.matchedTerms].reverse();
  reordered.factors.sharedLabels = [...item.factors.sharedLabels].reverse();
  reordered.factors.sharedComponents = [...item.factors.sharedComponents].reverse();

  assert.equal(buildEvidenceReceipt(one).evidenceDigest, buildEvidenceReceipt(two).evidenceDigest);
});

test('receipt derives overlap counts from unique retained evidence terms', () => {
  const input = fixture();
  const overlap = input.relatedPastWork.items[0].factors.textOverlap;
  overlap.matchedTerms = ['payment', 'retry', 'payment', '', 42, 'queue'];
  overlap.count = 999;
  overlap.issueTermCount = 1;

  const normalized = buildEvidenceSnapshot(input).relatedPastWork.items[0].factors.textOverlap;
  assert.deepEqual(normalized.matchedTerms, ['payment', 'queue', 'retry']);
  assert.equal(normalized.count, 3);
  assert.equal(normalized.issueTermCount, 3);

  overlap.issueTermCount = 999;
  const capped = buildEvidenceSnapshot(input).relatedPastWork.items[0].factors.textOverlap;
  assert.equal(capped.issueTermCount, 12);
});

test('receipt canonicalizes related-work terms and shared metadata', () => {
  const input = fixture();
  const item = input.relatedPastWork.items[0];
  item.factors.textOverlap.matchedTerms = [
    ' Payment ', 'payment', 'RETRY', 're try', 'x', 'queue', 'Café'
  ];
  item.factors.sharedLabels = [' payments ', 'payments', '', 'incident'];
  item.factors.sharedComponents = [' Retry Engine ', 'Retry Engine', ''];
  const normalized = buildEvidenceSnapshot(input).relatedPastWork.items[0].factors;
  assert.deepEqual(normalized.textOverlap.matchedTerms, ['café', 'payment', 'queue', 'retry']);
  assert.equal(normalized.textOverlap.count, 4);
  assert.deepEqual(normalized.sharedLabels, ['incident', 'payments']);
  assert.deepEqual(normalized.sharedComponents, ['Retry Engine']);
});

test('receipt preserves all twelve bounded related-work text matches and fingerprints them', () => {
  const matchedTerms = [
    'alpha', 'bravo', 'charlie', 'delta', 'echo', 'foxtrot',
    'golf', 'hotel', 'india', 'juliet', 'kilo', 'lima'
  ];
  const input = fixture({
    relatedPastWork: {
      ...fixture().relatedPastWork,
      items: fixture().relatedPastWork.items.map((item) => ({
        ...item,
        factors: {
          ...item.factors,
          textOverlap: { matchedTerms, count: matchedTerms.length, issueTermCount: matchedTerms.length }
        }
      }))
    }
  });
  const snapshot = buildEvidenceSnapshot(input);
  const receipt = buildEvidenceReceipt(input);
  assert.deepEqual(snapshot.relatedPastWork.items[0].factors.textOverlap.matchedTerms, matchedTerms.slice().sort());
  assert.equal(snapshot.relatedPastWork.items[0].factors.textOverlap.count, 12);
  assert.equal(verifyEvidenceReceipt(snapshot, receipt), true);

  const changed = structuredClone(snapshot);
  changed.relatedPastWork.items[0].factors.textOverlap.matchedTerms[11] = 'zulu';
  assert.equal(verifyEvidenceReceipt(changed, receipt), false);
});

test('related-past-work snapshot allowlist excludes unknown fields', () => {
  const input = fixture({
    relatedPastWork: {
      ...fixture().relatedPastWork,
      apiToken: 'must-not-enter-snapshot',
      items: [{
        ...fixture().relatedPastWork.items[0],
        privateAccountId: 'must-not-enter-snapshot',
        factors: {
          ...fixture().relatedPastWork.items[0].factors,
          hidden: 'must-not-enter-snapshot'
        }
      }]
    }
  });
  const serialized = canonicalJSON(buildEvidenceSnapshot(input));
  assert.equal(serialized.includes('must-not-enter-snapshot'), false);
  assert.equal(serialized.includes('apiToken'), false);
  assert.equal(serialized.includes('privateAccountId'), false);
});


test('verifier retains compatibility with schema-v2 snapshots and schema-v3 receipts', () => {
  const snapshot = buildEvidenceSnapshot({ ...fixture(), schemaVersion: 2 });
  const integrityNote = 'This SHA-256 fingerprint identifies the normalized evidence snapshot returned in this invocation. It is not a digital signature, immutable audit log, proof of source authenticity, or proof of causation.';
  const receipt = {
    schemaVersion: 3,
    algorithm: 'SHA-256',
    evidenceDigest: createHash('sha256').update(canonicalJSON(snapshot), 'utf8').digest('hex'),
    capturedAt: '2026-12-02T07:00:00.000Z',
    issueKey: 'PAY-123',
    sourceStates: {
      jiraIssue: 'available',
      jiraChangelog: 'unavailable',
      teamworkGraph: 'partial'
    },
    recordCounts: {
      relatedJiraIssues: 2,
      jiraChangelogHistories: 0,
      jiraChangelogTotal: 0,
      goals: 1,
      deployments: 1,
      pullRequests: 1,
      timelineEvents: 1
    },
    truncated: true,
    integrityNote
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
  assert.equal(verifyEvidenceReceipt(snapshot, receipt), true);
});

test('rejects non-normalized snapshots even when an unkeyed digest is recomputed', () => {
  const input = fixture();
  const snapshot = buildEvidenceSnapshot(input);
  const receipt = buildEvidenceReceipt(input);
  const altered = structuredClone(snapshot);
  altered.issue.unreviewedPrivateField = 'unexpected';
  receipt.evidenceDigest = createHash('sha256').update(canonicalJSON(altered), 'utf8').digest('hex');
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
  assert.equal(verifyEvidenceReceipt(altered, receipt), false);
});

test('verifies a receipt against its canonical evidence snapshot and detects tampering', () => {
  const input = fixture();
  const snapshot = buildEvidenceSnapshot(input);
  const receipt = buildEvidenceReceipt(input);
  assert.equal(verifyEvidenceReceipt(snapshot, receipt), true);

  const changed = structuredClone(snapshot);
  changed.issue.summary = 'Altered incident summary';
  assert.equal(verifyEvidenceReceipt(changed, receipt), false);
  assert.equal(verifyEvidenceReceipt(snapshot, { ...receipt, algorithm: 'MD5' }), false);
  assert.equal(verifyEvidenceReceipt(snapshot, { ...receipt, schemaVersion: 2 }), false);
  assert.equal(verifyEvidenceReceipt(snapshot, { ...receipt, issueKey: 'OTHER-1' }), false);
  assert.equal(verifyEvidenceReceipt(snapshot, {
    ...receipt,
    recordCounts: { ...receipt.recordCounts, deployments: 99 }
  }), false);
  assert.equal(verifyEvidenceReceipt(snapshot, {
    ...receipt,
    sourceStates: { ...receipt.sourceStates, teamworkGraph: 'available' }
  }), false);
  assert.equal(verifyEvidenceReceipt(snapshot, { ...receipt, truncated: false }), false);
  assert.equal(verifyEvidenceReceipt(snapshot, { ...receipt, capturedAt: 'yesterday' }), false);
  assert.equal(verifyEvidenceReceipt(snapshot, { ...receipt, capturedAt: '2026-12-03T07:00:00.000Z' }), false);
  assert.equal(verifyEvidenceReceipt(snapshot, { ...receipt, metadataDigest: '0'.repeat(64) }), false);
  assert.equal(verifyEvidenceReceipt(snapshot, { ...receipt, integrityNote: 'Cryptographically signed' }), false);
  assert.equal(verifyEvidenceReceipt(snapshot, { ...receipt, evidenceDigest: 'not-a-digest' }), false);
  assert.equal(verifyEvidenceReceipt(null, receipt), false);
});

test('malformed receipt metadata and non-normalized snapshot sections fail closed without throwing', () => {
  const input = fixture();
  const snapshot = buildEvidenceSnapshot(input);
  const receipt = buildEvidenceReceipt(input);

  for (const malformedReceipt of [
    { ...receipt, signatureVerified: true },
    { ...receipt, sourceStates: null },
    { ...receipt, recordCounts: null },
    { ...receipt, sourceStates: [] },
    { ...receipt, recordCounts: [] }
  ]) {
    assert.doesNotThrow(() => verifyEvidenceReceipt(snapshot, malformedReceipt));
    assert.equal(verifyEvidenceReceipt(snapshot, malformedReceipt), false);
  }

  for (const malformedSnapshot of [
    { ...snapshot, issue: null },
    { ...snapshot, teamworkGraph: null },
    { ...snapshot, jiraChangelog: null },
    { ...snapshot, timeline: null },
    { ...snapshot, relatedPastWork: null }
  ]) {
    assert.doesNotThrow(() => verifyEvidenceReceipt(malformedSnapshot, receipt));
    assert.equal(verifyEvidenceReceipt(malformedSnapshot, receipt), false);
  }
});

test('preserves not-searched related-past-work state in the canonical snapshot and receipt', () => {
  const input = fixture({
    relatedPastWork: {
      source: 'Jira related past work',
      status: 'not_searched',
      total: 0,
      truncated: false,
      warning: 'Insufficient safe issue text or project context.',
      items: []
    }
  });
  const snapshot = buildEvidenceSnapshot(input);
  const receipt = buildEvidenceReceipt(input);

  assert.equal(snapshot.relatedPastWork.status, 'not_searched');
  assert.equal(receipt.sourceStates.relatedPastWork, 'not_searched');
  assert.equal(receipt.recordCounts.relatedPastWorkMatches, 0);
  assert.equal(receipt.recordCounts.relatedPastWorkTotal, 0);
  assert.equal(verifyEvidenceReceipt(snapshot, receipt), true);
});



test('rejects invalid timeline summary fields even when the snapshot is otherwise canonical', () => {
  const input = fixture();
  const snapshot = buildEvidenceSnapshot(input);
  const receipt = buildEvidenceReceipt(input);

  for (const malformedTimeline of [
    { ...snapshot.timeline, eventCount: -1 },
    { ...snapshot.timeline, eventCount: 1.5 },
    { ...snapshot.timeline, eventCount: Number.MAX_SAFE_INTEGER + 1 },
    { ...snapshot.timeline, incidentTimestamp: 123 },
    { ...snapshot.timeline, incidentTimestamp: 'not-a-timestamp' },
    { ...snapshot.timeline, incidentTimestamp: '2026-12-01T10:00:00Z' }
  ]) {
    const malformed = { ...snapshot, timeline: malformedTimeline };
    assert.doesNotThrow(() => verifyEvidenceReceipt(malformed, receipt));
    assert.equal(verifyEvidenceReceipt(malformed, receipt), false);
  }

  assert.equal(verifyEvidenceReceipt(snapshot, receipt), true);
});

test('verifier rejects timeline event counts inconsistent with retained events', () => {
  const input = fixture();
  const snapshot = buildEvidenceSnapshot(input);
  const receipt = buildEvidenceReceipt(input);

  for (const eventCount of [0, 2, -1, 1.5]) {
    const malformed = {
      ...snapshot,
      timeline: { ...snapshot.timeline, eventCount }
    };
    assert.equal(verifyEvidenceReceipt(malformed, receipt), false);
  }

  const falselyTruncated = {
    ...snapshot,
    timeline: { ...snapshot.timeline, truncated: true, eventCount: snapshot.timeline.events.length }
  };
  assert.equal(verifyEvidenceReceipt(falselyTruncated, receipt), false);
});

test('verifier accepts a truncated timeline whose total exceeds retained events', () => {
  const base = fixture();
  const events = Array.from({ length: 400 }, (_, index) => ({
    id: 'event-' + index,
    sourceType: 'deployment',
    sourceId: 'deployment-' + index,
    timestamp: new Date(Date.UTC(2026, 11, 1, 0, 0, index)).toISOString(),
    title: 'Deployment event ' + index
  }));
  const input = {
    ...base,
    evidenceTimeline: {
      ...base.evidenceTimeline,
      events,
      eventCount: 401,
      truncated: true
    }
  };
  const snapshot = buildEvidenceSnapshot(input);
  const receipt = buildEvidenceReceipt(input);
  assert.equal(snapshot.timeline.events.length, 400);
  assert.equal(snapshot.timeline.eventCount, 401);
  assert.equal(verifyEvidenceReceipt(snapshot, receipt), true);
});

test('builder preserves truncation truth when the supplied total is invalid or inconsistent', () => {
  const base = fixture();
  for (const eventCount of [-1, 1, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
    const input = {
      ...base,
      evidenceTimeline: {
        ...base.evidenceTimeline,
        eventCount,
        truncated: true
      }
    };
    const snapshot = buildEvidenceSnapshot(input);
    const receipt = buildEvidenceReceipt(input);
    assert.equal(snapshot.timeline.eventCount, snapshot.timeline.events.length + 1);
    assert.equal(snapshot.timeline.truncated, true);
    assert.equal(verifyEvidenceReceipt(snapshot, receipt), true);
  }
});

test('builder normalizes malformed timeline summaries so generated receipts verify', () => {
  const base = fixture();
  const malformedTimelines = [
    { ...base.evidenceTimeline, eventCount: -1 },
    { ...base.evidenceTimeline, eventCount: 1.5 },
    { ...base.evidenceTimeline, eventCount: Number.MAX_SAFE_INTEGER + 1 },
    { ...base.evidenceTimeline, incidentTimestamp: 123 },
    { ...base.evidenceTimeline, incidentTimestamp: 'not-a-timestamp' },
    { ...base.evidenceTimeline, incidentTimestamp: '2026-12-01T10:00:00Z' }
  ];

  for (const evidenceTimeline of malformedTimelines) {
    const input = { ...base, evidenceTimeline };
    const snapshot = buildEvidenceSnapshot(input);
    const receipt = buildEvidenceReceipt(input);
    assert.equal(Number.isSafeInteger(snapshot.timeline.eventCount), true);
    assert.equal(snapshot.timeline.eventCount >= 0, true);
    assert.equal(
      snapshot.timeline.incidentTimestamp === null
        || new Date(snapshot.timeline.incidentTimestamp).toISOString() === snapshot.timeline.incidentTimestamp,
      true
    );
    assert.equal(verifyEvidenceReceipt(snapshot, receipt), true);
  }
});

test('verifier rejects a forged available Jira source even when metadata digest is recomputed', () => {
  const input = fixture();
  input.issue.key = '   ';
  const snapshot = buildEvidenceSnapshot(input);
  const receipt = buildEvidenceReceipt(input);
  const forged = structuredClone(receipt);
  forged.sourceStates.jiraIssue = 'available';
  const metadata = {
    schemaVersion: forged.schemaVersion,
    algorithm: forged.algorithm,
    evidenceDigest: forged.evidenceDigest,
    capturedAt: forged.capturedAt,
    issueKey: forged.issueKey,
    sourceStates: forged.sourceStates,
    recordCounts: forged.recordCounts,
    truncated: forged.truncated,
    integrityNote: forged.integrityNote
  };
  forged.metadataDigest = createHash('sha256').update(canonicalJSON(metadata), 'utf8').digest('hex');
  assert.equal(verifyEvidenceReceipt(snapshot, forged), false);
});

test('receipt marks Jira issue unavailable and drops linked issues for a blank identity', () => {
  const input = fixture();
  input.issue.key = '   ';

  const snapshot = buildEvidenceSnapshot(input);
  const receipt = buildEvidenceReceipt(input);

  assert.equal(snapshot.issue.key, null);
  assert.deepEqual(snapshot.issue.relatedWorkItems, []);
  assert.equal(receipt.issueKey, null);
  assert.equal(receipt.sourceStates.jiraIssue, 'unavailable');
  assert.equal(receipt.recordCounts.relatedJiraIssues, 0);
  assert.equal(verifyEvidenceReceipt(snapshot, receipt), true);
});

test('verifier rejects forged record counts even when the receipt metadata digest is recomputed', () => {
  const input = fixture();
  const snapshot = buildEvidenceSnapshot(input);
  const receipt = buildEvidenceReceipt(input);
  const forged = structuredClone(receipt);
  forged.recordCounts.deployments += 1;
  const metadata = {
    schemaVersion: forged.schemaVersion,
    algorithm: forged.algorithm,
    evidenceDigest: forged.evidenceDigest,
    capturedAt: forged.capturedAt,
    issueKey: forged.issueKey,
    sourceStates: forged.sourceStates,
    recordCounts: forged.recordCounts,
    truncated: forged.truncated,
    integrityNote: forged.integrityNote
  };
  forged.metadataDigest = createHash('sha256').update(canonicalJSON(metadata), 'utf8').digest('hex');
  assert.equal(verifyEvidenceReceipt(snapshot, forged), false);
});


test('rejects invalid timeline summary fields even when the snapshot digest is recomputed', () => {
  const input = fixture();
  const snapshot = buildEvidenceSnapshot(input);
  const receipt = buildEvidenceReceipt(input);

  for (const malformedTimeline of [
    { ...snapshot.timeline, eventCount: -1 },
    { ...snapshot.timeline, eventCount: 1.5 },
    { ...snapshot.timeline, eventCount: Number.MAX_SAFE_INTEGER + 1 },
    { ...snapshot.timeline, incidentTimestamp: 123 },
    { ...snapshot.timeline, incidentTimestamp: 'not-a-timestamp' },
    { ...snapshot.timeline, incidentTimestamp: '2026-12-01T10:00:00Z' }
  ]) {
    const malformed = { ...snapshot, timeline: malformedTimeline };
    assert.doesNotThrow(() => verifyEvidenceReceipt(malformed, receipt));
    assert.equal(verifyEvidenceReceipt(malformed, receipt), false);
  }

  assert.equal(verifyEvidenceReceipt(snapshot, receipt), true);
});
