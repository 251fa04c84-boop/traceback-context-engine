'use strict';

const TERMINAL_STATUSES = new Set([
  'done',
  'resolved',
  'closed',
  'cancelled',
  'canceled',
  'completed',
  'complete'
]);

function parseTime(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function normalizeIsoTimestamp(value) {
  const parsed = parseTime(value);
  return parsed === null ? null : new Date(parsed).toISOString();
}

function hasIssueIdentity(issue) {
  return typeof issue?.key === 'string' && issue.key.trim().length > 0;
}

function firstValidTimestamp(...values) {
  return values.find((value) => parseTime(value) !== null) || null;
}

function latestValidTimestamp(values) {
  return (Array.isArray(values) ? values : [])
    .map((value) => ({ value, time: parseTime(value) }))
    .filter((item) => item.time !== null)
    .sort((a, b) => b.time - a.time)[0]?.value || null;
}

function newestFirst(records, getTimestamp, getId) {
  return [...(Array.isArray(records) ? records : [])].sort((a, b) => {
    const aTime = parseTime(getTimestamp(a));
    const bTime = parseTime(getTimestamp(b));
    if (aTime !== bTime) {
      if (aTime === null) return 1;
      if (bTime === null) return -1;
      return bTime - aTime;
    }
    const aId = String(getId(a) || '');
    const bId = String(getId(b) || '');
    return aId < bId ? -1 : aId > bId ? 1 : 0;
  });
}

function buildEvidenceProvenance({
  issue = {},
  teamworkGraph = {},
  changelog = {},
  relatedPastWork = {},
  evidenceTimeline = {},
  capturedAt = null
} = {}) {
  const retrievedAt = normalizeIsoTimestamp(capturedAt);
  const graph = teamworkGraph && typeof teamworkGraph === 'object' ? teamworkGraph : {};
  const history = changelog && typeof changelog === 'object' ? changelog : {};
  const past = relatedPastWork && typeof relatedPastWork === 'object' ? relatedPastWork : {};
  const coverage = evidenceTimeline?.coverage && typeof evidenceTimeline.coverage === 'object'
    ? evidenceTimeline.coverage
    : {};
  const issueAvailable = hasIssueIdentity(issue);

  const graphRecordCount =
    (Array.isArray(graph.goals) ? graph.goals.length : 0)
    + (Array.isArray(graph.deployments) ? graph.deployments.length : 0)
    + (Array.isArray(graph.pullRequests) ? graph.pullRequests.length : 0);

  const changelogLimitations = [];
  if (history.status === 'unavailable') {
    changelogLimitations.push(history.warning || 'Jira change history could not be loaded.');
  } else {
    if (history.truncated) changelogLimitations.push('Bounded to a single page of up to 50 history entries.');
    if ((coverage.jiraChangelog?.unobservedRecords || 0) > 0) {
      changelogLimitations.push(`${coverage.jiraChangelog.unobservedRecords} earlier history entries were outside the retrieved page.`);
    }
    if ((coverage.jiraChangelog?.malformedRecords || 0) > 0) {
      changelogLimitations.push(`${coverage.jiraChangelog.malformedRecords} malformed history entries were omitted.`);
    }
  }

  const graphLimitations = [];
  if (graph.status === 'unavailable') {
    graphLimitations.push(graph.warning || 'Atlassian Teamwork Graph was unavailable.');
  } else if (graph.status === 'partial') {
    graphLimitations.push(graph.warning || 'Some Teamwork Graph categories were partial or permission-filtered.');
  } else if (graph.status === 'empty') {
    graphLimitations.push('No linked records were returned to the invoking user; absence may reflect missing links, connector setup, or permissions.');
  }
  if (Array.isArray(graph.truncatedCategories) && graph.truncatedCategories.length > 0) {
    graphLimitations.push(`Pagination bounded for: ${graph.truncatedCategories.join(', ')}.`);
  }

  const pastLimitations = [];
  if (past.status === 'unavailable' || past.status === 'not_searched') {
    pastLimitations.push(past.warning || 'Related past work search was not completed.');
  } else if (past.truncated) {
    pastLimitations.push(past.warning || 'Related past work search was bounded at 25 results.');
  }

  return {
    retrievedAt,
    executionModel: 'read-only-asUser',
    sourceSystems: {
      jiraIssue: {
        sourceSystem: 'Jira Cloud REST API',
        sourceType: 'jiraIssue',
        sourceId: issueAvailable ? issue.key : null,
        originalReference: issueAvailable ? `/browse/${issue.key}` : '',
        evidenceStatus: issueAvailable ? 'available' : 'unavailable',
        retrievedAt,
        relevantTimestamp: normalizeIsoTimestamp(issue.created),
        recordCount: issueAvailable
          ? 1 + (Array.isArray(issue.relatedWorkItems) ? issue.relatedWorkItems.length : 0)
          : 0,
        truncated: false,
        limitations: [
          ...(!issueAvailable
            ? ['Jira issue record was not supplied to the investigation.']
            : []),
          'Contains issue metadata and direct links only; omits runtime telemetry, logs, and metrics.'
        ]
      },
      jiraChangelog: {
        sourceSystem: 'Jira Cloud REST API',
        sourceType: 'jiraChangelog',
        sourceId: issueAvailable ? `${issue.key}:changelog` : null,
        originalReference: issueAvailable ? `/browse/${issue.key}` : '',
        evidenceStatus: history.status || 'unavailable',
        retrievedAt,
        relevantTimestamp: normalizeIsoTimestamp(latestValidTimestamp((Array.isArray(history.histories) ? history.histories : []).map((entry) => entry?.created))),
        recordCount: Array.isArray(history.histories) ? history.histories.length : 0,
        totalReported: Number.isSafeInteger(history.total) ? history.total : 0,
        truncated: history.truncated === true,
        limitations: changelogLimitations
      },
      teamworkGraph: {
        sourceSystem: 'Atlassian Teamwork Graph',
        sourceType: 'teamworkGraph',
        sourceId: issueAvailable ? issue.key : null,
        originalReference: '',
        evidenceStatus: graph.status || 'unavailable',
        retrievedAt,
        relevantTimestamp: null,
        recordCount: graphRecordCount,
        truncated: Array.isArray(graph.truncatedCategories) && graph.truncatedCategories.length > 0,
        limitations: graphLimitations
      },
      relatedPastWork: {
        sourceSystem: 'Jira Cloud REST API',
        sourceType: 'relatedPastWork',
        sourceId: issue.projectKey || (issueAvailable ? issue.key : null),
        originalReference: '',
        evidenceStatus: past.status || 'unavailable',
        retrievedAt,
        relevantTimestamp: normalizeIsoTimestamp(latestValidTimestamp((Array.isArray(past.items) ? past.items : []).map((entry) => entry?.updatedAt))),
        recordCount: Array.isArray(past.items) ? past.items.length : 0,
        totalReported: Number.isSafeInteger(past.total) ? past.total : 0,
        truncated: past.truncated === true,
        limitations: pastLimitations
      }
    }
  };
}

function buildVerifiedFacts({ issue, teamworkGraph, changelog, retrievedAt }) {
  const facts = [];
  if (hasIssueIdentity(issue)) {
    facts.push({
      id: `fact:jiraIssue:${issue.key}`,
      statement: `Jira issue ${issue.key} (${issue.issueType || 'Issue'}) is currently "${issue.status || 'Unknown'}" with priority "${issue.priority || 'Unspecified'}".`,
      sourceSystem: 'Jira Cloud REST API',
      sourceType: 'jiraIssue',
      sourceId: issue.key,
      relevantTimestamp: normalizeIsoTimestamp(issue.created),
      retrievedAt,
      sourceUrl: `/browse/${issue.key}`,
      evidenceStatus: 'available'
    });
  }

  const histories = newestFirst(changelog?.histories, (entry) => entry?.created, (entry) => entry?.id);
  for (const history of histories.slice(0, 5)) {
    if (!history || typeof history !== 'object') continue;
    const summary = (Array.isArray(history.items) ? history.items : [])
      .map((item) => item?.field ? `${item.field}: ${item.from || '—'} -> ${item.to || '—'}` : '')
      .filter(Boolean)
      .join('; ');
    if (!summary) continue;
    facts.push({
      id: `fact:jiraChangelog:${history.id || history.created || facts.length}`,
      statement: `Jira history recorded: ${summary}.`,
      sourceSystem: 'Jira Cloud REST API',
      sourceType: 'jiraChangelog',
      sourceId: String(history.id || history.created || 'history'),
      relevantTimestamp: normalizeIsoTimestamp(history.created),
      retrievedAt,
      sourceUrl: hasIssueIdentity(issue) ? `/browse/${issue.key}` : '',
      evidenceStatus: changelog.status || 'available'
    });
  }

  for (const dep of newestFirst(teamworkGraph?.deployments, (entry) => firstValidTimestamp(entry?.createdAt, entry?.updatedAt), (entry) => entry?.id).slice(0, 5)) {
    facts.push({
      id: `fact:deployment:${dep.id}`,
      statement: `Linked deployment "${dep.title || dep.id}" reports state ${dep.state || 'UNKNOWN'} in ${dep.environment || 'Unknown environment'}.`,
      sourceSystem: 'Atlassian Teamwork Graph',
      sourceType: 'deployment',
      sourceId: dep.id,
      relevantTimestamp: normalizeIsoTimestamp(firstValidTimestamp(dep.createdAt, dep.updatedAt)),
      retrievedAt,
      sourceUrl: dep.url || '',
      evidenceStatus: teamworkGraph.status || 'available'
    });
  }

  for (const pr of newestFirst(teamworkGraph?.pullRequests, (entry) => firstValidTimestamp(entry?.updatedAt, entry?.createdAt), (entry) => entry?.id || entry?.displayId).slice(0, 5)) {
    facts.push({
      id: `fact:pullRequest:${pr.id || pr.displayId}`,
      statement: `Linked pull request "${pr.title || pr.id}" is ${pr.status || 'UNKNOWN'}.`,
      sourceSystem: 'Atlassian Teamwork Graph',
      sourceType: 'pullRequest',
      sourceId: pr.id || pr.displayId || 'pull-request',
      relevantTimestamp: normalizeIsoTimestamp(firstValidTimestamp(pr.updatedAt, pr.createdAt)),
      retrievedAt,
      sourceUrl: pr.url || '',
      evidenceStatus: teamworkGraph.status || 'available'
    });
  }

  return facts;
}

function buildEvidenceBackedRelationships({ issue, teamworkGraph, relatedPastWork, retrievedAt }) {
  const relationships = [];
  for (const linked of hasIssueIdentity(issue) && Array.isArray(issue.relatedWorkItems) ? issue.relatedWorkItems : []) {
    relationships.push({
      sourceSystem: 'Jira Cloud REST API',
      sourceType: 'jiraIssue',
      sourceId: linked.key,
      relationship: linked.relationship || 'relates to',
      targetSummary: linked.summary || '',
      evidenceStatus: 'available',
      retrievedAt,
      sourceUrl: linked.url || (linked.key ? `/browse/${linked.key}` : ''),
      limitations: 'Explicit Jira issue link; operational causality is not established by link presence alone.'
    });
  }
  for (const goal of Array.isArray(teamworkGraph?.goals) ? teamworkGraph.goals : []) {
    relationships.push({
      sourceSystem: 'Atlassian Teamwork Graph',
      sourceType: 'goal',
      sourceId: goal.id || goal.key,
      relationship: 'linked Atlassian goal',
      targetSummary: goal.name || goal.key || 'Goal',
      evidenceStatus: teamworkGraph.status || 'available',
      retrievedAt,
      sourceUrl: goal.url || '',
      limitations: goal.archived ? 'Goal is archived; confirm whether it remains active.' : 'Graph goal link only.'
    });
  }
  for (const dep of Array.isArray(teamworkGraph?.deployments) ? teamworkGraph.deployments : []) {
    relationships.push({
      sourceSystem: 'Atlassian Teamwork Graph',
      sourceType: 'deployment',
      sourceId: dep.id,
      relationship: 'linked external deployment',
      targetSummary: `${dep.title || 'Deployment'} (${dep.state || 'UNKNOWN'})`,
      evidenceStatus: teamworkGraph.status || 'available',
      retrievedAt,
      sourceUrl: dep.url || '',
      limitations: 'External deployment link via Teamwork Graph; verify commit/service overlap before attributing impact.'
    });
  }
  for (const pr of Array.isArray(teamworkGraph?.pullRequests) ? teamworkGraph.pullRequests : []) {
    relationships.push({
      sourceSystem: 'Atlassian Teamwork Graph',
      sourceType: 'pullRequest',
      sourceId: pr.id || pr.displayId,
      relationship: 'linked external pull request',
      targetSummary: `${pr.title || 'Pull request'} (${pr.status || 'UNKNOWN'})`,
      evidenceStatus: teamworkGraph.status || 'available',
      retrievedAt,
      sourceUrl: pr.url || '',
      limitations: 'External PR link via Teamwork Graph; verify whether merged code reached the affected environment.'
    });
  }
  for (const past of Array.isArray(relatedPastWork?.items) ? relatedPastWork.items.slice(0, 5) : []) {
    const terms = Array.isArray(past.factors?.textOverlap?.matchedTerms)
      ? past.factors.textOverlap.matchedTerms.join(', ')
      : '';
    relationships.push({
      sourceSystem: 'Jira Cloud REST API',
      sourceType: 'relatedPastWork',
      sourceId: past.key,
      relationship: 'Jira text/metadata similarity',
      targetSummary: past.summary || past.key,
      evidenceStatus: relatedPastWork.status || 'available',
      retrievedAt,
      sourceUrl: past.url || (past.key ? `/browse/${past.key}` : ''),
      limitations: `Matched by deterministic factors${terms ? ` (terms: ${terms})` : ''}; similarity does not prove shared root cause.`
    });
  }
  return relationships;
}

function buildContradictorySignals({ issue, teamworkGraph, changelog }) {
  const contradictions = [];
  const issueTime = parseTime(issue.created);
  const issueStatusLower = String(issue.status || '').trim().toLowerCase();
  const isTerminalIssue = TERMINAL_STATUSES.has(issueStatusLower);
  const deployments = Array.isArray(teamworkGraph?.deployments) ? teamworkGraph.deployments : [];
  const pullRequests = Array.isArray(teamworkGraph?.pullRequests) ? teamworkGraph.pullRequests : [];

  const failedDeploys = deployments.filter((d) => String(d.state || '').toUpperCase() === 'FAILED');
  const successfulDeploys = deployments.filter((d) => String(d.state || '').toUpperCase() === 'SUCCESSFUL');

  if (failedDeploys.length > 0 && successfulDeploys.length > 0) {
    contradictions.push({
      id: 'contradiction:mixed-deployment-states',
      title: 'Mixed deployment outcomes observed',
      detail: `Linked deployments include both FAILED (${failedDeploys.length}) and SUCCESSFUL (${successfulDeploys.length}) records. Rollout may have recovered, rolled back, or targeted different services/environments.`,
      sourceIds: [...failedDeploys.map((d) => d.id), ...successfulDeploys.map((d) => d.id)].filter(Boolean)
    });
  }

  for (const dep of failedDeploys) {
    const depTime = parseTime(dep.createdAt) ?? parseTime(dep.updatedAt);
    if (issueTime !== null && depTime !== null && depTime > issueTime) {
      contradictions.push({
        id: `contradiction:post-creation-failed-deploy:${dep.id}`,
        title: 'Failed deployment occurred after issue creation',
        detail: `Deployment "${dep.title || dep.id}" was recorded after Jira issue creation, which weighs against it causing initial symptom onset (it may be a remediation or unrelated rollout).`,
        sourceIds: [dep.id].filter(Boolean)
      });
    }
  }

  if (!isTerminalIssue && failedDeploys.length === 0 && successfulDeploys.length > 0) {
    contradictions.push({
      id: 'contradiction:active-issue-with-successful-deployments',
      title: 'Issue remains active despite successful linked deployments',
      detail: `Jira issue is "${issue.status || 'Active'}" while linked deployment(s) report SUCCESSFUL. A failed pipeline is not indicated; inspect runtime behavior, configuration, or non-linked changes.`,
      sourceIds: successfulDeploys.map((d) => d.id).filter(Boolean)
    });
  }

  if (isTerminalIssue) {
    const activeDeploys = deployments.filter((d) => ['FAILED', 'IN_PROGRESS'].includes(String(d.state || '').toUpperCase()));
    const openPrs = pullRequests.filter((p) => ['OPEN', 'DRAFT'].includes(String(p.status || '').toUpperCase()));
    if (activeDeploys.length > 0 || openPrs.length > 0) {
      contradictions.push({
        id: 'contradiction:terminal-issue-active-delivery',
        title: 'Jira issue is terminal while linked delivery work remains active',
        detail: `Jira issue status is "${issue.status}", yet ${activeDeploys.length} active/failed deployment(s) and ${openPrs.length} open/draft pull request(s) remain linked.`,
        sourceIds: [...activeDeploys.map((d) => d.id), ...openPrs.map((p) => p.id || p.displayId)].filter(Boolean)
      });
    }
  }

  const histories = Array.isArray(changelog?.histories) ? changelog.histories : [];
  const reopened = histories.some((h) => (
    Array.isArray(h?.items) && h.items.some((item) => (
      String(item?.field || '').toLowerCase() === 'status'
      && TERMINAL_STATUSES.has(String(item.from || '').trim().toLowerCase())
      && !TERMINAL_STATUSES.has(String(item.to || '').trim().toLowerCase())
    ))
  ));
  if (reopened && isTerminalIssue) {
    contradictions.push({
      id: 'contradiction:reopened-then-terminal',
      title: 'Issue history shows reopening before current terminal state',
      detail: 'Changelog includes a transition from terminal to active status, yet the issue is currently terminal again. Confirm whether symptoms actually resolved or recurred.',
      sourceIds: hasIssueIdentity(issue) ? [issue.key] : []
    });
  }

  return contradictions;
}

function buildAlternativeExplanations({ issue, teamworkGraph, relatedPastWork }) {
  const alternatives = [
    {
      id: 'alt:missing-runtime-telemetry',
      explanation: 'Operational symptoms may stem from traffic spikes, resource saturation, external dependency degradation, or infrastructure drift not captured in Jira or Teamwork Graph.',
      whatWouldSupport: 'Service metrics, error logs, distributed traces, or dependency status pages matching the symptom onset window.'
    },
    {
      id: 'alt:unlinked-config-or-flag',
      explanation: 'A configuration change, feature flag toggle, database migration, or unlinked repository commit may explain the incident without appearing as a linked Teamwork Graph deployment or pull request.',
      whatWouldSupport: 'Audit logs from feature-flag, config, or CI/CD systems outside the Jira issue key.'
    }
  ];

  const hasDeployOrPr = (teamworkGraph?.deployments?.length || 0) > 0 || (teamworkGraph?.pullRequests?.length || 0) > 0;
  if (hasDeployOrPr) {
    alternatives.push({
      id: 'alt:coincidental-or-remediation-link',
      explanation: 'Linked deployments or pull requests may be remediation attempts, routine releases, or partial rollouts that merely share the Jira issue key rather than causing the incident.',
      whatWouldSupport: 'Symptom onset timestamps preceding the linked change, or diffs touching unrelated components.'
    });
  }

  if (['empty', 'partial', 'unavailable'].includes(teamworkGraph?.status)) {
    alternatives.push({
      id: 'alt:permission-or-connector-blindspot',
      explanation: 'Relevant delivery records may exist in connected or unconfigured tools but remain hidden due to missing Teamwork Graph scopes, connector state, or current-user permissions.',
      whatWouldSupport: 'Re-running investigation with an authorized account or verifying connector/scope consent.'
    });
  }

  if ((relatedPastWork?.items?.length || 0) > 0) {
    alternatives.push({
      id: 'alt:superficial-keyword-overlap',
      explanation: `Past issues matched for ${hasIssueIdentity(issue) ? issue.key : 'this issue'} share keywords, labels, or components, which can reflect recurring terminology or shared ownership rather than an identical failure mechanism.`,
      whatWouldSupport: 'Comparing concrete symptoms, error signatures, and resolution notes across the matched issues.'
    });
  }

  return alternatives;
}

function buildUnknownsAndMissingEvidence({ issue, teamworkGraph, changelog, relatedPastWork, evidenceTimeline }) {
  const unknowns = [
    'Service telemetry, application logs, distributed traces, and health metrics are not connected to TraceBack.'
  ];
  const coverage = evidenceTimeline?.coverage && typeof evidenceTimeline.coverage === 'object'
    ? evidenceTimeline.coverage
    : {};

  if (!parseTime(issue.created)) {
    unknowns.push('Jira issue creation timestamp is missing or invalid, so relative timing offsets cannot be anchored.');
  } else {
    unknowns.push('Jira issue creation time may lag true symptom onset; exact symptom-start time is unknown unless corroborated by external telemetry.');
  }

  if (changelog?.status === 'unavailable') {
    unknowns.push('Jira issue change history was unavailable; workflow transitions and escalations may be missing.');
  } else if (changelog?.status === 'partial') {
    const unobserved = coverage.jiraChangelog?.unobservedRecords || 0;
    const malformed = coverage.jiraChangelog?.malformedRecords || 0;
    unknowns.push(
      `Jira change history is partial (${unobserved} unobserved${malformed ? `, ${malformed} malformed` : ''}); earlier state changes may be omitted.`
    );
  }

  if (teamworkGraph?.status === 'unavailable') {
    unknowns.push('Atlassian Teamwork Graph was unavailable; linked goals, deployments, and pull requests could not be verified.');
  } else if (teamworkGraph?.status === 'empty') {
    unknowns.push('Teamwork Graph returned zero linked records for the current user; absence may reflect missing links, connector setup, or user permissions.');
  } else if (teamworkGraph?.status === 'partial') {
    unknowns.push(teamworkGraph.warning || 'Teamwork Graph evidence is partial; additional linked records may be omitted.');
  }

  if (relatedPastWork?.status === 'unavailable' || relatedPastWork?.status === 'not_searched') {
    unknowns.push(relatedPastWork.warning || 'Related past work could not be searched.');
  } else if (relatedPastWork?.truncated) {
    unknowns.push('Related past work search reached its bounded 25-issue window; older matching issues may exist.');
  }

  return unknowns;
}

function assessInvestigationConfidence({ issue, teamworkGraph, changelog, relatedPastWork, contradictorySignals }) {
  const reasons = [];
  const graphOk = teamworkGraph?.status === 'available';
  const graphPartial = teamworkGraph?.status === 'partial';
  const changelogOk = changelog?.status === 'available';
  const changelogPartial = changelog?.status === 'partial';
  const pastOk = relatedPastWork?.status === 'available' || relatedPastWork?.status === 'empty';
  const hasTimestamp = parseTime(issue.created) !== null;

  if (!hasTimestamp) reasons.push('Issue creation timestamp is missing or invalid.');
  if (!graphOk) reasons.push(`Teamwork Graph status is ${teamworkGraph?.status || 'unavailable'}.`);
  if (!changelogOk) reasons.push(`Jira change history status is ${changelog?.status || 'unavailable'}.`);
  if (!pastOk) reasons.push(`Related past work status is ${relatedPastWork?.status || 'unavailable'}.`);
  if (contradictorySignals.length > 0) {
    reasons.push(`${contradictorySignals.length} cross-source tension(s) require manual verification.`);
  }
  reasons.push('Operational telemetry (logs, metrics, traces) is not connected.');

  let level = 'low';
  let label = 'Low evidence completeness (verify missing sources before concluding)';
  if (graphOk && changelogOk && pastOk && hasTimestamp && contradictorySignals.length === 0) {
    level = 'moderate';
    label = 'Moderate context completeness (all Jira/Graph sources returned, causal verification still required)';
  } else if (graphOk || graphPartial || changelogOk || changelogPartial) {
    level = 'limited';
    label = 'Limited context completeness (partial sources or cross-source tensions present)';
  }

  return {
    level,
    label,
    reasons,
    ceilingReason: 'Jira and Teamwork Graph records alone cannot verify root cause; runtime telemetry, logs, and traces are not connected.'
  };
}

function buildInvestigationSynthesis({
  issue = {},
  teamworkGraph = {},
  changelog = {},
  relatedPastWork = {},
  evidenceTimeline = {},
  investigationLeads = [],
  capturedAt = null
} = {}) {
  const provenance = buildEvidenceProvenance({
    issue,
    teamworkGraph,
    changelog,
    relatedPastWork,
    evidenceTimeline,
    capturedAt
  });
  const retrievedAt = provenance.retrievedAt;
  const verifiedFacts = buildVerifiedFacts({ issue, teamworkGraph, changelog, retrievedAt });
  const evidenceBackedRelationships = buildEvidenceBackedRelationships({
    issue,
    teamworkGraph,
    relatedPastWork,
    retrievedAt
  });
  const hypotheses = (Array.isArray(investigationLeads) ? investigationLeads : []).map((lead) => ({
    id: lead.id || `${lead.sourceType}:${lead.sourceId}`,
    status: 'unverified_hypothesis',
    title: lead.title,
    priority: lead.priority || 'low',
    sourceType: lead.sourceType,
    sourceId: lead.sourceId,
    sourceLabel: lead.sourceLabel || '',
    hypothesis: lead.rationale || '',
    verificationStep: lead.verificationStep || '',
    falsifier: lead.falsifier || '',
    sourceUrl: lead.url || ''
  }));
  const contradictorySignals = buildContradictorySignals({ issue, teamworkGraph, changelog });
  const alternativeExplanations = buildAlternativeExplanations({ issue, teamworkGraph, relatedPastWork });
  const unknownsAndMissingEvidence = buildUnknownsAndMissingEvidence({
    issue,
    teamworkGraph,
    changelog,
    relatedPastWork,
    evidenceTimeline
  });
  const confidence = assessInvestigationConfidence({
    issue,
    teamworkGraph,
    changelog,
    relatedPastWork,
    contradictorySignals
  });

  return {
    verifiedFacts,
    evidenceBackedRelationships,
    hypotheses,
    contradictorySignals,
    alternativeExplanations,
    unknownsAndMissingEvidence,
    confidence,
    provenance
  };
}

module.exports = {
  buildEvidenceProvenance,
  buildInvestigationSynthesis
};
