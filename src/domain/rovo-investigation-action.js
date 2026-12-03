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
  fetchRelatedPastWork,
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
      route`/rest/api/3/issue/${issueKey}?fields=summary,description,status,priority,issuetype,created,updated,project,labels,components,issuelinks`,
      { headers: { Accept: 'application/json' } }
    ),
    defaultJiraRequestTimeoutMs
  );
  const normalizedIssue = normalizeIssue(issue);
  const [teamworkGraph, jiraChangelog, relatedPastWork] = await Promise.all([
    fetchTeamworkGraphEvidence(api, issue.id, actionContext.cloudId),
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
