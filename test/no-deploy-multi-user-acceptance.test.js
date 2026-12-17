'use strict';

// Offline multi-user isolation acceptance test for both user-scoped surfaces:
// the Rovo/MCP action pipeline and the Jira issue-context resolver.
const test = require('node:test');
const assert = require('node:assert/strict');
const Module = require('node:module');

const { runTracebackInvestigationAction } = require('../src/domain/rovo-investigation-action');
const { resolveActionIssueKey } = require('../src/domain/action-context');
const { normalizeIssue } = require('../src/domain/incident');
const { fetchJiraIssue, DEFAULT_JIRA_REQUEST_TIMEOUT_MS } = require('../src/services/jira-issue');
const { fetchJiraChangelog, DEFAULT_CHANGELOG_TIMEOUT_MS } = require('../src/services/jira-changelog');
const { fetchTeamworkGraphEvidence } = require('../src/services/teamwork-graph');
const { fetchRelatedPastWork } = require('../src/services/related-past-work');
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

function makeCaller({ label, issueKey, issueId, cloudId, deploymentId, denyGraph = false, denyJira = false }) {
  const calls = { jira: [], graph: [], asUser: 0, asApp: 0 };
  const issue = {
    id: issueId,
    key: issueKey,
    fields: {
      summary: `${label} private incident`,
      description: `${label} private description`,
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
    route,
    asUser() {
      calls.asUser += 1;
      return {
        async requestJira(url, options) {
          calls.jira.push({ url, options });
          if (url.includes('/changelog')) {
            return {
              ok: true,
              status: 200,
              async json() { return { startAt: 0, maxResults: 50, total: 0, values: [] }; }
            };
          }
          if (url.includes('/search')) {
            return {
              ok: true,
              status: 200,
              async json() { return { total: 0, issues: [] }; }
            };
          }
          if (denyJira) {
            return {
              ok: false,
              status: 403,
              async json() { return { errorMessages: ['Issue access denied'] }; }
            };
          }
          return {
            ok: true,
            status: 200,
            async json() { return issue; }
          };
        },
        async requestTeamworkGraph(query, variables) {
          calls.graph.push({ query, variables });
          if (denyGraph) {
            return { ok: false, status: 403, async json() { return {}; } };
          }
          return {
            data: {
              jiraWorkItemGoals: graphConnection([]),
              jiraWorkItemLinkedExternalDeployments: graphConnection([{
                __typename: 'ExternalDeployment',
                id: deploymentId,
                displayName: `${label} private deployment`,
                state: 'FAILED',
                environment: { displayName: 'Production', type: 'PRODUCTION' },
                provider: { name: 'Synthetic provider' },
                url: `https://example.invalid/${deploymentId}`,
                createdAt: '2026-11-30T07:45:00.000Z',
                lastUpdatedAt: '2026-11-30T07:50:00.000Z'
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
    api,
    invokeRovo: (requestedIssueKey = '') => runTracebackInvestigationAction({
      payload: {
        issueKey: requestedIssueKey,
        context: { cloudId, jira: { issueKey } }
      },
      api,
      route,
      fetchJiraIssue,
      fetchJiraChangelog,
      defaultJiraRequestTimeoutMs: DEFAULT_JIRA_REQUEST_TIMEOUT_MS,
      defaultJiraChangelogTimeoutMs: DEFAULT_CHANGELOG_TIMEOUT_MS,
      resolveActionIssueKey,
      normalizeIssue,
      fetchTeamworkGraphEvidence,
      fetchRelatedPastWork,
      buildInvestigationLeads
    })
  };
}

function loadPanelResolver(api) {
  class FakeResolver {
    constructor() { this.definitions = {}; }
    define(name, handler) { this.definitions[name] = handler; }
    getDefinitions() { return this.definitions; }
  }
  const resolverPath = require.resolve('../src/index.js');
  delete require.cache[resolverPath];
  const originalLoad = Module._load;
  Module._load = function patchedLoad(request, parent, isMain) {
    if (request === '@forge/resolver') return { default: FakeResolver };
    if (request === '@forge/api') return api;
    return originalLoad.call(this, request, parent, isMain);
  };
  try {
    return require('../src/index.js').handler.getIssueContext;
  } finally {
    Module._load = originalLoad;
    delete require.cache[resolverPath];
  }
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
    callerA.invokeRovo('ALPHA-101'),
    callerB.invokeRovo('BETA-202')
  ]);

  assert.equal(resultA.key, 'ALPHA-101');
  assert.match(resultA.summary, /TENANT_A private incident/);
  assert.equal(resultA.teamworkGraph.deployments[0].id, 'deployment-tenant-a');
  assert.equal(resultA.investigationLeads[0].sourceId, 'deployment-tenant-a');

  assert.equal(resultB.key, 'BETA-202');
  assert.match(resultB.summary, /TENANT_B private incident/);
  assert.equal(resultB.teamworkGraph.deployments[0].id, 'deployment-tenant-b');
  assert.equal(resultB.investigationLeads[0].sourceId, 'deployment-tenant-b');

  assert.doesNotMatch(JSON.stringify(resultA), /TENANT_B|deployment-tenant-b|BETA-202/);
  assert.doesNotMatch(JSON.stringify(resultB), /TENANT_A|deployment-tenant-a|ALPHA-101/);

  for (const [caller, expectedIssueKey, expectedIssueId, expectedCloudId] of [
    [callerA, 'ALPHA-101', '101', CLOUD_A],
    [callerB, 'BETA-202', '202', CLOUD_B]
  ]) {
    assert.ok(caller.calls.asUser > 0, 'each caller must execute the evidence reads in its own user context');
    assert.equal(caller.calls.asApp, 0);
    assert.equal(caller.calls.jira.some((req) => req.url.includes(`/issue/${expectedIssueKey}?`)), true);
    assert.equal(caller.calls.graph.length, 1);
    assert.equal(
      caller.calls.graph[0].variables.id,
      `ari:cloud:jira:${expectedCloudId}:issue/${expectedIssueId}`
    );
  }
});

test('panel resolver enforces active issue context and isolates concurrent callers with asymmetric permissions', async () => {
  const userWithGraph = makeCaller({
    label: 'PRIVILEGED_USER',
    issueKey: 'SHARED-7',
    issueId: '7007',
    cloudId: CLOUD_A,
    deploymentId: 'dep-secret-7'
  });
  const userWithoutGraph = makeCaller({
    label: 'RESTRICTED_USER',
    issueKey: 'SHARED-7',
    issueId: '7007',
    cloudId: CLOUD_A,
    deploymentId: 'dep-secret-7',
    denyGraph: true
  });

  const handlerPrivileged = loadPanelResolver(userWithGraph.api);
  const handlerRestricted = loadPanelResolver(userWithoutGraph.api);

  const [resPrivileged, resRestricted] = await Promise.all([
    handlerPrivileged({ payload: { issueKey: 'SHARED-7' }, context: { cloudId: CLOUD_A, extension: { issue: { key: 'SHARED-7' } } } }),
    handlerRestricted({ payload: { issueKey: 'SHARED-7' }, context: { cloudId: CLOUD_A, extension: { issue: { key: 'SHARED-7' } } } })
  ]);

  assert.ok(userWithGraph.calls.asUser > 0);
  assert.ok(userWithoutGraph.calls.asUser > 0);
  assert.equal(userWithGraph.calls.asApp + userWithoutGraph.calls.asApp, 0);
  assert.equal(resPrivileged.teamworkGraph.status, 'available');
  assert.equal(resPrivileged.teamworkGraph.deployments[0].id, 'dep-secret-7');

  assert.equal(resRestricted.teamworkGraph.status, 'unavailable');
  assert.deepEqual(resRestricted.teamworkGraph.deployments, []);
  assert.doesNotMatch(JSON.stringify(resRestricted), /dep-secret-7/);
  assert.equal(userWithGraph.calls.asApp, 0);
  assert.equal(userWithoutGraph.calls.asApp, 0);
});

test('same issue key in separate Atlassian tenants never crosses Graph object identity', async () => {
  const tenantA = makeCaller({
    label: 'TENANT_ALPHA',
    issueKey: 'OPS-9',
    issueId: '9009',
    cloudId: CLOUD_A,
    deploymentId: 'tenant-alpha-deployment'
  });
  const tenantB = makeCaller({
    label: 'TENANT_BETA',
    issueKey: 'OPS-9',
    issueId: '8008',
    cloudId: CLOUD_B,
    deploymentId: 'tenant-beta-deployment'
  });

  const [resultA, resultB] = await Promise.all([
    tenantA.invokeRovo('OPS-9'),
    tenantB.invokeRovo('OPS-9')
  ]);

  assert.equal(resultA.key, 'OPS-9');
  assert.equal(resultB.key, 'OPS-9');
  assert.equal(resultA.teamworkGraph.deployments[0].id, 'tenant-alpha-deployment');
  assert.equal(resultB.teamworkGraph.deployments[0].id, 'tenant-beta-deployment');
  assert.doesNotMatch(JSON.stringify(resultA), /tenant-beta-deployment|TENANT_BETA/);
  assert.doesNotMatch(JSON.stringify(resultB), /tenant-alpha-deployment|TENANT_ALPHA/);
  assert.equal(
    tenantA.calls.graph[0].variables.id,
    `ari:cloud:jira:${CLOUD_A}:issue/9009`
  );
  assert.equal(
    tenantB.calls.graph[0].variables.id,
    `ari:cloud:jira:${CLOUD_B}:issue/8008`
  );
  assert.equal(tenantA.calls.asApp + tenantB.calls.asApp, 0);
});

test('Jira issue permission denial stops before Teamwork Graph evidence is requested', async () => {
  const restrictedCaller = makeCaller({
    label: 'RESTRICTED_JIRA_USER',
    issueKey: 'ALPHA-101',
    issueId: '101',
    cloudId: CLOUD_A,
    deploymentId: 'must-not-be-read',
    denyJira: true
  });

  await assert.rejects(restrictedCaller.invokeRovo('ALPHA-101'), /403|forbidden|access denied/i);
  assert.equal(restrictedCaller.calls.jira.some((request) => request.url.includes('/issue/ALPHA-101?')), true);
  assert.equal(restrictedCaller.calls.graph.length, 0);
  assert.equal(restrictedCaller.calls.asApp, 0);
});

test('panel resolver does not request Graph data after the invoking user is denied Jira issue access', async () => {
  const restrictedUser = makeCaller({
    label: 'PANEL_RESTRICTED_USER',
    issueKey: 'SHARED-7',
    issueId: '7007',
    cloudId: CLOUD_A,
    deploymentId: 'must-not-be-read-by-panel',
    denyJira: true
  });
  const handler = loadPanelResolver(restrictedUser.api);

  await assert.rejects(
    handler({
      payload: { issueKey: 'SHARED-7' },
      context: { cloudId: CLOUD_A, extension: { issue: { key: 'SHARED-7' } } }
    }),
    /403|forbidden|access denied/i
  );
  assert.equal(restrictedUser.calls.graph.length, 0);
  assert.equal(restrictedUser.calls.asApp, 0);
});

test('active Jira context mismatch is rejected before either Atlassian API is called', async () => {
  const caller = makeCaller({
    label: 'TENANT_A',
    issueKey: 'ALPHA-101',
    issueId: '101',
    cloudId: CLOUD_A,
    deploymentId: 'deployment-tenant-a'
  });

  await assert.rejects(caller.invokeRovo('BETA-202'), /must match the active Jira issue context/i);
  assert.equal(caller.calls.asUser, 0);
  assert.equal(caller.calls.asApp, 0);
  assert.equal(caller.calls.jira.length, 0);
  assert.equal(caller.calls.graph.length, 0);
});


test('panel resolver scopes identical issue keys to each tenant cloud and Jira issue identity', async () => {
  const tenantA = makeCaller({
    label: 'PANEL_TENANT_ALPHA',
    issueKey: 'OPS-9',
    issueId: '9009',
    cloudId: CLOUD_A,
    deploymentId: 'panel-alpha-deployment'
  });
  const tenantB = makeCaller({
    label: 'PANEL_TENANT_BETA',
    issueKey: 'OPS-9',
    issueId: '8008',
    cloudId: CLOUD_B,
    deploymentId: 'panel-beta-deployment'
  });
  const handlerA = loadPanelResolver(tenantA.api);
  const handlerB = loadPanelResolver(tenantB.api);
  const invoke = (handler, cloudId) => handler({
    payload: { issueKey: 'OPS-9' },
    context: { cloudId, extension: { issue: { key: 'OPS-9' } } }
  });

  const [resultA, resultB] = await Promise.all([
    invoke(handlerA, CLOUD_A),
    invoke(handlerB, CLOUD_B)
  ]);

  assert.equal(resultA.teamworkGraph.deployments[0].id, 'panel-alpha-deployment');
  assert.equal(resultB.teamworkGraph.deployments[0].id, 'panel-beta-deployment');
  assert.doesNotMatch(JSON.stringify(resultA), /panel-beta-deployment|PANEL_TENANT_BETA/);
  assert.doesNotMatch(JSON.stringify(resultB), /panel-alpha-deployment|PANEL_TENANT_ALPHA/);
  assert.equal(
    tenantA.calls.graph[0].variables.id,
    `ari:cloud:jira:${CLOUD_A}:issue/9009`
  );
  assert.equal(
    tenantB.calls.graph[0].variables.id,
    `ari:cloud:jira:${CLOUD_B}:issue/8008`
  );
  assert.equal(tenantA.calls.asApp + tenantB.calls.asApp, 0);
});

test('panel resolver keeps concurrent same-tenant issue evidence separated', async () => {
  const issueA = makeCaller({
    label: 'PANEL_ISSUE_ALPHA',
    issueKey: 'OPS-11',
    issueId: '11011',
    cloudId: CLOUD_A,
    deploymentId: 'panel-issue-alpha-deployment'
  });
  const issueB = makeCaller({
    label: 'PANEL_ISSUE_BETA',
    issueKey: 'OPS-12',
    issueId: '12012',
    cloudId: CLOUD_A,
    deploymentId: 'panel-issue-beta-deployment'
  });
  const handlerA = loadPanelResolver(issueA.api);
  const handlerB = loadPanelResolver(issueB.api);
  const invoke = (handler, issueKey) => handler({
    payload: { issueKey },
    context: { cloudId: CLOUD_A, extension: { issue: { key: issueKey } } }
  });

  const [resultA, resultB] = await Promise.all([
    invoke(handlerA, 'OPS-11'),
    invoke(handlerB, 'OPS-12')
  ]);

  assert.equal(resultA.key, 'OPS-11');
  assert.equal(resultB.key, 'OPS-12');
  assert.equal(resultA.teamworkGraph.deployments[0].id, 'panel-issue-alpha-deployment');
  assert.equal(resultB.teamworkGraph.deployments[0].id, 'panel-issue-beta-deployment');
  assert.doesNotMatch(JSON.stringify(resultA), /OPS-12|panel-issue-beta-deployment/);
  assert.doesNotMatch(JSON.stringify(resultB), /OPS-11|panel-issue-alpha-deployment/);
  assert.equal(issueA.calls.asApp + issueB.calls.asApp, 0);
});


test('panel resolver rejects a requested issue that differs from the active Jira issue', async () => {
  const caller = makeCaller({
    label: 'PANEL_CONTEXT_BOUNDARY',
    issueKey: 'OPS-11',
    issueId: '11011',
    cloudId: CLOUD_A,
    deploymentId: 'must-not-be-read'
  });
  const handler = loadPanelResolver(caller.api);

  await assert.rejects(
    handler({
      payload: { issueKey: 'OPS-12' },
      context: { cloudId: CLOUD_A, extension: { issue: { key: 'OPS-11' } } }
    }),
    /currently open/i
  );
  assert.equal(caller.calls.asUser, 0);
  assert.equal(caller.calls.jira.length, 0);
  assert.equal(caller.calls.graph.length, 0);
  assert.equal(caller.calls.asApp, 0);
});


test('panel resolver preserves Jira issue context when cloud identity is unavailable', async () => {
  const caller = makeCaller({
    label: 'PANEL_NO_CLOUD_ID',
    issueKey: 'OPS-13',
    issueId: '13013',
    cloudId: CLOUD_A,
    deploymentId: 'must-not-be-read-without-cloud-id'
  });
  const handler = loadPanelResolver(caller.api);
  const result = await handler({
    payload: { issueKey: 'OPS-13' },
    context: { extension: { issue: { key: 'OPS-13' } } }
  });

  assert.equal(result.key, 'OPS-13');
  assert.equal(result.summary, 'PANEL_NO_CLOUD_ID private incident');
  // The resolver also performs the bounded changelog and related-work Jira
  // reads; assert the issue read explicitly instead of assuming one total call.
  assert.equal(
    caller.calls.jira.filter(({ url }) => url.includes('/issue/OPS-13?')).length,
    1
  );
  assert.equal(caller.calls.jira.some(({ url }) => url.includes('/changelog')), true);
  assert.equal(caller.calls.jira.some(({ url }) => url.includes('/search')), true);
  assert.equal(caller.calls.graph.length, 0);
  assert.equal(caller.calls.asApp, 0);
  assert.doesNotMatch(JSON.stringify(result), /must-not-be-read-without-cloud-id/);
});

test('panel resolver fails closed for absent, null, and empty cloud identities', async () => {
  for (const cloudId of [undefined, null, '']) {
    const caller = makeCaller({
      label: 'PANEL_INVALID_CLOUD_ID',
      issueKey: 'OPS-14',
      issueId: '14014',
      cloudId: CLOUD_A,
      deploymentId: 'must-not-be-read-with-invalid-cloud-id'
    });
    const handler = loadPanelResolver(caller.api);
    const result = await handler({
      payload: { issueKey: 'OPS-14' },
      context: {
        cloudId,
        extension: { issue: { key: 'OPS-14' } }
      }
    });

    assert.equal(result.key, 'OPS-14');
    assert.equal(caller.calls.graph.length, 0);
    assert.equal(caller.calls.asApp, 0);
    assert.doesNotMatch(JSON.stringify(result), /must-not-be-read-with-invalid-cloud-id/);
  }
});
