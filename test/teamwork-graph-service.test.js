'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { fetchTeamworkGraphEvidence } = require('../src/services/teamwork-graph');

test('queries all curated issue-context relationships as the current Atlassian user', async () => {
  let capturedQuery = '';
  let capturedVariables = null;
  let requestCount = 0;
  const graphResponse = {
    data: {
      jiraWorkItemGoals: { edges: [{ node: { id: 'goal-1', key: 'REL-1', name: 'Reliable releases', url: 'https://example.atlassian.net/goals/1' } }], pageInfo: { hasNextPage: false, endCursor: null } },
      jiraWorkItemLinkedExternalDeployments: { edges: [{ node: { id: 'deployment-1', displayName: 'Production rollout', state: 'SUCCESSFUL' } }], pageInfo: { hasNextPage: false, endCursor: null } },
      jiraWorkItemLinkedExternalPullRequests: { edges: [{ node: { id: 'pr-1', title: 'Handle checkout retries', status: 'MERGED' } }], pageInfo: { hasNextPage: false, endCursor: null } }
    }
  };
  const apiClient = {
    asUser() {
      return {
        async requestTeamworkGraph(query, variables) {
          requestCount += 1;
          capturedQuery = query;
          capturedVariables = variables;
          return graphResponse;
        }
      };
    }
  };

  const result = await fetchTeamworkGraphEvidence(
    apiClient,
    '10006',
    'c0e47565-a2b1-472f-bd30-5c1e3684bb1e'
  );

  assert.equal(requestCount, 1);
  assert.match(capturedQuery, /jiraWorkItemGoals/);
  assert.match(capturedQuery, /jiraWorkItemLinkedExternalDeployments/);
  assert.match(capturedQuery, /jiraWorkItemLinkedExternalPullRequests/);
  assert.match(capturedQuery, /first: 25/);
  assert.match(capturedQuery, /pageInfo/);
  assert.deepEqual(capturedVariables, {
    id: 'ari:cloud:jira:c0e47565-a2b1-472f-bd30-5c1e3684bb1e:issue/10006',
    goalsAfter: null,
    deploymentsAfter: null,
    pullRequestsAfter: null,
    includeGoals: true,
    includeDeployments: true,
    includePullRequests: true
  });
  assert.equal(result.status, 'available');
  assert.equal(result.goals[0].name, 'Reliable releases');
  assert.equal(result.deployments[0].title, 'Production rollout');
  assert.equal(result.pullRequests[0].title, 'Handle checkout retries');
});

test('parses the backend HTTP response shape before normalizing Teamwork Graph evidence', async () => {
  const body = {
    data: {
      jiraWorkItemGoals: { edges: [{ node: { id: 'goal-http-1', name: 'Reliable releases' } }], pageInfo: { hasNextPage: false, endCursor: null } },
      jiraWorkItemLinkedExternalDeployments: { edges: [], pageInfo: { hasNextPage: false, endCursor: null } },
      jiraWorkItemLinkedExternalPullRequests: { edges: [], pageInfo: { hasNextPage: false, endCursor: null } }
    }
  };
  const apiClient = {
    asUser() {
      return {
        async requestTeamworkGraph() {
          return {
            ok: true,
            status: 200,
            async json() { return body; }
          };
        }
      };
    }
  };

  const result = await fetchTeamworkGraphEvidence(
    apiClient,
    '10006',
    'c0e47565-a2b1-472f-bd30-5c1e3684bb1e'
  );

  assert.equal(result.status, 'available');
  assert.equal(result.goals[0].id, 'goal-http-1');
});

test('preserves safe failure state and does not parse non-2xx backend HTTP response bodies', async () => {
  let bodyRead = false;
  const apiClient = {
    asUser() {
      return {
        async requestTeamworkGraph() {
          return {
            ok: false,
            status: 403,
            async json() {
              bodyRead = true;
              return { data: null, errors: [{ message: 'Forbidden' }] };
            }
          };
        }
      };
    }
  };

  const result = await fetchTeamworkGraphEvidence(
    apiClient,
    '10006',
    'c0e47565-a2b1-472f-bd30-5c1e3684bb1e'
  );

  assert.equal(result.status, 'unavailable');
  assert.equal(bodyRead, false);
  assert.match(result.warning, /Teamwork Graph/i);
});

