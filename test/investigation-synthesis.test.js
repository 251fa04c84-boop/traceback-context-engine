'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { buildInvestigationResult } = require('../src/domain/investigation-result');
const { buildInvestigationSynthesis } = require('../src/domain/investigation-synthesis');
const { verifyEvidenceReceipt, buildEvidenceSnapshot } = require('../src/domain/evidence-receipt');

function baseInput(overrides = {}) {
  return {
    issue: {
      key: 'INC-201',
      summary: 'Checkout 502 responses',
      issueType: 'Incident',
      status: 'In Progress',
      priority: 'High',
      created: '2026-12-01T10:00:00.000Z',
      updated: '2026-12-01T10:30:00.000Z',
      projectKey: 'INC',
      relatedWorkItems: [
        {
          key: 'INC-198',
          summary: 'Upstream gateway timeout',
          status: 'Open',
          issueType: 'Bug',
          priority: 'Medium',
          relationship: 'blocks',
          url: '/browse/INC-198'
        }
      ],
      ...(overrides.issue || {})
    },
    teamworkGraph: overrides.teamworkGraph || {
      source: 'Atlassian Teamwork Graph',
      status: 'available',
      goals: [{ id: 'goal-1', key: 'G-1', name: 'Checkout SLO', url: 'https://example.test/goals/1', archived: false }],
      deployments: [{
        id: 'dep-after',
        title: 'Hotfix deploy',
        state: 'FAILED',
        environment: 'Production',
        environmentType: 'PRODUCTION',
        provider: 'Deployer',
        url: 'https://example.test/deployments/after',
        createdAt: '2026-12-01T10:20:00.000Z'
      }, {
        id: 'dep-ok',
        title: 'Baseline deploy',
        state: 'SUCCESSFUL',
        environment: 'Production',
        environmentType: 'PRODUCTION',
        provider: 'Deployer',
        url: 'https://example.test/deployments/ok',
        createdAt: '2026-12-01T08:00:00.000Z'
      }],
      pullRequests: [{
        id: 'pr-1',
        title: 'Increase checkout timeout',
        displayId: '42',
        status: 'OPEN',
        provider: 'GitProvider',
        url: 'https://example.test/pull/42',
        updatedAt: '2026-12-01T10:15:00.000Z'
      }],
      warning: '',
      truncatedCategories: []
    },
    changelog: overrides.changelog || {
      status: 'available',
      histories: [{
        id: 'h-1',
        created: '2026-12-01T10:05:00.000Z',
        items: [{ field: 'status', from: 'Open', to: 'In Progress' }]
      }],
      total: 1,
      truncated: false
    },
    relatedPastWork: overrides.relatedPastWork || {
      source: 'Jira related past work',
      status: 'available',
      items: [],
      total: 0,
      truncated: false,
      warning: ''
    },
    capturedAt: '2026-12-01T11:00:00.000Z'
  };
}

test('buildInvestigationResult exposes structured facts, relationships, hypotheses, contradictions, alternatives, unknowns, provenance, and bounded evidence completeness', () => {
  const input = baseInput();
  const result = buildInvestigationResult(input);
  const syn = result.investigationSynthesis;

  assert.ok(syn);
  assert.ok(syn.verifiedFacts.length >= 3);
  assert.ok(syn.verifiedFacts.every((f) => f.sourceSystem && f.sourceType && f.sourceId && f.retrievedAt === '2026-12-01T11:00:00.000Z'));

  assert.ok(syn.evidenceBackedRelationships.some((r) => r.sourceId === 'INC-198' && r.relationship === 'blocks'));
  assert.ok(syn.evidenceBackedRelationships.some((r) => r.sourceId === 'dep-after'));

  assert.ok(syn.hypotheses.length >= 1);
  assert.ok(syn.hypotheses.every((h) => h.status === 'unverified_hypothesis' && h.falsifier && h.verificationStep));

  assert.ok(syn.contradictorySignals.some((c) => c.id === 'contradiction:mixed-deployment-states'));
  assert.ok(syn.contradictorySignals.some((c) => c.id === 'contradiction:post-creation-failed-deploy:dep-after'));

  assert.ok(syn.alternativeExplanations.length >= 3);
  assert.ok(syn.unknownsAndMissingEvidence.some((u) => /telemetry.*not connected/i.test(u)));
  assert.equal(syn.confidence.level, 'limited');
  assert.match(syn.confidence.ceilingReason, /cannot verify root cause/i);

  assert.equal(syn.provenance.retrievedAt, '2026-12-01T11:00:00.000Z');
  assert.equal(syn.provenance.executionModel, 'read-only-asUser');
  assert.equal(syn.provenance.sourceSystems.teamworkGraph.evidenceStatus, 'available');

  // Existing evidenceReceipt v4 verification remains 100% compatible
  const snapshot = buildEvidenceSnapshot({
    issue: { ...input.issue, changelog: input.changelog },
    teamworkGraph: input.teamworkGraph,
    evidenceTimeline: result.evidenceTimeline,
    relatedPastWork: result.relatedPastWork
  });
  assert.equal(verifyEvidenceReceipt(snapshot, result.evidenceReceipt), true);
});


