'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { fetchTeamworkGraphEvidence } = require('../src/services/teamwork-graph');

function isolatedApi(userLabel) {
  const calls = [];
  const api = {
    asUser() {
      return {
        async requestTeamworkGraph(_query, variables) {
          calls.push(variables);
          return {
            data: {
              jiraWorkItemGoals: {
                edges: [{ node: { id: userLabel + '-goal', name: userLabel + ' private goal' } }],
                pageInfo: { hasNextPage: false, endCursor: null }
              },
              jiraWorkItemLinkedExternalDeployments: {
                edges: [],
                pageInfo: { hasNextPage: false, endCursor: null }
              },
              jiraWorkItemLinkedExternalPullRequests: {
                edges: [],
                pageInfo: { hasNextPage: false, endCursor: null }
              }
            }
          };
        }
      };
    }
  };
  return { api, calls };
}

test('keeps concurrent current-user Graph evidence isolated across site contexts', async () => {
  const first = isolatedApi('user-a');
  const second = isolatedApi('user-b');
  const firstCloudId = 'c0e47565-a2b1-472f-bd30-5c1e3684bb1e';
  const secondCloudId = 'f3a80fda-b810-47e6-806b-ba68cca6507a';

  const [firstResult, secondResult] = await Promise.all([
    fetchTeamworkGraphEvidence(first.api, '10001', firstCloudId),
    fetchTeamworkGraphEvidence(second.api, '20002', secondCloudId)
  ]);

  assert.equal(first.calls.length, 1);
  assert.equal(second.calls.length, 1);
  assert.equal(first.calls[0].id, 'ari:cloud:jira:' + firstCloudId + ':issue/10001');
  assert.equal(second.calls[0].id, 'ari:cloud:jira:' + secondCloudId + ':issue/20002');

  assert.equal(firstResult.status, 'available');
  assert.equal(secondResult.status, 'available');
  assert.deepEqual(firstResult.goals.map((goal) => goal.id), ['user-a-goal']);
  assert.deepEqual(secondResult.goals.map((goal) => goal.id), ['user-b-goal']);
  assert.doesNotMatch(JSON.stringify(firstResult), /user-b/);
  assert.doesNotMatch(JSON.stringify(secondResult), /user-a/);
});
