'use strict';

const { sanitizeEvidenceText } = require('./evidence-text');

function isValidIssueKey(value) {
  return typeof value === 'string' && /^[A-Z][A-Z0-9_]*-[1-9]\d{0,9}$/.test(value.trim());
}

function normalizeProjectKey(value) {
  if (typeof value !== 'string') return null;
  const key = value.trim();
  return /^[A-Z][A-Z0-9_]{0,63}$/.test(key) ? key : null;
}

function getIssueKeyFromProductContext(context) {
  const candidate = context?.extension?.issue?.key || context?.platformContext?.issueKey;
  if (typeof candidate !== 'string') return null;
  const issueKey = candidate.trim();
  return isValidIssueKey(issueKey) ? issueKey : null;
}

function resolveIssueKey(requestedIssueKey, context) {
  const requested = typeof requestedIssueKey === 'string' ? requestedIssueKey.trim() : '';
  const active = getIssueKeyFromProductContext(context);

  if (active && requested && requested !== active) {
    throw new Error('This panel can only load the Jira issue where it is currently open.');
  }

  const issueKey = active || requested;
  if (!isValidIssueKey(issueKey)) {
    throw new Error('A valid active Jira issue key is required.');
  }
  return issueKey;
}

function getRetryIssueKey(context, lastIssueKey) {
  const activeIssueKey = getIssueKeyFromProductContext(context);
  if (activeIssueKey) return activeIssueKey;

  const fallbackIssueKey = typeof lastIssueKey === 'string' ? lastIssueKey.trim() : '';
  return isValidIssueKey(fallbackIssueKey) ? fallbackIssueKey : null;
}

function plainText(value) {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map(plainText).filter(Boolean).join(' ');
  if (typeof value === 'object') {
    if (typeof value.text === 'string') return value.text;
    if (Array.isArray(value.content)) return value.content.map(plainText).filter(Boolean).join(' ');
    return '';
  }
  return String(value);
}

function normalizeRelatedIssues(issueLinks) {
  if (!Array.isArray(issueLinks)) return [];

  const seen = new Set();
  const related = [];

  for (const link of issueLinks) {
    if (!link || typeof link !== 'object') continue;

    const isOutward = Boolean(link.outwardIssue);
    const issue = isOutward ? link.outwardIssue : link.inwardIssue;
    const key = typeof issue?.key === 'string' ? issue.key.trim() : '';
    if (!isValidIssueKey(key) || seen.has(key)) continue;

    const fields = issue.fields && typeof issue.fields === 'object' ? issue.fields : {};
    const relationship = isOutward
      ? (link.type?.outward || link.type?.name)
      : (link.type?.inward || link.type?.name);

    seen.add(key);
    related.push({
      key,
      summary: sanitizeEvidenceText(typeof fields.summary === 'string' && fields.summary.trim()
        ? fields.summary.trim()
        : 'Untitled linked issue', 500),
      status: sanitizeEvidenceText(fields.status?.name || 'Unknown', 120),
      issueType: sanitizeEvidenceText(fields.issuetype?.name || 'Unknown', 120),
      priority: sanitizeEvidenceText(fields.priority?.name || 'Unspecified', 120),
      relationship: sanitizeEvidenceText(typeof relationship === 'string' && relationship.trim()
        ? relationship.trim()
        : 'relates to', 160),
      url: `/browse/${key}`
    });
  }

  return related;
}

function normalizeIssue(issue) {
  if (
    !issue ||
    typeof issue !== 'object' ||
    Array.isArray(issue) ||
    !isValidIssueKey(issue.key) ||
    !issue.fields ||
    typeof issue.fields !== 'object' ||
    Array.isArray(issue.fields)
  ) {
    throw new TypeError('A valid Jira issue is required');
  }
  const fields = issue.fields;
  return {
    key: issue.key.trim(),
    summary: sanitizeEvidenceText(String(fields.summary || 'Untitled issue'), 500),
    description: sanitizeEvidenceText(plainText(fields.description), 4000),
    issueType: sanitizeEvidenceText(fields.issuetype?.name || 'Unknown', 120),
    status: sanitizeEvidenceText(fields.status?.name || 'Unknown', 120),
    priority: sanitizeEvidenceText(fields.priority?.name || 'Unspecified', 120),
    created: typeof fields.created === 'string' ? sanitizeEvidenceText(fields.created, 100) : null,
    updated: typeof fields.updated === 'string' ? sanitizeEvidenceText(fields.updated, 100) : null,
    projectKey: normalizeProjectKey(fields.project?.key),
    labels: Array.isArray(fields.labels) ? fields.labels.filter((label) => typeof label === 'string').map((label) => sanitizeEvidenceText(label, 120)) : [],
    components: Array.isArray(fields.components) ? fields.components.map((component) => sanitizeEvidenceText(component?.name || '', 120)).filter(Boolean) : [],
    evidenceSources: ['Jira issue fields'],
    relatedWorkItems: normalizeRelatedIssues(fields.issuelinks),
    connectedOperationalSources: [],
    assessment: 'Jira context retrieved. No service telemetry, logs, traces, or health metrics are connected, so a root cause cannot yet be verified.'
  };
}

module.exports = {
  isValidIssueKey,
  getIssueKeyFromProductContext,
  resolveIssueKey,
  getRetryIssueKey,
  plainText,
  normalizeRelatedIssues,
  normalizeIssue
};
