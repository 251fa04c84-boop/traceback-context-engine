'use strict';

const { buildEvidenceTimeline } = require('./evidence-timeline');
const { buildEvidenceReceipt } = require('./evidence-receipt');

async function runTracebackInvestigationAction({
  payload = {},
  api,
  route,
  fetchJiraIssue,
  fetchJiraChangelog,
  defaultJiraRequestTimeoutMs,
  defaultJiraChangelogTimeoutMs,
  resolveActionIssueKey,
  normalizeIssue,
  fetchTeamworkGraphEvidence,
  buildInvestigationLeads
}) {
  const actionContext = payload.context || {};
  const issueKey = resolveActionIssueKey(
    payload.issueKey,
    actionContext.jira?.issueKey,
    actionContext.jira?.url
  );

  const issue = await fetchJiraIssue(
    () => api.asUser().requestJira(
      route`/rest/api/3/issue/${issueKey}?fields=summary,description,status,priority,issuetype,created,updated,project,issuelinks`,
      { headers: { Accept: 'application/json' } }
    ),
    defaultJiraRequestTimeoutMs
  );
  const normalizedIssue = normalizeIssue(issue);
  const [teamworkGraph, jiraChangelog] = await Promise.all([
    fetchTeamworkGraphEvidence(api, issue.id, actionContext.cloudId),
    typeof fetchJiraChangelog === 'function'
      ? fetchJiraChangelog(
        (startAt = 0, maxResults = 50) => api.asUser().requestJira(
          route`/rest/api/3/issue/${issueKey}/changelog?startAt=${startAt}&maxResults=${maxResults}`,
          { headers: { Accept: 'application/json' } }
        ),
        defaultJiraChangelogTimeoutMs
      )
      : Promise.resolve({ status: 'unavailable', histories: [], total: 0, truncated: false })
  ]);
  normalizedIssue.changelog = jiraChangelog;
  normalizedIssue.evidenceSources = [
    'Jira issue fields',
    ...(jiraChangelog.status === 'unavailable' ? [] : ['Jira issue change history']),
    'Atlassian Teamwork Graph'
  ];
  normalizedIssue.assessment = 'Jira issue fields, available change history, and linked delivery context are shown where accessible. Service telemetry, logs, traces, and health metrics are not connected, so root cause cannot yet be verified.';
  const evidenceTimeline = buildEvidenceTimeline({
    issue: normalizedIssue,
    relatedWorkItems: normalizedIssue.relatedWorkItems,
    teamworkGraph
  });
  const evidenceReceipt = buildEvidenceReceipt({
    issue: normalizedIssue,
    teamworkGraph,
    evidenceTimeline,
    capturedAt: new Date().toISOString()
  });
  const investigationLeads = buildInvestigationLeads({
    issue: normalizedIssue,
    relatedWorkItems: normalizedIssue.relatedWorkItems,
    teamworkGraph
  });

  return {
    ...normalizedIssue,
    teamworkGraph,
    evidenceTimeline,
    evidenceReceipt,
    investigationLeads,
    accessBoundary: 'All Jira and Teamwork Graph reads were requested as the invoking user. Missing permissions or unavailable connectors may limit evidence.',
    evidenceBoundary: 'Linked records and timing are investigation leads, not proof of causation. No production or Jira mutations are available through this action.'
  };
}

module.exports = { runTracebackInvestigationAction };
