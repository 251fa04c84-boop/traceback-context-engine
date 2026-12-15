'use strict';

const MAX_TIMELINE_EVENTS = 400;

function parseTimestamp(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function formatRelativeTime(deltaMs) {
  if (!Number.isFinite(deltaMs)) return 'relative time unknown';
  if (deltaMs === 0) return 'at issue creation';
  const absolute = Math.abs(deltaMs);
  const units = [
    ['d', 24 * 60 * 60 * 1000],
    ['h', 60 * 60 * 1000],
    ['m', 60 * 1000],
    ['s', 1000]
  ];
  const [unit, size] = units.find(([, size]) => absolute >= size) || units[3];
  const amount = Math.max(1, Math.round(absolute / size));
  return deltaMs < 0
    ? `${amount}${unit} before issue creation`
    : `${amount}${unit} after issue creation`;
}

function buildEvidenceTimeline({ issue = {}, relatedWorkItems = [], teamworkGraph = {} } = {}) {
  const events = [];
  const coverage = {};
  const incidentTime = parseTimestamp(issue.created);

  function addEvent({ sourceType, sourceId, sourceLabel, eventType, title, detail, rawTimestamp, timestampField, url = '' }) {
    const time = parseTimestamp(rawTimestamp);
    if (time === null) return false;
    const deltaMs = incidentTime === null ? null : time - incidentTime;
    events.push({
      id: [sourceType, sourceId, eventType, new Date(time).toISOString()].join(':'),
      sourceType,
      sourceId: String(sourceId || 'unknown'),
      sourceLabel: String(sourceLabel || sourceType),
      eventType,
      title,
      detail: String(detail || ''),
      timestamp: new Date(time).toISOString(),
      timestampField,
      relationToIncident: deltaMs === null ? 'unknown' : deltaMs < 0 ? 'before' : deltaMs > 0 ? 'after' : 'at',
      relativeToIncident: formatRelativeTime(deltaMs),
      deltaMs,
      url: typeof url === 'string' ? url : ''
    });
    return true;
  }

  const issueAvailable = typeof issue.key === 'string' && issue.key.trim().length > 0;
  const issueId = issueAvailable ? issue.key : 'current-issue';
  let issueTimestamped = 0;
  if (issueAvailable && addEvent({
    sourceType: 'jiraIssue',
    sourceId: issueId,
    sourceLabel: issue.key || 'Current Jira issue',
    eventType: 'created',
    title: 'Incident issue created',
    detail: issue.summary || 'Jira issue created',
    rawTimestamp: issue.created,
    timestampField: 'created',
    url: issue.key ? `/browse/${issue.key}` : ''
  })) issueTimestamped += 1;
  if (
    issueAvailable
    && issue.updated
    && issue.updated !== issue.created
    && addEvent({
      sourceType: 'jiraIssue',
      sourceId: issueId,
      sourceLabel: issue.key || 'Current Jira issue',
      eventType: 'updated',
      title: 'Incident issue updated',
      detail: issue.status ? `Current status: ${issue.status}` : 'Jira issue updated',
      rawTimestamp: issue.updated,
      timestampField: 'updated',
      url: issue.key ? `/browse/${issue.key}` : ''
    })
  ) issueTimestamped += 1;

  coverage.jiraIssue = {
    status: issueAvailable ? 'available' : 'unavailable',
    records: issueAvailable ? 1 : 0,
    timestampedEvents: issueAvailable ? issueTimestamped : 0,
    untimedRecords: issueAvailable && issueTimestamped === 0 ? 1 : 0
  };

  const changelog = issue.changelog && typeof issue.changelog === 'object'
    ? issue.changelog
    : { status: 'unavailable', histories: [], total: 0, truncated: false };
  const histories = Array.isArray(changelog.histories) ? changelog.histories : [];
  let changelogTimestamped = 0;
  // Records outside the selected page or filtered as malformed were not
  // observed here; do not mislabel them as records with missing timestamps.
  const changelogMalformedRecords = Number.isSafeInteger(changelog.malformedRecords) && changelog.malformedRecords >= 0
    ? changelog.malformedRecords
    : 0;
  const changelogDuplicateRecords = Number.isSafeInteger(changelog.duplicateRecords) && changelog.duplicateRecords >= 0
    ? changelog.duplicateRecords
    : 0;
  const changelogUnobservedRecords = Number.isSafeInteger(changelog.total)
    && changelog.total >= histories.length + changelogMalformedRecords + changelogDuplicateRecords
    ? changelog.total - histories.length - changelogMalformedRecords - changelogDuplicateRecords
    : 0;
  let changelogUntimed = 0;
  for (const [index, history] of histories.entries()) {
    if (!history || typeof history !== 'object') {
      changelogUntimed += 1;
      continue;
    }
    const changes = Array.isArray(history.items) ? history.items : [];
    const detail = changes
      .map((item) => item && item.field
        ? `${item.field}: ${item.from || '—'} → ${item.to || '—'}`
        : '')
      .filter(Boolean)
      .join(' · ');
    const changedStatus = changes.some((item) => String(item?.field || '').toLowerCase() === 'status');
    const added = addEvent({
      sourceType: 'jiraChangelog',
      sourceId: String(history.id || `history-${index}`),
      sourceLabel: issue.key || 'Jira issue history',
      eventType: 'changed',
      title: changedStatus ? 'Jira issue status changed' : 'Jira issue fields changed',
      detail: detail || 'Jira issue history entry; no supported field changes were returned',
      rawTimestamp: history.created,
      timestampField: 'created',
      url: issue.key ? `/browse/${issue.key}` : ''
    });
    if (added) changelogTimestamped += 1;
    else changelogUntimed += 1;
  }
  const changelogStatus = ['available', 'empty', 'partial', 'unavailable'].includes(changelog.status)
    ? changelog.status
    : 'unavailable';
  coverage.jiraChangelog = {
    status: changelogStatus,
    records: Number.isSafeInteger(changelog.total) && changelog.total >= 0 ? changelog.total : histories.length,
    timestampedEvents: changelogTimestamped,
    untimedRecords: changelogUntimed,
    unobservedRecords: changelogUnobservedRecords,
    malformedRecords: changelogMalformedRecords,
    truncated: changelog.truncated === true
  };

  const related = Array.isArray(relatedWorkItems) ? relatedWorkItems : [];
  coverage.relatedJiraIssues = {
    status: 'available',
    records: related.length,
    timestampedEvents: 0,
    timestampsNotRequested: related.length
  };

  const graph = teamworkGraph && typeof teamworkGraph === 'object' ? teamworkGraph : {};
  const graphStatus = ['available', 'empty', 'partial', 'unavailable'].includes(graph.status)
    ? graph.status
    : 'unavailable';

  function addRecords(category, sourceType, records, getId, getLabel, makeDetail, createdField, updatedField, createdTitle, updatedTitle) {
    const list = Array.isArray(records) ? records : [];
    let timestampedRecords = 0;
    let untimedRecords = 0;
    for (const record of list) {
      if (!record || typeof record !== 'object') {
        untimedRecords += 1;
        continue;
      }
      const id = String(getId(record) || getLabel(record) || 'unknown');
      const label = String(getLabel(record) || sourceType);
      let added = false;
      const created = record[createdField];
      if (created && parseTimestamp(created) !== null) {
        added = addEvent({
          sourceType, sourceId: id, sourceLabel: label,
          eventType: 'created', title: createdTitle,
          detail: makeDetail(record), rawTimestamp: created,
          timestampField: createdField, url: record.url || ''
        }) || added;
      }
      const updated = record[updatedField];
      if (updated && updated !== created && parseTimestamp(updated) !== null) {
        added = addEvent({
          sourceType, sourceId: id, sourceLabel: label,
          eventType: 'updated', title: updatedTitle,
          detail: makeDetail(record), rawTimestamp: updated,
          timestampField: updatedField, url: record.url || ''
        }) || added;
      }
      if (added) timestampedRecords += 1;
      else untimedRecords += 1;
    }
    coverage[category] = {
      status: graphStatus,
      records: list.length,
      timestampedRecords,
      untimedRecords,
      truncated: Array.isArray(graph.truncatedCategories)
        && graph.truncatedCategories.includes(category)
    };
  }

  addRecords(
    'deployments', 'deployment', graph.deployments,
    (item) => item.id, (item) => item.title,
    (item) => [item.state, item.environment, item.provider].filter(Boolean).join(' · '),
    'createdAt', 'updatedAt', 'Deployment recorded', 'Deployment record updated'
  );
  addRecords(
    'pullRequests', 'pullRequest', graph.pullRequests,
    (item) => item.id || item.displayId, (item) => item.title,
    (item) => [item.status, item.provider].filter(Boolean).join(' · '),
    'createdAt', 'updatedAt', 'Pull request created', 'Pull request updated'
  );
  addRecords(
    'goals', 'goal', graph.goals,
    (item) => item.id || item.key, (item) => item.name || item.key,
    (item) => item.archived === true ? 'Archived goal' : 'Goal record updated',
    'createdAt', 'updatedAt', 'Goal created', 'Goal updated'
  );

  const compareText = (left, right) => left < right ? -1 : left > right ? 1 : 0;
  events.sort((a, b) => (
    Date.parse(a.timestamp) - Date.parse(b.timestamp)
    || compareText(a.sourceType, b.sourceType)
    || compareText(a.sourceId, b.sourceId)
    || compareText(a.eventType, b.eventType)
    || compareText(a.id, b.id)
  ));

  const truncated = events.length > MAX_TIMELINE_EVENTS;
  const incidentAnchor = events.find((event) => (
    event.sourceType === 'jiraIssue'
    && event.eventType === 'created'
    && event.timestamp === (incidentTime === null ? null : new Date(incidentTime).toISOString())
  ));
  // When the cap is exceeded, sample evenly across the full ordered history
  // instead of silently discarding all older context. Keep the incident anchor
  // independently, then use the remaining slots to preserve the timeline span.
  const candidates = events.filter((event) => event !== incidentAnchor);
  const slots = MAX_TIMELINE_EVENTS - (incidentAnchor ? 1 : 0);
  const sampledEvents = !truncated
    ? events
    : slots <= 0
      ? []
      : slots === 1
        ? [candidates[Math.floor((candidates.length - 1) / 2)]]
        : Array.from({ length: slots }, (_, index) => (
          candidates[Math.round(index * (candidates.length - 1) / (slots - 1))]
        ));
  const retainedEvents = truncated
    ? [...(incidentAnchor ? [incidentAnchor] : []), ...sampledEvents].sort((a, b) => (
      Date.parse(a.timestamp) - Date.parse(b.timestamp)
      || compareText(a.sourceType, b.sourceType)
      || compareText(a.sourceId, b.sourceId)
      || compareText(a.eventType, b.eventType)
      || compareText(a.id, b.id)
    ))
    : events;
  return {
    source: 'Jira issue fields, Jira change history and Atlassian Teamwork Graph',
    status: graphStatus,
    incidentTimestamp: incidentTime === null ? null : new Date(incidentTime).toISOString(),
    events: retainedEvents,
    eventCount: events.length,
    truncated,
    coverage,
    boundary: 'This timeline orders source-record timestamps. Temporal proximity, ordering, and Jira relationships do not establish causation.'
  };
}

module.exports = { buildEvidenceTimeline, formatRelativeTime, MAX_TIMELINE_EVENTS };
