'use strict';

const { normalizeIssue } = require('./incident');
const { normalizeTeamworkGraphResponse } = require('./teamwork-graph');
const { buildInvestigationResult } = require('./investigation-result');

const SAMPLE_BANNER = 'SAMPLE, not your site’s data.';
const SAMPLE_CAPTURED_AT = '2026-12-02T10:00:00.000Z';

const SAMPLE_ISSUE = {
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
      {
        type: { name: 'Blocks', outward: 'blocks', inward: 'is blocked by' },
        outwardIssue: {
          key: 'SAMPLE-41',
          fields: {
            summary: 'Review payment retry queue',
            status: { name: 'In Progress' },
            issuetype: { name: 'Task' },
            priority: { name: 'Medium' }
          }
        }
      },
      {
        type: { name: 'Relates', outward: 'relates to', inward: 'relates to' },
        inwardIssue: {
          key: 'SAMPLE-39',
          fields: {
            summary: 'Checkout latency investigation',
            status: { name: 'Open' },
            issuetype: { name: 'Bug' },
            priority: { name: 'High' }
          }
        }
      }
    ]
  }
};

const SAMPLE_CHANGELOG = {
  status: 'partial',
  histories: [{
    id: 'sample-history-1',
    created: '2026-12-01T10:45:00.000Z',
    items: [{ field: 'status', from: 'Open', to: 'In Progress' }]
  }],
  total: 3,
  startAt: 0,
  maxResults: 50,
  truncated: true,
  warning: 'Sample history is deliberately partial; older synthetic entries are omitted.'
};

function connection(nodes) {
  return { edges: nodes.map((node) => ({ node })) };
}

function graphResponse(mode) {
  if (mode === 'permission-denied') {
    return {
      data: {
        jiraWorkItemGoals: connection([]),
        jiraWorkItemLinkedExternalDeployments: connection([]),
        jiraWorkItemLinkedExternalPullRequests: connection([])
      },
      errors: [{ message: 'Synthetic permission-denied fixture.' }]
    };
  }

  return {
    data: {
      jiraWorkItemGoals: connection([{
        __typename: 'AtlassianGoal',
        id: 'sample-goal-1',
        key: 'GOAL-SAMPLE',
        name: 'Checkout reliability',
        description: 'Synthetic goal fixture',
        url: 'https://example.test/goals/sample-goal-1',
        updatedAt: '2026-12-01T08:00:00.000Z',
        archived: false
      }]),
      jiraWorkItemLinkedExternalDeployments: connection([{
        __typename: 'ExternalDeployment',
        id: 'sample-deployment-1',
        displayName: 'Production checkout rollout',
        description: 'Synthetic deployment fixture',
        state: 'FAILED',
        environment: { displayName: 'Production', type: 'PRODUCTION' },
        provider: { name: 'Sample provider' },
        url: 'https://example.test/deployments/sample-1',
        region: 'sample-region',
        createdAt: '2026-12-01T09:30:00.000Z',
        lastUpdatedAt: '2026-12-01T09:45:00.000Z'
      }]),
      jiraWorkItemLinkedExternalPullRequests: connection([{
        __typename: 'ExternalPullRequest',
        id: 'sample-pull-request-1',
        title: 'Harden payment retry handling',
        displayId: '42',
        status: 'MERGED',
        provider: { name: 'Sample provider' },
        url: 'https://example.test/pull/42',
        createdAt: '2026-12-01T08:45:00.000Z',
        lastUpdatedAt: '2026-12-01T09:00:00.000Z'
      }])
    },
    // Simulate one inaccessible Graph category while retaining the returned
    // categories. The shared normalizer must preserve this as partial evidence.
    errors: [{ message: 'Synthetic partial Graph category response.' }]
  };
}

function buildSampleInputs(mode = 'partial') {
  if (!['partial', 'permission-denied'].includes(mode)) {
    throw new TypeError('Unknown TraceBack sample case.');
  }
  const issue = normalizeIssue(SAMPLE_ISSUE);
  issue.changelog = SAMPLE_CHANGELOG;
  return {
    issue,
    teamworkGraph: normalizeTeamworkGraphResponse(graphResponse(mode)),
    changelog: SAMPLE_CHANGELOG,
    capturedAt: SAMPLE_CAPTURED_AT
  };
}

function buildSampleIncident(mode = 'partial') {
  const result = buildInvestigationResult(buildSampleInputs(mode));

  return {
    ...result,
    isSample: true,
    sampleCase: mode,
    sampleBanner: SAMPLE_BANNER,
    sampleNote: mode === 'permission-denied'
      ? 'Permission-denied simulation: Teamwork Graph returned an error and no records. This does not test your account permissions.'
      : 'Partial Graph simulation: synthetic goal, deployment and pull-request records are shown while an upstream category reports an error.',
    accessBoundary: 'This is a local synthetic sample. No Jira or Teamwork Graph request is made for the sample data.',
    evidenceBoundary: 'All records in this sample are synthetic. Relationships and timestamps are context only, not proof of causation.'
  };
}

module.exports = { SAMPLE_BANNER, buildSampleInputs, buildSampleIncident };
