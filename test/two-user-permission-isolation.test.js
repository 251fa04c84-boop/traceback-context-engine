'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { runTracebackInvestigationAction } = require('../src/domain/rovo-investigation-action');
const { resolveActionIssueKey } = require('../src/domain/action-context');
const { fetchTeamworkGraphEvidence } = require('../src/services/teamwork-graph');

const CLOUD_ID = '982834c7-acc2-426b-83d6-a63309ebd19f';
const ISSUE_ID = '10000';

function route(strings, ...values) {
  return strings.reduce((result, part, index) => result + part + (values[index] ?? ''), '');
}

function connection(nodes = []) {
  return {
    edges: nodes.map((node) => ({ node })),
    pageInfo: { hasNextPage: false, endCursor: null }
  };
}

function invocationApi(user, graphCalls) {
  return {
    asUser() {
      return {
        async requestJira(url) {
          assert.match(url, /TBTI-1/);
          return { ok: true, status: 200 };
        },
        async requestTeamworkGraph(_query, variables) {
          graphCalls[user] = (graphCalls[user] || 0) + 1;
          assert.equal(
            variables.id,
            'ari:cloud:jira:' + CLOUD_ID + ':issue/' + ISSUE_ID
          );
          if (user === 'restricted-user') {
            return {
              data: null,
              errors: [{ message: 'Permission denied for linked deployment records.', extensions: { code: 'PERMISSION_DENIED' } }]
            };
          }
          return {
            data: {
              jiraWorkItemGoals: connection([{ id: 'goal-visible-to-authorized-user', name: 'Reliability' }]),
              jiraWorkItemLinkedExternalDeployments: connection([{ id: 'deploy-visible-to-authorized-user', displayName: 'Staging deploy' }]),
              jiraWorkItemLinkedExternalPullRequests: connection([{ id: 'pr-visible-to-authorized-user', title: 'Retry handling' }])
            }
          };
        }
      };
    },
    asApp() {
      throw new Error('User-isolated reads must never fall back to app authorization.');
    }
  };
}

async function investigate(api) {
  return runTracebackInvestigationAction({
    api,
    route,
    payload: {
      context: {
        cloudId: CLOUD_ID,
        jira: { url: 'https://traceback-dev-2026.atlassian.net/browse/TBTI-1' }
      }
    },
    fetchJiraIssue: async (request) => {
      await request();
      return { id: ISSUE_ID, key: 'TBTI-1' };
    },
    fetchJiraChangelog: async (request) => {
      await request();
      return { status: 'available', histories: [], total: 0, truncated: false };
    },
    defaultJiraRequestTimeoutMs: 8000,
    defaultJiraChangelogTimeoutMs: 2500,
    resolveActionIssueKey,
    normalizeIssue: (issue) => ({
      ...issue,
      summary: 'Synthetic test incident',
      description: 'Synthetic only',
      relatedWorkItems: []
    }),
    fetchTeamworkGraphEvidence,
    fetchRelatedPastWork: async () => ({
      source: 'Jira related past work',
      status: 'empty',
      items: [],
      warning: null
    }),
    buildInvestigationLeads: () => []
  });
}

test('two concurrent users receive only Teamwork Graph records visible to their own asUser context', async () => {
  const graphCalls = {};
  const [authorized, restricted] = await Promise.all([
    investigate(invocationApi('authorized-user', graphCalls)),
    investigate(invocationApi('restricted-user', graphCalls))
  ]);

  assert.equal(authorized.key, 'TBTI-1');
  assert.equal(restricted.key, 'TBTI-1');
  assert.equal(authorized.teamworkGraph.status, 'available');
  assert.deepEqual(authorized.teamworkGraph.goals.map((item) => item.id), [
    'goal-visible-to-authorized-user'
  ]);
  assert.deepEqual(authorized.teamworkGraph.deployments.map((item) => item.id), [
    'deploy-visible-to-authorized-user'
  ]);
  assert.deepEqual(authorized.teamworkGraph.pullRequests.map((item) => item.id), [
    'pr-visible-to-authorized-user'
  ]);

  assert.equal(restricted.teamworkGraph.status, 'unavailable');
  assert.equal(restricted.teamworkGraph.reason, 'permission-denied');
  assert.deepEqual(restricted.teamworkGraph.goals, []);
  assert.deepEqual(restricted.teamworkGraph.deployments, []);
  assert.deepEqual(restricted.teamworkGraph.pullRequests, []);
  assert.doesNotMatch(restricted.teamworkGraph.warning || '', /goal-visible|deploy-visible|pr-visible/);
  assert.deepEqual(graphCalls, { 'authorized-user': 1, 'restricted-user': 1 });
});

test('a later restricted-user invocation cannot inherit evidence cached from an authorized user', async () => {
  const graphCalls = {};
  const first = await investigate(invocationApi('authorized-user', graphCalls));
  const second = await investigate(invocationApi('restricted-user', graphCalls));
  const third = await investigate(invocationApi('restricted-user', graphCalls));

  assert.equal(first.teamworkGraph.status, 'available');
  for (const result of [second, third]) {
    assert.equal(result.teamworkGraph.status, 'unavailable');
    assert.equal(result.teamworkGraph.reason, 'permission-denied');
    assert.deepEqual(result.teamworkGraph.goals, []);
    assert.deepEqual(result.teamworkGraph.deployments, []);
    assert.deepEqual(result.teamworkGraph.pullRequests, []);
  }
  assert.deepEqual(graphCalls, { 'authorized-user': 1, 'restricted-user': 2 });
});
