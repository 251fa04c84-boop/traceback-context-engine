'use strict';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
function hasIssueIdentity(issue) {
  return typeof issue?.key === 'string' && issue.key.trim().length > 0;
}

const TERMINAL_JIRA_STATUSES = new Set([
  'done',
  'resolved',
  'closed',
  'cancelled',
  'canceled',
  'completed',
  'complete'
]);

function parseTimestamp(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  const time = Date.parse(value);
  return Number.isFinite(time) ? time : null;
}

function timestampDistance(first, second) {
  const firstTime = parseTimestamp(first);
  const secondTime = parseTimestamp(second);
  return firstTime === null || secondTime === null
    ? null
    : Math.abs(firstTime - secondTime);
}

function withinOneDay(first, second) {
  const distance = timestampDistance(first, second);
  return distance !== null && distance <= ONE_DAY_MS;
}

function priorityRank(value) {
  const normalized = String(value || '').trim().toLowerCase();
  const ranks = {
    highest: 0, blocker: 0, critical: 0, p0: 0,
    high: 1, p1: 1,
    medium: 2, normal: 2, p2: 2,
    low: 3, minor: 3, p3: 3,
    lowest: 4, trivial: 4, p4: 4
  };
  return Object.prototype.hasOwnProperty.call(ranks, normalized)
    ? ranks[normalized]
    : null;
}

