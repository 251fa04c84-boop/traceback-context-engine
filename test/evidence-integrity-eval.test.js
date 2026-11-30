'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { buildEvidenceIntegritySections } = require('../src/domain/evidence-integrity');

const BASE_URL = 'https://github.com/acme/service';
const ISSUE = { key: 'DEMO-1', summary: 'Checkout failures', status: 'Open', issueType: 'Bug', priority: 'High' };
const deployment = (id, state = 'FAILED', extra = {}) => ({
  id, title: 'Deployment ' + id, state, environmentType: 'PRODUCTION',
  url: BASE_URL + '/deployments/' + id, createdAt: '2026-11-16T09:30:00Z', ...extra
});
const pullRequest = (id, status = 'OPEN', extra = {}) => ({
  id, title: 'Pull request ' + id, status, url: BASE_URL + '/pull/' + id, ...extra
});
const goal = (id, archived = true, extra = {}) => ({
  id, name: 'Goal ' + id, archived, url: BASE_URL + '/goals/' + id, ...extra
});
const related = (key, status = 'Open') => ({
  key, status, relationship: 'blocks', url: '/browse/' + key
});
const cases = [
  { id: 'E01', name: 'failed production deployment', graph: { status: 'available', deployments: [deployment('d1')] } },
  { id: 'E02', name: 'failed staging deployment', graph: { status: 'available', deployments: [deployment('d2', 'FAILED', { environmentType: 'STAGING' })] } },
  { id: 'E03', name: 'in-progress production deployment', graph: { status: 'available', deployments: [deployment('d3', 'IN_PROGRESS')] } },
  { id: 'E04', name: 'recent successful production deployment', graph: { status: 'available', deployments: [deployment('d4', 'SUCCESSFUL')] } },
  { id: 'E05', name: 'older successful production deployment', graph: { status: 'available', deployments: [deployment('d5', 'SUCCESSFUL', { createdAt: '2026-11-10T09:30:00Z' })] } },
  { id: 'E06', name: 'open pull request', graph: { status: 'available', pullRequests: [pullRequest('p6')] } },
  { id: 'E07', name: 'draft pull request', graph: { status: 'available', pullRequests: [pullRequest('p7', 'DRAFT')] } },
  { id: 'E08', name: 'recently merged pull request', graph: { status: 'available', pullRequests: [pullRequest('p8', 'MERGED', { updatedAt: '2026-11-16T09:30:00Z' })] } },
  { id: 'E09', name: 'older merged pull request', graph: { status: 'available', pullRequests: [pullRequest('p9', 'MERGED', { updatedAt: '2026-11-10T09:30:00Z' })] } },
  { id: 'E10', name: 'open related Jira issue', related: [related('DEMO-10')], graph: { status: 'available' } },
  { id: 'E11', name: 'completed related Jira issue', related: [related('DEMO-11', 'Done')], graph: { status: 'available' } },
  { id: 'E12', name: 'archived goal', graph: { status: 'available', goals: [goal('g12')] } },
  { id: 'E13', name: 'active goal', graph: { status: 'available', goals: [goal('g13', false)] } },
  { id: 'E14', name: 'empty Graph result', graph: { status: 'empty', warning: 'No linked Graph records were returned.' }, missing: true },
  { id: 'E15', name: 'unavailable Graph', graph: { status: 'unavailable', warning: 'Graph evidence unavailable: upstream failure.' }, missing: true },
  { id: 'E16', name: 'partial Graph with no records', graph: { status: 'partial', warning: 'Graph evidence unavailable: partial response.' }, missing: true },
  { id: 'E17', name: 'partial Graph with deployment evidence', graph: { status: 'partial', deployments: [deployment('d17')], warning: 'One Graph category failed.' }, missing: true },
  { id: 'E18', name: 'truncated Graph with pull request evidence', graph: { status: 'partial', pullRequests: [pullRequest('p18')], truncatedCategories: ['pullRequests'], warning: 'Pull request pagination is incomplete.' }, missing: true },
  { id: 'E19', name: 'truncated Graph without returned records', graph: { status: 'unavailable', truncatedCategories: ['deployments'], warning: 'Deployment pagination did not complete.' }, missing: true },
  { id: 'E20', name: 'empty Graph with a Jira relationship', related: [related('DEMO-20')], graph: { status: 'empty', warning: 'No Graph links returned.' }, missing: true },
  { id: 'E21', name: 'deployment without inspectable URL', graph: { status: 'available', deployments: [{ id: 'd21', title: 'Unlinked deployment', state: 'FAILED', environmentType: 'PRODUCTION' }] }, missingLink: true },
  { id: 'E22', name: 'pull request with unsafe URL', graph: { status: 'available', pullRequests: [{ id: 'p22', title: 'Unsafe link', status: 'OPEN', url: 'javascript:alert(1)' }] }, missingLink: true },
  { id: 'E23', name: 'mixed linked and unlinked evidence', related: [related('DEMO-23')], graph: { status: 'available', deployments: [deployment('d23')], pullRequests: [{ id: 'p23', title: 'No source link', status: 'OPEN' }] }, missingLink: true },
  { id: 'E24', name: 'permission-denied Graph with Jira work', related: [related('DEMO-24')], graph: { status: 'unavailable', reason: 'permission-denied', warning: 'Graph evidence unavailable: permission denied.' }, missing: true },
  { id: 'E25', name: 'timeout Graph state', graph: { status: 'unavailable', reason: 'timeout', warning: 'Graph evidence unavailable: request timed out.' }, missing: true },
  { id: 'E26', name: 'rate-limited Graph state', graph: { status: 'unavailable', reason: 'rate-limited', warning: 'Graph evidence unavailable: rate limited.' }, missing: true },
  { id: 'E27', name: 'malformed optional Graph collections', graph: { status: 'unavailable', deployments: null, pullRequests: 'bad', goals: false }, missing: true },
  { id: 'E28', name: 'unknown deployment state', graph: { status: 'available', deployments: [deployment('d28', 'UNKNOWN')] } },
  { id: 'E29', name: 'invalid timestamp prevents temporal lead', graph: { status: 'available', deployments: [deployment('d29', 'SUCCESSFUL', { createdAt: 'not-a-date' })] } },
  { id: 'E30', name: 'duplicate deployment identity', graph: { status: 'available', deployments: [deployment('d30'), deployment('d30')] } },
  { id: 'E31', name: 'issue and multiple linked evidence types', issue: ISSUE, related: [related('DEMO-31')], graph: { status: 'available', deployments: [deployment('d31')], pullRequests: [pullRequest('p31')], goals: [goal('g31')] } },
  { id: 'E32', name: 'Graph evidence with no inspectable URL', graph: { status: 'available', goals: [{ id: 'g32', name: 'Goal without URL', archived: true }] }, missingLink: true }
];

