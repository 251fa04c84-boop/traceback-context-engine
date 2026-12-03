'use strict';

const { withTimeout } = require('./request-timeout');
const { buildRelatedPastWorkJql, rankRelatedPastWork } = require('../domain/related-past-work');

const DEFAULT_RELATED_PAST_WORK_TIMEOUT_MS = 3500;
const MAX_RESULTS = 25;

async function fetchRelatedPastWork(apiClient, route, issue, options = {}) {
  const timeoutMs = Number.isFinite(options.timeoutMs)
    ? options.timeoutMs
    : DEFAULT_RELATED_PAST_WORK_TIMEOUT_MS;
  const jql = buildRelatedPastWorkJql(issue);
  if (!jql) {
    return { source: 'Jira related past work', status: 'empty', items: [], warning: 'Not enough safe issue text or project context to search related past work.' };
  }

  try {
    const response = await withTimeout(
      () => apiClient.asUser().requestJira(
        route`/rest/api/3/search?jql=${jql}&fields=summary,description,status,issuetype,priority,created,updated,labels,components&maxResults=${MAX_RESULTS}`,
        { headers: { Accept: 'application/json' } }
      ),
      timeoutMs,
      'Related past work search timed out.'
    );
    const statusCode = Number(response?.status);
    const hasStatus = Number.isFinite(statusCode) && statusCode >= 100 && statusCode <= 599;
    if (!response || response.ok !== true || (hasStatus && (statusCode < 200 || statusCode >= 300))) {
      return { source: 'Jira related past work', status: 'unavailable', items: [], warning: 'Related past work could not be loaded with the current user’s Jira access.' };
    }
    if (typeof response.json !== 'function') {
      return { source: 'Jira related past work', status: 'unavailable', items: [], warning: 'Jira returned an unreadable related past work response.' };
    }
    const body = await response.json();
    const candidates = Array.isArray(body?.issues) ? body.issues : [];
    const items = rankRelatedPastWork(issue, candidates);
    const total = Number.isSafeInteger(body?.total) && body.total >= 0 ? body.total : candidates.length;
    const truncated = total > MAX_RESULTS;
    return {
      source: 'Jira related past work',
      status: truncated ? 'partial' : items.length ? 'available' : 'empty',
      items,
      total,
      truncated,
      warning: truncated ? 'Jira search results were capped at ' + MAX_RESULTS + ' issues; more related past work may exist.' : ''
    };
  } catch {
    return { source: 'Jira related past work', status: 'unavailable', items: [], warning: 'Related past work could not be loaded with the current user’s Jira access.' };
  }
}

module.exports = { fetchRelatedPastWork, DEFAULT_RELATED_PAST_WORK_TIMEOUT_MS };