test('returns safe unavailable evidence when a backend HTTP response body is not valid JSON', async () => {
  const apiClient = {
    asUser() {
      return {
        async requestTeamworkGraph() {
          return {
            ok: true,
            status: 200,
            async json() { throw new SyntaxError('invalid JSON'); }
          };
        }
      };
    }
  };

  const result = await fetchTeamworkGraphEvidence(
    apiClient,
    '10006',
    'c0e47565-a2b1-472f-bd30-5c1e3684bb1e'
  );

  assert.equal(result.status, 'unavailable');
  assert.match(result.warning, /Teamwork Graph/i);
});

test('returns unavailable evidence without making a request when the issue identity is invalid', async () => {
  let requestCount = 0;
  const apiClient = {
    asUser() {
      return {
        async requestTeamworkGraph() {
          requestCount += 1;
          throw new Error('Must not be called');
        }
      };
    }
  };

  const result = await fetchTeamworkGraphEvidence(apiClient, 'DEMO-8', 'c0e47565-a2b1-472f-bd30-5c1e3684bb1e');

  assert.equal(requestCount, 0);
  assert.equal(result.status, 'unavailable');
  assert.equal(result.reason, 'ari-not-resolved');
  assert.match(result.warning, /ARI could not be resolved/i);
});

test('does not fail the Jira resolver when Teamwork Graph denies access', async () => {
  const apiClient = {
    asUser() {
      return {
        async requestTeamworkGraph() {
          return { data: null, errors: [{ message: 'Forbidden' }] };
        }
      };
    }
  };

  const result = await fetchTeamworkGraphEvidence(
    apiClient,
    '10006',
    'c0e47565-a2b1-472f-bd30-5c1e3684bb1e'
  );

  assert.equal(result.status, 'unavailable');
  assert.deepEqual(result.deployments, []);
  assert.deepEqual(result.pullRequests, []);
  assert.deepEqual(result.goals, []);
  assert.match(result.warning, /Teamwork Graph/i);
});

test('normalizes partial GraphQL data without throwing away linked evidence', async () => {
  const apiClient = {
    asUser() {
      return {
        async requestTeamworkGraph() {
          return {
            data: {
              jiraWorkItemGoals: { edges: [] },
              jiraWorkItemLinkedExternalDeployments: {
                edges: [{ node: { id: 'deployment-2', displayName: 'Staging deploy', state: 'IN_PROGRESS' } }]
              },
              jiraWorkItemLinkedExternalPullRequests: { edges: [] }
            },
            errors: [{ message: 'Pull request relationship not visible' }]
          };
        }
      };
    }
  };

  const result = await fetchTeamworkGraphEvidence(
    apiClient,
    '10006',
    'c0e47565-a2b1-472f-bd30-5c1e3684bb1e'
  );

  assert.equal(result.status, 'partial');
  assert.equal(result.deployments.length, 1);
  assert.equal(result.pullRequests.length, 0);
});

test('rejects redirects before parsing their response bodies', async () => {
  let bodyRead = false;
  const apiClient = {
    asUser() {
      return {
        async requestTeamworkGraph() {
          return {
            status: 302,
            async json() {
              bodyRead = true;
              return {
                data: {
                  jiraWorkItemGoals: { edges: [], pageInfo: { hasNextPage: false, endCursor: null } },
                  jiraWorkItemLinkedExternalDeployments: { edges: [], pageInfo: { hasNextPage: false, endCursor: null } },
                  jiraWorkItemLinkedExternalPullRequests: { edges: [], pageInfo: { hasNextPage: false, endCursor: null } }
                }
              };
            }
          };
        }
      };
    }
  };

  const result = await fetchTeamworkGraphEvidence(
    apiClient,
    '10006',
    'c0e47565-a2b1-472f-bd30-5c1e3684bb1e'
  );

  assert.equal(result.status, 'unavailable');
  assert.equal(bodyRead, false);
  assert.match(result.warning, /Teamwork Graph/i);
});


test('distinguishes Graph permission denial from an unresolved issue ARI', async () => {
  const apiClient = {
    asUser() {
      return {
        async requestTeamworkGraph() {
          return { ok: false, status: 403, async json() { throw new Error('must not parse'); } };
        }
      };
    }
  };
  const result = await fetchTeamworkGraphEvidence(
    apiClient, '10006', 'c0e47565-a2b1-472f-bd30-5c1e3684bb1e'
  );
  assert.equal(result.status, 'unavailable');
  assert.equal(result.reason, 'permission-denied');
  assert.match(result.warning, /Graph evidence unavailable: permission denied/i);
  assert.doesNotMatch(result.warning, /403|Forbidden|token/i);
});

