'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { fetchTeamworkGraphEvidence } = require('../src/services/teamwork-graph');

const ISSUE_ID = '10006';
const CLOUD_ID = 'c0e47565-a2b1-472f-bd30-5c1e3684bb1e';

test('fails closed when the current-user API client is missing', async () => {
  let requestCount = 0;
  const result = await fetchTeamworkGraphEvidence({}, ISSUE_ID, CLOUD_ID);

  assert.equal(result.status, 'unavailable');
  assert.match(result.warning, /current-user API client is not available/i);
  assert.equal(requestCount, 0);
});

test('does not fall back to app authorization when the current-user API client is unavailable', async () => {
  let asAppCalls = 0;
  let graphCalls = 0;
  const apiClient = {
    asUser() { return null; },
    asApp() {
      asAppCalls += 1;
      return {
        async requestTeamworkGraph() {
          graphCalls += 1;
          throw new Error('App-level Graph access must never be used.');
        }
      };
    }
  };

  const result = await fetchTeamworkGraphEvidence(apiClient, ISSUE_ID, CLOUD_ID);

  assert.equal(result.status, 'unavailable');
  assert.equal(asAppCalls, 0);
  assert.equal(graphCalls, 0);
});

test('contains current-user client initialization failures without leaking details', async () => {
  const apiClient = {
    asUser() {
      throw new Error('private authorization internals');
    },
    asApp() {
      throw new Error('App-level authorization is prohibited.');
    }
  };

  const result = await fetchTeamworkGraphEvidence(apiClient, ISSUE_ID, CLOUD_ID);

  assert.equal(result.status, 'unavailable');
  assert.equal(result.reason, 'upstream-error');
  assert.match(result.warning, /current-user Graph access failed/i);
  assert.doesNotMatch(result.warning, /private authorization internals|app-level/i);
});

test('does not call Graph when the current-user client lacks requestTeamworkGraph', async () => {
  let graphCalls = 0;
  const apiClient = {
    asUser() {
      return {
        async requestJira() { return { ok: true }; }
      };
    },
    asApp() {
      throw new Error('App-level authorization is prohibited.');
    }
  };

  const result = await fetchTeamworkGraphEvidence(apiClient, ISSUE_ID, CLOUD_ID);

  assert.equal(result.status, 'unavailable');
  assert.match(result.warning, /current-user API client is not available/i);
  assert.equal(graphCalls, 0);
});