test('selects the five newest facts independent of upstream record ordering', () => {
  const input = baseInput({
    teamworkGraph: {
      status: 'available', goals: [],
      deployments: Array.from({ length: 7 }, (_, index) => ({
        id: `dep-${index}`, title: `Deployment ${index}`, state: 'SUCCESSFUL',
        createdAt: new Date(Date.UTC(2026, 11, 1, index)).toISOString()
      })).reverse(),
      pullRequests: []
    },
    changelog: {
      status: 'available',
      histories: Array.from({ length: 7 }, (_, index) => ({
        id: `history-${index}`,
        created: new Date(Date.UTC(2026, 11, 1, index)).toISOString(),
        items: [{ field: 'status', from: 'Open', to: `State ${index}` }]
      })).reverse(),
      total: 7, truncated: false
    }
  });
  const syn = buildInvestigationSynthesis(input);
  assert.deepEqual(
    syn.verifiedFacts.filter((fact) => fact.sourceType === 'deployment').map((fact) => fact.sourceId),
    ['dep-6', 'dep-5', 'dep-4', 'dep-3', 'dep-2']
  );
  assert.deepEqual(
    syn.verifiedFacts.filter((fact) => fact.sourceType === 'jiraChangelog').map((fact) => fact.sourceId),
    ['history-6', 'history-5', 'history-4', 'history-3', 'history-2']
  );
  assert.equal(syn.provenance.sourceSystems.jiraChangelog.relevantTimestamp, '2026-12-01T06:00:00.000Z');
});

test('provenance reports the newest related-work timestamp, not the top-ranked match timestamp', () => {
  const input = baseInput({
    relatedPastWork: {
      status: 'available', total: 2, truncated: false,
      items: [
        { key: 'INC-190', updatedAt: '2026-12-01T08:00:00.000Z' },
        { key: 'INC-191', updatedAt: '2026-12-01T10:45:00.000Z' }
      ]
    }
  });
  const syn = buildInvestigationSynthesis(input);
  assert.equal(syn.provenance.sourceSystems.relatedPastWork.relevantTimestamp, '2026-12-01T10:45:00.000Z');
});

test('confidence drops to low when external Graph, changelog, and past-work sources are unavailable', () => {
  const result = buildInvestigationResult(baseInput({
    issue: { created: 'invalid-date', relatedWorkItems: [] },
    teamworkGraph: { status: 'unavailable', goals: [], deployments: [], pullRequests: [], warning: 'Denied', truncatedCategories: [] },
    changelog: { status: 'unavailable', histories: [], total: 0, truncated: false },
    relatedPastWork: { status: 'unavailable', items: [], total: 0, truncated: false }
  }));
  assert.equal(result.investigationSynthesis.confidence.level, 'low');
  assert.ok(result.investigationSynthesis.unknownsAndMissingEvidence.some((u) => /Teamwork Graph was unavailable/i.test(u)));
  assert.ok(result.investigationSynthesis.unknownsAndMissingEvidence.some((u) => /change history was unavailable/i.test(u)));
});

test('detects terminal Jira status contradicting active deployment or open PR', () => {
  const syn = buildInvestigationSynthesis({
    issue: { key: 'INC-202', status: 'Done', created: '2026-12-01T10:00:00Z' },
    teamworkGraph: {
      status: 'available',
      goals: [],
      deployments: [{ id: 'dep-run', state: 'IN_PROGRESS', createdAt: '2026-12-01T10:05:00Z' }],
      pullRequests: [{ id: 'pr-open', status: 'OPEN' }]
    },
    changelog: { status: 'available', histories: [] },
    relatedPastWork: { status: 'empty', items: [] },
    capturedAt: '2026-12-01T11:00:00Z'
  });
  assert.ok(syn.contradictorySignals.some((c) => c.id === 'contradiction:terminal-issue-active-delivery'));
});

