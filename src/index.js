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
const { runTracebackInvestigationAction } = require('./domain/rovo-investigation-action');
const { resolveActionIssueKey } = require('./domain/action-context');
const { buildInvestigationLeads } = require('./domain/investigation');
const { buildEvidenceTimeline } = require('./domain/evidence-timeline');
const { buildEvidenceReceipt } = require('./domain/evidence-receipt');
const { fetchTeamworkGraphEvidence } = require('./services/teamwork-graph');
const { fetchJiraIssue, DEFAULT_JIRA_REQUEST_TIMEOUT_MS } = require('./services/jira-issue');
const { fetchJiraChangelog, DEFAULT_CHANGELOG_TIMEOUT_MS } = require('./services/jira-changelog');

// Forge UI/resolver invocations are stopped after 25 seconds. Leave time for
// normalization and the optional Graph request instead of waiting indefinitely.
const resolver = new Resolver();

resolver.define('getIssueContext', async ({ payload, context }) => {
  const issueKey = resolveIssueKey(payload?.issueKey, context);

  const issue = await fetchJiraIssue(
    () => api.asUser().requestJira(
      route`/rest/api/3/issue/${issueKey}?fields=summary,description,status,priority,issuetype,created,updated,project,issuelinks`,
      { headers: { Accept: 'application/json' } }
    ),
    DEFAULT_JIRA_REQUEST_TIMEOUT_MS
  );
  const normalizedIssue = normalizeIssue(issue);
  const [teamworkGraph, jiraChangelog] = await Promise.all([
    fetchTeamworkGraphEvidence(api, issue.id, context?.cloudId),
    fetchJiraChangelog(
      (startAt = 0, maxResults = 50) => api.asUser().requestJira(
        route`/rest/api/3/issue/${issueKey}/changelog?startAt=${startAt}&maxResults=${maxResults}`,
        { headers: { Accept: 'application/json' } }
      ),
      DEFAULT_CHANGELOG_TIMEOUT_MS
    )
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

  return {
    ...normalizedIssue,
    teamworkGraph,
    evidenceTimeline,
    evidenceReceipt
  };
});

// Rovo action: all reads run as the invoking user; action input never grants
// authorization. Active issue context is authoritative when Atlassian supplies it.
exports.getTracebackInvestigation = (payload = {}) => runTracebackInvestigationAction({
  payload,
  api,
  route,
  fetchJiraIssue,
  fetchJiraChangelog,
  defaultJiraRequestTimeoutMs: DEFAULT_JIRA_REQUEST_TIMEOUT_MS,
  defaultJiraChangelogTimeoutMs: DEFAULT_CHANGELOG_TIMEOUT_MS,
  resolveActionIssueKey,
  normalizeIssue,
  fetchTeamworkGraphEvidence,
  buildInvestigationLeads
});

exports.handler = resolver.getDefinitions();
