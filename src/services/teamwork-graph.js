'use strict';

const {
  buildJiraIssueAri,
  normalizeTeamworkGraphResponse
} = require('../domain/teamwork-graph');

const { withTimeout } = require('./request-timeout');

const MAX_PAGES_PER_CATEGORY = 5;
// Jira issue retrieval has an 8-second cap in the resolver. Keep Graph work
// below the Forge 25-second invocation ceiling, leaving several seconds for
// normalization and response serialization.
const MAX_TOTAL_DURATION_MS = 12_000;
const MAX_REQUEST_DURATION_MS = 5_000;
const MAX_RATE_LIMIT_RETRIES = 2;
const RATE_LIMIT_BACKOFF_MS = [100, 250];
const CATEGORY_CONFIG = {
  goals: {
    field: 'jiraWorkItemGoals',
    variable: 'goalsAfter',
    include: 'includeGoals'
  },
  deployments: {
    field: 'jiraWorkItemLinkedExternalDeployments',
    variable: 'deploymentsAfter',
    include: 'includeDeployments'
  },
  pullRequests: {
    field: 'jiraWorkItemLinkedExternalPullRequests',
    variable: 'pullRequestsAfter',
    include: 'includePullRequests'
  }
};

const TEAMWORK_GRAPH_QUERY = `
query traceback_issueEvidence(
  $id: ID!,
  $goalsAfter: String,
  $deploymentsAfter: String,
  $pullRequestsAfter: String,
  $includeGoals: Boolean!,
  $includeDeployments: Boolean!,
  $includePullRequests: Boolean!
) {
  jiraWorkItemGoals(id: $id, first: 25, after: $goalsAfter) @include(if: $includeGoals) {
    edges {
      node {
        ... on AtlassianGoal {
          id
          key
          name
          description
          url
          updatedAt
          archived
        }
      }
    }
    pageInfo {
      hasNextPage
      endCursor
    }
  }
  jiraWorkItemLinkedExternalDeployments(id: $id, first: 25, after: $deploymentsAfter) @include(if: $includeDeployments) {
    edges {
      node {
        ... on ExternalDeployment {
          id
          displayName
          label
          description
          state
          environment {
            displayName
            type
          }
          provider {
            name
          }
          url
          region
          createdAt
          lastUpdatedAt
        }
      }
    }
    pageInfo {
      hasNextPage
      endCursor
    }
  }
  jiraWorkItemLinkedExternalPullRequests(id: $id, first: 25, after: $pullRequestsAfter) @include(if: $includePullRequests) {
    edges {
      node {
        ... on ExternalPullRequest {
          id
          title
          displayName
          displayId
          pullRequestId
          status
          provider {
            name
          }
          url
          createdAt
          lastUpdatedAt
        }
      }
    }
    pageInfo {
      hasNextPage
      endCursor
    }
  }
}
`;

function unavailableEvidence(warning, reason = 'unavailable') {
  return {
    ...normalizeTeamworkGraphResponse(null),
    warning,
    reason,
    truncatedCategories: []
  };
}

function classifyCaughtGraphError(error) {
  const message = String(error?.message || '').toLowerCase();
  if (/forbidden|not permitted|permission|unauthori[sz]ed/.test(message)) return 'PERMISSION_DENIED';
  if (/timed out|timeout|deadline/.test(message)) return 'TIMEOUT';
  return 'REQUEST_FAILED';
}

function isRateLimitedResponse(response) {
  if (response?.retryable === true) return true;
  return Array.isArray(response?.errors) && response.errors.some((error) => {
    const code = String(error?.extensions?.code || error?.code || '').toUpperCase();
    return code.includes('RATE_LIMIT') || code === 'HTTP_429' || error?.extensions?.httpStatus === 429;
  });
}

