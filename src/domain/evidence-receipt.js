'use strict';

const { createHash, timingSafeEqual } = require('node:crypto');

const ISSUE_FIELDS = [
  'key', 'summary', 'description', 'issueType', 'status', 'priority',
  'created', 'updated', 'projectKey'
];
const RELATED_ISSUE_FIELDS = [
  'key', 'summary', 'status', 'issueType', 'priority', 'relationship', 'url'
];
const GOAL_FIELDS = [
  'id', 'key', 'name', 'description', 'url', 'updatedAt', 'archived'
];
const DEPLOYMENT_FIELDS = [
  'id', 'title', 'description', 'state', 'environment', 'environmentType',
  'provider', 'url', 'region', 'createdAt', 'updatedAt'
];
const PULL_REQUEST_FIELDS = [
  'id', 'title', 'displayId', 'status', 'provider', 'url', 'createdAt', 'updatedAt'
];
const MAX_RELATED_TEXT_TERMS = 12;

function hasIssueIdentity(issue) {
  return typeof issue?.key === 'string' && issue.key.trim().length > 0;
}

const TIMELINE_EVENT_FIELDS = [
  'id', 'sourceType', 'sourceId', 'sourceLabel', 'eventType', 'title', 'detail',
  'timestamp', 'timestampField', 'relationToIncident', 'relativeToIncident', 'deltaMs', 'url'
];

function canonicalJSON(value) {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value) ?? 'null';
  }
  if (Array.isArray(value)) {
    return '[' + value.map(canonicalJSON).join(',') + ']';
  }
  const keys = Object.keys(value).sort();
  const fields = [];
  for (const key of keys) {
    if (value[key] === undefined) continue;
    fields.push(JSON.stringify(key) + ':' + canonicalJSON(value[key]));
  }
  return '{' + fields.join(',') + '}';
}

function pickFields(value, fields) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const selected = {};
  for (const field of fields) {
    if (value[field] !== undefined) selected[field] = value[field];
  }
  return selected;
}

function compareText(left, right) {
  return left < right ? -1 : left > right ? 1 : 0;
}

function stableRecords(value, fields, identityFields) {
  const list = Array.isArray(value) ? value : [];
  return list
    .map((record) => pickFields(record, fields))
    .sort((a, b) => {
      const identity = (item) => {
        for (const field of identityFields) {
          if (typeof item[field] === 'string' && item[field]) return item[field];
        }
        return '';
      };
      return compareText(identity(a), identity(b))
        || compareText(canonicalJSON(a), canonicalJSON(b));
    });
}

function stableTimelineEvents(value) {
  const list = Array.isArray(value) ? value : [];
  return list
    .map((event) => pickFields(event, TIMELINE_EVENT_FIELDS))
    .sort((a, b) => (
      compareText(String(a.timestamp || ''), String(b.timestamp || ''))
      || compareText(String(a.sourceType || ''), String(b.sourceType || ''))
      || compareText(String(a.sourceId || ''), String(b.sourceId || ''))
      || compareText(String(a.eventType || ''), String(b.eventType || ''))
      || compareText(String(a.id || ''), String(b.id || ''))
      || compareText(canonicalJSON(a), canonicalJSON(b))
    ));
}

const COVERAGE_FIELDS = [
  'status', 'records', 'timestampedEvents', 'timestampedRecords',
  'untimedRecords', 'unobservedRecords', 'malformedRecords', 'timestampsNotRequested', 'truncated'
];
const COVERAGE_SOURCES = [
  'jiraIssue', 'jiraChangelog', 'relatedJiraIssues', 'deployments', 'pullRequests', 'goals'
];

function normalizeCoverage(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const coverage = {};
  for (const source of COVERAGE_SOURCES) {
    if (!Object.prototype.hasOwnProperty.call(value, source)) continue;
    const raw = value[source];
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue;
    const item = pickFields(raw, COVERAGE_FIELDS);
    const normalized = {};
    if (['available', 'empty', 'partial', 'unavailable'].includes(item.status)) {
      normalized.status = item.status;
    }
    for (const field of COVERAGE_FIELDS.slice(1)) {
      if (field === 'truncated' && typeof item[field] === 'boolean') {
        normalized[field] = item[field];
      } else if (Number.isSafeInteger(item[field]) && item[field] >= 0) {
        normalized[field] = item[field];
      }
    }
    coverage[source] = normalized;
  }
  return coverage;
}

