'use strict';

const { buildInvestigationLeads } = require('./investigation');
const { buildEvidenceTimeline } = require('./evidence-timeline');
const { buildEvidenceSnapshot, buildEvidenceReceipt } = require('./evidence-receipt');
const { buildInvestigationSynthesis } = require('./investigation-synthesis');

function buildInvestigationResult({
  issue,
  teamworkGraph,
  changelog,
  relatedPastWork,
  buildLeads = buildInvestigationLeads,
  capturedAt = new Date().toISOString()
}) {
  if (!issue || typeof issue !== 'object' || !teamworkGraph || typeof teamworkGraph !== 'object') {
    throw new TypeError('A normalized Jira issue and Teamwork Graph result are required.');
  }

  const normalizedIssue = {
    ...issue,
    changelog: changelog || issue.changelog || {
      status: 'unavailable',
      histories: [],
      total: 0,
      truncated: false
    }
  };
  normalizedIssue.evidenceSources = [
    'Jira issue fields',
    ...(normalizedIssue.changelog.status === 'unavailable' ? [] : ['Jira issue change history']),
    'Atlassian Teamwork Graph'
  ];
  normalizedIssue.assessment = 'Jira issue fields, available change history, and linked delivery context are shown where accessible. Service telemetry, logs, traces, and health metrics are not connected, so root cause cannot yet be verified.';

  const evidenceTimeline = buildEvidenceTimeline({
    issue: normalizedIssue,
    relatedWorkItems: normalizedIssue.relatedWorkItems,
    teamworkGraph
  });
  const normalizedRelatedPastWork = relatedPastWork || {
    source: 'Jira related past work',
    status: 'unavailable',
    items: [],
    total: 0,
    truncated: false,
    warning: 'Related past work was not requested.'
  };
  const evidenceSnapshot = buildEvidenceSnapshot({
    issue: normalizedIssue,
    teamworkGraph,
    evidenceTimeline,
    relatedPastWork: normalizedRelatedPastWork
  });
  const evidenceReceipt = buildEvidenceReceipt({
    issue: normalizedIssue,
    teamworkGraph,
    evidenceTimeline,
    relatedPastWork: normalizedRelatedPastWork,
    capturedAt
  });
  const investigationLeads = buildLeads({
    issue: normalizedIssue,
    relatedWorkItems: normalizedIssue.relatedWorkItems,
    teamworkGraph
  });
  const investigationSynthesis = buildInvestigationSynthesis({
    issue: normalizedIssue,
    teamworkGraph,
    changelog: normalizedIssue.changelog,
    relatedPastWork: normalizedRelatedPastWork,
    evidenceTimeline,
    investigationLeads,
    capturedAt
  });

  return {
    ...normalizedIssue,
    teamworkGraph,
    evidenceTimeline,
    evidenceSnapshot,
    evidenceReceipt,
    investigationLeads,
    investigationSynthesis,
    relatedPastWork: normalizedRelatedPastWork,
    accessBoundary: 'Jira and Teamwork Graph reads are requested as the invoking user. Missing permissions or unavailable connectors may limit evidence.',
    evidenceBoundary: 'Linked records and timing are investigation leads, not proof of causation. No Jira or production mutations are available through this investigation.'
  };
}

module.exports = { buildInvestigationResult };