test('retries HTTP 429 with bounded backoff and succeeds when the next attempt is accepted', async () => {
  let calls = 0;
  const apiClient = {
    asUser() {
      return {
        async requestTeamworkGraph() {
          calls += 1;
          if (calls < 3) return { ok: false, status: 429, async json() { throw new Error('must not parse'); } };
          return {
            data: {
              jiraWorkItemGoals: { edges: [{ node: { id: 'goal-after-retry', name: 'Accepted' } }], pageInfo: { hasNextPage: false, endCursor: null } },
              jiraWorkItemLinkedExternalDeployments: { edges: [], pageInfo: { hasNextPage: false, endCursor: null } },
              jiraWorkItemLinkedExternalPullRequests: { edges: [], pageInfo: { hasNextPage: false, endCursor: null } }
            }
          };
        }
      };
    }
  };
  const result = await fetchTeamworkGraphEvidence(
    apiClient, '10006', 'c0e47565-a2b1-472f-bd30-5c1e3684bb1e'
  );
  assert.equal(calls, 3);
  assert.equal(result.status, 'available');
  assert.equal(result.goals[0].id, 'goal-after-retry');
});

test('reports rate limiting after the bounded retry budget is exhausted', async () => {
  let calls = 0;
  const apiClient = {
    asUser() {
      return {
        async requestTeamworkGraph() {
          calls += 1;
          return { ok: false, status: 429 };
        }
      };
    }
  };
  const result = await fetchTeamworkGraphEvidence(
    apiClient, '10006', 'c0e47565-a2b1-472f-bd30-5c1e3684bb1e'
  );
  assert.equal(calls, 3);
  assert.equal(result.status, 'unavailable');
  assert.equal(result.reason, 'rate-limited');
  assert.match(result.warning, /rate-limited.*bounded retries/i);
});


test('classifies a thrown organization permission error without leaking upstream details', async () => {
  const apiClient = {
    asUser() {
      return {
        async requestTeamworkGraph() {
          throw new Error('User is not permitted to query this organization: private internal detail');
        }
      };
    }
  };
  const result = await fetchTeamworkGraphEvidence(
    apiClient, '10006', 'c0e47565-a2b1-472f-bd30-5c1e3684bb1e'
  );
  assert.equal(result.status, 'unavailable');
  assert.equal(result.reason, 'permission-denied');
  assert.match(result.warning, /Graph evidence unavailable: permission denied/i);
  assert.doesNotMatch(result.warning, /private internal detail|not permitted/i);
});


test('preserves readable linked evidence while classifying a field-level permission denial', async () => {
  const privateDetail = 'restricted graph field for another team';
  const apiClient = {
    asUser() {
      return {
        async requestTeamworkGraph() {
          return {
            data: {
              jiraWorkItemGoals: { edges: [], pageInfo: { hasNextPage: false, endCursor: null } },
              jiraWorkItemLinkedExternalDeployments: {
                edges: [{
                  node: {
                    id: 'deployment-readable',
                    displayName: 'Visible deployment',
                    state: 'FAILED'
                  }
                }],
                pageInfo: { hasNextPage: false, endCursor: null }
              },
              jiraWorkItemLinkedExternalPullRequests: null
            },
            errors: [{
              message: privateDetail,
              path: ['jiraWorkItemLinkedExternalPullRequests'],
              extensions: { code: 'PERMISSION_DENIED' }
            }]
          };
        }
      };
    }
  };

  const result = await fetchTeamworkGraphEvidence(
    apiClient, '10006', 'c0e47565-a2b1-472f-bd30-5c1e3684bb1e'
  );

  assert.equal(result.status, 'partial');
  assert.equal(result.reason, 'permission-denied');
  assert.equal(result.deployments.length, 1);
  assert.equal(result.deployments[0].id, 'deployment-readable');
  assert.deepEqual(result.pullRequests, []);
  assert.match(result.warning, /permission denied/i);
  assert.doesNotMatch(result.warning, /restricted graph field|another team|PERMISSION_DENIED/i);
});
