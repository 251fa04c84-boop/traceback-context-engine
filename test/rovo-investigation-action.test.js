'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { runTracebackInvestigationAction } = require('../src/domain/rovo-investigation-action');
const { resolveActionIssueKey } = require('../src/domain/action-context');
const { buildInvestigationResult } = require('../src/domain/investigation-result');

function route(strings, ...values) {
  return strings.reduce((result, part, index) => result + part + (values[index] ?? ''), '');
}

function dependencies(overrides = {}) {
  const calls = { asUser: 0, asApp: 0, jira: [], graph: [], changelog: 0 };
  const api = {
    asUser() {
      calls.asUser += 1;
      return {
        async requestJira(url, options) {
          calls.jira.push({ url, options });
          return { ok: true };
        }
      };
    },
    asApp() {
      calls.asApp += 1;
      throw new Error('Rovo action must not use app-level authorization.');
    }
  };
  const defaults = {
    api,
    route,
    fetchJiraIssue: async (request, timeoutMs) => {
      assert.equal(timeoutMs, 8000);
      await request();
      return { id: '10001', key: 'PAY-123' };
    },
    defaultJiraRequestTimeoutMs: 8000,
    defaultJiraChangelogTimeoutMs: 2500,
    fetchJiraChangelog: async (request, timeoutMs) => {
      calls.changelog += 1;
      assert.equal(timeoutMs, 2500);
      await request();
      return {
        status: 'available',
        histories: [{ id: '1001', created: '2026-12-01T09:00:00Z', items: [{ field: 'status', from: 'Open', to: 'In Progress' }] }],
        total: 1,
        truncated: false
      };
    },
    resolveActionIssueKey,
    normalizeIssue: (issue) => ({
      ...issue,
      relatedWorkItems: [{ key: 'PAY-122', status: 'In Progress' }]
    }),
    fetchTeamworkGraphEvidence: async (client, issueId, cloudId) => {
      calls.graph.push({ client, issueId, cloudId });
      return { status: 'available', goals: [], deployments: [], pullRequests: [] };
    },
    buildInvestigationLeads: (input) => [{
      sourceType: 'jiraIssue',
      sourceId: input.relatedWorkItems[0].key
    }]
  };
  return { dependencies: { ...defaults, ...overrides }, calls };
}

test('runs the action as the invoking user and passes the documented Jira context to Graph', async () => {
  const { dependencies: deps, calls } = dependencies();
  const result = await runTracebackInvestigationAction({
    ...deps,
    payload: {
      context: {
        cloudId: 'cloud-123',
        jira: { url: 'https://example.atlassian.net/browse/PAY-123' }
      }
    }
  });

  assert.equal(calls.asUser, 2);
  assert.equal(calls.asApp, 0);
  assert.equal(calls.jira.length, 2);
  assert.match(calls.jira[0].url, /\/issue\/PAY-123\?/);
  assert.deepEqual(calls.jira[0].options, { headers: { Accept: 'application/json' } });
  assert.match(calls.jira[1].url, /changelog\?startAt=0&maxResults=50/);
  assert.deepEqual(calls.jira[1].options, { headers: { Accept: 'application/json' } });
  assert.equal(calls.changelog, 1);
  assert.equal(result.evidenceTimeline.coverage.jiraChangelog.status, 'available');
  assert.equal(result.evidenceReceipt.sourceStates.jiraChangelog, 'available');
  assert.equal(calls.graph[0].client, deps.api);
  assert.equal(calls.graph[0].issueId, '10001');
  assert.equal(calls.graph[0].cloudId, 'cloud-123');
  assert.deepEqual(result.investigationLeads, [{ sourceType: 'jiraIssue', sourceId: 'PAY-122' }]);
  assert.match(result.accessBoundary, /invoking user/);
  assert.match(result.evidenceBoundary, /not proof of causation/);
});

test('uses an explicit issue key only when it matches active Jira context', async () => {
  const { dependencies: deps, calls } = dependencies();
  await runTracebackInvestigationAction({
    ...deps,
    payload: {
      issueKey: 'PAY-123',
      context: { jira: { issueKey: 'PAY-123' }, cloudId: 'cloud-123' }
    }
  });
  assert.equal(calls.jira.length, 2);
  assert.match(calls.jira[0].url, /\/issue\/PAY-123\?/);
});

test('rejects a mismatched issue key before making any Jira or Graph request', async () => {
  const { dependencies: deps, calls } = dependencies();
  await assert.rejects(
    runTracebackInvestigationAction({
      ...deps,
      payload: {
        issueKey: 'PAY-999',
        context: { jira: { issueKey: 'PAY-123' }, cloudId: 'cloud-123' }
      }
    }),
    /must match the active Jira issue context/i
  );
  assert.equal(calls.asUser, 0);
  assert.equal(calls.jira.length, 0);
  assert.equal(calls.graph.length, 0);
  assert.equal(calls.changelog, 0);
});

