'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { fetchJiraChangelog, CHANGELOG_PAGE_SIZE } = require('../src/services/jira-changelog');

test('retrieves a bounded page of Jira change history and reports pagination as partial', async () => {
  const calls = [];
  const result = await fetchJiraChangelog(async (startAt, maxResults) => {
    calls.push({ startAt, maxResults });
    return {
      ok: true,
      status: 200,
      async json() {
        return {
          startAt,
          maxResults,
          total: 60,
          isLast: startAt > 0,
          values: [{
            id: startAt > 0 ? 'history-latest' : 'history-oldest',
            created: startAt > 0 ? '2026-12-02T09:30:00Z' : '2026-11-01T09:30:00Z',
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
  assert.deepEqual(calls, [{ startAt: 0, maxResults: 50 }, { startAt: 10, maxResults: 50 }]);
  assert.equal(result.status, 'partial');
  assert.equal(result.total, 60);
  assert.equal(result.startAt, 10);
  assert.equal(result.histories.length, 1);
  assert.equal(result.histories[0].id, 'history-latest');
  assert.deepEqual(result.histories[0].items, [
    { field: 'status', from: 'Open', to: 'In Progress' },
    { field: 'priority', from: 'Low', to: 'High' }
  ]);
  assert.equal(result.warning.includes('Do not expose'), false);
  assert.match(result.warning, /most recent page/i);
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


test('preserves the first Jira history page as partial evidence if the newest page fails', async () => {
  const calls = [];
  const result = await fetchJiraChangelog(async (startAt, maxResults) => {
    calls.push({ startAt, maxResults });
    if (startAt > 0) throw new Error('upstream unavailable');
    return {
      ok: true,
      status: 200,
      async json() {
        return {
          startAt: 0,
          maxResults: 50,
          total: 60,
          isLast: false,
          values: [{ id: 'oldest-page', created: '2026-11-01T09:00:00Z', items: [] }]
        };
      }
    };
  });
  assert.deepEqual(calls, [{ startAt: 0, maxResults: 50 }, { startAt: 10, maxResults: 50 }]);
  assert.equal(result.status, 'partial');
  assert.equal(result.histories[0].id, 'oldest-page');
  assert.match(result.warning, /newest.*could not be loaded/i);
});


test('respects Jira API page-size caps when locating the newest changelog page', async () => {
  const starts = [];
  const result = await fetchJiraChangelog(async (startAt, maxResults) => {
    starts.push({ startAt, maxResults });
    return {
      ok: true,
      status: 200,
      async json() {
        return {
          startAt,
          maxResults: 20,
          total: 60,
          isLast: startAt > 0,
          values: [{ id: startAt === 0 ? 'old' : 'new', created: '2026-12-01T10:00:00Z', items: [] }]
        };
      }
    };
  });
  assert.deepEqual(starts, [{ startAt: 0, maxResults: 50 }, { startAt: 40, maxResults: 20 }]);
  assert.equal(result.status, 'partial');
  assert.equal(result.histories[0].id, 'new');
});

test('marks malformed Jira history entries as partial instead of silently dropping them', async () => {
  const result = await fetchJiraChangelog(async () => ({
    ok: true,
    status: 200,
    async json() {
      return {
        startAt: 0,
        maxResults: 50,
        total: 2,
        values: [
          { id: 'valid', created: '2026-12-01T10:00:00Z', items: [] },
          null
        ]
      };
    }
  }));

  assert.equal(result.status, 'partial');
  assert.equal(result.histories.length, 1);
  assert.equal(result.total, 2);
  assert.equal(result.malformedRecords, 1);
  assert.equal(result.truncated, true);
  assert.match(result.warning, /malformed.*omitted/i);
});

test('deduplicates repeated changelog history entries by id without inflating unobserved count', async () => {
  const result = await fetchJiraChangelog(async () => ({
    ok: true,
    status: 200,
    async json() {
      return {
        startAt: 0,
        maxResults: 50,
        total: 2,
        values: [
          { id: 'dup-1', created: '2026-12-01T10:00:00Z', items: [{ field: 'status', fromString: 'Open', toString: 'In Progress' }] },
          { id: 'dup-1', created: '2026-12-01T10:00:00Z', items: [{ field: 'status', fromString: 'Open', toString: 'In Progress' }] }
        ]
      };
    }
  }));

  assert.equal(result.status, 'available');
  assert.equal(result.histories.length, 1);
  assert.equal(result.duplicateRecords, 1);
  assert.equal(result.truncated, false);
});
