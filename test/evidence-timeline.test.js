'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { buildEvidenceTimeline, formatRelativeTime, MAX_TIMELINE_EVENTS } = require('../src/domain/evidence-timeline');

test('builds a deterministic chronological timeline with before/after offsets and source links', () => {
  const input = {
    issue: { key: 'PAY-123', summary: 'Checkout failures', status: 'In Progress', created: '2026-12-01T10:00:00Z', updated: '2026-12-01T12:00:00Z' },
    relatedWorkItems: [{ key: 'PAY-122', status: 'In Progress' }],
    teamworkGraph: {
      status: 'available',
      deployments: [{ id: 'dep-1', title: 'Production rollout', state: 'FAILED', environment: 'Production', provider: 'GitHub', createdAt: '2026-12-01T09:00:00Z', updatedAt: '2026-12-01T10:30:00Z', url: 'https://github.com/acme/app/deployments/1' }],
      pullRequests: [{ id: 'pr-1', title: 'Retry payment', status: 'MERGED', provider: 'GitHub', createdAt: '2026-12-01T09:30:00Z', updatedAt: '2026-12-01T09:45:00Z', url: 'https://github.com/acme/app/pull/1' }],
      goals: [{ id: 'goal-1', name: 'Checkout reliability', updatedAt: '2026-12-01T11:00:00Z', archived: false }]
    }
  };
  const result = buildEvidenceTimeline(input);
  assert.deepEqual(result.events.map((event) => event.timestamp), [
    '2026-12-01T09:00:00.000Z',
    '2026-12-01T09:30:00.000Z',
    '2026-12-01T09:45:00.000Z',
    '2026-12-01T10:00:00.000Z',
    '2026-12-01T10:30:00.000Z',
    '2026-12-01T11:00:00.000Z',
    '2026-12-01T12:00:00.000Z'
  ]);
  assert.equal(result.events[0].relativeToIncident, '1h before issue creation');
  assert.equal(result.events[0].relationToIncident, 'before');
  assert.equal(result.events[3].title, 'Incident issue created');
  assert.equal(result.events[4].relativeToIncident, '30m after issue creation');
  assert.equal(result.events[0].url, 'https://github.com/acme/app/deployments/1');
  assert.equal(result.coverage.relatedJiraIssues.timestampsNotRequested, 1);
  assert.match(result.boundary, /do not establish causation/i);
  assert.deepEqual(buildEvidenceTimeline(input), result);
});

test('preserves explicit empty, partial and unavailable Graph states in timeline coverage', () => {
  for (const status of ['empty', 'partial', 'unavailable']) {
    const result = buildEvidenceTimeline({
      issue: { key: 'PAY-1', created: '2026-12-01T10:00:00Z' },
      teamworkGraph: { status, goals: [], deployments: [], pullRequests: [] }
    });
    assert.equal(result.status, status);
    assert.equal(result.coverage.deployments.status, status);
    assert.equal(result.coverage.pullRequests.status, status);
    assert.equal(result.coverage.goals.status, status);
  }
});

test('counts records without usable timestamps instead of silently treating them as timed evidence', () => {
  const result = buildEvidenceTimeline({
    issue: { key: 'PAY-2', created: 'not-a-time' },
    teamworkGraph: {
      status: 'partial',
      deployments: [{ id: 'dep-1', title: 'Untimed deployment', createdAt: 'not-a-time', updatedAt: null }],
      pullRequests: [{ id: 'pr-1', title: 'No timestamp' }],
      goals: []
    }
  });
  assert.equal(result.events.length, 0);
  assert.equal(result.coverage.jiraIssue.untimedRecords, 1);
  assert.equal(result.coverage.deployments.untimedRecords, 1);
  assert.equal(result.coverage.pullRequests.untimedRecords, 1);
  assert.equal(result.coverage.deployments.status, 'partial');
});

test('does not invent relative timing when the incident timestamp is missing', () => {
  const result = buildEvidenceTimeline({
    issue: { key: 'PAY-3' },
    teamworkGraph: {
      status: 'available',
      deployments: [{ id: 'dep-3', title: 'Deploy', createdAt: '2026-12-01T10:00:00Z' }],
      pullRequests: [],
      goals: []
    }
  });
  assert.equal(result.events[0].relationToIncident, 'unknown');
  assert.equal(result.events[0].deltaMs, null);
  assert.equal(result.events[0].relativeToIncident, 'relative time unknown');
});