test('detects active issue with only successful production deployments', () => {
  const syn = buildInvestigationSynthesis({
    issue: { key: 'INC-203', status: 'Open', created: '2026-12-01T10:00:00Z' },
    teamworkGraph: {
      status: 'available',
      goals: [],
      deployments: [{ id: 'dep-ok', state: 'SUCCESSFUL', environmentType: 'PRODUCTION', createdAt: '2026-12-01T09:30:00Z' }],
      pullRequests: []
    },
    changelog: { status: 'available', histories: [] },
    relatedPastWork: { status: 'empty', items: [] },
    capturedAt: '2026-12-01T11:00:00Z'
  });
  assert.ok(syn.contradictorySignals.some((c) => c.id === 'contradiction:active-issue-with-successful-deployments'));
});

test('uses a valid fallback timestamp when the primary deployment or pull-request timestamp is malformed', () => {
  const syn = buildInvestigationSynthesis({
    issue: { key: 'INC-204', status: 'Open', created: '2026-12-01T10:00:00.000Z' },
    teamworkGraph: {
      status: 'available',
      goals: [],
      deployments: [{
        id: 'dep-fallback',
        state: 'SUCCESSFUL',
        createdAt: 'not-a-date',
        updatedAt: '2026-12-01T10:20:00.000Z'
      }],
      pullRequests: [{
        id: 'pr-fallback',
        status: 'MERGED',
        updatedAt: 'not-a-date',
        createdAt: '2026-12-01T10:25:00.000Z'
      }]
    },
    changelog: { status: 'available', histories: [] },
    relatedPastWork: { status: 'empty', items: [] },
    capturedAt: '2026-12-01T11:00:00.000Z'
  });

  const deploymentFact = syn.verifiedFacts.find((fact) => fact.sourceId === 'dep-fallback');
  const pullRequestFact = syn.verifiedFacts.find((fact) => fact.sourceId === 'pr-fallback');
  assert.equal(deploymentFact.relevantTimestamp, '2026-12-01T10:20:00.000Z');
  assert.equal(pullRequestFact.relevantTimestamp, '2026-12-01T10:25:00.000Z');
});

test('provenance does not claim a Jira issue was available when its key is missing', () => {
  const result = buildInvestigationResult(baseInput({
    issue: {
      key: '',
      summary: '',
      relatedWorkItems: [{
        key: 'ORPHAN-1',
        summary: 'Unanchored linked issue',
        relationship: 'blocks',
        url: '/browse/ORPHAN-1'
      }]
    },
    teamworkGraph: { status: 'empty', goals: [], deployments: [], pullRequests: [], truncatedCategories: [] },
    changelog: { status: 'unavailable', histories: [], total: 0, truncated: false },
    relatedPastWork: { status: 'not_searched', items: [], total: 0, truncated: false }
  }));
  assert.equal(result.investigationSynthesis.provenance.sourceSystems.jiraIssue.evidenceStatus, 'unavailable');
  assert.equal(result.investigationSynthesis.provenance.sourceSystems.jiraIssue.recordCount, 0);
  assert.match(
    result.investigationSynthesis.provenance.sourceSystems.jiraIssue.limitations.join(' '),
    /Jira issue record was not supplied/
  );
  assert.equal(result.evidenceTimeline.coverage.jiraIssue.status, 'unavailable');
  assert.equal(result.evidenceTimeline.coverage.jiraIssue.records, 0);
  assert.equal(
    result.investigationSynthesis.evidenceBackedRelationships.some((relationship) => relationship.sourceType === 'jiraIssue'),
    false
  );
});

test('blank whitespace Jira key is unavailable and produces no source references', () => {
  const result = buildInvestigationResult(baseInput({
    issue: { key: '   ', summary: '', relatedWorkItems: [] },
    teamworkGraph: { status: 'unavailable', goals: [], deployments: [], pullRequests: [], truncatedCategories: [] },
    changelog: { status: 'unavailable', histories: [], total: 0, truncated: false },
    relatedPastWork: { status: 'not_searched', items: [], total: 0, truncated: false }
  }));
  const sources = result.investigationSynthesis.provenance.sourceSystems;
  assert.equal(sources.jiraIssue.evidenceStatus, 'unavailable');
  assert.equal(sources.jiraIssue.sourceId, null);
  assert.equal(sources.jiraIssue.originalReference, '');
  assert.equal(sources.jiraChangelog.sourceId, null);
  assert.equal(sources.jiraChangelog.originalReference, '');
  assert.equal(sources.teamworkGraph.sourceId, null);
  assert.equal(result.investigationSynthesis.verifiedFacts.some((fact) => fact.sourceType === 'jiraIssue'), false);
  assert.equal(result.investigationSynthesis.evidenceBackedRelationships.some((relationship) => relationship.sourceType === 'jiraIssue'), false);
});
