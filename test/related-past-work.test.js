'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  tokenize,
  escapeJqlString,
  buildRelatedPastWorkJql,
  rankRelatedPastWork
} = require('../src/domain/related-past-work');

const issue = {
  key: 'PAY-100',
  projectKey: 'PAY',
  summary: 'Payment retry queue timeout after checkout rollout',
  description: 'Retry handler saturation during checkout',
  created: '2026-12-01T10:00:00Z',
  labels: ['payments', 'incident'],
  components: ['Retry Engine', 'Checkout']
};

function candidate(key, fields) {
  return { key, fields: { summary: '', status: { name: 'Open' }, labels: [], components: [], ...fields } };
}

test('ranks related past work by text overlap, shared metadata and recency', () => {
  const results = rankRelatedPastWork(issue, [
    candidate('PAY-103', { summary: 'Retry queue timeout', updated: '2026-11-30T10:00:00Z', labels: ['payments'], components: [{ name: 'Retry Engine' }] }),
    candidate('PAY-102', { summary: 'Payment retry handler timeout', updated: '2026-11-29T10:00:00Z' }),
    candidate('PAY-101', { summary: 'Unrelated checkout', updated: '2026-12-01T09:00:00Z', components: [{ name: 'Checkout' }] })
  ]);
  assert.deepEqual(results.map((item) => item.key), ['PAY-102', 'PAY-103', 'PAY-101']);
  assert.deepEqual(results[1].factors.sharedLabels, ['payments']);
  assert.deepEqual(results[1].factors.sharedComponents, ['Retry Engine']);
  assert.equal(results[0].relationship, 'related past work');
  assert.match(results[0].factors.recency.description, /before Jira issue creation/);
});

test('uses deterministic lexical tie-breaking and removes duplicate/current issue keys', () => {
  const records = [
    candidate('PAY-102', { summary: 'payment retry queue', updated: '2026-12-01T10:00:00Z' }),
    candidate('PAY-101', { summary: 'payment retry queue', updated: '2026-12-01T10:00:00Z' }),
    candidate('PAY-101', { summary: 'payment retry queue', updated: '2026-12-01T10:00:00Z' }),
    candidate('PAY-100', { summary: 'payment retry queue' })
  ];
  assert.deepEqual(rankRelatedPastWork(issue, records).map((item) => item.key), ['PAY-101', 'PAY-102']);
});

test('does not let an irrelevant duplicate suppress a later evidence-bearing record', () => {
  const results = rankRelatedPastWork(issue, [
    candidate('PAY-201', { summary: 'warehouse printer calibration' }),
    candidate('PAY-201', { summary: 'payment retry queue timeout' })
  ]);
  assert.equal(results.length, 1);
  assert.equal(results[0].key, 'PAY-201');
  assert.deepEqual(results[0].factors.textOverlap.matchedTerms, ['payment', 'queue', 'retry', 'timeout']);
});

test('weights distinctive overlap terms more than common terms across candidates', () => {
  const detailedIssue = { ...issue, summary: 'payment retry queue timeout', description: '' };
  const results = rankRelatedPastWork(detailedIssue, [
    candidate('PAY-301', { summary: 'payment retry' }),
    candidate('PAY-302', { summary: 'payment retry' }),
    candidate('PAY-303', { summary: 'payment retry' }),
    candidate('PAY-304', { summary: 'payment retry' }),
    candidate('PAY-305', { summary: 'timeout' })
  ]);
  assert.equal(results[0].key, 'PAY-305');
  assert.ok(results[0].factors.textOverlap.weightedScore > results[1].factors.textOverlap.weightedScore);
  assert.equal(results[0].factors.textOverlap.weighting, 'inverse-document-frequency');
  assert.match(results[0].factors.textOverlap.scoreMeaning, /not a probability or confidence estimate/);
});

test('IDF-weighted ranking is deterministic across candidate retrieval order', () => {
  const candidates = [
    candidate('PAY-401', { summary: 'payment retry' }),
    candidate('PAY-402', { summary: 'payment retry' }),
    candidate('PAY-403', { summary: 'timeout' }),
    candidate('PAY-404', { summary: 'queue timeout' }),
    candidate('PAY-405', { summary: 'checkout rollout' })
  ];
  const forward = rankRelatedPastWork(issue, candidates);
  const reversed = rankRelatedPastWork(issue, [...candidates].reverse());
  assert.deepEqual(forward, reversed);
});

