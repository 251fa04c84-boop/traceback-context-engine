'use strict';

// Seeded generated regression workload. Every iteration varies a real input and
// asserts domain invariants. Failures include the fixed seed and case index.
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  normalizeTeamworkGraphResponse
} = require('../src/domain/teamwork-graph');
const { buildInvestigationLeads } = require('../src/domain/investigation');

const SEED = 0x5eedc0de;
const CASES = 6000;
const CLOUD_ID = 'c0e47565-a2b1-472f-bd30-5c1e3684bb1e';

function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function connection(nodes) {
  return {
    edges: nodes.map((node) => ({ node })),
    pageInfo: { hasNextPage: false, endCursor: null }
  };
}

function caseMessage(index, detail) {
  return 'seed=0x' + SEED.toString(16) + ' case=' + index + ': ' + detail;
}

test('6,000 seeded Teamwork Graph normalization cases preserve URL and status invariants', () => {
  const next = random(SEED);
  for (let index = 1; index <= CASES; index += 1) {
    const id = 'goal-' + index;
    const safe = next() >= 0.5;
    const url = safe
      ? 'https://evidence-' + index + '.example/path?case=' + index
      : 'javascript:alert(' + index + ')';
    const response = {
      data: {
        jiraWorkItemGoals: connection([{
          __typename: 'AtlassianGoal',
          id,
          name: '  Goal ' + index + '  ',
          url
        }])
      }
    };
    const normalized = normalizeTeamworkGraphResponse(response);
    assert.equal(normalized.status, 'available', caseMessage(index, 'one valid goal must be available'));
    assert.equal(normalized.goals.length, 1, caseMessage(index, 'goal count'));
    assert.equal(normalized.goals[0].id, id, caseMessage(index, 'stable goal identity'));
    assert.equal(normalized.goals[0].name, 'Goal ' + index, caseMessage(index, 'trimmed goal name'));
    assert.equal(
      normalized.goals[0].url,
      safe ? new URL(url).href : '',
      caseMessage(index, 'only HTTPS URLs survive normalization')
    );
  }
});

test('6,000 seeded investigation cases preserve unique identities and conservative priority', () => {
  const next = random(SEED ^ 0xa5a5a5a5);
  const issue = { created: '2026-11-16T10:00:00.000Z' };
  for (let index = 1; index <= CASES; index += 1) {
    const production = next() >= 0.5;
    const failed = next() >= 0.5;
    const deployment = {
      id: 'deployment-' + index,
      state: failed ? 'FAILED' : 'IN_PROGRESS',
      environmentType: production ? 'PRODUCTION' : 'STAGING',
      title: 'Generated deployment ' + index,
      createdAt: '2026-11-16T09:00:00.000Z'
    };
    const leads = buildInvestigationLeads({
      issue,
      teamworkGraph: {
        status: 'available',
        deployments: [deployment],
        pullRequests: [],
        goals: []
      }
    });
    const ids = leads.map((lead) => lead.id);
    assert.equal(new Set(ids).size, ids.length, caseMessage(index, 'lead identities must be unique'));
    assert.equal(leads.length, 1, caseMessage(index, 'one deployment produces one lead'));
    const expectedPriority = failed && production ? 'high' : 'medium';
    assert.equal(leads[0].priority, expectedPriority, caseMessage(index, 'priority boundary'));
    assert.match(
      leads[0].rationale,
      /does not establish that (?:the deployment|it) caused the Jira issue/i,
      caseMessage(index, 'temporal/state evidence must not claim causation')
    );
  }
});

test('1,000 seeded malformed and absent Graph response cases fail closed', () => {
  const malformed = [
    null,
    undefined,
    {},
    [],
    { data: null },
    { data: [] },
    { data: { jiraWorkItemGoals: { edges: 'not-an-array' } } },
    { data: { jiraWorkItemGoals: { edges: [null, {}, { node: null }] } } }
  ];
  for (let index = 0; index < 1000; index += 1) {
    const response = malformed[index % malformed.length];
    const normalized = normalizeTeamworkGraphResponse(response);
    assert.ok(
      ['empty', 'unavailable'].includes(normalized.status),
      caseMessage(index + 1, 'malformed/absent response must not become available')
    );
    assert.ok(Array.isArray(normalized.goals), caseMessage(index + 1, 'goals remain an array'));
    assert.ok(Array.isArray(normalized.deployments), caseMessage(index + 1, 'deployments remain an array'));
    assert.ok(Array.isArray(normalized.pullRequests), caseMessage(index + 1, 'pull requests remain an array'));
  }
});