function normalizeEvidenceTerms(values) {
  return [...new Set((Array.isArray(values) ? values : [])
    .filter((term) => typeof term === 'string')
    .map((term) => term.normalize('NFKC').trim().toLowerCase())
    .filter((term) => term.length >= 3 && term.length <= 120 && /^[\p{L}\p{N}]+$/u.test(term)))]
    .sort()
    .slice(0, MAX_RELATED_TEXT_TERMS);
}

function normalizeEvidenceNames(values) {
  return [...new Set((Array.isArray(values) ? values : [])
    .filter((item) => typeof item === 'string')
    .map((item) => item.normalize('NFKC').trim())
    .filter(Boolean))]
    .sort()
    .slice(0, 5);
}

function normalizeRelatedPastWork(value) {
  const input = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const status = ['available', 'empty', 'partial', 'unavailable', 'not_searched'].includes(input.status) ? input.status : 'unavailable';
  const items = (Array.isArray(input.items) ? input.items : []).map((item) => {
    const normalized = pickFields(item, ['key', 'summary', 'status', 'issueType', 'priority', 'createdAt', 'updatedAt', 'url', 'relationship']);
    const factors = item?.factors && typeof item.factors === 'object' ? item.factors : {};
    const overlap = factors.textOverlap && typeof factors.textOverlap === 'object' ? factors.textOverlap : {};
    const recency = factors.recency && typeof factors.recency === 'object' ? factors.recency : {};
    const matchedTerms = normalizeEvidenceTerms(overlap.matchedTerms);
    normalized.factors = {
      textOverlap: {
        matchedTerms,
        count: matchedTerms.length,
        issueTermCount: Number.isSafeInteger(overlap.issueTermCount)
          ? Math.min(MAX_RELATED_TEXT_TERMS, Math.max(matchedTerms.length, overlap.issueTermCount))
          : matchedTerms.length,
        ...(overlap.weighting === 'inverse-document-frequency'
          && Number.isFinite(overlap.weightedScore)
          && overlap.weightedScore >= 0
          && overlap.weightedScore <= 1
          ? {
            weightedScore: Number(overlap.weightedScore.toFixed(4)),
            weighting: 'inverse-document-frequency',
            scoreMeaning: 'Relative ranking signal only; not a probability or confidence estimate.'
          }
          : {})
      },
      sharedLabels: normalizeEvidenceNames(factors.sharedLabels),
      sharedComponents: normalizeEvidenceNames(factors.sharedComponents),
      recency: {
        updatedAt: typeof recency.updatedAt === 'string' ? recency.updatedAt : null,
        distanceMs: Number.isSafeInteger(recency.distanceMs) && recency.distanceMs >= 0 ? recency.distanceMs : null,
        description: typeof recency.description === 'string' ? recency.description : 'Timing unknown'
      }
    };
    return normalized;
  }).sort((a, b) => compareText(String(a.key || ''), String(b.key || '')) || compareText(canonicalJSON(a), canonicalJSON(b)));
  return {
    source: typeof input.source === 'string' ? input.source : 'Jira related past work',
    status,
    total: Number.isSafeInteger(input.total) && input.total >= 0 ? input.total : items.length,
    truncated: input.truncated === true,
    warning: typeof input.warning === 'string' ? input.warning : '',
    items
  };
}