test('requires a valid issue key when active issue context is absent', async () => {
  const { dependencies: deps, calls } = dependencies();
  await assert.rejects(
    runTracebackInvestigationAction({ ...deps, payload: {} }),
    /Jira issue key is required/i
  );
  assert.equal(calls.asUser, 0);
  assert.equal(calls.jira.length, 0);
  assert.equal(calls.graph.length, 0);
  assert.equal(calls.changelog, 0);
});

test('Rovo and Jira resolver entry points share the same canonical evidence snapshot', async () => {
  const { dependencies: deps } = dependencies();
  const actionResult = await runTracebackInvestigationAction({
    ...deps,
    payload: {
      issueKey: 'PAY-123',
      context: { jira: { issueKey: 'PAY-123' }, cloudId: 'cloud-123' }
    }
  });

  // The Jira issue resolver and Rovo action both call buildInvestigationResult.
  // Rebuild the resolver-side result from the same authorized source records and
  // capture instant to guard against cross-surface evidence drift.
  const resolverResult = buildInvestigationResult({
    issue: {
      id: '10001',
      key: 'PAY-123',
      relatedWorkItems: [{ key: 'PAY-122', status: 'In Progress' }]
    },
    teamworkGraph: {
      status: 'available',
      goals: [],
      deployments: [],
      pullRequests: []
    },
    changelog: {
      status: 'available',
      histories: [{
        id: '1001',
        created: '2026-12-01T09:00:00Z',
        items: [{ field: 'status', from: 'Open', to: 'In Progress' }]
      }],
      total: 1,
      truncated: false
    },
    relatedPastWork: {
      source: 'Jira related past work',
      status: 'unavailable',
      items: [],
      warning: 'Related past work search was not configured.'
    },
    buildLeads: deps.buildInvestigationLeads,
    capturedAt: actionResult.evidenceReceipt.capturedAt
  });

  assert.deepEqual(actionResult.evidenceSnapshot, resolverResult.evidenceSnapshot);
  assert.equal(
    actionResult.evidenceReceipt.evidenceDigest,
    resolverResult.evidenceReceipt.evidenceDigest
  );
  assert.equal(actionResult.evidenceReceipt.issueKey, 'PAY-123');
  assert.equal(resolverResult.evidenceReceipt.issueKey, 'PAY-123');
});

test('propagates Jira read failures without attempting Graph access', async () => {
  const { dependencies: deps, calls } = dependencies({
    fetchJiraIssue: async () => { throw new Error('Jira read failed'); }
  });
  await assert.rejects(
    runTracebackInvestigationAction({
      ...deps,
      payload: { issueKey: 'PAY-123' }
    }),
    /Jira read failed/
  );
  assert.equal(calls.graph.length, 0);
});


test('includes related past work in the Rovo response and receipt', async () => {
  const { dependencies: deps, calls } = dependencies();
  let receivedIssue = null;
  let receivedApi = null;
  const relatedPastWork = {
    source: 'Jira related past work',
    status: 'available',
    items: [{
      key: 'PAY-119',
      summary: 'Earlier payment retry incident',
      status: 'Done',
      issueType: 'Bug',
      priority: 'High',
      createdAt: '2026-11-29T08:00:00Z',
      updatedAt: '2026-11-30T08:00:00Z',
      url: '/browse/PAY-119',
      relationship: 'related past work',
      factors: {
        textOverlap: { matchedTerms: ['payment', 'retry'], count: 2, issueTermCount: 3 },
        sharedLabels: ['payments'],
        sharedComponents: ['Retry Engine'],
        recency: {
          updatedAt: '2026-11-30T08:00:00.000Z',
          distanceMs: 93600000,
          description: 'Updated 1 day(s) before Jira issue creation'
        }
      }
    }],
    total: 1,
    truncated: false,
    warning: ''
  };

  const result = await runTracebackInvestigationAction({
    ...deps,
    fetchRelatedPastWork: async (api, routeFn, issue) => {
      receivedApi = api;
      receivedIssue = issue;
      assert.equal(typeof routeFn, 'function');
      return relatedPastWork;
    },
    payload: {
      context: {
        cloudId: 'cloud-123',
        jira: { url: 'https://example.atlassian.net/browse/PAY-123' }
      }
    }
  });

  assert.equal(receivedApi, deps.api);
  assert.equal(receivedIssue.key, 'PAY-123');
  assert.equal(result.relatedPastWork.status, 'available');
  assert.equal(result.relatedPastWork.items[0].key, 'PAY-119');
  assert.equal(result.evidenceReceipt.sourceStates.relatedPastWork, 'available');
  assert.equal(result.evidenceReceipt.recordCounts.relatedPastWorkMatches, 1);
  assert.equal(result.evidenceReceipt.recordCounts.relatedPastWorkTotal, 1);
  assert.equal(calls.asApp, 0);
});
