'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { buildInvestigationLeads } = require('../src/domain/investigation');

test('prioritizes a failed linked deployment without claiming it caused the issue', () => {
  const leads = buildInvestigationLeads({
    issue: { created: '2026-11-16T10:00:00Z' },
    relatedWorkItems: [],
    teamworkGraph: {
      status: 'available',
      deployments: [{
        id: 'deployment-1',
        title: 'Production rollout',
        state: 'FAILED',
        environment: 'Production',
        environmentType: 'PRODUCTION',
        provider: 'GitHub',
        url: 'https://github.com/acme/service/deployments/1',
        createdAt: '2026-11-16T09:30:00Z'
      }],
      pullRequests: [],
      goals: []
    }
  });

  assert.equal(leads[0].priority, 'high');
  assert.equal(leads[0].sourceType, 'deployment');
  assert.equal(leads[0].title, 'Inspect failed deployment');
  assert.equal(leads[0].url, 'https://github.com/acme/service/deployments/1');
  assert.match(leads[0].rationale, /FAILED/);
  assert.match(leads[0].rationale, /does not establish/i);
  assert.match(leads[0].rationale, /cause|caused|causation/i);
  assert.match(leads[0].verificationStep, /failed stage|health checks/i);
  assert.match(leads[0].falsifier, /different service|different environment/i);
});

test('flags a production deployment recorded near issue creation as a timeline lead only', () => {
  const leads = buildInvestigationLeads({
    issue: { created: '2026-11-16T10:00:00Z' },
    teamworkGraph: {
      status: 'available',
      deployments: [{
        id: 'deployment-2',
        title: 'Production release',
        state: 'SUCCESSFUL',
        environment: 'Production',
        environmentType: 'PRODUCTION',
        provider: 'GitHub',
        url: 'https://github.com/acme/service/deployments/2',
        createdAt: '2026-11-16T08:00:00Z'
      }],
      pullRequests: [],
      goals: []
    }
  });

  assert.equal(leads.length, 1);
  assert.equal(leads[0].title, 'Review recent production deployment');
  assert.match(leads[0].rationale, /within 24 hours/i);
  assert.match(leads[0].rationale, /does not establish causation/i);
  assert.match(leads[0].verificationStep, /deployed commit|health signals/i);
  assert.match(leads[0].falsifier, /symptoms clearly began before/i);
});

test('suggests reviewing open pull requests and unresolved related Jira work', () => {
  const leads = buildInvestigationLeads({
    issue: { created: '2026-11-16T10:00:00Z' },
    relatedWorkItems: [{
      key: 'DEMO-8',
      summary: 'Automatically update linked requests',
      status: 'In Progress',
      issueType: 'Task',
      priority: 'Medium',
      relationship: 'blocks',
      url: '/browse/DEMO-8'
    }],
    teamworkGraph: {
      status: 'available',
      deployments: [],
      pullRequests: [{
        id: 'pr-12',
        title: 'Retry payment capture',
        displayId: '12',
        status: 'OPEN',
        provider: 'GitHub',
        url: 'https://github.com/acme/service/pull/12'
      }],
      goals: []
    }
  });

  assert.equal(leads.length, 2);
  assert.equal(leads[0].sourceType, 'pullRequest');
  assert.equal(leads[0].title, 'Review pending pull request');
  assert.equal(leads[1].sourceType, 'jiraIssue');
  assert.equal(leads[1].title, 'Review related Jira work');
  assert.equal(leads[1].url, '/browse/DEMO-8');
  assert.ok(leads.every((lead) => lead.verificationStep && lead.falsifier));
});

test('shows a scope and connector check when no external graph records are returned', () => {
  const leads = buildInvestigationLeads({
    issue: {},
    relatedWorkItems: [],
    teamworkGraph: {
      status: 'empty',
      goals: [],
      deployments: [],
      pullRequests: [],
      warning: 'No links returned.'
    }
  });

  assert.equal(leads.length, 1);
  assert.equal(leads[0].sourceType, 'availability');
  assert.equal(leads[0].title, 'Verify connected evidence sources');
  assert.match(leads[0].rationale, /scopes|permissions|connectors/i);
  assert.match(leads[0].verificationStep, /connector configuration|approved Graph scopes/i);
  assert.match(leads[0].falsifier, /empty response alone is insufficient/i);
});

test('does not infer time proximity when issue or evidence timestamps are invalid', () => {
  const leads = buildInvestigationLeads({
    issue: { created: 'not-a-date' },
    teamworkGraph: {
      status: 'available',
      deployments: [{
        id: 'deployment-3',
        title: 'Production release',
        state: 'SUCCESSFUL',
        environmentType: 'PRODUCTION',
        url: 'https://github.com/acme/service/deployments/3',
        createdAt: 'also-not-a-date'
      }],
      pullRequests: [],
      goals: []
    }
  });

  assert.deepEqual(leads, []);
});

test('does not assign production-level priority to a failed non-production deployment', () => {
  const leads = buildInvestigationLeads({
    issue: { created: '2026-11-16T10:00:00Z' },
    teamworkGraph: {
      status: 'available',
      deployments: [{
        id: 'deployment-staging',
        title: 'Staging rollout',
        state: 'FAILED',
        environment: 'Staging',
        environmentType: 'STAGING',
        provider: 'GitHub',
        url: 'https://github.com/acme/service/deployments/staging-1',
        createdAt: '2026-11-16T09:30:00Z'
      }],
      pullRequests: [],
      goals: []
    }
  });

  assert.equal(leads.length, 1);
  assert.equal(leads[0].priority, 'medium');
  assert.match(leads[0].rationale, /FAILED/);
  assert.match(leads[0].rationale, /does not establish/i);
});


