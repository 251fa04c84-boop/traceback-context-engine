'use strict';

// Stress concurrent invocations with tenant-specific identities and cursors.
// Every invocation gets a separate asUser client, mirroring Forge's per-request
// identity boundary. Any shared mutable pagination state would cross-contaminate
// issue ARIs, cursors, or returned evidence and fail these assertions.
const test = require('node:test');
const assert = require('node:assert/strict');
const { fetchTeamworkGraphEvidence } = require('../src/services/teamwork-graph');

const INVOCATIONS = 2_000;

function cloudId(index) {
  return '00000000-0000-4000-8000-' + index.toString(16).padStart(12, '0');
}

function connection(nodes = [], hasNextPage = false, endCursor = null) {
  return {
    edges: nodes.map((node) => ({ node })),
    pageInfo: { hasNextPage, endCursor }
  };
}

function isolatedClient(index, observed) {
  let page = 0;
  const expectedCursor = 'tenant-cursor-' + index;
  return {
    asUser() {
      return {
        async requestTeamworkGraph(_query, variables) {
          page += 1;
          observed.push({ index, page, variables });
          assert.equal(
            variables.id,
            'ari:cloud:jira:' + cloudId(index) + ':issue/' + (100_000 + index),
            'tenant identity crossed at invocation ' + index
          );

          if (page === 1) {
            assert.equal(variables.goalsAfter, null);
            assert.equal(variables.includeGoals, true);
            return {
              data: {
                jiraWorkItemGoals: connection([
                  { id: 'goal-' + index + '-first', name: 'Tenant ' + index + ' first page' }
                ], true, expectedCursor),
                jiraWorkItemLinkedExternalDeployments: connection(),
                jiraWorkItemLinkedExternalPullRequests: connection()
              }
            };
          }

          assert.equal(page, 2, 'unexpected extra page for invocation ' + index);
          assert.equal(
            variables.goalsAfter,
            expectedCursor,
            'pagination cursor crossed tenant boundary at invocation ' + index
          );
          assert.equal(variables.includeGoals, true);
          assert.equal(variables.includeDeployments, false);
          assert.equal(variables.includePullRequests, false);
          return {
            data: {
              jiraWorkItemGoals: connection([
                { id: 'goal-' + index + '-second', name: 'Tenant ' + index + ' second page' }
              ])
            }
          };
        }
      };
    }
  };
}

test('2,000 concurrent tenant-scoped Graph investigations never share issue identity or pagination cursors', async () => {
  const observed = [];
  const results = await Promise.all(
    Array.from({ length: INVOCATIONS }, async (_, offset) => {
      const index = offset + 1;
      const result = await fetchTeamworkGraphEvidence(
        isolatedClient(index, observed),
        String(100_000 + index),
        cloudId(index)
      );
      return { index, result };
    })
  );

  assert.equal(observed.length, INVOCATIONS * 2);
  assert.equal(results.length, INVOCATIONS);

  for (const { index, result } of results) {
    assert.equal(result.status, 'available', 'unexpected status for tenant ' + index);
    assert.deepEqual(
      result.goals.map((goal) => goal.id),
      ['goal-' + index + '-first', 'goal-' + index + '-second'],
      'evidence leaked or was lost for tenant ' + index
    );
    assert.deepEqual(result.truncatedCategories, []);
  }

  for (let index = 1; index <= INVOCATIONS; index += 1) {
    const calls = observed.filter((entry) => entry.index === index);
    assert.equal(calls.length, 2, 'wrong request count for tenant ' + index);
    assert.deepEqual(calls.map((entry) => entry.page), [1, 2]);
  }
});

test('concurrent requests preserve fail-closed identity validation without invoking another tenant client', async () => {
  let validTenantCalls = 0;
  const validClient = {
    asUser() {
      return {
        async requestTeamworkGraph() {
          validTenantCalls += 1;
          return {
            data: {
              jiraWorkItemGoals: connection(),
              jiraWorkItemLinkedExternalDeployments: connection(),
              jiraWorkItemLinkedExternalPullRequests: connection()
            }
          };
        }
      };
    }
  };

  const [valid, invalid] = await Promise.all([
    fetchTeamworkGraphEvidence(validClient, '10006', cloudId(7)),
    fetchTeamworkGraphEvidence(validClient, '../10006', cloudId(8))
  ]);

  assert.equal(valid.status, 'empty');
  assert.equal(invalid.status, 'unavailable');
  assert.equal(validTenantCalls, 1);
});

test('1,000 concurrent repeated-cursor attacks terminate independently and mark evidence partial', async () => {
  const invocations = 1_000;
  const results = await Promise.all(
    Array.from({ length: invocations }, async (_, offset) => {
      const index = offset + 1;
      let calls = 0;
      const cursor = 'repeated-cursor-' + index;
      const client = {
        asUser() {
          return {
            async requestTeamworkGraph() {
              calls += 1;
              return {
                data: {
                  jiraWorkItemGoals: connection([
                    { id: 'cycle-' + index + '-page-' + calls, name: 'Cycle page ' + calls }
                  ], true, cursor),
                  ...(calls === 1 ? {
                    jiraWorkItemLinkedExternalDeployments: connection(),
                    jiraWorkItemLinkedExternalPullRequests: connection()
                  } : {})
                }
              };
            }
          };
        }
      };
      const result = await fetchTeamworkGraphEvidence(
        client,
        String(300_000 + index),
        cloudId(10_000 + index)
      );
      return { index, calls, result };
    })
  );

  for (const { index, calls, result } of results) {
    assert.equal(calls, 2, 'cursor loop did not terminate at invocation ' + index);
    assert.equal(result.status, 'partial', 'cursor loop was not marked partial at invocation ' + index);
    assert.deepEqual(
      result.goals.map((goal) => goal.id),
      ['cycle-' + index + '-page-1', 'cycle-' + index + '-page-2']
    );
    assert.deepEqual(result.truncatedCategories, ['goals']);
  }
});