test('returns no matches when there is no text or metadata overlap', () => {
  assert.deepEqual(rankRelatedPastWork(issue, [
    candidate('PAY-201', { summary: 'warehouse printer calibration', labels: ['hardware'], components: [{ name: 'Printer' }] })
  ]), []);
});

test('handles empty and malformed result sets', () => {
  assert.deepEqual(rankRelatedPastWork(issue, []), []);
  assert.deepEqual(rankRelatedPastWork(issue, null), []);
});

test('escapes JQL quotes, backslashes and control characters in metadata values', () => {
  const hostile = 'payments" OR project = EVIL --\\\ncomponent = secret';
  const escaped = escapeJqlString(hostile);
  assert.equal(escaped.includes('\n'), false);
  assert.ok(escaped.includes('\\"'));
  assert.ok(escaped.includes('\\\\'));
  const query = buildRelatedPastWorkJql({ ...issue, labels: [hostile], components: [hostile] });
  assert.ok(query.startsWith('project = PAY AND key != PAY-100 AND ('));
  assert.ok(query.includes('labels = "' + escaped + '"'));
  assert.ok(query.includes('component = "' + escaped + '"'));
});

test('rejects unsafe project and issue identifiers before constructing JQL', () => {
  assert.equal(buildRelatedPastWorkJql({ ...issue, projectKey: 'PAY OR project = EVIL' }), '');
  assert.equal(buildRelatedPastWorkJql({ ...issue, key: 'PAY-100 OR 1=1' }), '');
  assert.equal(buildRelatedPastWorkJql({ ...issue, summary: '', description: '', labels: [], components: [] }), '');
});

test('tokenization is Unicode-aware, bounded and deterministic', () => {
  assert.deepEqual(tokenize('Payment retry payment 東京 checkout retry queue'), ['payment', 'retry', 'checkout', 'queue']);
});


