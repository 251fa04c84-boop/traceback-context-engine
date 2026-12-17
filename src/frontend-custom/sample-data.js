'use strict';

  const { buildInvestigationSynthesis } = require('../domain/investigation-synthesis');
  const { rankRelatedPastWork } = require('../domain/related-past-work');
  const SAMPLE_BANNER = 'SAMPLE, not your site’s data.';

  const BASE_ISSUE = {
    key: 'SAMPLE-42',
    summary: 'Payment retries increase after checkout rollout',
    description: 'Synthetic demonstration issue. Use the linked records only to explore the sample investigation flow.',
    issueType: 'Bug',
    status: 'In Progress',
    priority: 'High',
    created: '2026-12-01T10:00:00.000Z',
    updated: '2026-12-01T11:15:00.000Z',
    projectKey: 'SAMPLE',
    labels: ['checkout', 'payments'],
    components: ['Payment Service'],
    evidenceSources: ['Jira issue fields'],
    relatedWorkItems: [
      {
        key: 'SAMPLE-41',
        summary: 'Review payment retry queue',
        status: 'In Progress',
        issueType: 'Task',
        priority: 'Medium',
        relationship: 'blocks',
        url: '/browse/SAMPLE-41'
      },
      {
        key: 'SAMPLE-39',
        summary: 'Checkout latency investigation',
        status: 'Open',
        issueType: 'Bug',
        priority: 'High',
        relationship: 'relates to',
        url: '/browse/SAMPLE-39'
      }
    ],
    connectedOperationalSources: [],
    assessment: 'Jira context retrieved. No service telemetry, logs, traces, or health metrics are connected, so a root cause cannot yet be verified.',
    changelog: {
      status: 'partial',
      histories: [
        {
          id: 'sample-history-1',
          created: '2026-12-01T10:45:00.000Z',
          items: [
            {
              field: 'status',
              from: 'Open',
              to: 'In Progress'
            }
          ]
        }
      ],
      total: 3,
      startAt: 0,
      maxResults: 50,
      truncated: true,
      warning: 'Sample history is deliberately partial; older synthetic entries are omitted.'
    }
  };

  const SAMPLE_PAST_WORK_CANDIDATES = [
    {
      key: 'SAMPLE-38',
      fields: {
        summary: 'Payment retries increase after checkout rollout — queue saturation',
        description: 'Synthetic past incident involving payment retry queue growth after a checkout rollout.',
        status: { name: 'Done' },
        issuetype: { name: 'Bug' },
        priority: { name: 'High' },
        labels: ['checkout', 'payments'],
        components: [{ name: 'Payment Service' }],
        created: '2026-11-28T09:00:00.000Z',
        updated: '2026-11-30T16:00:00.000Z'
      }
    },
    {
      key: 'SAMPLE-35',
      fields: {
        summary: 'Checkout timeout after payment gateway retry change',
        description: 'Synthetic past incident involving gateway timeout behavior and retry handling.',
        status: { name: 'Resolved' },
        issuetype: { name: 'Incident' },
        priority: { name: 'Medium' },
        labels: ['checkout'],
        components: [{ name: 'Checkout API' }],
        created: '2026-11-25T12:00:00.000Z',
        updated: '2026-11-29T10:00:00.000Z'
      }
    }
  ];

  const PARTIAL_GRAPH = {
    source: 'Atlassian Teamwork Graph',
    status: 'partial',
    goals: [
      {
        id: 'sample-goal-1',
        key: 'GOAL-SAMPLE',
        name: 'Checkout reliability',
        description: 'Synthetic goal fixture',
        url: 'https://example.test/goals/sample-goal-1',
        updatedAt: '2026-12-01T08:00:00.000Z',
        archived: false
      }
    ],
    deployments: [
      {
        id: 'sample-deployment-1',
        title: 'Production checkout rollout',
        description: 'Synthetic deployment fixture',
        state: 'FAILED',
        environment: 'Production',
        environmentType: 'PRODUCTION',
        provider: 'Sample provider',
        url: 'https://example.test/deployments/sample-1',
        region: 'sample-region',
        createdAt: '2026-12-01T09:30:00.000Z',
        updatedAt: '2026-12-01T09:45:00.000Z'
      }
    ],
    pullRequests: [
      {
        id: 'sample-pull-request-1',
        title: 'Harden payment retry handling',
        displayId: '42',
        status: 'MERGED',
        provider: 'Sample provider',
        url: 'https://example.test/pull/42',
        createdAt: '2026-12-01T08:45:00.000Z',
        updatedAt: '2026-12-01T09:00:00.000Z'
      }
    ],
    warning: 'Some connected evidence could not be loaded. Check the app’s Teamwork Graph scopes and the user’s Jira access.',
    truncatedCategories: []
  };

  const DENIED_GRAPH = {
    source: 'Atlassian Teamwork Graph',
    status: 'unavailable',
    goals: [],
    deployments: [],
    pullRequests: [],
    warning: 'Some connected evidence could not be loaded. Check the app’s Teamwork Graph scopes and the user’s Jira access.',
    truncatedCategories: []
  };

  const BASE_TIMELINE_EVENTS = [
    {
      id: 'jiraIssue:SAMPLE-42:created:2026-12-01T10:00:00.000Z',
      sourceType: 'jiraIssue',
      sourceId: 'SAMPLE-42',
      sourceLabel: 'SAMPLE-42',
      eventType: 'created',
      title: 'Incident issue created',
      detail: 'Payment retries increase after checkout rollout',
      timestamp: '2026-12-01T10:00:00.000Z',
      timestampField: 'created',
      relationToIncident: 'at',
      relativeToIncident: 'at issue creation',
      deltaMs: 0,
      url: '/browse/SAMPLE-42'
    },
    {
      id: 'jiraChangelog:sample-history-1:changed:2026-12-01T10:45:00.000Z',
      sourceType: 'jiraChangelog',
      sourceId: 'sample-history-1',
      sourceLabel: 'SAMPLE-42',
      eventType: 'changed',
      title: 'Jira issue status changed',
      detail: 'status: Open → In Progress',
      timestamp: '2026-12-01T10:45:00.000Z',
      timestampField: 'created',
      relationToIncident: 'after',
      relativeToIncident: '45m after issue creation',
      deltaMs: 2700000,
      url: '/browse/SAMPLE-42'
    },
    {
      id: 'jiraIssue:SAMPLE-42:updated:2026-12-01T11:15:00.000Z',
      sourceType: 'jiraIssue',
      sourceId: 'SAMPLE-42',
      sourceLabel: 'SAMPLE-42',
      eventType: 'updated',
      title: 'Incident issue updated',
      detail: 'Current status: In Progress',
      timestamp: '2026-12-01T11:15:00.000Z',
      timestampField: 'updated',
      relationToIncident: 'after',
      relativeToIncident: '1h after issue creation',
      deltaMs: 4500000,
      url: '/browse/SAMPLE-42'
    }
  ];

  const PARTIAL_GRAPH_EVENTS = [
    {
      id: 'goal:sample-goal-1:updated:2026-12-01T08:00:00.000Z',
      sourceType: 'goal',
      sourceId: 'sample-goal-1',
      sourceLabel: 'Checkout reliability',
      eventType: 'updated',
      title: 'Goal updated',
      detail: 'Goal record updated',
      timestamp: '2026-12-01T08:00:00.000Z',
      timestampField: 'updatedAt',
      relationToIncident: 'before',
      relativeToIncident: '2h before issue creation',
      deltaMs: -7200000,
      url: 'https://example.test/goals/sample-goal-1'
    },
    {
      id: 'pullRequest:sample-pull-request-1:created:2026-12-01T08:45:00.000Z',
      sourceType: 'pullRequest',
      sourceId: 'sample-pull-request-1',
      sourceLabel: 'Harden payment retry handling',
      eventType: 'created',
      title: 'Pull request created',
      detail: 'MERGED · Sample provider',
      timestamp: '2026-12-01T08:45:00.000Z',
      timestampField: 'createdAt',
      relationToIncident: 'before',
      relativeToIncident: '1h before issue creation',
      deltaMs: -4500000,
      url: 'https://example.test/pull/42'
    },
    {
      id: 'pullRequest:sample-pull-request-1:updated:2026-12-01T09:00:00.000Z',
      sourceType: 'pullRequest',
      sourceId: 'sample-pull-request-1',
      sourceLabel: 'Harden payment retry handling',
      eventType: 'updated',
      title: 'Pull request updated',
      detail: 'MERGED · Sample provider',
      timestamp: '2026-12-01T09:00:00.000Z',
      timestampField: 'updatedAt',
      relationToIncident: 'before',
      relativeToIncident: '1h before issue creation',
      deltaMs: -3600000,
      url: 'https://example.test/pull/42'
    },
    {
      id: 'deployment:sample-deployment-1:created:2026-12-01T09:30:00.000Z',
      sourceType: 'deployment',
      sourceId: 'sample-deployment-1',
      sourceLabel: 'Production checkout rollout',
      eventType: 'created',
      title: 'Deployment recorded',
      detail: 'FAILED · Production · Sample provider',
      timestamp: '2026-12-01T09:30:00.000Z',
      timestampField: 'createdAt',
      relationToIncident: 'before',
      relativeToIncident: '30m before issue creation',
      deltaMs: -1800000,
      url: 'https://example.test/deployments/sample-1'
    },
    {
      id: 'deployment:sample-deployment-1:updated:2026-12-01T09:45:00.000Z',
      sourceType: 'deployment',
      sourceId: 'sample-deployment-1',
      sourceLabel: 'Production checkout rollout',
      eventType: 'updated',
      title: 'Deployment record updated',
      detail: 'FAILED · Production · Sample provider',
      timestamp: '2026-12-01T09:45:00.000Z',
      timestampField: 'updatedAt',
      relationToIncident: 'before',
      relativeToIncident: '15m before issue creation',
      deltaMs: -900000,
      url: 'https://example.test/deployments/sample-1'
    }
  ];

  const RELATED_LEADS = [
    {
      id: 'jiraIssue:SAMPLE-39',
      sourceType: 'jiraIssue',
      sourceId: 'SAMPLE-39',
      sourceLabel: 'SAMPLE-39',
      title: 'Review related Jira work',
      priority: 'low',
      rationale: 'A linked Jira work item is still Open through the "relates to" relationship. Check whether its current state affects this investigation.',
      verificationStep: 'Open the linked issue and review its latest activity, owner, dependencies, and whether the relationship is still operationally relevant.',
      falsifier: 'Lower this lead if the issue is stale, unrelated to the affected service, or its relationship no longer reflects current work.',
      url: '/browse/SAMPLE-39'
    },
    {
      id: 'jiraIssue:SAMPLE-41',
      sourceType: 'jiraIssue',
      sourceId: 'SAMPLE-41',
      sourceLabel: 'SAMPLE-41',
      title: 'Review related Jira work',
      priority: 'low',
      rationale: 'A linked Jira work item is still In Progress through the "blocks" relationship. Check whether its current state affects this investigation.',
      verificationStep: 'Open the linked issue and review its latest activity, owner, dependencies, and whether the relationship is still operationally relevant.',
      falsifier: 'Lower this lead if the issue is stale, unrelated to the affected service, or its relationship no longer reflects current work.',
      url: '/browse/SAMPLE-41'
    }
  ];

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function buildSamplePresentation(mode = 'partial') {
    if (!['partial', 'permission-denied'].includes(mode)) {
      throw new TypeError('Unknown TraceBack sample case.');
    }
    const isDenied = mode === 'permission-denied';
    const teamworkGraph = clone(isDenied ? DENIED_GRAPH : PARTIAL_GRAPH);
    const events = clone(isDenied ? BASE_TIMELINE_EVENTS : [...PARTIAL_GRAPH_EVENTS, ...BASE_TIMELINE_EVENTS]);
    const evidenceTimeline = {
      source: 'Jira issue fields, Jira change history and Atlassian Teamwork Graph',
      status: teamworkGraph.status,
      incidentTimestamp: '2026-12-01T10:00:00.000Z',
      events,
      eventCount: events.length,
      truncated: false,
      coverage: {
        jiraIssue: {
          status: 'available',
          records: 1,
          timestampedEvents: 2,
          untimedRecords: 0
        },
        jiraChangelog: {
          status: 'partial',
          records: 3,
          timestampedEvents: 1,
          untimedRecords: 0,
          unobservedRecords: 2,
          malformedRecords: 0,
          truncated: true
        },
        relatedJiraIssues: {
          status: 'available',
          records: 2,
          timestampedEvents: 0,
          timestampsNotRequested: 2
        },
        deployments: {
          status: teamworkGraph.status,
          records: isDenied ? 0 : 1,
          timestampedRecords: isDenied ? 0 : 1,
          untimedRecords: 0,
          truncated: false
        },
        pullRequests: {
          status: teamworkGraph.status,
          records: isDenied ? 0 : 1,
          timestampedRecords: isDenied ? 0 : 1,
          untimedRecords: 0,
          truncated: false
        },
        goals: {
          status: teamworkGraph.status,
          records: isDenied ? 0 : 1,
          timestampedRecords: isDenied ? 0 : 1,
          untimedRecords: 0,
          truncated: false
        }
      },
      boundary: 'This timeline orders source-record timestamps. Temporal proximity, ordering, and Jira relationships do not establish causation.'
    };

    const investigationLeads = isDenied
      ? [
          ...clone(RELATED_LEADS),
          {
            id: 'availability:teamwork-graph',
            sourceType: 'availability',
            sourceId: 'teamwork-graph',
            sourceLabel: 'Atlassian Teamwork Graph',
            title: 'Verify connected evidence sources',
            priority: 'low',
            rationale: 'No linked external goals, deployments, or pull requests were returned. This may mean no links exist, a connector is not configured, or required scopes and permissions are missing.',
            verificationStep: 'Check the site connector configuration, approved Graph scopes, and the invoking user’s access; then retry with a known linked test record.',
            falsifier: 'Close this lead only after confirming the connector and scopes are healthy and the source systems contain no records linked to this issue. An empty response alone is insufficient.',
            url: ''
          }
        ]
      : [
          {
            id: 'deployment:sample-deployment-1',
            sourceType: 'deployment',
            sourceId: 'sample-deployment-1',
            sourceLabel: 'Production checkout rollout',
            title: 'Inspect failed deployment',
            priority: 'high',
            rationale: 'The linked production deployment record reports FAILED. It was recorded within 24 hours before issue creation. Inspect its source record; this status does not establish that the deployment caused the Jira issue.',
            verificationStep: 'Open the deployment run and inspect the failed stage, affected service, environment, release identifier, and health checks around the incident window.',
            falsifier: 'Lower this lead if the run targets a different service or environment, or if its failure predates the incident without a plausible operational link.',
            url: 'https://example.test/deployments/sample-1'
          },
          {
            id: 'pullRequest:sample-pull-request-1',
            sourceType: 'pullRequest',
            sourceId: 'sample-pull-request-1',
            sourceLabel: 'Harden payment retry handling',
            title: 'Compare recent merged change',
            priority: 'medium',
            rationale: 'The linked pull request was updated within 24 hours of issue creation. Compare the change with the issue timeline; timing is not proof of causation.',
            verificationStep: 'Inspect the merged diff and deployment mapping; verify whether the changed code reached the affected environment before symptoms began.',
            falsifier: 'Lower this lead if the merge was not included in the deployed release or the affected component is outside the change scope.',
            url: 'https://example.test/pull/42'
          },
          ...clone(RELATED_LEADS)
        ];

    const baseIssue = clone(BASE_ISSUE);
    const relatedPastWork = {
      source: 'Jira related past work',
      status: 'available',
      items: rankRelatedPastWork(baseIssue, SAMPLE_PAST_WORK_CANDIDATES),
      total: SAMPLE_PAST_WORK_CANDIDATES.length,
      truncated: false,
      warning: 'Synthetic related past-work records are included only to demonstrate the ranking.'
    };
    const investigationSynthesis = buildInvestigationSynthesis({
      issue: baseIssue,
      teamworkGraph,
      changelog: baseIssue.changelog,
      relatedPastWork,
      evidenceTimeline,
      investigationLeads,
      capturedAt: '2026-12-02T10:00:00.000Z'
    });

    return {
      ...baseIssue,
      teamworkGraph,
      evidenceTimeline,
      investigationLeads,
      investigationSynthesis,
      evidenceReceipt: null,
      relatedPastWork,
      isSample: true,
      sampleCase: mode,
      sampleBanner: SAMPLE_BANNER,
      sampleNote: isDenied
        ? 'Permission-denied simulation: Teamwork Graph returned an error and no records. This does not test your account permissions.'
        : 'Partial Graph simulation: synthetic goal, deployment and pull-request records are shown while an upstream category reports an error.',
      accessBoundary: 'This is a local synthetic sample. No Jira or Teamwork Graph request is made for the sample data.',
      evidenceBoundary: 'All records in this sample are synthetic. Relationships and timestamps are context only, not proof of causation.'
    };
  }

module.exports = {
  SAMPLE_BANNER,
  buildSamplePresentation
};