function buildInvestigationLeads({
  issue = {},
  relatedWorkItems = [],
  teamworkGraph = {}
} = {}) {
  const leads = [];
  const deployments = Array.isArray(teamworkGraph.deployments)
    ? teamworkGraph.deployments
    : [];
  const pullRequests = Array.isArray(teamworkGraph.pullRequests)
    ? teamworkGraph.pullRequests
    : [];
  const goals = Array.isArray(teamworkGraph.goals)
    ? teamworkGraph.goals
    : [];
  const issueAvailable = hasIssueIdentity(issue);
  const related = issueAvailable && Array.isArray(relatedWorkItems) ? relatedWorkItems : [];

  function addLead(lead) {
    leads.push({
      id: lead.sourceType + ':' + lead.sourceId,
      ...lead
    });
  }

  for (const deployment of deployments) {
    const state = String(deployment.state || '').toUpperCase();
    const production = String(deployment.environmentType || '').toUpperCase() === 'PRODUCTION'
      || String(deployment.environment || '').toLowerCase() === 'production';
    const issueTime = parseTimestamp(issue.created);
    const deploymentTimestamp = parseTimestamp(deployment.createdAt) !== null
      ? deployment.createdAt
      : deployment.updatedAt;
    const deploymentTime = parseTimestamp(deploymentTimestamp);
    const deploymentDelta = issueTime === null || deploymentTime === null
      ? null
      : deploymentTime - issueTime;
    const deploymentDistance = deploymentDelta === null ? null : Math.abs(deploymentDelta);
    const recent = deploymentDistance !== null && deploymentDistance <= ONE_DAY_MS;

    if (state === 'FAILED') {
      const priority = deploymentDistance === null
        ? 'medium'
        : !recent
          ? 'low'
          : deploymentDelta > 0
            ? 'medium'
            : production ? 'high' : 'medium';
      const timingNote = deploymentDistance === null
        ? ' Its timing relative to issue creation is unknown, so it is not elevated to high priority.'
        : deploymentDelta > 0
          ? recent
            ? ' It was recorded after issue creation, so it may be a response or follow-up event rather than the cause of initial onset.'
            : ' It was recorded more than 24 hours after issue creation, so it is a lower-priority follow-up event.'
          : recent
            ? ' It was recorded within 24 hours before issue creation.'
            : ' It was recorded more than 24 hours before issue creation, so its age lowers its priority.';
      addLead({
        sourceType: 'deployment',
        sourceId: deployment.id || deployment.title || 'failed-deployment',
        sourceLabel: deployment.title || 'Linked deployment',
        title: 'Inspect failed deployment',
        priority,
        rationale: 'The linked ' + (production ? 'production ' : '') + 'deployment record reports FAILED.' + timingNote + ' Inspect its source record; this status does not establish that the deployment caused the Jira issue.',
        verificationStep: 'Open the deployment run and inspect the failed stage, affected service, environment, release identifier, and health checks around the incident window.',
        falsifier: 'Lower this lead if the run targets a different service or environment, or if its failure predates the incident without a plausible operational link.',
        url: deployment.url || ''
      });
    } else if (state === 'IN_PROGRESS') {
      addLead({
        sourceType: 'deployment',
        sourceId: deployment.id || deployment.title || 'in-progress-deployment',
        sourceLabel: deployment.title || 'Linked deployment',
        title: 'Check deployment in progress',
        priority: 'medium',
        rationale: 'The linked deployment is still IN_PROGRESS. Check its current state and completion record; this does not establish that it caused the Jira issue.',
        verificationStep: 'Open the deployment record and verify the latest stage, target environment, release identifier, and final completion status.',
        falsifier: 'Lower this lead if the deployment is unrelated to the affected service or has already completed successfully without a corresponding symptom change.',
        url: deployment.url || ''
      });
    } else if (production && recent) {
      addLead({
        sourceType: 'deployment',
        sourceId: deployment.id || deployment.title || 'recent-production-deployment',
        sourceLabel: deployment.title || 'Production deployment',
        title: 'Review recent production deployment',
        priority: 'medium',
        rationale: 'This linked production deployment was recorded within 24 hours of issue creation. Timing is a follow-up clue only and does not establish causation.',
        verificationStep: 'Compare the deployed commit and changed components with the affected service; inspect service-level health signals before and after rollout.',
        falsifier: 'Lower this lead if the release did not touch the affected service or if the relevant symptoms clearly began before the rollout.',
        url: deployment.url || ''
      });
    }
  }

  for (const pullRequest of pullRequests) {
    const status = String(pullRequest.status || '').toUpperCase();
    const pullRequestTimestamp = parseTimestamp(pullRequest.updatedAt) !== null
      ? pullRequest.updatedAt
      : pullRequest.createdAt;
    const pullRequestDistance = timestampDistance(
      issue.created,
      pullRequestTimestamp
    );
    const recent = pullRequestDistance !== null && pullRequestDistance <= ONE_DAY_MS;
    const recentlyUpdated = pullRequestDistance !== null && pullRequestDistance <= 7 * ONE_DAY_MS;

    if (status === 'OPEN' || status === 'DRAFT') {
      const priority = pullRequestDistance !== null && !recentlyUpdated ? 'low' : 'medium';
      const ageNote = pullRequestDistance === null
        ? ' Its age relative to issue creation is unknown.'
        : recentlyUpdated
          ? ' It was updated within seven days of issue creation.'
          : ' It was last updated more than seven days from issue creation, so its age lowers its priority.';
      addLead({
        sourceType: 'pullRequest',
        sourceId: pullRequest.id || pullRequest.displayId || pullRequest.title || 'open-pull-request',
        sourceLabel: pullRequest.title || 'Linked pull request',
        title: 'Review pending pull request',
        priority,
        rationale: 'The linked pull request is still ' + status + '.' + ageNote + ' Review its changes and review status; its open state does not establish that it caused the Jira issue.',
        verificationStep: 'Inspect the diff, affected components, checks, reviewers, and whether any portion was deployed to the affected environment.',
        falsifier: 'Lower this lead if the pull request does not modify the affected service or its changes were never deployed.',
        url: pullRequest.url || ''
      });
    } else if (status === 'MERGED' && recent) {
      addLead({
        sourceType: 'pullRequest',
        sourceId: pullRequest.id || pullRequest.displayId || pullRequest.title || 'recent-merged-pull-request',
        sourceLabel: pullRequest.title || 'Merged pull request',
        title: 'Compare recent merged change',
        priority: 'medium',
        rationale: 'The linked pull request was updated within 24 hours of issue creation. Compare the change with the issue timeline; timing is not proof of causation.',
        verificationStep: 'Inspect the merged diff and deployment mapping; verify whether the changed code reached the affected environment before symptoms began.',
        falsifier: 'Lower this lead if the merge was not included in the deployed release or the affected component is outside the change scope.',
        url: pullRequest.url || ''
      });
    }
  }

  for (const history of (issueAvailable && Array.isArray(issue.changelog?.histories) ? issue.changelog.histories : [])) {
    if (!history || typeof history !== 'object') continue;
    const changes = Array.isArray(history.items) ? history.items : [];
    const statusChange = changes.find((item) => String(item?.field || '').toLowerCase() === 'status');
    const priorityChange = changes.find((item) => String(item?.field || '').toLowerCase() === 'priority');
    const historyId = String(history.id || history.created || 'unknown-history');
    const historyUrl = issueAvailable ? '/browse/' + issue.key : '';
    const sourceLabel = issueAvailable ? 'Jira issue ' + issue.key + ' history' : 'Jira issue history';

    if (
      statusChange
      && TERMINAL_JIRA_STATUSES.has(String(statusChange.from || '').trim().toLowerCase())
      && !TERMINAL_JIRA_STATUSES.has(String(statusChange.to || '').trim().toLowerCase())
    ) {
      addLead({
        sourceType: 'jiraChangelog',
        sourceId: historyId + ':reopened',
        sourceLabel,
        title: 'Investigate reopened incident',
        priority: 'high',
        rationale: 'Jira history records a transition from ' + statusChange.from + ' to ' + statusChange.to + '. This confirms a workflow reopening, not that the original failure recurred.',
        verificationStep: 'Compare the new symptom report and reopening time with the previous resolution evidence; verify whether the same failure returned or the issue was reopened administratively.',
        falsifier: 'Lower this lead if the transition was caused by workflow automation or an administrative correction without renewed incident symptoms.',
        url: historyUrl
      });
    }

    if (priorityChange) {
      const fromRank = priorityRank(priorityChange.from);
      const toRank = priorityRank(priorityChange.to);
      if (fromRank !== null && toRank !== null && toRank < fromRank) {
        addLead({
          sourceType: 'jiraChangelog',
          sourceId: historyId + ':priority-escalation',
          sourceLabel,
          title: 'Verify incident priority escalation',
          priority: 'medium',
          rationale: 'Jira history records priority increasing from ' + priorityChange.from + ' to ' + priorityChange.to + '. This is a severity-workflow signal, not independent proof of increased customer impact.',
          verificationStep: 'Confirm the escalation against documented blast radius, affected services, customer impact, and the time symptoms worsened.',
          falsifier: 'Lower this lead if the priority was corrected administratively or changed by policy without new impact evidence.',
          url: historyUrl
        });
      }
    }
  }

  for (const item of related) {
    const status = String(item.status || '').trim();
    if (!status || TERMINAL_JIRA_STATUSES.has(status.toLowerCase())) continue;

    addLead({
      sourceType: 'jiraIssue',
      sourceId: item.key || item.summary || 'related-issue',
      sourceLabel: item.key || 'Related Jira issue',
      title: 'Review related Jira work',
      priority: 'low',
      rationale: 'A linked Jira work item is still ' + status + ' through the "' + (item.relationship || 'linked') + '" relationship. Check whether its current state affects this investigation.',
      verificationStep: 'Open the linked issue and review its latest activity, owner, dependencies, and whether the relationship is still operationally relevant.',
      falsifier: 'Lower this lead if the issue is stale, unrelated to the affected service, or its relationship no longer reflects current work.',
      url: item.url || ''
    });
  }

  for (const goal of goals) {
    if (goal.archived !== true) continue;
    addLead({
      sourceType: 'goal',
      sourceId: goal.id || goal.key || goal.name || 'archived-goal',
      sourceLabel: goal.name || goal.key || 'Linked goal',
      title: 'Confirm the linked goal still applies',
      priority: 'low',
      rationale: 'The linked Atlassian goal is archived. Confirm whether it remains relevant to this work item.',
      verificationStep: 'Open the goal and confirm its owner, scope, archive reason, and whether a successor goal replaced it.',
      falsifier: 'Lower this lead if the goal was intentionally retired and no current work depends on it.',
      url: goal.url || ''
    });
  }

  const hasExternalRecords = goals.length > 0 || deployments.length > 0 || pullRequests.length > 0;
  if (!hasExternalRecords && ['empty', 'unavailable'].includes(teamworkGraph.status)) {
    addLead({
      sourceType: 'availability',
      sourceId: 'teamwork-graph',
      sourceLabel: 'Atlassian Teamwork Graph',
      title: 'Verify connected evidence sources',
      priority: 'low',
      rationale: 'No linked external goals, deployments, or pull requests were returned. This may mean no links exist, a connector is not configured, or required scopes and permissions are missing.',
      verificationStep: 'Check the site connector configuration, approved Graph scopes, and the invoking user’s access; then retry with a known linked test record.',
      falsifier: 'Close this lead only after confirming the connector and scopes are healthy and the source systems contain no records linked to this issue. An empty response alone is insufficient.',
      url: ''
    });
  }

  const priorityOrder = { high: 0, medium: 1, low: 2 };
  const sourceOrder = { deployment: 0, jiraChangelog: 1, pullRequest: 2, jiraIssue: 3, goal: 4, availability: 5 };
  return leads.sort((a, b) => (
    priorityOrder[a.priority] - priorityOrder[b.priority]
    || (sourceOrder[a.sourceType] ?? 99) - (sourceOrder[b.sourceType] ?? 99)
    || (String(a.sourceId) < String(b.sourceId) ? -1 : String(a.sourceId) > String(b.sourceId) ? 1 : 0)
  ));
}

module.exports = { buildInvestigationLeads };
