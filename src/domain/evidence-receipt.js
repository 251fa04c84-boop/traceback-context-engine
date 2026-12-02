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
      const left = identity(a);
      const right = identity(b);
      return left < right ? -1 : left > right ? 1 : 0;
    });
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
      events: Array.isArray(timeline.events)
        ? timeline.events.map((event) => pickFields(event, TIMELINE_EVENT_FIELDS))
        : [],
      eventCount: Number.isInteger(timeline.eventCount) ? timeline.eventCount : 0,
      truncated: timeline.truncated === true,
      coverage: timeline.coverage && typeof timeline.coverage === 'object'
        ? timeline.coverage
        : {}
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