test('orders equal-priority investigation leads independently of source retrieval order', () => {
  const deploymentA = { id: 'dep-a', title: 'A deployment', state: 'FAILED', environment: 'Staging' };
  const deploymentB = { id: 'dep-b', title: 'B deployment', state: 'FAILED', environment: 'Staging' };
  const pullRequest = { id: 'pr-z', title: 'Z pull request', status: 'OPEN' };
  const input = {
    issue: { created: '2026-11-16T10:00:00Z' },
    teamworkGraph: {
      status: 'available',
      deployments: [deploymentB, deploymentA],
      pullRequests: [pullRequest],
      goals: []
    }
  };
  const reversed = {
    ...input,
    teamworkGraph: {
      ...input.teamworkGraph,
      deployments: [deploymentA, deploymentB]
    }
  };
  const first = buildInvestigationLeads(input);
  const second = buildInvestigationLeads(reversed);
  assert.deepEqual(first.map((lead) => lead.id), second.map((lead) => lead.id));
});


test('creates a falsifiable lead when Jira history records an incident reopening', () => {
  const leads = buildInvestigationLeads({
    issue: {
      key: 'PAY-77',
      changelog: {
        status: 'available',
        histories: [{
          id: 'history-7',
          created: '2026-12-01T11:00:00Z',
          items: [{ field: 'status', from: 'Resolved', to: 'In Progress' }]
        }]
      }
    },
    teamworkGraph: { status: 'empty', deployments: [], pullRequests: [], goals: [] }
  });
  const lead = leads.find((item) => item.sourceType === 'jiraChangelog');
  assert.equal(lead.title, 'Investigate reopened incident');
  assert.equal(lead.priority, 'high');
  assert.match(lead.rationale, /workflow reopening/);
  assert.match(lead.verificationStep, /previous resolution evidence/);
  assert.match(lead.falsifier, /administrative correction/);
  assert.equal(lead.url, '/browse/PAY-77');
});

test('creates an advisory lead for a documented priority escalation, not a severity claim', () => {
  const leads = buildInvestigationLeads({
    issue: {
      key: 'PAY-78',
      changelog: {
        status: 'partial',
        histories: [{
          id: 'history-8',
          created: '2026-12-01T12:00:00Z',
          items: [{ field: 'priority', from: 'Medium', to: 'High' }]
        }]
      }
    },
    teamworkGraph: { status: 'empty', deployments: [], pullRequests: [], goals: [] }
  });
  const lead = leads.find((item) => item.sourceType === 'jiraChangelog');
  assert.equal(lead.title, 'Verify incident priority escalation');
  assert.equal(lead.priority, 'medium');
  assert.match(lead.rationale, /not independent proof/);
  assert.match(lead.verificationStep, /blast radius/);
  assert.match(lead.falsifier, /without new impact evidence/);
});

test('does not treat priority downgrades or unknown priority labels as escalation', () => {
  const leads = buildInvestigationLeads({
    issue: {
      key: 'PAY-79',
      changelog: {
        status: 'available',
        histories: [{
          id: 'history-9',
          created: '2026-12-01T12:00:00Z',
          items: [{ field: 'priority', from: 'High', to: 'Low' }]
        }, {
          id: 'history-10',
          created: '2026-12-01T13:00:00Z',
          items: [{ field: 'priority', from: 'Custom A', to: 'Custom B' }]
        }]
      }
    },
    teamworkGraph: { status: 'empty', deployments: [], pullRequests: [], goals: [] }
  });
  assert.equal(leads.filter((item) => item.sourceType === 'jiraChangelog').length, 0);
});

test('falls back to valid secondary timestamps when primary deployment or pull request timestamp is invalid', () => {
  const leads = buildInvestigationLeads({
    issue: { created: '2026-12-01T10:00:00Z' },
    teamworkGraph: {
      status: 'available',
      deployments: [{
        id: 'dep-fallback',
        title: 'Fallback deployment',
        state: 'FAILED',
        environmentType: 'PRODUCTION',
        createdAt: 'not-a-timestamp',
        updatedAt: '2026-12-01T09:30:00Z'
      }],
      pullRequests: [{
        id: 'pr-fallback',
        title: 'Fallback PR',
        status: 'MERGED',
        updatedAt: 'not-a-timestamp',
        createdAt: '2026-12-01T09:15:00Z'
      }],
      goals: []
    }
  });
  const depLead = leads.find((lead) => lead.sourceId === 'dep-fallback');
  const prLead = leads.find((lead) => lead.sourceId === 'pr-fallback');
  assert.equal(depLead?.priority, 'high');
  assert.equal(prLead?.priority, 'medium');
});

test('does not emit Jira history or related-work leads without a valid issue identity', () => {
  const leads = buildInvestigationLeads({
    issue: {
      key: '   ',
      created: '2026-12-01T10:00:00Z',
      changelog: {
        status: 'available',
        histories: [{
          id: 'orphan-history',
          created: '2026-12-01T11:00:00Z',
          items: [{ field: 'status', from: 'Resolved', to: 'In Progress' }]
        }]
      }
    },
    relatedWorkItems: [{
      key: 'ORPHAN-RELATED-1',
      summary: 'Unanchored related issue',
      status: 'In Progress',
      relationship: 'blocks',
      url: '/browse/ORPHAN-RELATED-1'
    }],
    teamworkGraph: { status: 'empty', deployments: [], pullRequests: [], goals: [] }
  });

  assert.equal(leads.some((lead) => lead.sourceType === 'jiraChangelog'), false);
  assert.equal(leads.some((lead) => lead.sourceType === 'jiraIssue'), false);
});