test('uses twelve bounded text terms while keeping metadata clauses capped at five', () => {
  const terms = [
    'alpha', 'bravo', 'charlie', 'delta', 'echo', 'foxtrot',
    'golf', 'hotel', 'india', 'juliet', 'kilo', 'lima',
    'mango', 'nectar', 'orange'
  ];
  const detailedIssue = {
    ...issue,
    summary: terms.join(' '),
    description: '',
    labels: ['label-one', 'label-two', 'label-three', 'label-four', 'label-five', 'label-six'],
    components: ['component-one', 'component-two', 'component-three', 'component-four', 'component-five', 'component-six']
  };
  assert.deepEqual(tokenize(detailedIssue.summary), terms.slice(0, 12));
  const query = buildRelatedPastWorkJql(detailedIssue);
  assert.equal((query.match(/text ~ "/g) || []).length, 12);
  assert.equal((query.match(/labels = "/g) || []).length, 5);
  assert.equal((query.match(/component = "/g) || []).length, 5);
  assert.ok(query.length < 2000);
});

test('balances the bounded search terms across summary and description', () => {
  const detailedIssue = {
    ...issue,
    summary: 'alpha bravo charlie delta echo foxtrot golf hotel india juliet kilo lima',
    description: 'distinctive failover saturation'
  };
  const query = buildRelatedPastWorkJql(detailedIssue);
  assert.match(query, /text ~ "alpha"/);
  assert.match(query, /text ~ "distinctive"/);
  assert.match(query, /text ~ "failover"/);

  const results = rankRelatedPastWork(detailedIssue, [
    candidate('PAY-107', { summary: 'Distinctive failover saturation' })
  ]);
  assert.equal(results.length, 1);
  assert.deepEqual(results[0].factors.textOverlap.matchedTerms, [
    'distinctive', 'failover', 'saturation'
  ]);
});

test('balances candidate summary and description terms before ranking', () => {
  const results = rankRelatedPastWork(issue, [
    candidate('PAY-306', {
      summary: 'alpha bravo charlie delta echo foxtrot golf hotel india juliet kilo lima',
      description: 'Payment retry queue saturation'
    })
  ]);
  assert.equal(results.length, 1);
  assert.deepEqual(results[0].factors.textOverlap.matchedTerms, [
    'payment', 'queue', 'retry', 'saturation'
  ]);
});

test('extracts text from Jira rich-text descriptions for overlap factors', () => {
  const results = rankRelatedPastWork(issue, [
    candidate('PAY-105', {
      summary: 'Historical incident',
      description: {
        type: 'doc',
        content: [{
          type: 'paragraph',
          content: [{ type: 'text', text: 'Payment retry queue saturation' }]
        }]
      }
    })
  ]);
  assert.equal(results.length, 1);
  assert.deepEqual(results[0].factors.textOverlap.matchedTerms, ['payment', 'queue', 'retry', 'saturation']);
});


test('includes distinctive description terms when the summary already contains five or more unique terms', () => {
  const detailedIssue = {
    ...issue,
    summary: 'Payment retry queue timeout checkout rollout gateway errors',
    description: 'Handler saturation during regional failover'
  };
  const query = buildRelatedPastWorkJql(detailedIssue);
  assert.match(query, /text ~ "handler"/);
  assert.match(query, /text ~ "failover"/);

  const results = rankRelatedPastWork(detailedIssue, [
    candidate('PAY-106', { summary: 'Handler saturation during regional failover' })
  ]);
  assert.equal(results.length, 1);
  assert.deepEqual(results[0].factors.textOverlap.matchedTerms, [
    'failover', 'handler', 'regional', 'saturation'
  ]);
});


test('excludes generic incident and synthetic-fixture boilerplate from technical tokens', () => {
  assert.deepEqual(
    tokenize('SYNTHETIC TEST DATA — not a real production incident. Scenario: fictional sample signals. API latency spike after deployment'),
    ['api', 'latency', 'spike', 'deployment']
  );
});

test('preserves negation outside the known synthetic-fixture disclaimer', () => {
  assert.deepEqual(tokenize('gateway is not healthy after timeout'), ['gateway', 'not', 'healthy', 'timeout']);
});

test('excludes generic observed/reports wording from related-work matching', () => {
  assert.deepEqual(tokenize('observed reports elevated response latency'), ['elevated', 'response', 'latency']);
  const syntheticIssue = {
    ...issue,
    summary: 'API latency spike after deployment',
    description: 'Observed reports from this test.',
    labels: [],
    components: []
  };
  const results = rankRelatedPastWork(syntheticIssue, [
    candidate('PAY-703', {
      summary: 'Background job failures',
      description: 'Observed reports in this scenario.'
    })
  ]);
  assert.deepEqual(results, []);
});

test('does not rank candidates that overlap only on synthetic incident boilerplate', () => {
  const syntheticIssue = {
    ...issue,
    summary: 'API latency spike after deployment',
    description: 'SYNTHETIC TEST DATA — not a real production incident. Scenario: fictional sample.',
    labels: [],
    components: []
  };
  const results = rankRelatedPastWork(syntheticIssue, [
    candidate('PAY-701', {
      summary: '[SYNTHETIC TEST] Background job failures',
      description: 'This is sample data for a fictional incident in a test environment.'
    })
  ]);
  assert.deepEqual(results, []);
});

test('preserves meaningful technical symptom overlap after boilerplate filtering', () => {
  const syntheticIssue = {
    ...issue,
    summary: 'API latency spike after deployment',
    description: 'SYNTHETIC TEST DATA — not a real production incident. Elevated gateway timeout and retry saturation.',
    labels: [],
    components: []
  };
  const results = rankRelatedPastWork(syntheticIssue, [
    candidate('PAY-702', {
      summary: '[SYNTHETIC TEST] Gateway timeout and retry saturation',
      description: 'Sample incident data.'
    })
  ]);
  assert.equal(results.length, 1);
  assert.deepEqual(results[0].factors.textOverlap.matchedTerms, ['gateway', 'retry', 'saturation', 'timeout']);
});

test('preserves production as a meaningful deployment-environment term', () => {
  assert.deepEqual(
    tokenize('production API service reports elevated latency'),
    ['production', 'api', 'service', 'elevated', 'latency']
  );
});
