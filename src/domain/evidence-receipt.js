'use strict';

const { createHash } = require('node:crypto');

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
  'untimedRecords', 'timestampsNotRequested'
];
const COVERAGE_SOURCES = [
  'jiraIssue', 'relatedJiraIssues', 'deployments', 'pullRequests', 'goals'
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
      if (Number.isSafeInteger(item[field]) && item[field] >= 0) {
        normalized[field] = item[field];
      }
    }
    coverage[source] = normalized;
  }
  return coverage;
}

function buildEvidenceSnapshot({ issue = {}, teamworkGraph = {}, evidenceTimeline = {} } = {}) {
  const graph = teamworkGraph && typeof teamworkGraph === 'object' ? teamworkGraph : {};
  const timeline = evidenceTimeline && typeof evidenceTimeline === 'object' ? evidenceTimeline : {};
  const normalizedIssue = pickFields(issue, ISSUE_FIELDS);
  normalizedIssue.relatedWorkItems = stableRecords(
    issue.relatedWorkItems, RELATED_ISSUE_FIELDS, ['key']
  );

  return {
    schemaVersion: 1,
    issue: normalizedIssue,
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
      incidentTimestamp: timeline.incidentTimestamp || null,
      events: stableTimelineEvents(timeline.events),
      eventCount: Number.isInteger(timeline.eventCount) ? timeline.eventCount : 0,
      truncated: timeline.truncated === true,
      coverage: normalizeCoverage(timeline.coverage)
    }
  };
}

function buildEvidenceReceipt({ issue = {}, teamworkGraph = {}, evidenceTimeline = {}, capturedAt = null } = {}) {
  const snapshot = buildEvidenceSnapshot({ issue, teamworkGraph, evidenceTimeline });
  const canonical = canonicalJSON(snapshot);
  const evidenceDigest = createHash('sha256').update(canonical, 'utf8').digest('hex');
  const graph = snapshot.teamworkGraph;
  const captureTime = typeof capturedAt === 'string' && Number.isFinite(Date.parse(capturedAt))
    ? new Date(Date.parse(capturedAt)).toISOString()
    : null;

  return {
    schemaVersion: 1,
    algorithm: 'SHA-256',
    evidenceDigest,
    capturedAt: captureTime,
    issueKey: typeof issue.key === 'string' ? issue.key : null,
    sourceStates: {
      jiraIssue: 'available',
      teamworkGraph: graph.status
    },
    recordCounts: {
      relatedJiraIssues: snapshot.issue.relatedWorkItems.length,
      goals: graph.goals.length,
      deployments: graph.deployments.length,
      pullRequests: graph.pullRequests.length,
      timelineEvents: snapshot.timeline.events.length
    },
    truncated: snapshot.timeline.truncated || graph.truncatedCategories.length > 0,
    integrityNote: 'This SHA-256 fingerprint identifies the normalized evidence snapshot returned in this invocation. It is not a digital signature, immutable audit log, proof of source authenticity, or proof of causation.'
  };
}

module.exports = { canonicalJSON, buildEvidenceSnapshot, buildEvidenceReceipt };