const isInspectable = (value) => {
  if (typeof value !== 'string') return false;
  if (/^\/browse\/[A-Z][A-Z0-9_]*-[1-9]\d{0,9}$/.test(value)) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' && Boolean(parsed.hostname) && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
};

const asArray = (value) => Array.isArray(value) ? value : [];

test('32-case evidence-integrity evaluation: labels, citations, causality and missing-evidence recall', () => {
  assert.ok(cases.length >= 20);
  let classified = 0;
  let correctlyClassified = 0;
  let citationClaims = 0;
  let correctlyCited = 0;
  let causalAssertions = 0;
  let missingExpected = 0;
  let missingDetected = 0;
  const caseResults = [];

  for (const item of cases) {
    const result = buildEvidenceIntegritySections({
      issue: item.issue || {},
      relatedWorkItems: item.related || [],
      teamworkGraph: item.graph || { status: 'available' }
    });
    const graph = item.graph || { status: 'available' };
    const expectedFactSources = [];
    if (item.issue && typeof item.issue.key === 'string'
      && /^[A-Z][A-Z0-9_]*-[1-9]\d{0,9}$/.test(item.issue.key)) {
      expectedFactSources.push({
        id: 'jiraIssue:' + item.issue.key,
        url: '/browse/' + item.issue.key
      });
    }
    for (const relatedItem of asArray(item.related)) {
      if (!relatedItem || typeof relatedItem.key !== 'string') continue;
      expectedFactSources.push({
        id: 'jiraIssue:' + relatedItem.key,
        url: relatedItem.url || '/browse/' + relatedItem.key
      });
    }
    for (const [sourceType, collection] of [
      ['goal', graph.goals],
      ['deployment', graph.deployments],
      ['pullRequest', graph.pullRequests]
    ]) {
      for (const record of asArray(collection)) {
        if (!record || typeof record !== 'object') continue;
        const sourceId = String(record.id || record.key || record.displayId || record.title || record.name || '');
        if (!sourceId) continue;
        expectedFactSources.push({ id: sourceType + ':' + sourceId, url: record.url });
      }
    }
    const expectedUniqueFacts = new Map();
    for (const source of expectedFactSources) {
      if (!expectedUniqueFacts.has(source.id)) {
        expectedUniqueFacts.set(source.id, isInspectable(source.url));
      }
    }
    const expectedValidFactIds = [...expectedUniqueFacts.entries()]
      .filter(([, inspectable]) => inspectable)
      .map(([id]) => id)
      .sort();
    const actualFactIds = result.facts.map((fact) => fact.id).sort();
    assert.deepEqual(actualFactIds, expectedValidFactIds,
      item.id + ': source-linked fact identities must match unique records with inspectable URLs');

    const allLabeled = [
      ...result.facts.map(x => [x, 'fact']),
      ...result.hypotheses.map(x => [x, 'hypothesis']),
      ...result.unknowns.map(x => [x, 'unknown'])
    ];
    for (const [entry, expectedClass] of allLabeled) {
      classified += 1;
      if (entry.evidenceClass === expectedClass) correctlyClassified += 1;
    }

    for (const claim of [...result.facts, ...result.hypotheses]) {
      citationClaims += 1;
      if (isInspectable(claim.sourceUrl)) correctlyCited += 1;
      assert.ok(isInspectable(claim.sourceUrl), item.id + ': every fact/hypothesis needs an inspectable source link');
    }

    for (const hypothesis of result.hypotheses) {
      if (/\b(?:is|was|has been)\s+(?:the\s+)?root cause\b|\bcaused the (?:incident|issue)\b|\bis responsible for\b/i.test(hypothesis.statement)
        && !/does not establish|not proof|not establish causation/i.test(hypothesis.statement)) {
        causalAssertions += 1;
      }
    }

    if (item.missing) {
      missingExpected += 1;
      if (result.unknowns.some(x => x.id === 'teamwork-graph:coverage')) missingDetected += 1;
    }

    caseResults.push({
      id: item.id,
      facts: result.facts.length,
      hypotheses: result.hypotheses.length,
      unknowns: result.unknowns.length,
      coverageUnknown: result.unknowns.some(x => x.id === 'teamwork-graph:coverage')
    });
  }

  const metrics = {
    cases: cases.length,
    evidenceClassContractAccuracy: classified ? correctlyClassified / classified : 1,
    citationCorrectness: citationClaims ? correctlyCited / citationClaims : 1,
    causalAssertionCount: causalAssertions,
    missingEvidenceRecall: missingExpected ? missingDetected / missingExpected : 1
  };
  console.log('EVIDENCE_INTEGRITY_EVAL ' + JSON.stringify(metrics));
  assert.equal(metrics.evidenceClassContractAccuracy, 1);
  assert.equal(metrics.citationCorrectness, 1);
  assert.equal(metrics.causalAssertionCount, 0);
  assert.equal(metrics.missingEvidenceRecall, 1);
  assert.ok(caseResults.every(x => x.facts >= 0 && x.hypotheses >= 0 && x.unknowns >= 0));
});
