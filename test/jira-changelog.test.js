'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { fetchJiraChangelog, CHANGELOG_PAGE_SIZE } = require('../src/services/jira-changelog');

test('retrieves a bounded page of Jira change history and reports pagination as partial', async () => {
  let calls = 0;
  const result = await fetchJiraChangelog(async () => {
    calls += 1;
    return {
      ok: true,
      status: 200,
      async json() {
        return {
          startAt: 0,
          maxResults: 50,
          total: 60,
          isLast: false,
          values: [{
            id: '1001',
            created: '2026-12-01T09:30:00Z',
            author: { displayName: 'Do not expose this author' },
            items: [
              { field: 'status', fromString: 'Open', toString: 'In Progress' },
              { field: 'assignee', fromString: 'Private user', toString: 'Another private user' },
              { field: 'priority', fromString: 'Low', toString: 'High' }
            ]
          }]
        };
      }
    };
  });
  assert.equal(calls, 1);
  assert.equal(result.status, 'partial');
  assert.equal(result.total, 60);
  assert.equal(result.histories.length, 1);
  assert.deepEqual(result.histories[0].items, [
    { field: 'status', from: 'Open', to: 'In Progress' },
    { field: 'priority', from: 'Low', to: 'High' }
  ]);
  assert.equal(result.warning.includes('Do not expose'), false);
  assert.equal(result.truncated, true);
  assert.equal(result.maxResults, CHANGELOG_PAGE_SIZE);
});

test('reports a genuinely empty Jira changelog distinctly', async () => {
  const result = await fetchJiraChangelog(async () => ({
    ok: true,
    status: 200,
    async json() { return { startAt: 0, maxResults: 50, total: 0, isLast: true, values: [] }; }
  }));
  assert.equal(result.status, 'empty');
  assert.deepEqual(result.histories, []);
  assert.equal(result.truncated, false);
});

test('fails soft when Jira change history is denied or unavailable', async () => {
  const result = await fetchJiraChangelog(async () => ({
    ok: false,
    status: 403,
    async json() { throw new Error('private upstream detail'); }
  }));
  assert.equal(result.status, 'unavailable');
  assert.equal(result.histories.length, 0);
  assert.match(result.warning, /could not be loaded/i);
  assert.equal(result.warning.includes('private upstream'), false);
});

test('fails soft when the Jira changelog response body is malformed', async () => {
  const result = await fetchJiraChangelog(async () => ({
    ok: true,
    status: 200,
    async json() { return { values: 'not-an-array' }; }
  }));
  assert.equal(result.status, 'unavailable');
});

test('applies a hard timeout to the optional Jira changelog request', async () => {
  const result = await fetchJiraChangelog(
    async () => new Promise(() => {}),
    5
  );
  assert.equal(result.status, 'unavailable');
  assert.match(result.warning, /timed out/i);
});
