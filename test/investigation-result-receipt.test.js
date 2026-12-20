'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { buildInvestigationResult } = require('../src/domain/investigation-result');
const { buildEvidenceSnapshot, verifyEvidenceReceipt } = require('../src/domain/evidence-receipt');

test('shared investigation result fingerprints the exact related-past-work enrichment it returns', () => {
  const input = {
    issue: {
      key: 'PAY-101',
      summary: 'Checkout retry failures',
      status: 'In Progress',
      created: '2026-12-01T10:00:00Z',
      relatedWorkItems: [],
      changelog: { status: 'empty', histories: [], total: 0, truncated: false }
    },
    teamworkGraph: { status: 'empty', goals: [], deployments: [], pullRequests: [] },
    relatedPastWork: {
      source: 'Jira related past work',
      status: 'partial',
      total: 26,
      truncated: true,
      warning: 'Jira search results were capped at 25 issues.',
      items: [{
        key: 'PAY-99',
        summary: 'Checkout retry regression',
        status: 'Done',
        issueType: 'Bug',
        priority: 'High',
        createdAt: '2026-11-30T09:00:00Z',
        updatedAt: '2026-12-01T09:00:00Z',
        url: '/browse/PAY-99',
        relationship: 'related past work',
        factors: {
          textOverlap: { matchedTerms: ['checkout', 'retry'], count: 2, issueTermCount: 2 },
          sharedLabels: ['payments'],
          sharedComponents: ['checkout'],
          recency: {
            updatedAt: '2026-12-01T09:00:00.000Z',
            distanceMs: 3600000,
            description: 'Updated 0 day(s) before Jira issue creation'
          }
        }
      }]
    },
    capturedAt: '2026-12-02T08:00:00Z'
  };

  const result = buildInvestigationResult(input);
  const snapshot = buildEvidenceSnapshot({
    issue: { ...input.issue, changelog: input.issue.changelog },
    teamworkGraph: input.teamworkGraph,
    evidenceTimeline: result.evidenceTimeline,
    relatedPastWork: result.relatedPastWork
  });

  assert.equal(result.evidenceReceipt.schemaVersion, 4);
  assert.equal(result.evidenceReceipt.sourceStates.relatedPastWork, 'partial');
  assert.equal(result.evidenceReceipt.recordCounts.relatedPastWorkMatches, 1);
  assert.equal(result.evidenceReceipt.recordCounts.relatedPastWorkTotal, 26);
  assert.equal(result.evidenceReceipt.truncated, true);
  assert.equal(verifyEvidenceReceipt(snapshot, result.evidenceReceipt), true);
});