async function readTeamworkGraphResponse(response) {
  if (!response || typeof response !== 'object') return response;

  // Reject non-success HTTP responses before reading their bodies. This avoids
  // parsing redirects/error payloads and keeps upstream details out of UI state.
  const status = Number(response.status);
  const hasHttpStatus = Number.isFinite(status) && status >= 100 && status <= 599;
  const httpFailure = response.ok === false || (hasHttpStatus && (status < 200 || status >= 300));
  if (httpFailure) {
    const code = status === 401 || status === 403
      ? 'PERMISSION_DENIED'
      : status === 429 ? 'RATE_LIMITED' : 'HTTP_ERROR';
    return {
      data: null,
      retryable: status === 429,
      errors: [{
        message: 'Teamwork Graph request failed (' + (hasHttpStatus ? status : 'HTTP') + ').',
        extensions: { code, httpStatus: hasHttpStatus ? status : null }
      }]
    };
  }

  if (typeof response.json !== 'function') return response;

  let body;
  try {
    body = await response.json();
  } catch {
    return {
      data: null,
      errors: [{ message: 'Teamwork Graph returned an unreadable response body.' }]
    };
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { data: null };
  }
  return body;
}

function makeRequestVariables(issueAri, cursors, include) {
  return {
    id: issueAri,
    goalsAfter: cursors.goals,
    deploymentsAfter: cursors.deployments,
    pullRequestsAfter: cursors.pullRequests,
    includeGoals: include.goals,
    includeDeployments: include.deployments,
    includePullRequests: include.pullRequests
  };
}

function appendConnection(target, incoming) {
  if (!incoming || !Array.isArray(incoming.edges)) return;
  const existingIds = new Set(
    target.edges
      .map((edge) => edge?.node?.id)
      .filter((id) => typeof id === 'string' && id)
  );

  for (const edge of incoming.edges) {
    const id = edge?.node?.id;
    if (typeof id === 'string' && id && existingIds.has(id)) continue;
    target.edges.push(edge);
    if (typeof id === 'string' && id) existingIds.add(id);
  }
}