test('bounds timeline output while retaining the incident anchor and sampling the full history span', () => {
  const deployments = Array.from({ length: MAX_TIMELINE_EVENTS * 3 }, (_, index) => ({
    id: `dep-${index}`,
    title: `Deployment ${index}`,
    createdAt: new Date(Date.UTC(2026, 0, 1, 0, index)).toISOString()
  }));
  const result = buildEvidenceTimeline({
    issue: { key: 'PAY-4', created: '2026-01-01T00:00:00Z' },
    teamworkGraph: { status: 'partial', deployments, pullRequests: [], goals: [] }
  });
  assert.equal(result.events.length, MAX_TIMELINE_EVENTS);
  assert.equal(result.eventCount, MAX_TIMELINE_EVENTS * 3 + 1);
  assert.equal(result.events.some((event) => event.sourceType === 'jiraIssue' && event.eventType === 'created' && event.sourceId === 'PAY-4'), true);
  assert.equal(result.events.some((event) => event.sourceId === 'dep-0'), true);
  assert.equal(result.events.some((event) => event.sourceId === 'dep-600'), true);
  assert.equal(result.events.at(-1).sourceId, `dep-${MAX_TIMELINE_EVENTS * 3 - 1}`);
  assert.equal(result.truncated, true);
});

test('samples the full history span when the incident creation timestamp is unavailable', () => {
  const deployments = Array.from({ length: MAX_TIMELINE_EVENTS + 100 }, (_, index) => ({
    id: `untimed-incident-dep-${index}`,
    title: `Deployment ${index}`,
    createdAt: new Date(Date.UTC(2026, 0, 1, 0, index)).toISOString()
  }));
  const result = buildEvidenceTimeline({
    issue: { key: 'PAY-UNTIMED', created: 'not-a-timestamp' },
    teamworkGraph: { status: 'partial', deployments, pullRequests: [], goals: [] }
  });
  assert.equal(result.incidentTimestamp, null);
  assert.equal(result.events.length, MAX_TIMELINE_EVENTS);
  assert.equal(result.eventCount, MAX_TIMELINE_EVENTS + 100);
  assert.equal(result.events.some(event => event.sourceId === 'untimed-incident-dep-0'), true);
  assert.equal(result.events.some(event => event.sourceId === 'untimed-incident-dep-250'), true);
  assert.equal(result.events.some(event => event.sourceId === 'untimed-incident-dep-0'), true);
  assert.equal(result.truncated, true);
});

test('formats relative time without implying causation', () => {
  assert.equal(formatRelativeTime(-3600000), '1h before issue creation');
  assert.equal(formatRelativeTime(0), 'at issue creation');
  assert.equal(formatRelativeTime(86400000), '1d after issue creation');
  assert.equal(formatRelativeTime(null), 'relative time unknown');
});


test('includes Jira status changes in the cross-source timeline and reports partial history', () => {
  const result = buildEvidenceTimeline({
    issue: {
      key: 'PAY-10',
      created: '2026-12-01T10:00:00Z',
      changelog: {
        status: 'partial',
        total: 60,
        histories: [{
          id: '1001',
          created: '2026-12-01T09:45:00Z',
          items: [{ field: 'status', from: 'Open', to: 'In Progress' }]
        }],
        truncated: true
      }
    },
    teamworkGraph: { status: 'empty', goals: [], deployments: [], pullRequests: [] }
  });
  const change = result.events.find((event) => event.sourceType === 'jiraChangelog');
  assert.equal(change.title, 'Jira issue status changed');
  assert.match(change.detail, /Open → In Progress/);
  assert.equal(change.relativeToIncident, '15m before issue creation');
  assert.equal(change.url, '/browse/PAY-10');
  assert.equal(result.coverage.jiraChangelog.status, 'partial');
  assert.equal(result.coverage.jiraChangelog.records, 60);
  assert.equal(result.coverage.jiraChangelog.truncated, true);
});

