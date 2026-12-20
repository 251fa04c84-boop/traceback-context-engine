'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { fetchTeamworkGraphEvidence, TEAMWORK_GRAPH_QUERY, MAX_RATE_LIMIT_RETRIES } = require('../src/services/teamwork-graph');

test('uses a company_operation GraphQL operation name for Teamwork Graph', () => {
  const match = TEAMWORK_GRAPH_QUERY.match(/^\s*query\s+([A-Za-z][A-Za-z0-9_]*)/);
  assert.ok(match, 'Teamwork Graph query must declare an operation name');
  assert.match(match[1], /^[A-Za-z][A-Za-z0-9]{2,}_[A-Za-z][A-Za-z0-9]{3,}$/);
  assert.equal(match[1], 'traceback_issueEvidence');
});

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

test('retries boundedly on HTTP 429 rate limits and recovers when a retry succeeds', async () => {
  let attempts = 0;
  const apiClient = {
    asUser() {
      return {
        async requestTeamworkGraph() {
          attempts += 1;
          if (attempts === 1) {
            return { ok: false, status: 429, async json() { return {}; } };
          }
          return {
            data: {
              jiraWorkItemGoals: { edges: [], pageInfo: { hasNextPage: false, endCursor: null } },
              jiraWorkItemLinkedExternalDeployments: {
                edges: [{ node: { id: 'dep-retry-1', displayName: 'Prod rollout', state: 'SUCCESSFUL' } }],
                pageInfo: { hasNextPage: false, endCursor: null }
              },
              jiraWorkItemLinkedExternalPullRequests: { edges: [], pageInfo: { hasNextPage: false, endCursor: null } }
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

  assert.equal(attempts, 2);
  assert.equal(result.status, 'available');
  assert.equal(result.deployments[0].id, 'dep-retry-1');
});

test('stops retrying after MAX_RATE_LIMIT_RETRIES when HTTP 429 persists', async () => {
  let attempts = 0;
  const apiClient = {
    asUser() {
      return {
        async requestTeamworkGraph() {
          attempts += 1;
          return { ok: false, status: 429, async json() { return {}; } };
        }
      };
    }
  };

  const result = await fetchTeamworkGraphEvidence(
    apiClient,
    '10006',
    'c0e47565-a2b1-472f-bd30-5c1e3684bb1e'
  );

  assert.equal(attempts, MAX_RATE_LIMIT_RETRIES + 1);
  assert.equal(result.status, 'unavailable');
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
  assert.match(result.warning, /issue/i);
});

test('paginates each evidence category independently up to its per-category page limit', async () => {
  let requestCount = 0;
  const apiClient = {
    asUser() {
      return {
        async requestTeamworkGraph(_query, variables) {
          requestCount += 1;
          const data = {};
          const categories = [
            ['goals', 'jiraWorkItemGoals', 'goalsAfter', (page) => ({ id: `goal-${page}`, name: `Goal ${page}` })],
            ['deployments', 'jiraWorkItemLinkedExternalDeployments', 'deploymentsAfter', (page) => ({ id: `deployment-${page}`, displayName: `Deployment ${page}`, state: 'SUCCESSFUL' })],
            ['pullRequests', 'jiraWorkItemLinkedExternalPullRequests', 'pullRequestsAfter', (page) => ({ id: `pr-${page}`, title: `Pull request ${page}`, status: 'MERGED' })]
          ];
          for (const [key, field, cursorField, makeNode] of categories) {
            const includeField = key === 'goals' ? 'includeGoals'
              : key === 'deployments' ? 'includeDeployments' : 'includePullRequests';
            if (!variables[includeField]) continue;
            const cursor = variables[cursorField];
            const page = cursor ? Number(cursor.split('-')[1]) : 0;
            data[field] = {
              edges: [{ node: makeNode(page) }],
              pageInfo: { hasNextPage: page < 2, endCursor: page < 2 ? `${key}-${page + 1}` : null }
            };
          }
          return { data };
        }
      };
    }
  };

  const result = await fetchTeamworkGraphEvidence(
    apiClient,
    '10006',
    'c0e47565-a2b1-472f-bd30-5c1e3684bb1e'
  );

  assert.equal(requestCount, 3);
  assert.equal(result.goals.length, 3);
  assert.equal(result.deployments.length, 3);
  assert.equal(result.pullRequests.length, 3);
  assert.equal(result.status, 'available');
  assert.deepEqual(result.truncatedCategories, []);
});

test('deduplicates repeated evidence IDs across pages without dropping distinct records', async () => {
  let calls = 0;
  const apiClient = {
    asUser() {
      return {
        async requestTeamworkGraph() {
          calls += 1;
          const goalEdges = calls === 1
            ? [
              { node: { id: 'goal-shared', name: 'First version' } },
              { node: { id: 'goal-unique-1', name: 'Unique one' } },
              { node: { name: 'Missing identifier' } }
            ]
            : [
              { node: { id: 'goal-shared', name: 'Conflicting later version' } },
              { node: { id: 'goal-unique-2', name: 'Unique two' } }
            ];
          return {
            data: {
              jiraWorkItemGoals: {
                edges: goalEdges,
                pageInfo: { hasNextPage: calls === 1, endCursor: calls === 1 ? 'goals-page-2' : null }
              },
              jiraWorkItemLinkedExternalDeployments: { edges: [], pageInfo: { hasNextPage: false, endCursor: null } },
              jiraWorkItemLinkedExternalPullRequests: { edges: [], pageInfo: { hasNextPage: false, endCursor: null } }
            }
          };
        }
      };
    }
  };
  const result = await fetchTeamworkGraphEvidence(apiClient, '10006', 'c0e47565-a2b1-472f-bd30-5c1e3684bb1e');
  assert.equal(calls, 2);
  assert.equal(result.status, 'available');
  assert.deepEqual(result.goals.map((goal) => goal.id), ['goal-shared', 'goal-unique-1', 'goal-unique-2']);
  assert.equal(result.goals[0].name, 'First version');
});

test('marks a category partial when pagination metadata is missing after receiving records', async () => {
  const apiClient = {
    asUser() {
      return {
        async requestTeamworkGraph() {
          return {
            data: {
              jiraWorkItemGoals: { edges: [{ node: { id: 'goal-metadata-1', name: 'Goal' } }] },
              jiraWorkItemLinkedExternalDeployments: { edges: [], pageInfo: { hasNextPage: false, endCursor: null } },
              jiraWorkItemLinkedExternalPullRequests: { edges: [], pageInfo: { hasNextPage: false, endCursor: null } }
            }
          };
        }
      };
    }
  };
  const result = await fetchTeamworkGraphEvidence(apiClient, '10006', 'c0e47565-a2b1-472f-bd30-5c1e3684bb1e');
  assert.equal(result.status, 'partial');
  assert.equal(result.goals.length, 1);
  assert.deepEqual(result.truncatedCategories, ['goals']);
  assert.match(result.warning, /could not be loaded|pagination/i);
});

test('marks a category partial when the server repeats a pagination cursor', async () => {
  let calls = 0;
  const apiClient = {
    asUser() {
      return {
        async requestTeamworkGraph() {
          calls += 1;
          const edges = [{ node: { id: `goal-repeat-${calls}`, name: 'Goal' } }];
          return {
            data: {
              jiraWorkItemGoals: { edges, pageInfo: { hasNextPage: true, endCursor: 'same-cursor' } },
              jiraWorkItemLinkedExternalDeployments: { edges: [], pageInfo: { hasNextPage: false, endCursor: null } },
              jiraWorkItemLinkedExternalPullRequests: { edges: [], pageInfo: { hasNextPage: false, endCursor: null } }
            }
          };
        }
      };
    }
  };
  const result = await fetchTeamworkGraphEvidence(apiClient, '10006', 'c0e47565-a2b1-472f-bd30-5c1e3684bb1e');
  assert.equal(calls, 2);
  assert.equal(result.status, 'partial');
  assert.equal(result.goals.length, 2);
  assert.deepEqual(result.truncatedCategories, ['goals']);
  assert.match(result.warning, /Pagination could not be completed/i);
});

test('marks a category partial when a later page returns a permission error', async () => {
  let calls = 0;
  const apiClient = {
    asUser() {
      return {
        async requestTeamworkGraph() {
          calls += 1;
          if (calls === 1) {
            return {
              data: {
                jiraWorkItemGoals: { edges: [{ node: { id: 'goal-before-denial', name: 'Visible goal' } }], pageInfo: { hasNextPage: true, endCursor: 'next-goal' } },
                jiraWorkItemLinkedExternalDeployments: { edges: [], pageInfo: { hasNextPage: false, endCursor: null } },
                jiraWorkItemLinkedExternalPullRequests: { edges: [], pageInfo: { hasNextPage: false, endCursor: null } }
              }
            };
          }
          return {
            data: null,
            errors: [{ message: 'Forbidden', extensions: { code: 'PERMISSION_DENIED' } }]
          };
        }
      };
    }
  };
  const result = await fetchTeamworkGraphEvidence(apiClient, '10006', 'c0e47565-a2b1-472f-bd30-5c1e3684bb1e');
  assert.equal(calls, 2);
  assert.equal(result.status, 'partial');
  assert.equal(result.goals.length, 1);
  assert.deepEqual(result.truncatedCategories, ['goals']);
  assert.match(result.warning, /could not be loaded/i);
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
                edges: [{ node: { id: 'deployment-readable', displayName: 'Visible deployment', state: 'FAILED' } }],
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
