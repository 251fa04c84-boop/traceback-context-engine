'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { fetchRelatedPastWork } = require('../src/services/related-past-work');

function route(strings, ...values) {
  return strings.reduce((result, part, index) => result + part + (values[index] ?? ''), '');
}

function fixture() {
  const calls = { asUser: 0, asApp: 0, request: [] };
  const api = {
    asUser() {
      calls.asUser += 1;
      return {
        async requestJira(url, options) {
          calls.request.push({ url, options });
          return {
            ok: true,
            status: 200,
            async json() {
              return { issues: [{ key: 'PAY-99', fields: { summary: 'Payment retry queue', status: { name: 'Open' }, updated: '2026-11-30T10:00:00Z' } }] };
            }
          };
        }
      };
    },
    asApp() {
      calls.asApp += 1;
      throw new Error('Related past work must never use app-level authorization.');
    }
  };
  return { api, calls };
}

test('retrieves related past work through a current-user Jira search only', async () => {
  const { api, calls } = fixture();
  const result = await fetchRelatedPastWork(api, route, {
    key: 'PAY-100', projectKey: 'PAY', summary: 'Payment retry queue',
    description: '', created: '2026-12-01T10:00:00Z', labels: [], components: []
  });
  assert.equal(calls.asUser, 1);
  assert.equal(calls.asApp, 0);
  assert.equal(calls.request.length, 1);
  assert.match(calls.request[0].url, /\/rest\/api\/3\/search\/jql\?/);
  assert.match(calls.request[0].url, /project = PAY/);
  assert.equal(result.status, 'available');
  assert.equal(result.items[0].key, 'PAY-99');
  assert.equal(result.items[0].url, '/browse/PAY-99');
});

test('fails soft when Jira denies or cannot complete the optional search', async () => {
  const { api } = fixture();
  api.asUser = () => ({ requestJira: async () => ({ ok: false, status: 403 }) });
  const result = await fetchRelatedPastWork(api, route, {
    key: 'PAY-100', projectKey: 'PAY', summary: 'payment retry', created: '2026-12-01T10:00:00Z'
  });
  assert.equal(result.status, 'unavailable');
  assert.deepEqual(result.items, []);
  assert.match(result.warning, /current user/);
});

test('marks enhanced Jira search/jql results partial when isLast is false or nextPageToken is returned', async () => {
  const { api } = fixture();
  api.asUser = () => ({
    requestJira: async () => ({
      ok: true,
      status: 200,
      async json() {
        return {
          isLast: false,
          nextPageToken: 'token-page-2',
          issues: [{
            key: 'PAY-301',
            fields: { summary: 'Payment retry queue', status: { name: 'Open' }, updated: '2026-11-30T10:00:00Z' }
          }]
        };
      }
    })
  });
  const result = await fetchRelatedPastWork(api, route, {
    key: 'PAY-100', projectKey: 'PAY', summary: 'Payment retry queue',
    description: '', created: '2026-12-01T10:00:00Z', labels: [], components: []
  });
  assert.equal(result.status, 'partial');
  assert.equal(result.truncated, true);
  assert.equal(result.items.length, 1);
  assert.match(result.warning, /capped at 25/);
});

test('does not issue a Jira search without safe project context and query terms', async () => {
  const { api, calls } = fixture();
  const result = await fetchRelatedPastWork(api, route, { key: 'PAY-100', projectKey: 'bad', summary: 'retry', labels: [], components: [] });
  assert.equal(result.status, 'not_searched');
  assert.match(result.warning, /not searched/i);
  assert.equal(calls.asUser, 0);
});


test('marks bounded Jira search results partial when more than 25 matches exist', async () => {
  const { api } = fixture();
  api.asUser = () => ({
    requestJira: async () => ({
      ok: true,
      status: 200,
      async json() {
        return {
          total: 30,
          issues: Array.from({ length: 25 }, (_, index) => ({
            key: 'PAY-' + (200 + index),
            fields: { summary: 'Payment retry queue', status: { name: 'Open' }, updated: '2026-11-30T10:00:00Z' }
          }))
        };
      }
    })
  });
  const result = await fetchRelatedPastWork(api, route, {
    key: 'PAY-100', projectKey: 'PAY', summary: 'Payment retry queue',
    description: '', created: '2026-12-01T10:00:00Z', labels: [], components: []
  });
  assert.equal(result.status, 'partial');
  assert.equal(result.total, 30);
  assert.equal(result.truncated, true);
  assert.match(result.warning, /capped at 25/);
});

test('applies the Jira search deadline to response body parsing as well as request headers', async () => {
  const { api } = fixture();
  api.asUser = () => ({
    requestJira: async () => ({
      ok: true,
      status: 200,
      json: () => new Promise(() => {})
    })
  });
  const result = await fetchRelatedPastWork(api, route, {
    key: 'PAY-100', projectKey: 'PAY', summary: 'payment retry',
    created: '2026-12-01T10:00:00Z'
  }, { timeoutMs: 10 });

  assert.equal(result.status, 'unavailable');
  assert.deepEqual(result.items, []);
  assert.match(result.warning, /current user/);
});

test('marks enhanced Jira search/jql results partial when isLast is false or nextPageToken is returned', async () => {
  const { api } = fixture();
  api.asUser = () => ({
    requestJira: async () => ({
      ok: true,
      status: 200,
      async json() {
        return {
          isLast: false,
          nextPageToken: 'token-page-2',
          issues: [{
            key: 'PAY-301',
            fields: { summary: 'Payment retry queue', status: { name: 'Open' }, updated: '2026-11-30T10:00:00Z' }
          }]
        };
      }
    })
  });
  const result = await fetchRelatedPastWork(api, route, {
    key: 'PAY-100', projectKey: 'PAY', summary: 'Payment retry queue',
    description: '', created: '2026-12-01T10:00:00Z', labels: [], components: []
  });
  assert.equal(result.status, 'partial');
  assert.equal(result.truncated, true);
  assert.equal(result.items.length, 1);
  assert.match(result.warning, /capped at 25/);
});