function buildEvidenceSnapshot({ issue = {}, teamworkGraph = {}, evidenceTimeline = {}, relatedPastWork = {}, schemaVersion = 3 } = {}) {
  const graph = teamworkGraph && typeof teamworkGraph === 'object' ? teamworkGraph : {};
  const timeline = evidenceTimeline && typeof evidenceTimeline === 'object' ? evidenceTimeline : {};
  const normalizedIssue = pickFields(issue, ISSUE_FIELDS);
  const issueAvailable = hasIssueIdentity(issue);
  normalizedIssue.key = issueAvailable ? issue.key : null;
  normalizedIssue.relatedWorkItems = issueAvailable
    ? stableRecords(issue.relatedWorkItems, RELATED_ISSUE_FIELDS, ['key'])
    : [];
  const changelog = issue.changelog && typeof issue.changelog === 'object'
    ? issue.changelog
    : {};
  const changelogHistories = (Array.isArray(changelog.histories) ? changelog.histories : [])
    .map((history) => {
      const normalized = pickFields(history, ['id', 'created']);
      normalized.items = (Array.isArray(history?.items) ? history.items : [])
        .map((item) => pickFields(item, ['field', 'from', 'to']))
        .sort((a, b) => compareText(canonicalJSON(a), canonicalJSON(b)));
      return normalized;
    })
    .sort((a, b) => compareText(String(a.id || ''), String(b.id || ''))
      || compareText(canonicalJSON(a), canonicalJSON(b)));
  const normalizedTimelineEvents = stableTimelineEvents(timeline.events);

  return {
    schemaVersion: schemaVersion === 2 ? 2 : 3,
    issue: normalizedIssue,
    ...(schemaVersion === 2 ? {} : { relatedPastWork: normalizeRelatedPastWork(relatedPastWork) }),
    jiraChangelog: {
      status: ['available', 'empty', 'partial', 'unavailable'].includes(changelog.status)
        ? changelog.status
        : 'unavailable',
      total: Number.isSafeInteger(changelog.total) && changelog.total >= 0
        ? changelog.total
        : changelogHistories.length,
      startAt: Number.isSafeInteger(changelog.startAt) && changelog.startAt >= 0
        ? changelog.startAt
        : 0,
      maxResults: Number.isSafeInteger(changelog.maxResults) && changelog.maxResults >= 0
        ? changelog.maxResults
        : 0,
      truncated: changelog.truncated === true,
      ...(Number.isSafeInteger(changelog.malformedRecords) && changelog.malformedRecords >= 0
        ? { malformedRecords: changelog.malformedRecords }
        : {}),
      histories: changelogHistories
    },
    teamworkGraph: {
      source: typeof graph.source === 'string' ? graph.source : 'Atlassian Teamwork Graph',
      status: ['available', 'empty', 'partial', 'unavailable'].includes(graph.status)
        ? graph.status
        : 'unavailable',
      warning: typeof graph.warning === 'string' ? graph.warning : '',
      truncatedCategories: Array.isArray(graph.truncatedCategories)
        ? [...new Set(graph.truncatedCategories.filter((item) => (
          ['goals', 'deployments', 'pullRequests'].includes(item)
        )))].sort()
        : [],
      goals: stableRecords(graph.goals, GOAL_FIELDS, ['id', 'key']),
      deployments: stableRecords(graph.deployments, DEPLOYMENT_FIELDS, ['id']),
      pullRequests: stableRecords(graph.pullRequests, PULL_REQUEST_FIELDS, ['id', 'displayId'])
    },
    timeline: {
      status: ['available', 'empty', 'partial', 'unavailable'].includes(timeline.status)
        ? timeline.status
        : 'unavailable',
      incidentTimestamp: typeof timeline.incidentTimestamp === 'string'
        && Number.isFinite(Date.parse(timeline.incidentTimestamp))
        ? new Date(Date.parse(timeline.incidentTimestamp)).toISOString()
        : null,
      events: normalizedTimelineEvents,
      eventCount: timeline.truncated === true
        ? (Number.isSafeInteger(timeline.eventCount) && timeline.eventCount > normalizedTimelineEvents.length
          ? timeline.eventCount
          : normalizedTimelineEvents.length + 1)
        : normalizedTimelineEvents.length,
      truncated: timeline.truncated === true,
      coverage: normalizeCoverage(timeline.coverage)
    }
  };
}

function receiptMetadataPayload(receipt) {
  return {
    schemaVersion: receipt.schemaVersion,
    algorithm: receipt.algorithm,
    evidenceDigest: receipt.evidenceDigest,
    capturedAt: receipt.capturedAt,
    issueKey: receipt.issueKey,
    sourceStates: receipt.sourceStates,
    recordCounts: receipt.recordCounts,
    truncated: receipt.truncated,
    integrityNote: receipt.integrityNote
  };
}