test('identifies exactly which Teamwork Graph categories were truncated', () => {
  const result = buildEvidenceTimeline({
    issue: { key: 'PAY-11', created: '2026-12-01T10:00:00Z' },
    teamworkGraph: {
      status: 'partial',
      truncatedCategories: ['deployments'],
      deployments: [{ id: 'dep-11', title: 'Deployment', createdAt: '2026-12-01T09:00:00Z' }],
      pullRequests: [],
      goals: []
    }
  });

  assert.equal(result.coverage.deployments.status, 'partial');
  assert.equal(result.coverage.deployments.truncated, true);
  assert.equal(result.coverage.pullRequests.truncated, false);
  assert.equal(result.coverage.goals.truncated, false);
});

test('counts malformed changelog entries omitted by the service in timeline coverage', () => {
  const result = buildEvidenceTimeline({
    issue: {
      key: 'PAY-12',
      created: '2026-12-01T10:00:00Z',
      changelog: {
        status: 'partial',
        total: 3,
        histories: [{ id: 'valid-1', created: '2026-12-01T09:00:00Z', items: [] }],
        malformedRecords: 2,
        truncated: true
      }
    },
    teamworkGraph: { status: 'empty', goals: [], deployments: [], pullRequests: [] }
  });

  assert.equal(result.coverage.jiraChangelog.records, 3);
  assert.equal(result.coverage.jiraChangelog.timestampedEvents, 1);
  assert.equal(result.coverage.jiraChangelog.untimedRecords, 0);
  assert.equal(result.coverage.jiraChangelog.unobservedRecords, 0);
  assert.equal(result.coverage.jiraChangelog.malformedRecords, 2);
  assert.equal(result.coverage.jiraChangelog.status, 'partial');
});

test('reports older changelog records omitted by newest-page selection separately from malformed records', () => {
  const result = buildEvidenceTimeline({
    issue: {
      key: 'PAY-14',
      created: '2026-12-01T10:00:00Z',
      changelog: {
        status: 'partial',
        total: 100,
        startAt: 50,
        histories: Array.from({ length: 48 }, (_, index) => ({
          id: `history-${index}`,
          created: '2026-12-01T09:00:00Z',
          items: []
        })),
        malformedRecords: 2,
        truncated: true
      }
    },
    teamworkGraph: { status: 'empty', goals: [], deployments: [], pullRequests: [] }
  });
  assert.equal(result.coverage.jiraChangelog.records, 100);
  assert.equal(result.coverage.jiraChangelog.unobservedRecords, 50);
  assert.equal(result.coverage.jiraChangelog.malformedRecords, 2);
  assert.equal(result.coverage.jiraChangelog.timestampedEvents, 48);
});

test('counts returned changelog records without timestamps as untimed, not unobserved', () => {
  const result = buildEvidenceTimeline({
    issue: {
      key: 'PAY-13',
      created: '2026-12-01T10:00:00Z',
      changelog: {
        status: 'available',
        total: 1,
        histories: [{ id: 'untimed-history', created: null, items: [] }],
        truncated: false
      }
    },
    teamworkGraph: { status: 'empty', goals: [], deployments: [], pullRequests: [] }
  });

  assert.equal(result.coverage.jiraChangelog.records, 1);
  assert.equal(result.coverage.jiraChangelog.timestampedEvents, 0);
  assert.equal(result.coverage.jiraChangelog.untimedRecords, 1);
  assert.equal(result.coverage.jiraChangelog.unobservedRecords, 0);
});

test('marks the Jira issue source unavailable when no issue key was supplied', () => {
  const result = buildEvidenceTimeline({
    issue: { summary: 'Orphaned issue payload', created: '2026-12-01T10:00:00Z', updated: '2026-12-01T11:00:00Z' },
    teamworkGraph: { status: 'empty', goals: [], deployments: [], pullRequests: [] }
  });
  assert.deepEqual(result.coverage.jiraIssue, {
    status: 'unavailable',
    records: 0,
    timestampedEvents: 0,
    untimedRecords: 0
  });
  assert.equal(result.events.some((event) => event.sourceType === 'jiraIssue'), false);
});
