'use strict';

const { sanitizeEvidenceText } = require('../domain/evidence-text');
const { withTimeout } = require('./request-timeout');

const DEFAULT_CHANGELOG_TIMEOUT_MS = 2_500;
const CHANGELOG_PAGE_SIZE = 50;
const ALLOWED_CHANGE_FIELDS = new Set([
  'status', 'priority', 'resolution', 'fix version', 'fixversion',
  'labels', 'components', 'summary', 'issuetype', 'issue type',
  'environment', 'versions'
]);

function safeCount(value, fallback = 0) {
  return Number.isSafeInteger(value) && value >= 0 ? value : fallback;
}

function normalizeHistory(history) {
  if (!history || typeof history !== 'object' || Array.isArray(history)) return null;
  const id = typeof history.id === 'string' || typeof history.id === 'number'
    ? sanitizeEvidenceText(String(history.id), 100)
    : '';
  const created = typeof history.created === 'string'
    ? sanitizeEvidenceText(history.created, 100)
    : null;
  const items = (Array.isArray(history.items) ? history.items : [])
    .filter((item) => item && typeof item === 'object' && !Array.isArray(item))
    .map((item) => {
      const field = typeof item.field === 'string' ? item.field.trim() : '';
      const normalizedField = field.toLowerCase().replace(/\s+/g, ' ');
      if (!ALLOWED_CHANGE_FIELDS.has(normalizedField)) return null;
      return {
        field: sanitizeEvidenceText(field, 80),
        from: typeof item.fromString === 'string' ? sanitizeEvidenceText(item.fromString, 250) : '',
        to: typeof item.toString === 'string' ? sanitizeEvidenceText(item.toString, 250) : ''
      };
    })
    .filter(Boolean);
  return { id, created, items };
}

function unavailableChangelog(warning) {
  return {
    status: 'unavailable',
    histories: [],
    total: 0,
    startAt: 0,
    maxResults: CHANGELOG_PAGE_SIZE,
    truncated: false,
    warning
  };
}

async function fetchJiraChangelog(requestJira, timeoutMs = DEFAULT_CHANGELOG_TIMEOUT_MS) {
  if (typeof requestJira !== 'function') {
    throw new TypeError('A Jira changelog request function is required.');
  }

  try {
    const body = await withTimeout(async () => {
      let response;
      try {
        response = await requestJira();
      } catch {
        throw new Error('Jira changelog request failed.');
      }
      const status = Number(response?.status);
      const hasStatus = Number.isFinite(status) && status >= 100 && status <= 599;
      if (!response || response.ok !== true || (hasStatus && (status < 200 || status >= 300))) {
        throw new Error('Jira changelog request failed.');
      }
      if (typeof response.json !== 'function') {
        throw new Error('Jira changelog response was invalid.');
      }
      try {
        return await response.json();
      } catch {
        throw new Error('Jira changelog response was unreadable.');
      }
    }, timeoutMs, 'Jira changelog request timed out.');

    if (!body || typeof body !== 'object' || Array.isArray(body) || !Array.isArray(body.values)) {
      return unavailableChangelog('Jira change history returned an invalid response.');
    }

    const startAt = safeCount(body.startAt);
    const total = safeCount(body.total, body.values.length);
    const histories = body.values.map(normalizeHistory).filter(Boolean);
    const isLast = typeof body.isLast === 'boolean'
      ? body.isLast
      : startAt + histories.length >= total;
    const truncated = !isLast || startAt + histories.length < total;
    return {
      status: truncated ? 'partial' : histories.length > 0 ? 'available' : 'empty',
      histories,
      total,
      startAt,
      maxResults: safeCount(body.maxResults, CHANGELOG_PAGE_SIZE),
      truncated,
      warning: truncated
        ? 'Jira change history is paginated; only the first bounded page is included.'
        : ''
    };
  } catch (error) {
    const message = error?.message === 'Jira changelog request timed out.'
      ? 'Jira change history timed out and is unavailable for this response.'
      : 'Jira change history could not be loaded for this response.';
    return unavailableChangelog(message);
  }
}

module.exports = {
  fetchJiraChangelog,
  DEFAULT_CHANGELOG_TIMEOUT_MS,
  CHANGELOG_PAGE_SIZE,
  ALLOWED_CHANGE_FIELDS
};
