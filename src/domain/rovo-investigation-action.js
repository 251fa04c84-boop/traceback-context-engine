'use strict';

const { buildInvestigationResult } = require('./investigation-result');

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
  return buildInvestigationResult({
    issue: normalizedIssue,
    teamworkGraph,
    changelog: jiraChangelog
  });
}

module.exports = { runTracebackInvestigationAction };
