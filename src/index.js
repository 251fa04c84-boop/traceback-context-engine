'use strict';

const resolverModule = require('@forge/resolver');
// Forge resolver 2.x may expose its CommonJS default export under `.default`.
// Normalize both export shapes so the deployed runtime always receives the constructor.
const Resolver = resolverModule.default || resolverModule;
if (typeof Resolver !== 'function') {
  throw new TypeError('The @forge/resolver package did not expose a Resolver constructor.');
}
const api = require('@forge/api');
const { route } = require('@forge/api');
const { resolveIssueKey, normalizeIssue } = require('./domain/incident');
const { buildInvestigationLeads } = require('./domain/investigation');
const { runTracebackInvestigationAction } = require('./domain/rovo-investigation-action');
const { resolveActionIssueKey } = require('./domain/action-context');
const { buildInvestigationResult } = require('./domain/investigation-result');
const { fetchTeamworkGraphEvidence } = require('./services/teamwork-graph');
const { fetchJiraIssue, DEFAULT_JIRA_REQUEST_TIMEOUT_MS } = require('./services/jira-issue');
const { fetchJiraChangelog, DEFAULT_CHANGELOG_TIMEOUT_MS } = require('./services/jira-changelog');
const { fetchRelatedPastWork } = require('./services/related-past-work');

// Forge UI/resolver invocations are stopped after 25 seconds. Leave time for
// normalization and the optional Graph request instead of waiting indefinitely.
const resolver = new Resolver();

resolver.define('getIssueContext', async ({ payload, context }) => {
  const issueKey = resolveIssueKey(payload?.issueKey, context);

  const issue = await fetchJiraIssue(
    () => api.asUser().requestJira(
      route`/rest/api/3/issue/${issueKey}?fields=summary,description,status,priority,issuetype,created,updated,project,labels,components,issuelinks`,
      { headers: { Accept: 'application/json' } }
    ),
    DEFAULT_JIRA_REQUEST_TIMEOUT_MS
  );
  const normalizedIssue = normalizeIssue(issue);
  const [teamworkGraph, jiraChangelog, relatedPastWork] = await Promise.all([
    fetchTeamworkGraphEvidence(api, issue.id, context?.cloudId),
    fetchJiraChangelog(
      (startAt = 0, maxResults = 50) => api.asUser().requestJira(
        route`/rest/api/3/issue/${issueKey}/changelog?startAt=${startAt}&maxResults=${maxResults}`,
        { headers: { Accept: 'application/json' } }
      ),
      DEFAULT_CHANGELOG_TIMEOUT_MS
    ),
    fetchRelatedPastWork(api, route, normalizedIssue)
  ]);
  return buildInvestigationResult({
    issue: normalizedIssue,
    teamworkGraph,
    changelog: jiraChangelog,
    relatedPastWork
  });
});

// Rovo action: all reads run as the invoking user; action input never grants
// authorization. Active issue context is authoritative when Atlassian supplies it.
exports.getTracebackInvestigation = (payload = {}, context = {}) => runTracebackInvestigationAction({
  payload,
  context,
  api,
  route,
  fetchJiraIssue,
  fetchJiraChangelog,
  defaultJiraRequestTimeoutMs: DEFAULT_JIRA_REQUEST_TIMEOUT_MS,
  defaultJiraChangelogTimeoutMs: DEFAULT_CHANGELOG_TIMEOUT_MS,
  resolveActionIssueKey,
  normalizeIssue,
  fetchTeamworkGraphEvidence,
  fetchRelatedPastWork,
  buildInvestigationLeads
});

exports.handler = resolver.getDefinitions();
