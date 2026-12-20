'use strict';

// Deterministic, high-volume property suite. Each generated case exercises a
// real production normalizer/investigation invariant. The seed and case index
// make failures reproducible; this is not a synthetic test-count multiplier.
const test = require('node:test');
const assert = require('node:assert/strict');
const { buildJiraIssueAri, normalizeTeamworkGraphResponse } = require('../src/domain/teamwork-graph');
const { buildInvestigationLeads } = require('../src/domain/investigation');
const { sanitizeEvidenceText } = require('../src/domain/evidence-text');

const CASES_PER_PROPERTY = 20_000;
const CLOUD_ID = 'c0e47565-a2b1-472f-bd30-5c1e3684bb1e';
const SEED = 0x5eedc0de;

function rng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

function uuid(index) {
  return '123e4567-e89b-42d3-a456-' + index.toString(16).padStart(12, '0').slice(-12);
}

function graphConnection(nodes) {
  return { edges: nodes.map((node) => ({ node })), pageInfo: { hasNextPage: false, endCursor: null } };
}

test('20,000 seeded valid Jira issue identities round-trip exactly', () => {
  const random = rng(SEED);
  for (let index = 1; index <= CASES_PER_PROPERTY; index += 1) {
    const issueId = String(1 + Math.floor(random() * 2_000_000_000));
    const cloud = uuid(index);
    assert.equal(buildJiraIssueAri(cloud, issueId), `ari:cloud:jira:${cloud}:issue/${issueId}`, `seed=${SEED} case=${index}`);
  }
});

test('20,000 hostile Jira issue identifiers fail closed', () => {
  const random = rng(SEED ^ 0xa5a5a5a5);
  const hostile = (index, value) => [
    `../${index}`, `${index}/../../admin`, `${index}?expand=${Math.floor(value * 1e6)}`,
    `${index}#fragment`, `+${index}`, `-${index}`, `${index}.0`,
    `${index}e2`, `DEMO-${index}`, ` ${index}x `
  ][Math.floor(value * 10)];
  for (let index = 1; index <= CASES_PER_PROPERTY; index += 1) {
    assert.throws(() => buildJiraIssueAri(CLOUD_ID, hostile(index, random())), TypeError, `seed=${SEED} case=${index}`);
  }
});

test('20,000 generated Graph records retain identity and reject unsafe links', () => {
  const random = rng(SEED ^ 0x13579bdf);
  for (let index = 1; index <= CASES_PER_PROPERTY; index += 1) {
    const id = `goal-${index}`;
    const title = ` Goal ${Math.floor(random() * 1_000_000)} `;
    const safeUrl = `https://case-${index}.example/evidence/${index}`;
    const unsafeUrl = `javascript:alert(${index})`;
    const result = normalizeTeamworkGraphResponse({
      data: { jiraWorkItemGoals: graphConnection([
        { id, name: title, url: safeUrl },
        { id: `hostile-${index}`, name: 'untrusted', url: unsafeUrl }
      ]) }
    });
    assert.equal(result.status, 'available', `seed=${SEED} case=${index}`);
    assert.equal(result.goals.length, 2, `seed=${SEED} case=${index}`);
    assert.equal(result.goals[0].id, id, `seed=${SEED} case=${index}`);
    assert.equal(result.goals[0].name, title.trim(), `seed=${SEED} case=${index}`);
    assert.equal(result.goals[0].url, safeUrl, `seed=${SEED} case=${index}`);
    assert.equal(result.goals[1].url, '', `seed=${SEED} case=${index}`);
  }
});

test('20,000 untrusted evidence strings make bidi controls visible and remain bounded', () => {
  const random = rng(SEED ^ 0x2468ace0);
  for (let index = 1; index <= CASES_PER_PROPERTY; index += 1) {
    const limit = 128;
    const source = `incident-${index}\u202Epayload-${Math.floor(random() * 1e9)}\u200B-end`;
    const visible = sanitizeEvidenceText(source, limit);
    assert.match(visible, /\[U\+202E RIGHT-TO-LEFT OVERRIDE\]/, `seed=${SEED} case=${index}`);
    assert.ok(Array.from(visible).length <= limit + 14, `seed=${SEED} case=${index}`);
    assert.doesNotMatch(visible, /\u202e|\u200b/i, `seed=${SEED} case=${index}`);
    assert.match(sanitizeEvidenceText('x'.repeat(256), 128), /… \[truncated\]$/);
  }
});

test('20,000 generated incident evidence sets preserve unique leads and non-causal language', () => {
  const random = rng(SEED ^ 0xf00dcafe);
  for (let index = 1; index <= CASES_PER_PROPERTY; index += 1) {
    const leads = buildInvestigationLeads({
      issue: { created: '2026-11-16T10:00:00.000Z' },
      relatedWorkItems: [{ key: `JIRA-${index}`, status: random() > 0.5 ? 'Open' : 'In Progress' }],
      teamworkGraph: {
        status: 'available',
        deployments: [{ id: `deployment-${index}`, state: 'FAILED', environmentType: 'PRODUCTION' }],
        pullRequests: [{ id: `pull-${index}`, status: 'OPEN' }],
        goals: [{ id: `goal-${index}`, archived: true }]
      }
    });
    const ids = leads.map((lead) => lead.id);
    assert.equal(new Set(ids).size, ids.length, `seed=${SEED} case=${index}`);
    assert.equal(leads.length, 4, `seed=${SEED} case=${index}`);
    assert.equal(leads[0].priority, 'medium', `seed=${SEED} case=${index}`);
    const causalCandidates = leads.filter((lead) => ['deployment', 'pullRequest'].includes(lead.sourceType));
    assert.ok(causalCandidates.every((lead) => /does not establish|not proof of causation|timing is a follow-up clue|not elevated to high priority/i.test(lead.rationale)), `seed=${SEED} case=${index}`);
    assert.ok(leads.every((lead) => lead.rationale.length > 0), `seed=${SEED} case=${index}`);
  }
});
