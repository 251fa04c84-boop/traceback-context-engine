'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { buildInvestigationLeads } = require('../src/domain/investigation');

const ISSUE = { created: '2026-11-16T10:00:00.000Z' };
const EMPTY_GRAPH = { status: 'available', goals: [], deployments: [], pullRequests: [] };

function investigate(overrides = {}) {
  return buildInvestigationLeads({
    issue: ISSUE,
    teamworkGraph: { ...EMPTY_GRAPH, ...(overrides.teamworkGraph || {}) },
    relatedWorkItems: overrides.relatedWorkItems || []
  });
}

test('empty available Graph results do not create a missing-evidence warning', () => {
  assert.deepEqual(investigate(), []);
});

test('empty Graph status creates a source-availability follow-up', () => {
  const leads = investigate({ teamworkGraph: { status: 'empty' } });
  assert.equal(leads.length, 1);
  assert.equal(leads[0].sourceType, 'availability');
});

test('unavailable Graph status creates a source-availability follow-up', () => {
  const leads = investigate({ teamworkGraph: { status: 'unavailable' } });
  assert.equal(leads[0].sourceType, 'availability');
});

test('partial Graph results are not mislabeled as wholly unavailable', () => {
  assert.deepEqual(investigate({ teamworkGraph: { status: 'partial' } }), []);
});

test('Graph status unavailable remains distinct from an empty list of available records', () => {
  const unavailable = investigate({ teamworkGraph: { status: 'unavailable' } });
  const available = investigate({ teamworkGraph: { status: 'available' } });
  assert.notDeepEqual(unavailable, available);
});

test('failed deployments create a lead even when no timestamp is available', () => {
  const leads = investigate({ teamworkGraph: { deployments: [{ id: 'failed-no-time', state: 'FAILED' }] } });
  assert.equal(leads.length, 1);
  assert.equal(leads[0].sourceId, 'failed-no-time');
});

test('failed production deployments receive high priority', () => {
  const leads = investigate({ teamworkGraph: { deployments: [{ id: 'prod-fail', state: 'FAILED', environmentType: 'PRODUCTION' }] } });
  assert.equal(leads[0].priority, 'high');
});

test('failed non-production deployments do not receive production priority', () => {
  const leads = investigate({ teamworkGraph: { deployments: [{ id: 'stage-fail', state: 'FAILED', environmentType: 'STAGING' }] } });
  assert.equal(leads[0].priority, 'medium');
});

test('production environment matching is case-insensitive', () => {
  const leads = investigate({ teamworkGraph: { deployments: [{ id: 'prod-case', state: 'failed', environment: 'pRoDuCtIoN' }] } });
  assert.equal(leads[0].priority, 'high');
});

test('in-progress deployments produce a check rather than a failure claim', () => {
  const leads = investigate({ teamworkGraph: { deployments: [{ id: 'running', state: 'IN_PROGRESS' }] } });
  assert.equal(leads[0].title, 'Check deployment in progress');
  assert.match(leads[0].rationale, /still IN_PROGRESS/i);
});

test('unknown deployment states do not produce a status-specific lead', () => {
  assert.deepEqual(investigate({ teamworkGraph: { deployments: [{ id: 'unknown', state: 'QUEUED' }] } }), []);
});

test('recent production deployment timing is described as a clue, not proof', () => {
  const leads = investigate({ teamworkGraph: { deployments: [{ id: 'recent-prod', state: 'SUCCEEDED', environmentType: 'PRODUCTION', createdAt: '2026-11-16T09:00:00.000Z' }] } });
  assert.equal(leads.length, 1);
  assert.match(leads[0].rationale, /timing is a follow-up clue only/i);
  assert.match(leads[0].rationale, /does not establish causation/i);
});

test('old successful production deployments do not create a recency lead', () => {
  assert.deepEqual(investigate({ teamworkGraph: { deployments: [{ id: 'old-prod', state: 'SUCCEEDED', environmentType: 'PRODUCTION', createdAt: '2026-11-14T09:00:00.000Z' }] } }), []);
});

test('a recent production deployment exactly 24 hours before issue creation is included', () => {
  const leads = investigate({ teamworkGraph: { deployments: [{ id: 'boundary-prod', state: 'SUCCEEDED', environmentType: 'PRODUCTION', createdAt: '2026-11-15T10:00:00.000Z' }] } });
  assert.equal(leads.length, 1);
});

