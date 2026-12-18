'use strict';

const { buildInvestigationResult } = require('./investigation-result');

async function runTracebackInvestigationAction({
  payload = {},
  context = {},
  api,
  route,
  fetchJiraIssue,
  fetchJiraChangelog,
  defaultJiraRequestTimeoutMs,
  defaultJiraChangelogTimeoutMs,
  resolveActionIssueKey,
  normalizeIssue,
  fetchTeamworkGraphEvidence,
  fetchRelatedPastWork,
  buildInvestigationLeads
}) {
  const actionContext = payload?.context && typeof payload.context === 'object' ? payload.context : {};
  const invocationContext = context && typeof context === 'object' ? context : {};
  const invocationIssueKey = invocationContext.extension?.issue?.key || invocationContext.platformContext?.issueKey;
  if (
    typeof actionContext.jira?.issueKey === 'string'
    && actionContext.jira.issueKey.trim()
    && typeof invocationIssueKey === 'string'
    && invocationIssueKey.trim()
    && actionContext.jira.issueKey.trim() !== invocationIssueKey.trim()
  ) {
    throw new Error('The active Jira issue context is inconsistent.');
  }
  const issueKey = resolveActionIssueKey(
    payload?.issueKey,
    actionContext.jira?.issueKey ?? invocationIssueKey,
    actionContext.jira?.url
  );
  const effectiveCloudId = actionContext.cloudId || invocationContext.cloudId;

  const issue = await fetchJiraIssue(
    () => api.asUser().requestJira(
      route`/rest/api/3/issue/${issueKey}?fields=summary,description,status,priority,issuetype,created,updated,project,labels,components,issuelinks`,
      { headers: { Accept: 'application/json' } }
    ),
    defaultJiraRequestTimeoutMs
  );
  const normalizedIssue = normalizeIssue(issue);
  const [teamworkGraph, jiraChangelog, relatedPastWork] = await Promise.all([
    fetchTeamworkGraphEvidence(api, issue.id, effectiveCloudId),
    typeof fetchJiraChangelog === 'function'
      ? fetchJiraChangelog(
        (startAt = 0, maxResults = 50) => api.asUser().requestJira(
          route`/rest/api/3/issue/${issueKey}/changelog?startAt=${startAt}&maxResults=${maxResults}`,
          { headers: { Accept: 'application/json' } }
        ),
        defaultJiraChangelogTimeoutMs
      )
      : Promise.resolve({ status: 'unavailable', histories: [], total: 0, truncated: false }),
    typeof fetchRelatedPastWork === 'function'
      ? fetchRelatedPastWork(api, route, normalizedIssue)
      : Promise.resolve({ source: 'Jira related past work', status: 'unavailable', items: [], warning: 'Related past work search was not configured.' })
  ]);
  return buildInvestigationResult({
    issue: normalizedIssue,
    teamworkGraph,
    changelog: jiraChangelog,
    relatedPastWork,
    buildLeads: buildInvestigationLeads
  });
}

module.exports = { runTracebackInvestigationAction };
