'use strict';

const { buildInvestigationResult } = require('./investigation-result');

function createGetIssueContextHandler({
  api,
  route,
  resolveIssueKey,
  normalizeIssue,
  fetchJiraIssue,
  fetchJiraChangelog,
  fetchRelatedPastWork,
  fetchTeamworkGraphEvidence,
  defaultJiraRequestTimeoutMs,
  defaultJiraChangelogTimeoutMs,
  buildInvestigationLeads
}) {
  return async ({ payload, context }) => {
    const issueKey = resolveIssueKey(payload?.issueKey, context);

    const issue = await fetchJiraIssue(
      () => api.asUser().requestJira(
        route`/rest/api/3/issue/${issueKey}?fields=summary,description,status,priority,issuetype,created,updated,project,labels,components,issuelinks`,
        { headers: { Accept: 'application/json' } }
      ),
      defaultJiraRequestTimeoutMs
    );
    const normalizedIssue = normalizeIssue(issue);
    const [teamworkGraph, changelog, relatedPastWork] = await Promise.all([
      fetchTeamworkGraphEvidence(api, issue.id, context?.cloudId),
      fetchJiraChangelog(
        (startAt = 0, maxResults = 50) => api.asUser().requestJira(
          route`/rest/api/3/issue/${issueKey}/changelog?startAt=${startAt}&maxResults=${maxResults}`,
          { headers: { Accept: 'application/json' } }
        ),
        defaultJiraChangelogTimeoutMs
      ),
      fetchRelatedPastWork(api, route, normalizedIssue)
    ]);

    return buildInvestigationResult({
      issue: normalizedIssue,
      teamworkGraph,
      changelog,
      relatedPastWork,
      buildLeads: buildInvestigationLeads
    });
  };
}

module.exports = { createGetIssueContextHandler };
