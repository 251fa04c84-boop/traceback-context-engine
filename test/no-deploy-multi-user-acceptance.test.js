'use strict';

// Offline acceptance test for the complete Rovo action pipeline.
// The Forge API boundary is stubbed per caller; production domain/service code is real.
const test = require('node:test');
const assert = require('node:assert/strict');

const { runTracebackInvestigationAction } = require('../src/domain/rovo-investigation-action');
const { resolveActionIssueKey } = require('../src/domain/action-context');
const { normalizeIssue } = require('../src/domain/incident');
const { fetchJiraIssue, DEFAULT_JIRA_REQUEST_TIMEOUT_MS } = require('../src/services/jira-issue');
const { fetchTeamworkGraphEvidence } = require('../src/services/teamwork-graph');
const { buildInvestigationLeads } = require('../src/domain/investigation');

const CLOUD_A = 'c0e47565-a2b1-472f-bd30-5c1e3684bb1e';
const CLOUD_B = 'd0e47565-a2b1-472f-bd30-5c1e3684bb2f';

function route(strings, ...values) {
  return strings.reduce((result, part, index) => result + part + (values[index] ?? ''), '');
}

function graphConnection(nodes) {
  return {
    edges: nodes.map((node) => ({ node })),
    pageInfo: { hasNextPage: false, endCursor: null }
  };
}

function makeCaller({ label, issueKey, issueId, cloudId, deploymentId }) {
  const calls = { jira: [], graph: [], asUser: 0, asApp: 0 };
  const issue = {
    id: issueId,
    key: issueKey,
    fields: {
      summary: label + ' private incident',
      description: label + ' private description',
      status: { name: 'Open' },
      priority: { name: 'High' },
      issuetype: { name: 'Bug' },
      created: '2026-11-30T08:00:00.000Z',
      updated: '2026-11-30T08:10:00.000Z',
      project: { key: issueKey.split('-')[0] },
      issuelinks: []
    }
  };
  const api = {
    asUser() {
      calls.asUser += 1;
      return {
        async requestJira(url, options) {
          calls.jira.push({ url, options });
          return {
            ok: true,
            status: 200,
            async json() { return issue; }
          };
        },
        async requestTeamworkGraph(query, variables) {
          calls.graph.push({ query, variables });
          return {
            data: {
              jiraWorkItemGoals: graphConnection([]),
              jiraWorkItemLinkedExternalDeployments: graphConnection([{
                __typename: 'ExternalDeployment',
                id: deploymentId,
                displayName: label + ' private deployment',
                state: 'FAILED',
                environment: { displayName: 'Production', type: 'PRODUCTION' },
                provider: { name: 'Synthetic provider' },
                url: 'https://example.invalid/' + deploymentId,
                createdAt: '2026-11-30T08:05:00.000Z',
                lastUpdatedAt: '2026-11-30T08:06:00.000Z'
              }]),
              jiraWorkItemLinkedExternalPullRequests: graphConnection([])
            }
          };
        }
      };
    },
    asApp() {
      calls.asApp += 1;
      throw new Error('The action must never use app-level authorization.');
    }
  };

  return {
    calls,
    invoke: (requestedIssueKey = '') => runTracebackInvestigationAction({
      payload: {
        issueKey: requestedIssueKey,
        context: { cloudId, jira: { issueKey } }
      },
      api,
      route,
      fetchJiraIssue,
      defaultJiraRequestTimeoutMs: DEFAULT_JIRA_REQUEST_TIMEOUT_MS,
      resolveActionIssueKey,
      normalizeIssue,
      fetchTeamworkGraphEvidence,
      buildInvestigationLeads
    })
  };
}

