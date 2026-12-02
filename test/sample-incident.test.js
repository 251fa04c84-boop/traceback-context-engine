'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { SAMPLE_BANNER, buildSampleIncident } = require('../src/domain/sample-incident');
const { normalizeIssue } = require('../src/domain/incident');
const { normalizeTeamworkGraphResponse } = require('../src/domain/teamwork-graph');
const { buildInvestigationResult } = require('../src/domain/investigation-result');

const root = path.join(__dirname, '..');

test('partial Graph sample includes linked Jira work, a goal, deployment and pull request', () => {
  const sample = buildSampleIncident('partial');
  assert.equal(sample.isSample, true);
  assert.equal(sample.teamworkGraph.status, 'partial');
  assert.equal(sample.teamworkGraph.goals.length, 1);
  assert.equal(sample.teamworkGraph.deployments.length, 1);
  assert.equal(sample.teamworkGraph.pullRequests.length, 1);
  assert.equal(sample.relatedWorkItems.length, 2);
  assert.equal(sample.evidenceReceipt.sourceStates.teamworkGraph, 'partial');
});

test('permission-denied sample preserves unavailable Graph state without inventing records', () => {
  const sample = buildSampleIncident('permission-denied');
  assert.equal(sample.teamworkGraph.status, 'unavailable');
  assert.deepEqual(sample.teamworkGraph.goals, []);
  assert.deepEqual(sample.teamworkGraph.deployments, []);
  assert.deepEqual(sample.teamworkGraph.pullRequests, []);
  assert.match(sample.sampleNote, /does not test your account permissions/i);
  assert.equal(sample.evidenceReceipt.sourceStates.teamworkGraph, 'unavailable');
});

test('sample and live fixture pipeline expose the same investigation result shape', () => {
  const sample = buildSampleIncident('partial');
  const rawIssue = {
    id: '900042',
    key: 'SAMPLE-42',
    fields: {
      summary: 'Payment retries increase after checkout rollout',
      description: 'Synthetic demonstration issue. Use the linked records only to explore the sample investigation flow.',
      issuetype: { name: 'Bug' },
      status: { name: 'In Progress' },
      priority: { name: 'High' },
      created: '2026-12-01T10:00:00.000Z',
      updated: '2026-12-01T11:15:00.000Z',
      project: { key: 'SAMPLE' },
      issuelinks: [
        { type: { outward: 'blocks' }, outwardIssue: { key: 'SAMPLE-41', fields: { summary: 'Review payment retry queue', status: { name: 'In Progress' } } } },
        { type: { outward: 'relates to' }, inwardIssue: { key: 'SAMPLE-39', fields: { summary: 'Checkout latency investigation', status: { name: 'Open' } } } }
      ]
    }
  };
  const rawGraph = {
    data: {
      jiraWorkItemGoals: { edges: [{ node: { __typename: 'AtlassianGoal', id: 'sample-goal-1', key: 'GOAL-SAMPLE', name: 'Checkout reliability', description: 'Synthetic goal fixture', url: 'https://example.test/goals/sample-goal-1', updatedAt: '2026-12-01T08:00:00.000Z', archived: false } }] },
      jiraWorkItemLinkedExternalDeployments: { edges: [{ node: { __typename: 'ExternalDeployment', id: 'sample-deployment-1', displayName: 'Production checkout rollout', description: 'Synthetic deployment fixture', state: 'FAILED', environment: { displayName: 'Production', type: 'PRODUCTION' }, provider: { name: 'Sample provider' }, url: 'https://example.test/deployments/sample-1', region: 'sample-region', createdAt: '2026-12-01T09:30:00.000Z', lastUpdatedAt: '2026-12-01T09:45:00.000Z' } }] },
      jiraWorkItemLinkedExternalPullRequests: { edges: [{ node: { __typename: 'ExternalPullRequest', id: 'sample-pull-request-1', title: 'Harden payment retry handling', displayId: '42', status: 'MERGED', provider: { name: 'Sample provider' }, url: 'https://example.test/pull/42', createdAt: '2026-12-01T08:45:00.000Z', lastUpdatedAt: '2026-12-01T09:00:00.000Z' } }] }
    },
    errors: [{ message: 'Synthetic partial Graph category response.' }]
  };
  const issue = normalizeIssue(rawIssue);
  const changelog = {
    status: 'partial',
    histories: [{ id: 'sample-history-1', created: '2026-12-01T10:45:00.000Z', items: [{ field: 'status', from: 'Open', to: 'In Progress' }] }],
    total: 3, startAt: 0, maxResults: 50, truncated: true,
    warning: 'Sample history is deliberately partial; older synthetic entries are omitted.'
  };
  const liveShape = buildInvestigationResult({
    issue,
    teamworkGraph: normalizeTeamworkGraphResponse(rawGraph),
    changelog,
    capturedAt: '2026-12-02T10:00:00.000Z'
  });
  const sampleShape = { ...sample };
  delete sampleShape.isSample;
  delete sampleShape.sampleCase;
  delete sampleShape.sampleBanner;
  delete sampleShape.sampleNote;
  assert.deepEqual(Object.keys(sampleShape).sort(), Object.keys(liveShape).sort());
  assert.deepEqual(sampleShape.evidenceReceipt, liveShape.evidenceReceipt);
  assert.deepEqual(sampleShape.evidenceTimeline, liveShape.evidenceTimeline);
  assert.deepEqual(sampleShape.investigationLeads, liveShape.investigationLeads);
});

test('sample banner is always returned and rendered for every sample mode', () => {
  for (const mode of ['partial', 'permission-denied']) {
    const sample = buildSampleIncident(mode);
    assert.equal(sample.sampleBanner, SAMPLE_BANNER);
  }
  const frontend = fs.readFileSync(path.join(root, 'src/frontend/index.jsx'), 'utf8');
  assert.match(frontend, /\{sampleCase \? \(/);
  assert.match(frontend, /<Text>\{displayedIncident\.sampleBanner\}<\/Text>/);
});

test('sample mode is a local fixture and does not invoke the live resolver', () => {
  const sampleSource = fs.readFileSync(path.join(root, 'src/domain/sample-incident.js'), 'utf8');
  assert.doesNotMatch(sampleSource, /@forge\/bridge|\binvoke\s*\(/);
  assert.match(sampleSource, /SAMPLE, not your site/);
});

test('unknown sample modes fail closed', () => {
  assert.throws(() => buildSampleIncident('anything-else'), /Unknown TraceBack sample case/);
});
