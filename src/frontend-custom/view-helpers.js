'use strict';

  const ISSUE_KEY_PATTERN = /^[A-Z][A-Z0-9_]*-[1-9]\d{0,9}$/;
  const BROWSE_PATH_PATTERN = /^\/browse\/([A-Z][A-Z0-9_]*-[1-9]\d{0,9})$/;

  const HTML_ESCAPE_MAP = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
    '/': '&#x2F;'
  };

  function escapeHtml(value) {
    if (value == null) return '';
    return String(value).replace(/[&<>"'/]/g, (ch) => HTML_ESCAPE_MAP[ch]);
  }

  function isValidIssueKey(value) {
    return typeof value === 'string' && ISSUE_KEY_PATTERN.test(value.trim());
  }

  function getIssueKeyFromProductContext(context) {
    const candidate = context?.extension?.issue?.key || context?.platformContext?.issueKey;
    if (typeof candidate !== 'string') return null;
    const issueKey = candidate.trim();
    return isValidIssueKey(issueKey) ? issueKey : null;
  }

  function getRetryIssueKey(context, lastIssueKey) {
    const activeIssueKey = getIssueKeyFromProductContext(context);
    if (activeIssueKey) return activeIssueKey;
    const fallbackIssueKey = typeof lastIssueKey === 'string' ? lastIssueKey.trim() : '';
    return isValidIssueKey(fallbackIssueKey) ? fallbackIssueKey : null;
  }

  function getSiteBaseUrl(context) {
    const candidate = context?.siteUrl || context?.extension?.siteUrl || '';
    if (typeof candidate !== 'string' || !candidate.trim()) return '';
    try {
      const parsed = new URL(candidate.trim());
      if (parsed.protocol !== 'https:' || !parsed.hostname || parsed.username || parsed.password) {
        return '';
      }
      return parsed.origin;
    } catch {
      return '';
    }
  }

  function sanitizeUrl(value, options = {}) {
    if (typeof value !== 'string') return '';
    const raw = value.trim();
    if (!raw || /[\u0000-\u001F\u007F]/.test(raw)) return '';

    if (options.allowRelativeJiraPath) {
      const match = raw.match(BROWSE_PATH_PATTERN);
      if (match) {
        if (options.siteUrl) {
          const base = getSiteBaseUrl({ siteUrl: options.siteUrl });
          if (base) return `${base}/browse/${match[1]}`;
        }
        return `/browse/${match[1]}`;
      }
    }

    if (raw.startsWith('//')) return '';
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

  function getCategoryEmptyStateMessage(status, category) {
    const label = typeof category === 'string' && category.trim() ? category.trim() : 'evidence';
    const plural = label.toLowerCase() === 'pull request' ? 'pull-request' : label.toLowerCase();
    if (status === 'unavailable') {
      return `${label} records could not be loaded because Teamwork Graph was unavailable. Check app scopes, site configuration, and current-user access.`;
    }
    if (status === 'partial') {
      return `No ${plural} records were returned in the partial response. Other records may be missing; check the warning and source permissions.`;
    }
    if (status === 'empty') {
      return `No linked ${plural} records were returned for this issue to the current user. This does not prove no related evidence exists elsewhere.`;
    }
    return `No linked ${plural} records were returned to the current user. Teamwork Graph scopes or source permissions may filter this category; this does not prove that no related ${plural} evidence exists.`;
  }

  function filterTimelineEvents(evidenceTimeline, sourceFilter = 'all') {
    const events = Array.isArray(evidenceTimeline?.events) ? evidenceTimeline.events : [];
    const normalizedFilter = typeof sourceFilter === 'string' && sourceFilter ? sourceFilter : 'all';
    if (normalizedFilter === 'all') {
      return selectVisibleTimelineEvents(evidenceTimeline);
    }
    const filteredEvents = events.filter((event) => event && event.sourceType === normalizedFilter);
    return selectVisibleTimelineEvents({
      ...evidenceTimeline,
      events: filteredEvents,
      eventCount: filteredEvents.length
    });
  }

  function countTimelineSources(evidenceTimeline) {
    const events = Array.isArray(evidenceTimeline?.events) ? evidenceTimeline.events : [];
    const counts = {
      all: events.length,
      deployment: 0,
      pullRequest: 0,
      jiraChangelog: 0,
      jiraIssue: 0,
      goal: 0
    };
    for (const event of events) {
      if (event && Object.prototype.hasOwnProperty.call(counts, event.sourceType)) {
        counts[event.sourceType] += 1;
      }
    }
    return counts;
  }

  function selectVisibleTimelineEvents(evidenceTimeline) {
    const events = Array.isArray(evidenceTimeline?.events) ? evidenceTimeline.events : [];
    const latestTimelineEvents = events.slice(-30);
    const incidentCreationEvent = events.find((event) => (
      event
      && event.sourceType === 'jiraIssue'
      && event.eventType === 'created'
      && event.timestamp === evidenceTimeline?.incidentTimestamp
    )) || null;

    const visibleTimelineEvents = incidentCreationEvent
      && !latestTimelineEvents.some((event) => event.id === incidentCreationEvent.id)
      ? [...latestTimelineEvents.slice(-29), incidentCreationEvent].sort((a, b) => (
        Date.parse(a.timestamp) - Date.parse(b.timestamp)
        || String(a.id).localeCompare(String(b.id))
      ))
      : latestTimelineEvents;

    return {
      visibleTimelineEvents,
      latestTimelineEvents,
      incidentCreationEvent,
      totalCount: Number.isFinite(evidenceTimeline?.eventCount) ? evidenceTimeline.eventCount : events.length
    };
  }

  function formatCoverageSummary(coverage) {
    if (!coverage || typeof coverage !== 'object') return 'Coverage details unavailable.';
    const entries = Object.entries(coverage);
    if (!entries.length) return 'Coverage details unavailable.';
    return entries.map(([source, value]) => {
      const safe = value && typeof value === 'object' ? value : {};
      const records = Number.isFinite(safe.records) ? safe.records : 0;
      const timestampPart = safe.timestampsNotRequested
        ? `, ${safe.timestampsNotRequested} timestamps not requested`
        : `, ${safe.timestampedEvents ?? safe.timestampedRecords ?? 0} timestamped`;
      const untimedPart = safe.untimedRecords ? `, ${safe.untimedRecords} untimed` : '';
      const unobservedPart = safe.unobservedRecords ? `, ${safe.unobservedRecords} unobserved` : '';
      const malformedPart = safe.malformedRecords ? `, ${safe.malformedRecords} malformed` : '';
      const truncatedPart = safe.truncated ? ', truncated' : '';
      return `${source}: ${safe.status || 'unknown'}, ${records} records${timestampPart}${untimedPart}${unobservedPart}${malformedPart}${truncatedPart}`;
    }).join(' · ');
  }

  function formatRecordCounts(recordCounts) {
    if (!recordCounts || typeof recordCounts !== 'object') return 'Unavailable';
    const entries = Object.entries(recordCounts);
    if (!entries.length) return 'None';
    return entries.map(([source, count]) => `${source}: ${count}`).join(' · ');
  }

  function classifyError(err, fallbackMessage = 'Unable to load Jira issue context.') {
    const raw = typeof err?.message === 'string' ? err.message.trim() : '';
    if (!raw) return fallbackMessage;
    if (/only load the Jira issue where it is currently open/i.test(raw)) {
      return raw;
    }
    if (/Issue not found or you do not have permission/i.test(raw) || /\b403\b|\b404\b/.test(raw)) {
      return 'Jira issue could not be accessed with your current permissions (or was not found).';
    }
    if (/timed out|timeout/i.test(raw)) {
      return 'The investigation request timed out before completing. Retry to re-query Jira and Teamwork Graph.';
    }
    if (/Unable to establish a connection with the Custom UI bridge|Custom UI bridge is unavailable/i.test(raw)) {
      return 'The Forge Custom UI bridge is unavailable in this browser context. Open this panel from a Jira issue or try sample data.';
    }
    return raw.slice(0, 300);
  }

  function buildMarkdownIncidentBrief(displayedIncident, displayedIssueKey) {
    if (!displayedIncident || typeof displayedIncident !== 'object') {
      return '';
    }
    const key = isValidIssueKey(displayedIssueKey) ? displayedIssueKey : (displayedIncident.key || 'Unknown issue');
    const syn = displayedIncident.investigationSynthesis || {};
    const completeness = syn.confidence || {};
    const facts = Array.isArray(syn.verifiedFacts) ? syn.verifiedFacts.slice(0, 6) : [];
    const rels = Array.isArray(syn.evidenceBackedRelationships) ? syn.evidenceBackedRelationships.slice(0, 6) : [];
    const leads = Array.isArray(displayedIncident.investigationLeads) ? displayedIncident.investigationLeads.slice(0, 6) : [];
    const contradictions = Array.isArray(syn.contradictorySignals) ? syn.contradictorySignals : [];
    const unknowns = Array.isArray(syn.unknownsAndMissingEvidence) ? syn.unknownsAndMissingEvidence : [];
    const receipt = displayedIncident.evidenceReceipt;

    const lines = [
      `# TraceBack Investigation Brief — ${key}`,
      `**Summary:** ${displayedIncident.summary || 'Untitled Jira issue'}`,
      `**Status / Priority:** ${displayedIncident.status || 'Unknown'} | ${displayedIncident.priority || 'Unspecified'}`,
      `**Evidence Completeness:** ${completeness.level || 'unknown'} — ${completeness.label || 'Bounded evidence completeness.'}`,
      '',
      `> **Evidence Boundary:** ${displayedIncident.evidenceBoundary || 'Linked records and timing are investigation leads, not proof of causation.'}`,
      ''
    ];

    if (facts.length) {
      lines.push('## Verified Observed Facts');
      for (const f of facts) {
        lines.push(`- ${f.statement} (${f.sourceSystem}${f.relevantTimestamp ? `, ${f.relevantTimestamp}` : ''})`);
      }
      lines.push('');
    }

    if (rels.length) {
      lines.push('## Evidence-Backed Relationships');
      for (const r of rels) {
        lines.push(`- ${r.relationship}: ${r.targetSummary || r.sourceId} [${r.sourceSystem}] — *${r.limitations}*`);
      }
      lines.push('');
    }

    if (contradictions.length) {
      lines.push('## Contradictory & Conflicting Signals');
      for (const c of contradictions) {
        lines.push(`- **${c.title}:** ${c.detail}`);
      }
      lines.push('');
    }

    if (leads.length) {
      lines.push('## Suggested Next Checks (Unverified Hypotheses)');
      for (const lead of leads) {
        lines.push(`- **[${String(lead.priority || 'low').toUpperCase()}] ${lead.title}** (${lead.sourceLabel || lead.sourceType}): ${lead.rationale} | *Verify:* ${lead.verificationStep} | *Falsifier:* ${lead.falsifier}`);
      }
      lines.push('');
    }

    if (unknowns.length) {
      lines.push('## Unknowns & Missing Evidence');
      for (const u of unknowns) {
        lines.push(`- ${u}`);
      }
      lines.push('');
    }

    if (receipt?.evidenceDigest) {
      lines.push(`**Evidence SHA-256:** \`${receipt.evidenceDigest}\` (captured ${receipt.capturedAt || 'unknown'})`);
    }

    return lines.join('\n').trim();
  }

  function buildEvidenceReceiptDownload(displayedIncident, displayedIssueKey) {
    if (
      !displayedIncident || typeof displayedIncident !== 'object'
      || !displayedIncident.evidenceSnapshot || typeof displayedIncident.evidenceSnapshot !== 'object'
      || !displayedIncident.evidenceReceipt || typeof displayedIncident.evidenceReceipt !== 'object'
    ) {
      return null;
    }
    const safeKey = isValidIssueKey(displayedIssueKey) ? displayedIssueKey : 'traceback-issue';
    const exportPayload = {
      schemaVersion: 1,
      evidenceSnapshot: displayedIncident.evidenceSnapshot,
      evidenceReceipt: displayedIncident.evidenceReceipt
    };
    return {
      fileName: `${safeKey}-traceback-evidence.json`,
      fileType: 'application/json',
      content: JSON.stringify(exportPayload, null, 2)
    };
  }

module.exports = {
  escapeHtml,
  isValidIssueKey,
  getIssueKeyFromProductContext,
  getRetryIssueKey,
  getSiteBaseUrl,
  sanitizeUrl,
  getCategoryEmptyStateMessage,
  filterTimelineEvents,
  countTimelineSources,
  selectVisibleTimelineEvents,
  formatCoverageSummary,
  formatRecordCounts,
  classifyError,
  buildMarkdownIncidentBrief,
  buildEvidenceReceiptDownload
};
