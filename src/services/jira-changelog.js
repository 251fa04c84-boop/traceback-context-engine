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
    const selectedPage = await withTimeout(async () => {
      async function readPage(startAt, pageTimeoutMs, pageSize = CHANGELOG_PAGE_SIZE) {
        return withTimeout(async () => {
          let response;
          try {
            response = await requestJira(startAt, pageSize);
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
        }, pageTimeoutMs, 'Jira changelog page timed out.');
      }

      const firstPageTimeout = Math.max(1, Math.floor(timeoutMs * 0.55));
      const secondPageTimeout = Math.max(1, Math.floor(timeoutMs * 0.40));
      const firstPage = await readPage(0, firstPageTimeout);
      if (!firstPage || typeof firstPage !== 'object' || Array.isArray(firstPage) || !Array.isArray(firstPage.values)) {
        throw new Error('Jira changelog response was invalid.');
      }
      const total = safeCount(firstPage.total, firstPage.values.length);
      const effectivePageSize = Math.min(
        CHANGELOG_PAGE_SIZE,
        safeCount(firstPage.maxResults, CHANGELOG_PAGE_SIZE) || CHANGELOG_PAGE_SIZE
      );
      const firstStartAt = safeCount(firstPage.startAt);
      const firstPageCoversTotal = firstStartAt + firstPage.values.length >= total;
      if (total <= effectivePageSize || firstPageCoversTotal) {
        return { body: firstPage, newestPageUnavailable: false };
      }

      // Jira returns changelogs oldest-first. Fetch the newest bounded page so
      // a long-lived issue does not spend its only page on stale history.
      try {
        const newestPage = await readPage(
          Math.max(0, total - effectivePageSize),
          secondPageTimeout,
          effectivePageSize
        );
        return { body: newestPage, newestPageUnavailable: false };
      } catch {
        // Preserve the first page as explicitly partial evidence if the
        // preferred newest page cannot be retrieved within the budget.
        return { body: firstPage, newestPageUnavailable: true };
      }
    }, timeoutMs, 'Jira changelog request timed out.');

    const selected = selectedPage;
    const page = selected && typeof selected === 'object' && Object.prototype.hasOwnProperty.call(selected, 'body')
      ? selected
      : { body: selected, newestPageUnavailable: false };
    const changelogBody = page.body;
    if (!changelogBody || typeof changelogBody !== 'object' || Array.isArray(changelogBody) || !Array.isArray(changelogBody.values)) {
      return unavailableChangelog('Jira change history returned an invalid response.');
    }

    const body = changelogBody;
    const startAt = safeCount(body.startAt);
    const total = safeCount(body.total, body.values.length);
    const rawNormalized = body.values.map(normalizeHistory);
    const seenHistoryIds = new Set();
    const histories = [];
    let malformedRecords = 0;
    let duplicateRecords = 0;
    for (const entry of rawNormalized) {
      if (!entry) {
        malformedRecords += 1;
        continue;
      }
      if (entry.id) {
        if (seenHistoryIds.has(entry.id)) {
          duplicateRecords += 1;
          continue;
        }
        seenHistoryIds.add(entry.id);
      }
      histories.push(entry);
    }
    const truncated = page.newestPageUnavailable === true
      || startAt > 0
      || startAt + body.values.length < total
      || malformedRecords > 0;
    return {
      status: truncated ? 'partial' : histories.length > 0 ? 'available' : 'empty',
      histories,
      total,
      startAt,
      maxResults: safeCount(body.maxResults, CHANGELOG_PAGE_SIZE),
      truncated,
      malformedRecords,
      duplicateRecords,
      warning: page.newestPageUnavailable
        ? 'The newest Jira change-history page could not be loaded; the first page is shown and newer history may be missing.'
        : malformedRecords > 0
          ? 'Some Jira change-history entries were malformed and omitted from the evidence.'
          : truncated
            ? 'Jira change history exceeds the bounded window; the most recent page is included and older history may be omitted.'
            : ''
    };
  } catch (error) {
    const message = /timed out/i.test(error?.message || '')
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