function buildEvidenceReceipt({ issue = {}, teamworkGraph = {}, evidenceTimeline = {}, relatedPastWork = {}, capturedAt = null } = {}) {
  const snapshot = buildEvidenceSnapshot({ issue, teamworkGraph, evidenceTimeline, relatedPastWork });
  const canonical = canonicalJSON(snapshot);
  const evidenceDigest = createHash('sha256').update(canonical, 'utf8').digest('hex');
  const graph = snapshot.teamworkGraph;
  const changelog = snapshot.jiraChangelog;
  const related = snapshot.relatedPastWork;
  const captureTime = typeof capturedAt === 'string' && Number.isFinite(Date.parse(capturedAt))
    ? new Date(Date.parse(capturedAt)).toISOString()
    : null;

  const receipt = {
    schemaVersion: 4,
    algorithm: 'SHA-256',
    evidenceDigest,
    capturedAt: captureTime,
    issueKey: hasIssueIdentity(issue) ? issue.key : null,
    sourceStates: {
      jiraIssue: hasIssueIdentity(issue) ? 'available' : 'unavailable',
      jiraChangelog: changelog.status,
      teamworkGraph: graph.status,
      relatedPastWork: related.status
    },
    recordCounts: {
      relatedJiraIssues: snapshot.issue.relatedWorkItems.length,
      relatedPastWorkMatches: related.items.length,
      relatedPastWorkTotal: related.total,
      jiraChangelogHistories: changelog.histories.length,
      jiraChangelogTotal: changelog.total,
      goals: graph.goals.length,
      deployments: graph.deployments.length,
      pullRequests: graph.pullRequests.length,
      timelineEvents: snapshot.timeline.events.length
    },
    truncated: snapshot.timeline.truncated || changelog.truncated || graph.truncatedCategories.length > 0 || related.truncated,
    integrityNote: 'This SHA-256 fingerprint identifies the normalized evidence snapshot returned in this invocation. It is not a digital signature, immutable audit log, proof of source authenticity, or proof of causation.'
  };
  receipt.metadataDigest = createHash('sha256')
    .update(canonicalJSON(receiptMetadataPayload(receipt)), 'utf8')
    .digest('hex');
  return receipt;
}

const RECEIPT_FIELDS = new Set([
  'schemaVersion', 'algorithm', 'evidenceDigest', 'capturedAt', 'issueKey',
  'sourceStates', 'recordCounts', 'truncated', 'integrityNote', 'metadataDigest'
]);

