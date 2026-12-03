'use strict';

// Exercise the complete Rovo action orchestration concurrently, not only the
// lower-level Teamwork Graph service. Each payload has unique issue and site
// context; a shared mutable context bug must fail these assertions.
const test = require('node:test');
const assert = require('node:assert/strict');
const { runTracebackInvestigationAction } = require('../src/domain/rovo-investigation-action');
const { resolveActionIssueKey } = require('../src/domain/action-context');

const INVOCATIONS = 1_000;

function cloudId(index) {
  return '123e4567-e89b-42d3-a456-' + index.toString(16).padStart(12, '0').slice(-12);
}

function issueKey(index) {
  return 'TCE-' + (index + 1);
}

function route(strings, ...values) {
  return strings.reduce((result, part, index) => result + part + (values[index] ?? ''), '');
}

test('1,000 concurrent Rovo actions preserve caller issue/site context and current-user authorization', async () => {
  const observed = { userAuth: 0, appAuth: 0, jira: [], graph: [] };
  const api = {
    asUser() {
      observed.userAuth += 1;
      return {
        async requestJira(url) {
          const match = url.match(/\/issue\/([A-Z][A-Z0-9_]*-[1-9][0-9]*)\?/);
          assert.ok(match, 'Jira URL must contain one validated issue key');
          const key = match[1];
          observed.jira.push(key);
          return { ok: true, key };
        }
      };
    },
    asApp() {
      observed.appAuth += 1;
      throw new Error('Rovo actions must never use app-level authorization');
    }
  };

  const results = await Promise.all(
    Array.from({ length: INVOCATIONS }, async (_, offset) => {
      const index = offset + 1;
      const key = issueKey(index);
      const site = cloudId(index);
      const result = await runTracebackInvestigationAction({
        api,
        route,
        payload: {
          context: {
            cloudId: site,
            jira: { url: 'https://tenant-' + index + '.atlassian.net/browse/' + key }
          }
        },
        fetchJiraIssue: async (request) => {
          const response = await request();
          return { id: String(500_000 + index), key: response.key };
        },
        defaultJiraRequestTimeoutMs: 8_000,
        resolveActionIssueKey,
        normalizeIssue: (issue) => ({
          key: issue.key,
          summary: 'Issue ' + index,
          description: 'Untrusted evidence ' + index,
          relatedWorkItems: []
        }),
        fetchTeamworkGraphEvidence: async (client, issueId, cloudIdValue) => {
          observed.graph.push({ index, issueId, cloudId: cloudIdValue });
          assert.equal(client, api);
          assert.equal(issueId, String(500_000 + index));
          assert.equal(cloudIdValue, site);
          return {
            status: 'available',
            goals: [{ id: 'goal-' + index }],
            deployments: [],
            pullRequests: []
          };
        },
        buildInvestigationLeads: ({ issue, teamworkGraph }) => [{
          id: 'goal-lead-' + index,
          sourceType: 'goal',
          sourceId: teamworkGraph.goals[0].id,
          sourceLabel: issue.key
        }]
      });

      return { index, key, site, result };
    })
  );

  assert.equal(observed.userAuth, INVOCATIONS);
  assert.equal(observed.appAuth, 0);
  assert.equal(observed.jira.length, INVOCATIONS);
  assert.equal(observed.graph.length, INVOCATIONS);
  assert.equal(new Set(observed.jira).size, INVOCATIONS);

  for (const { index, key, site, result } of results) {
    assert.equal(result.key, key, 'issue context crossed at action ' + index);
    assert.equal(result.summary, 'Issue ' + index);
    assert.equal(result.teamworkGraph.goals[0].id, 'goal-' + index);
    assert.equal(result.investigationLeads[0].sourceId, 'goal-' + index);
    assert.equal(result.investigationLeads[0].sourceLabel, key);
    assert.match(result.accessBoundary, /invoking user/);
    assert.match(result.evidenceBoundary, /not proof of causation/);
    assert.equal(site, cloudId(index));
  }
});

test('concurrent mismatched Rovo action payloads fail before either authorization path', async () => {
  let userCalls = 0;
  let appCalls = 0;
  const api = {
    asUser() { userCalls += 1; return {}; },
    asApp() { appCalls += 1; return {}; }
  };

  const rejected = await Promise.all(
    Array.from({ length: 250 }, async (_, offset) => {
      const index = offset + 1;
      return assert.rejects(
        runTracebackInvestigationAction({
          api,
          route,
          payload: {
            issueKey: 'TCE-' + (index + 10_000),
            context: {
              cloudId: cloudId(index),
              jira: { url: 'https://tenant-' + index + '.atlassian.net/browse/TCE-' + index }
            }
          },
          fetchJiraIssue: async () => { throw new Error('must not be called'); },
          defaultJiraRequestTimeoutMs: 8_000,
          resolveActionIssueKey,
          normalizeIssue: (issue) => issue,
          fetchTeamworkGraphEvidence: async () => { throw new Error('must not be called'); },
          buildInvestigationLeads: () => []
        }),
        /must match the active Jira issue context/i
      );
    })
  );

  assert.equal(rejected.length, 250);
  assert.equal(userCalls, 0);
  assert.equal(appCalls, 0);
});
