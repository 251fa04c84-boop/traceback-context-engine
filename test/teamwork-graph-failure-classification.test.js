'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  classifyGraphFailure,
  graphFailureWarning
} = require('../src/domain/teamwork-graph');

test('classifies permission failures from GraphQL extension codes', () => {
  assert.equal(classifyGraphFailure([{ extensions: { code: 'FORBIDDEN' } }]), 'permission-denied');
  assert.equal(classifyGraphFailure([{ extensions: { code: 'UNAUTHENTICATED' } }]), 'permission-denied');
  assert.equal(classifyGraphFailure([{ extensions: { code: 'HTTP_401' } }]), 'permission-denied');
  assert.equal(classifyGraphFailure([{ code: 'HTTP_403' }]), 'permission-denied');
});

test('classifies rate limits from extension and top-level codes', () => {
  assert.equal(classifyGraphFailure([{ extensions: { code: 'RATE_LIMIT_EXCEEDED' } }]), 'rate-limited');
  assert.equal(classifyGraphFailure([{ code: 'HTTP_429' }]), 'rate-limited');
});

test('classifies timeout and unresolved ARI errors separately', () => {
  assert.equal(classifyGraphFailure([{ extensions: { code: 'REQUEST_TIMEOUT' } }]), 'timeout');
  assert.equal(classifyGraphFailure([{ code: 'ARI_NOT_RESOLVED' }]), 'ari-not-resolved');
});

test('uses a safe upstream fallback for unknown or malformed Graph errors', () => {
  assert.equal(classifyGraphFailure([{ extensions: { code: 'INTERNAL_SERVER_ERROR' } }]), 'upstream-error');
  assert.equal(classifyGraphFailure([null, 'bad-error', {}]), 'upstream-error');
  assert.equal(classifyGraphFailure(null), 'upstream-error');
});

test('permission classification takes precedence when multiple failure codes exist', () => {
  assert.equal(classifyGraphFailure([
    { extensions: { code: 'RATE_LIMIT_EXCEEDED' } },
    { extensions: { code: 'FORBIDDEN' } }
  ]), 'permission-denied');
});

test('rate-limit classification takes precedence over timeout and ARI codes', () => {
  assert.equal(classifyGraphFailure([
    { extensions: { code: 'REQUEST_TIMEOUT' } },
    { extensions: { code: 'ARI_NOT_RESOLVED' } },
    { extensions: { code: 'HTTP_429' } }
  ]), 'rate-limited');
});

test('permission warning is actionable without exposing upstream error text', () => {
  const warning = graphFailureWarning('permission-denied');
  assert.match(warning, /permission denied/i);
  assert.match(warning, /current user/i);
  assert.doesNotMatch(warning, /403|Forbidden|token|stack/i);
});

test('rate-limit warning identifies bounded retry exhaustion', () => {
  const warning = graphFailureWarning('rate-limited');
  assert.match(warning, /rate-limited/i);
  assert.match(warning, /bounded retries/i);
});

test('timeout and ARI warnings point to their distinct recovery checks', () => {
  assert.match(graphFailureWarning('timeout'), /timed out/i);
  assert.match(graphFailureWarning('ari-not-resolved'), /numeric issue ID.*site context/i);
});

test('unknown failure reasons return a generic safe warning', () => {
  const warning = graphFailureWarning('unexpected-private-reason');
  assert.match(warning, /upstream Teamwork Graph request failed/i);
  assert.doesNotMatch(warning, /unexpected-private-reason/i);
});
