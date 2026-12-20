'use strict';

const { sanitizeEvidenceText } = require('./evidence-text');

const CLOUD_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ISSUE_ID_PATTERN = /^[1-9][0-9]{0,19}$/;
const TRUNCATABLE_CATEGORIES = new Set(['goals', 'deployments', 'pullRequests']);

function hasPermissionDeniedError(errors) {
  return Array.isArray(errors) && errors.some((error) => {
    const code = String(error?.extensions?.code || error?.code || '').toUpperCase();
    return code === 'PERMISSION_DENIED' || code === 'FORBIDDEN' || code === 'UNAUTHORIZED';
  });
}

function buildJiraIssueAri(cloudId, issueId) {
  const normalizedCloudId = typeof cloudId === 'string' ? cloudId.trim() : '';
  if (!CLOUD_ID_PATTERN.test(normalizedCloudId)) {
    throw new TypeError('A valid Atlassian cloud id is required.');
  }

  const normalizedIssueId = String(issueId ?? '').trim();
  if (!ISSUE_ID_PATTERN.test(normalizedIssueId)) {
    throw new TypeError('A numeric Jira issue id is required.');
  }

  return `ari:cloud:jira:${normalizedCloudId}:issue/${normalizedIssueId}`;
}

function connectionNodes(connection, expectedType) {
  if (!connection || !Array.isArray(connection.edges)) return [];

  return connection.edges
    .map((edge) => edge?.node)
    .filter((node) => (
      node
      && typeof node === 'object'
      && (!node.__typename || node.__typename === expectedType)
    ));
}

function stringValue(value, fallback = '') {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

function displayValue(value, fallback = '', maxLength = 500) {
  return sanitizeEvidenceText(stringValue(value, fallback), maxLength);
}

function safeHttpsUrl(value) {
  const raw = stringValue(value);
  if (!raw) return '';

  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:' || !parsed.hostname || parsed.username || parsed.password) {
      return '';
    }
    return parsed.href;
  } catch {
    return '';
  }
}

function normalizeTeamworkGraphResponse(response) {
  const empty = {
    source: 'Atlassian Teamwork Graph',
    status: 'unavailable',
    goals: [],
    deployments: [],
    pullRequests: [],
    warning: 'Connected Atlassian context is temporarily unavailable.',
    truncatedCategories: []
  };

  if (!response || typeof response !== 'object' || !response.data || typeof response.data !== 'object' || Array.isArray(response.data)) {
    return empty;
  }

  const data = response.data;
  const goals = connectionNodes(data.jiraWorkItemGoals, 'AtlassianGoal')
    .map((goal) => ({
      id: stringValue(goal.id),
      key: displayValue(goal.key, '', 120),
      name: displayValue(goal.name, 'Untitled goal', 500),
      description: displayValue(goal.description, '', 2000),
      url: safeHttpsUrl(goal.url),
      updatedAt: displayValue(goal.updatedAt, '', 100) || null,
      archived: typeof goal.archived === 'boolean' ? goal.archived : null
    }))
    .filter((goal) => Boolean(goal.id));

  const deployments = connectionNodes(
    data.jiraWorkItemLinkedExternalDeployments,
    'ExternalDeployment'
  )
    .map((deployment) => ({
      id: stringValue(deployment.id),
      title: displayValue(deployment.displayName || deployment.label, 'Deployment', 500),
      description: displayValue(deployment.description, '', 2000),
      state: displayValue(deployment.state, 'UNKNOWN', 120),
      environment: displayValue(deployment.environment?.displayName, 'Unknown environment', 160),
      environmentType: displayValue(deployment.environment?.type, 'UNMAPPED', 120),
      provider: displayValue(deployment.provider?.name, 'Unknown provider', 160),
      url: safeHttpsUrl(deployment.url),
      region: displayValue(deployment.region, '', 160),
      createdAt: displayValue(deployment.createdAt, '', 100) || null,
      updatedAt: displayValue(deployment.lastUpdatedAt, '', 100) || null
    }))
    .filter((deployment) => Boolean(deployment.id));

  const pullRequests = connectionNodes(
    data.jiraWorkItemLinkedExternalPullRequests,
    'ExternalPullRequest'
  )
    .map((pullRequest) => ({
      id: stringValue(pullRequest.id),
      title: displayValue(pullRequest.title || pullRequest.displayName, 'Untitled pull request', 500),
      displayId: displayValue(pullRequest.displayId || pullRequest.pullRequestId, '', 120),
      status: displayValue(pullRequest.status, 'UNKNOWN', 120),
      provider: displayValue(pullRequest.provider?.name, 'Unknown provider', 160),
      url: safeHttpsUrl(pullRequest.url),
      createdAt: displayValue(pullRequest.createdAt, '', 100) || null,
      updatedAt: displayValue(pullRequest.lastUpdatedAt, '', 100) || null
    }))
    .filter((pullRequest) => Boolean(pullRequest.id));

  const hasItems = goals.length > 0 || deployments.length > 0 || pullRequests.length > 0;
  const hasErrors = Array.isArray(response.errors) && response.errors.length > 0;
  const reason = hasPermissionDeniedError(response.errors) ? 'permission-denied' : null;
  const truncatedCategories = Array.isArray(response.truncatedCategories)
    ? [...new Set(response.truncatedCategories.filter((category) => TRUNCATABLE_CATEGORIES.has(category)))]
    : [];

  let status = 'empty';
  let warning = 'No linked deployment, pull request, or goal records were returned. This can mean no records are linked, an upstream connector is not configured, or required Teamwork Graph scopes or user permissions are missing.';

  if (hasErrors) {
    status = hasItems ? 'partial' : 'unavailable';
    warning = reason === 'permission-denied'
      ? 'Some connected evidence could not be loaded because permission was denied. Check the app’s Teamwork Graph scopes and the user’s Jira access.'
      : 'Some connected evidence could not be loaded. Check the app’s Teamwork Graph scopes and the user’s Jira access.';
  } else if (hasItems) {
    status = 'available';
    warning = '';
  }

  if (truncatedCategories.length > 0) {
    // A bounded result is not complete evidence, even when the first page
    // contains records. Keep the UI status honest so it cannot show green
    // "available" while additional linked records may have been omitted.
    if (status !== 'unavailable') status = 'partial';
    const labels = truncatedCategories.map((category) => ({
      goals: 'goals',
      deployments: 'deployments',
      pullRequests: 'pull requests'
    }[category]));
    const paginationWarning = `Pagination could not be completed for: ${labels.join(', ')}. Additional linked records may exist.`;
    warning = warning ? `${warning} ${paginationWarning}` : paginationWarning;
  }

  return {
    source: 'Atlassian Teamwork Graph',
    status,
    ...(reason ? { reason } : {}),
    goals,
    deployments,
    pullRequests,
    warning,
    truncatedCategories
  };
}

module.exports = {
  buildJiraIssueAri,
  normalizeTeamworkGraphResponse
};