test('full Rovo pipeline isolates concurrent callers and their Jira/Graph evidence', async () => {
  const callerA = makeCaller({
    label: 'TENANT_A',
    issueKey: 'ALPHA-101',
    issueId: '101',
    cloudId: CLOUD_A,
    deploymentId: 'deployment-tenant-a'
  });
  const callerB = makeCaller({
    label: 'TENANT_B',
    issueKey: 'BETA-202',
    issueId: '202',
    cloudId: CLOUD_B,
    deploymentId: 'deployment-tenant-b'
  });

  const [resultA, resultB] = await Promise.all([
    callerA.invoke('ALPHA-101'),
    callerB.invoke('BETA-202')
  ]);

  assert.equal(resultA.key, 'ALPHA-101');
  assert.match(resultA.summary, /TENANT_A private incident/);
  assert.equal(resultA.teamworkGraph.deployments[0].id, 'deployment-tenant-a');
  assert.equal(resultA.investigationLeads[0].sourceId, 'deployment-tenant-a');
  assert.match(resultA.investigationLeads[0].rationale, /does not establish that the deployment caused the Jira issue/);

  assert.equal(resultB.key, 'BETA-202');
  assert.match(resultB.summary, /TENANT_B private incident/);
  assert.equal(resultB.teamworkGraph.deployments[0].id, 'deployment-tenant-b');
  assert.equal(resultB.investigationLeads[0].sourceId, 'deployment-tenant-b');
  assert.match(resultB.investigationLeads[0].rationale, /does not establish that the deployment caused the Jira issue/);

  assert.doesNotMatch(JSON.stringify(resultA), /TENANT_B|deployment-tenant-b|BETA-202/);
  assert.doesNotMatch(JSON.stringify(resultB), /TENANT_A|deployment-tenant-a|ALPHA-101/);

  for (const [caller, expectedIssueKey, expectedIssueId, expectedCloudId] of [
    [callerA, 'ALPHA-101', '101', CLOUD_A],
    [callerB, 'BETA-202', '202', CLOUD_B]
  ]) {
    assert.equal(caller.calls.asApp, 0);
    assert.equal(caller.calls.jira.length, 1);
    assert.equal(caller.calls.graph.length, 1);
    assert.equal(caller.calls.jira[0].url.includes('/issue/' + expectedIssueKey + '?'), true);
    assert.equal(
      caller.calls.graph[0].variables.id,
      'ari:cloud:jira:' + expectedCloudId + ':issue/' + expectedIssueId
    );
    assert.equal(caller.calls.asUser, 2);
  }
});

test('active Jira context mismatch is rejected before either Atlassian API is called', async () => {
  const caller = makeCaller({
    label: 'TENANT_A',
    issueKey: 'ALPHA-101',
    issueId: '101',
    cloudId: CLOUD_A,
    deploymentId: 'deployment-tenant-a'
  });

  await assert.rejects(caller.invoke('BETA-202'), /must match the active Jira issue context/i);
  assert.equal(caller.calls.asUser, 0);
  assert.equal(caller.calls.asApp, 0);
  assert.equal(caller.calls.jira.length, 0);
  assert.equal(caller.calls.graph.length, 0);
});

test('each repeated invocation obtains fresh caller-scoped evidence rather than cached prior output', async () => {
  const first = makeCaller({
    label: 'FIRST_CALL',
    issueKey: 'ALPHA-101',
    issueId: '101',
    cloudId: CLOUD_A,
    deploymentId: 'deployment-first-call'
  });
  const second = makeCaller({
    label: 'SECOND_CALL',
    issueKey: 'ALPHA-101',
    issueId: '101',
    cloudId: CLOUD_A,
    deploymentId: 'deployment-second-call'
  });

  const firstResult = await first.invoke();
  const secondResult = await second.invoke();

  assert.equal(firstResult.teamworkGraph.deployments[0].id, 'deployment-first-call');
  assert.equal(secondResult.teamworkGraph.deployments[0].id, 'deployment-second-call');
  assert.doesNotMatch(JSON.stringify(secondResult), /deployment-first-call|FIRST_CALL/);
  assert.equal(first.calls.graph.length, 1);
  assert.equal(second.calls.graph.length, 1);
});