function verifyEvidenceReceipt(snapshot, receipt) {
  if (
    !receipt || typeof receipt !== 'object' || Array.isArray(receipt)
    || Object.keys(receipt).some((field) => !RECEIPT_FIELDS.has(field))
  ) return false;

  if (
    !snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)
    || ![2, 3].includes(snapshot.schemaVersion)
    || ![3, 4].includes(receipt.schemaVersion)
    || (snapshot.schemaVersion === 2 && receipt.schemaVersion !== 3)
    || (snapshot.schemaVersion === 3 && receipt.schemaVersion !== 4)
    || receipt.algorithm !== 'SHA-256'
    || !/^[a-f0-9]{64}$/.test(receipt.evidenceDigest || '')
    || !/^[a-f0-9]{64}$/.test(receipt.metadataDigest || '')
    || (receipt.capturedAt !== null && (typeof receipt.capturedAt !== 'string' || !Number.isFinite(Date.parse(receipt.capturedAt)) || new Date(Date.parse(receipt.capturedAt)).toISOString() !== receipt.capturedAt))
    || receipt.integrityNote !== 'This SHA-256 fingerprint identifies the normalized evidence snapshot returned in this invocation. It is not a digital signature, immutable audit log, proof of source authenticity, or proof of causation.'
  ) return false;

  // A matching digest alone does not establish that a supplied snapshot follows
  // the schema's field allowlists and normalization rules. Rebuild the canonical
  // representation before comparing hashes so unknown or malformed fields fail.
  const normalizedSnapshot = buildEvidenceSnapshot({
    issue: { ...(snapshot.issue || {}), changelog: snapshot.jiraChangelog || {} },
    teamworkGraph: snapshot.teamworkGraph || {},
    evidenceTimeline: snapshot.timeline || {},
    relatedPastWork: snapshot.relatedPastWork || {},
    schemaVersion: snapshot.schemaVersion
  });
  if (canonicalJSON(normalizedSnapshot) !== canonicalJSON(snapshot)) return false;

  const graph = snapshot.teamworkGraph || {};
  const changelog = snapshot.jiraChangelog || {};
  const timeline = snapshot.timeline || {};
  // Timeline summary fields are part of the canonical receipt schema. Reject
  // malformed values instead of normalizing them into a digestable snapshot.
  if (
    !Number.isSafeInteger(timeline.eventCount)
    || timeline.eventCount < 0
    || (timeline.incidentTimestamp !== null && (
      typeof timeline.incidentTimestamp !== 'string'
      || !Number.isFinite(Date.parse(timeline.incidentTimestamp))
      || new Date(Date.parse(timeline.incidentTimestamp)).toISOString() !== timeline.incidentTimestamp
    ))
  ) return false;
  const retainedTimelineEvents = Array.isArray(timeline.events) ? timeline.events.length : 0;
  if (
    timeline.eventCount < retainedTimelineEvents
    || (timeline.truncated === true
      ? timeline.eventCount <= retainedTimelineEvents
      : timeline.eventCount !== retainedTimelineEvents)
  ) return false;

  const related = snapshot.schemaVersion === 3 ? (snapshot.relatedPastWork || {}) : null;
  const expectedCounts = {
    relatedJiraIssues: hasIssueIdentity(snapshot.issue) && Array.isArray(snapshot.issue?.relatedWorkItems) ? snapshot.issue.relatedWorkItems.length : 0,
    ...(snapshot.schemaVersion === 3 ? {
      relatedPastWorkMatches: Array.isArray(related?.items) ? related.items.length : 0,
      relatedPastWorkTotal: Number.isSafeInteger(related?.total) ? related.total : 0
    } : {}),
    jiraChangelogHistories: Array.isArray(changelog.histories) ? changelog.histories.length : 0,
    jiraChangelogTotal: Number.isSafeInteger(changelog.total) ? changelog.total : 0,
    goals: Array.isArray(graph.goals) ? graph.goals.length : 0,
    deployments: Array.isArray(graph.deployments) ? graph.deployments.length : 0,
    pullRequests: Array.isArray(graph.pullRequests) ? graph.pullRequests.length : 0,
    timelineEvents: Array.isArray(timeline.events) ? timeline.events.length : 0
  };
  const expectedStates = {
    jiraIssue: hasIssueIdentity(snapshot.issue) ? 'available' : 'unavailable',
    jiraChangelog: changelog.status || 'unavailable',
    teamworkGraph: graph.status || 'unavailable',
    ...(snapshot.schemaVersion === 3 ? { relatedPastWork: related?.status || 'unavailable' } : {})
  };
  const expectedTruncated = timeline.truncated === true || changelog.truncated === true
    || (Array.isArray(graph.truncatedCategories) && graph.truncatedCategories.length > 0)
    || (snapshot.schemaVersion === 3 && related?.truncated === true);
  if (
    receipt.issueKey !== (hasIssueIdentity(snapshot.issue) ? snapshot.issue.key : null)
    || canonicalJSON(receipt.sourceStates) !== canonicalJSON(expectedStates)
    || canonicalJSON(receipt.recordCounts) !== canonicalJSON(expectedCounts)
    || receipt.truncated !== expectedTruncated
  ) return false;

  const expected = createHash('sha256').update(canonicalJSON(snapshot), 'utf8').digest();
  const supplied = Buffer.from(receipt.evidenceDigest, 'hex');
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return false;
  const expectedMetadata = createHash('sha256')
    .update(canonicalJSON(receiptMetadataPayload(receipt)), 'utf8')
    .digest();
  const suppliedMetadata = Buffer.from(receipt.metadataDigest, 'hex');
  return suppliedMetadata.length === expectedMetadata.length
    && timingSafeEqual(suppliedMetadata, expectedMetadata);
}

module.exports = {
  canonicalJSON,
  buildEvidenceSnapshot,
  buildEvidenceReceipt,
  verifyEvidenceReceipt
};