async function fetchTeamworkGraphEvidence(apiClient, issueId, cloudId, options = {}) {
  const totalDurationMs = Number.isFinite(options.totalDurationMs)
    ? options.totalDurationMs
    : MAX_TOTAL_DURATION_MS;
  const requestDurationMs = Number.isFinite(options.requestDurationMs)
    ? options.requestDurationMs
    : MAX_REQUEST_DURATION_MS;
  let issueAri;
  try {
    issueAri = buildJiraIssueAri(cloudId, issueId);
  } catch {
    return unavailableEvidence(
      'Graph evidence unavailable: Jira issue ARI could not be resolved. Verify the numeric issue ID and Atlassian site context.',
      'ari-not-resolved'
    );
  }

  try {
    const userApi = apiClient?.asUser?.();
    if (!userApi || typeof userApi.requestTeamworkGraph !== 'function') {
      return unavailableEvidence(
        'Teamwork Graph evidence is unavailable because the current-user API client is not available.'
      );
    }

    const data = {
      jiraWorkItemGoals: { edges: [] },
      jiraWorkItemLinkedExternalDeployments: { edges: [] },
      jiraWorkItemLinkedExternalPullRequests: { edges: [] }
    };
    const cursors = { goals: null, deployments: null, pullRequests: null };
    const include = { goals: true, deployments: true, pullRequests: true };
    const pageCounts = { goals: 0, deployments: 0, pullRequests: 0 };
    const seenCursors = { goals: new Set(), deployments: new Set(), pullRequests: new Set() };
    const truncated = { goals: false, deployments: false, pullRequests: false };
    const errors = [];
    let requestCount = 0;
    const startedAt = Date.now();

    function markPendingCategoriesAsTruncated() {
      for (const category of Object.keys(include)) {
        if (include[category]) truncated[category] = true;
      }
    }

    while (Object.values(include).some(Boolean) && requestCount < MAX_PAGES_PER_CATEGORY) {
      let graphResponse;
      const remainingMs = totalDurationMs - (Date.now() - startedAt);
      if (remainingMs <= 0) {
        markPendingCategoriesAsTruncated();
        errors.push({ message: 'Teamwork Graph pagination exceeded its time budget.' });
        break;
      }

      try {
        // Retry only explicit HTTP/GraphQL rate-limit responses. Each attempt
        // remains bounded by the invocation-wide and per-request deadlines.
        let retryIndex = 0;
        while (true) {
          graphResponse = await withTimeout(
            async () => readTeamworkGraphResponse(await userApi.requestTeamworkGraph(
              TEAMWORK_GRAPH_QUERY,
              makeRequestVariables(issueAri, cursors, include)
            )),
            Math.min(requestDurationMs, Math.max(1, totalDurationMs - (Date.now() - startedAt))),
            'Teamwork Graph request timed out.'
          );
          if (!isRateLimitedResponse(graphResponse) || retryIndex >= MAX_RATE_LIMIT_RETRIES) break;
          const backoffMs = RATE_LIMIT_BACKOFF_MS[retryIndex];
          retryIndex += 1;
          if (Date.now() - startedAt + backoffMs >= totalDurationMs) break;
          await new Promise((resolve) => setTimeout(resolve, backoffMs));
        }
      } catch (error) {
        markPendingCategoriesAsTruncated();
        errors.push({
          message: 'Teamwork Graph request failed or exceeded its time budget.',
          extensions: { code: classifyCaughtGraphError(error) }
        });
        break;
      }
      requestCount += 1;

      if (!graphResponse || typeof graphResponse !== 'object') {
        markPendingCategoriesAsTruncated();
        errors.push({ message: 'Teamwork Graph returned an invalid response.' });
        break;
      }

      if (Array.isArray(graphResponse.errors)) errors.push(...graphResponse.errors);
      const pageData = graphResponse.data;
      if (!pageData || typeof pageData !== 'object') {
        markPendingCategoriesAsTruncated();
        errors.push({ message: 'Teamwork Graph returned no usable data.' });
        break;
      }

      for (const [category, config] of Object.entries(CATEGORY_CONFIG)) {
        if (!include[category]) continue;
        const connection = pageData[config.field];
        if (!connection || typeof connection !== 'object' || !Array.isArray(connection.edges)) {
          errors.push({ message: 'Teamwork Graph returned an invalid linked-evidence connection.' });
          include[category] = false;
          continue;
        }

        appendConnection(data[config.field], connection);
        pageCounts[category] += 1;

        const pageInfo = connection.pageInfo;
        if (!pageInfo || typeof pageInfo.hasNextPage !== 'boolean') {
          errors.push({ message: 'Teamwork Graph pagination metadata is missing.' });
          include[category] = false;
          continue;
        }

        if (pageInfo.hasNextPage !== true) {
          include[category] = false;
          continue;
        }

        const nextCursor = typeof pageInfo.endCursor === 'string'
          ? pageInfo.endCursor.trim()
          : '';

        if (!nextCursor || seenCursors[category].has(nextCursor)) {
          truncated[category] = true;
          include[category] = false;
          continue;
        }

        if (pageCounts[category] >= MAX_PAGES_PER_CATEGORY) {
          truncated[category] = true;
          include[category] = false;
          continue;
        }

        seenCursors[category].add(nextCursor);
        cursors[category] = nextCursor;
        include[category] = true;
      }
    }

    const truncatedCategories = Object.keys(truncated).filter((category) => truncated[category]);
    return normalizeTeamworkGraphResponse({
      data,
      errors,
      truncatedCategories
    });
  } catch (error) {
    const code = classifyCaughtGraphError(error);
    return unavailableEvidence(
      code === 'PERMISSION_DENIED'
        ? 'Graph evidence unavailable: permission denied. Verify the granted Teamwork Graph scopes and the current user’s access.'
        : code === 'TIMEOUT'
          ? 'Graph evidence unavailable: the Teamwork Graph request timed out within its safety budget.'
          : 'Graph evidence unavailable: current-user Graph access failed. Check the app scopes, site configuration, and current-user access.',
      code === 'PERMISSION_DENIED' ? 'permission-denied' : code === 'TIMEOUT' ? 'timeout' : 'upstream-error'
    );
  }
}

module.exports = {
  fetchTeamworkGraphEvidence,
  TEAMWORK_GRAPH_QUERY,
  MAX_PAGES_PER_CATEGORY,
  MAX_TOTAL_DURATION_MS,
  MAX_REQUEST_DURATION_MS,
  MAX_RATE_LIMIT_RETRIES,
  RATE_LIMIT_BACKOFF_MS
};