test('an invalid deployment timestamp does not create a recency-only lead', () => {
  assert.deepEqual(investigate({ teamworkGraph: { deployments: [{ id: 'invalid-time', state: 'SUCCEEDED', environmentType: 'PRODUCTION', createdAt: 'not-a-date' }] } }), []);
});

test('open pull requests create review leads regardless of recency', () => {
  const leads = investigate({ teamworkGraph: { pullRequests: [{ id: 'open-pr', status: 'OPEN' }] } });
  assert.equal(leads.length, 1);
  assert.equal(leads[0].title, 'Review pending pull request');
});

test('draft pull requests are represented as pending work', () => {
  const leads = investigate({ teamworkGraph: { pullRequests: [{ id: 'draft-pr', status: 'DRAFT' }] } });
  assert.equal(leads.length, 1);
  assert.match(leads[0].rationale, /still DRAFT/i);
});

test('merged pull requests updated within 24 hours create a comparison lead', () => {
  const leads = investigate({ teamworkGraph: { pullRequests: [{ id: 'merged-pr', status: 'MERGED', updatedAt: '2026-11-15T12:00:00.000Z' }] } });
  assert.equal(leads.length, 1);
  assert.equal(leads[0].title, 'Compare recent merged change');
});

test('merged pull requests outside the 24-hour window are not promoted as recent', () => {
  assert.deepEqual(investigate({ teamworkGraph: { pullRequests: [{ id: 'old-merged-pr', status: 'MERGED', updatedAt: '2026-11-15T09:59:59.000Z' }] } }), []);
});

test('merged pull requests without a usable timestamp do not create a recency lead', () => {
  assert.deepEqual(investigate({ teamworkGraph: { pullRequests: [{ id: 'untimed-merged-pr', status: 'MERGED' }] } }), []);
});

test('unknown pull request states do not create pending or merged leads', () => {
  assert.deepEqual(investigate({ teamworkGraph: { pullRequests: [{ id: 'unknown-pr', status: 'DECLINED' }] } }), []);
});

test('terminal related Jira statuses do not create follow-up leads', () => {
  for (const status of ['Done', 'Resolved', 'Closed', 'Cancelled', 'Canceled', 'Completed', 'Complete']) {
    assert.deepEqual(investigate({ relatedWorkItems: [{ key: 'REL-1', status }] }), [], status);
  }
});

test('non-terminal related Jira work is framed as a check, not a causal conclusion', () => {
  const leads = investigate({ relatedWorkItems: [{ key: 'REL-2', status: 'In Progress', relationship: 'blocks' }] });
  assert.equal(leads.length, 1);
  assert.match(leads[0].rationale, /check whether its current state affects/i);
});

test('only explicitly archived goals create a follow-up', () => {
  const leads = investigate({ teamworkGraph: { goals: [
    { id: 'active', archived: false },
    { id: 'unknown', archived: null },
    { id: 'archived', archived: true }
  ] } });
  assert.equal(leads.length, 1);
  assert.equal(leads[0].sourceId, 'archived');
});

test('every generated lead retains a source type and source identifier', () => {
  const leads = investigate({ teamworkGraph: {
    deployments: [{ id: 'deploy-1', state: 'FAILED' }],
    pullRequests: [{ id: 'pr-1', status: 'OPEN' }],
    goals: [{ id: 'goal-1', archived: true }]
  }, relatedWorkItems: [{ key: 'REL-3', status: 'Open' }] });
  assert.equal(leads.length, 4);
  for (const lead of leads) {
    assert.ok(lead.sourceType);
    assert.ok(lead.sourceId);
    assert.ok(lead.id.startsWith(lead.sourceType + ':'));
  }
});

test('investigation lead language never upgrades temporal correlation into causation', () => {
  const leads = investigate({ teamworkGraph: {
    deployments: [{ id: 'prod-2', state: 'SUCCEEDED', environmentType: 'PRODUCTION', createdAt: '2026-11-16T09:00:00.000Z' }],
    pullRequests: [{ id: 'pr-2', status: 'MERGED', updatedAt: '2026-11-16T09:30:00.000Z' }]
  } });
  assert.ok(leads.length > 0);
  for (const lead of leads) {
    assert.match(lead.rationale, /does not establish|not proof|follow-up clue/i);
    assert.doesNotMatch(lead.rationale, /caused the issue|root cause is|was responsible for/i);
  }
});
