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
    return { source: 'Jira related past work', status: 'not_searched', items: [], total: 0, truncated: false, warning: 'Related past work was not searched because safe issue text or project context was insufficient.' };
  }

  try {
    // Keep the deadline active through body parsing: requestJira may resolve
    // once headers arrive while response.json() is still waiting on the body.
    const { response, body } = await withTimeout(async () => {
      const response = await apiClient.asUser().requestJira(
        route`/rest/api/3/search/jql?jql=${jql}&fields=summary,description,status,issuetype,priority,created,updated,labels,components&maxResults=${MAX_RESULTS}`,
        { headers: { Accept: 'application/json' } }
      );
      const statusCode = Number(response?.status);
      const hasStatus = Number.isFinite(statusCode) && statusCode >= 100 && statusCode <= 599;
      if (!response || response.ok !== true || (hasStatus && (statusCode < 200 || statusCode >= 300))) {
        return { response, body: null };
      }
      if (typeof response.json !== 'function') return { response, body: null };
      return { response, body: await response.json() };
    }, timeoutMs, 'Related past work search timed out.');

    const statusCode = Number(response?.status);
    const hasStatus = Number.isFinite(statusCode) && statusCode >= 100 && statusCode <= 599;
    if (!response || response.ok !== true || (hasStatus && (statusCode < 200 || statusCode >= 300))) {
      return { source: 'Jira related past work', status: 'unavailable', items: [], warning: 'Related past work could not be loaded with the current user’s Jira access.' };
    }
    if (typeof response.json !== 'function') {
      return { source: 'Jira related past work', status: 'unavailable', items: [], warning: 'Jira returned an unreadable related past work response.' };
    }
    const candidates = Array.isArray(body?.issues) ? body.issues : [];
    const items = rankRelatedPastWork(issue, candidates);
    const hasNextPageToken = typeof body?.nextPageToken === 'string' && body.nextPageToken.trim().length > 0;
    const total = Number.isSafeInteger(body?.total) && body.total >= 0 ? body.total : candidates.length;
    const truncated = body?.isLast === false || hasNextPageToken || total > MAX_RESULTS;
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
