'use strict';

const { isValidIssueKey, plainText } = require('./incident');
const { sanitizeEvidenceText } = require('./evidence-text');

const STOP_WORDS = new Set([
  'about', 'after', 'again', 'against', 'also', 'been', 'before', 'being',
  'and',
  // Generic incident and synthetic-fixture boilerplate is not a technical signal.
  'data', 'evidence', 'fabricated', 'fictional', 'incident', 'observed', 'production',
  'real', 'reports', 'sample', 'scenario', 'signals', 'synthetic', 'test',
  'between', 'could', 'does', 'during', 'from', 'have', 'into', 'issue', 'issues',
  'more', 'other', 'same', 'should', 'that', 'their', 'there', 'these',
  'this', 'those', 'through', 'under', 'using', 'were', 'when', 'where',
  'which', 'while', 'with', 'would', 'your'
]);
const MAX_TEXT_TERMS = 12;
const MAX_METADATA_VALUES = 5;
const MAX_JQL_VALUE_LENGTH = 120;

function tokenize(value) {
  const text = typeof value === 'string'
    ? value.normalize('NFKC').toLowerCase().replace(/\bnot\s+a\s+real\s+production\s+incident\b/gu, ' ')
    : '';
  const matches = text.match(/[\p{L}\p{N}]{3,}/gu) || [];
  const unique = [];
  const seen = new Set();
  for (const token of matches) {
    if (STOP_WORDS.has(token) || seen.has(token)) continue;
    seen.add(token);
    unique.push(token);
    if (unique.length >= MAX_TEXT_TERMS) break;
  }
  return unique;
}

function tokenizeIssueText(summary, description) {
  const sources = [
    tokenize(summary),
    tokenize(description)
  ];
  const positions = [0, 0];
  const selected = [];
  const seen = new Set();
  let sourceIndex = 0;

  while (selected.length < MAX_TEXT_TERMS) {
    const tokens = sources[sourceIndex];
    const token = tokens[positions[sourceIndex]];
    if (token === undefined) {
      const otherIndex = 1 - sourceIndex;
      if (positions[otherIndex] >= sources[otherIndex].length) break;
      sourceIndex = otherIndex;
      continue;
    }
    positions[sourceIndex] += 1;
    if (!seen.has(token)) {
      seen.add(token);
      selected.push(token);
    }
    sourceIndex = 1 - sourceIndex;
  }

  return selected;
}

function escapeJqlString(value) {
  return String(value ?? '')
    .slice(0, MAX_JQL_VALUE_LENGTH)
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .trim();
}

function safeNames(values) {
  if (!Array.isArray(values)) return [];
  return [...new Set(values
    .filter((value) => typeof value === 'string')
    .map((value) => sanitizeEvidenceText(value.trim(), MAX_JQL_VALUE_LENGTH))
    .filter(Boolean))].slice(0, MAX_METADATA_VALUES);
}

function buildRelatedPastWorkJql(issue) {
  if (!issue || typeof issue !== 'object' || !isValidIssueKey(issue.key)) return '';
  const projectKey = typeof issue.projectKey === 'string' && /^[A-Z][A-Z0-9_]{0,63}$/.test(issue.projectKey)
    ? issue.projectKey
    : '';
  if (!projectKey) return '';

  const terms = tokenizeIssueText(issue.summary, issue.description);
  const labels = safeNames(issue.labels);
  const components = safeNames(issue.components);
  const clauses = [
    ...terms.map((term) => 'text ~ "' + escapeJqlString(term) + '"'),
    ...labels.map((label) => 'labels = "' + escapeJqlString(label) + '"'),
    ...components.map((component) => 'component = "' + escapeJqlString(component) + '"')
  ];
  if (!clauses.length) return '';

  return 'project = ' + projectKey
    + ' AND key != ' + issue.key
    + ' AND (' + clauses.join(' OR ') + ')'
    + ' ORDER BY updated DESC';
}

function parseTime(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function relativeRecency(updatedAt, issueCreated) {
  const updated = parseTime(updatedAt);
  const anchor = parseTime(issueCreated);
  if (updated === null || anchor === null) {
    return { updatedAt: typeof updatedAt === 'string' ? updatedAt : null, distanceMs: null, description: 'Timing unknown' };
  }
  const delta = updated - anchor;
  const days = Math.round(Math.abs(delta) / 86_400_000);
  return {
    updatedAt: new Date(updated).toISOString(),
    distanceMs: Math.abs(delta),
    description: delta === 0
      ? 'Updated at Jira issue creation'
      : delta < 0
        ? 'Updated ' + days + ' day(s) before Jira issue creation'
        : 'Updated ' + days + ' day(s) after Jira issue creation'
  };
}

function candidateTokens(candidate) {
  return new Set(tokenizeIssueText(
    candidate?.fields?.summary,
    plainText(candidate?.fields?.description)
  ));
}

function rankRelatedPastWork(issue, candidates) {
  const issueTerms = tokenizeIssueText(issue?.summary, issue?.description);
  const issueTermSet = new Set(issueTerms);
  const issueLabels = new Set(safeNames(issue?.labels));
  const issueComponents = new Set(safeNames(issue?.components));
  const seen = new Set();
  const ranked = [];

  for (const candidate of Array.isArray(candidates) ? candidates : []) {
    const key = typeof candidate?.key === 'string' ? candidate.key.trim() : '';
    if (!isValidIssueKey(key) || key === issue?.key || seen.has(key)) continue;
    const fields = candidate.fields && typeof candidate.fields === 'object' ? candidate.fields : {};
    const matchedTerms = [...candidateTokens(candidate)].filter((term) => issueTermSet.has(term)).sort();
    const labels = safeNames(fields.labels);
    const components = safeNames((Array.isArray(fields.components) ? fields.components : []).map((item) => item?.name));
    const sharedLabels = labels.filter((label) => issueLabels.has(label));
    const sharedComponents = components.filter((component) => issueComponents.has(component));
    if (!matchedTerms.length && !sharedLabels.length && !sharedComponents.length) continue;

    // Do not let an earlier malformed/irrelevant duplicate suppress a later
    // duplicate that actually carries searchable evidence for this issue.
    seen.add(key);

    const updatedAt = typeof fields.updated === 'string' ? fields.updated : null;
    const recency = relativeRecency(updatedAt, issue?.created);
    const updatedTime = parseTime(updatedAt);
    const summary = sanitizeEvidenceText(typeof fields.summary === 'string' ? fields.summary : 'Untitled related issue', 500);
    ranked.push({
      key,
      summary,
      status: sanitizeEvidenceText(fields.status?.name || 'Unknown', 120),
      issueType: sanitizeEvidenceText(fields.issuetype?.name || 'Unknown', 120),
      priority: sanitizeEvidenceText(fields.priority?.name || 'Unspecified', 120),
      createdAt: typeof fields.created === 'string' ? fields.created : null,
      updatedAt,
      url: '/browse/' + key,
      relationship: 'related past work',
      factors: {
        textOverlap: { matchedTerms, count: matchedTerms.length, issueTermCount: issueTerms.length },
        sharedLabels,
        sharedComponents,
        recency
      },
      _terms: [...candidateTokens(candidate)],
      _rank: {
        textOverlap: matchedTerms.length,
        sharedSignals: sharedLabels.length + sharedComponents.length,
        distance: recency.distanceMs === null ? Number.POSITIVE_INFINITY : recency.distanceMs,
        updated: updatedTime === null ? Number.NEGATIVE_INFINITY : updatedTime
      }
    });
  }

  // Weight terms by how distinctive they are within this bounded candidate set.
  // This is a relative ranking signal, not a probability or confidence estimate.
  const documentFrequency = new Map();
  for (const item of ranked) {
    for (const term of item._terms) {
      documentFrequency.set(term, (documentFrequency.get(term) || 0) + 1);
    }
  }
  const documentCount = ranked.length;
  const inverseDocumentFrequency = (term) => (
    Math.log((documentCount + 1) / ((documentFrequency.get(term) || 0) + 1)) + 1
  );
  const queryNorm = Math.sqrt(issueTerms.reduce((sum, term) => {
    const weight = inverseDocumentFrequency(term);
    return sum + weight * weight;
  }, 0));

  for (const item of ranked) {
    const candidateNorm = Math.sqrt(item._terms.reduce((sum, term) => {
      const weight = inverseDocumentFrequency(term);
      return sum + weight * weight;
    }, 0));
    const matchedWeight = item.factors.textOverlap.matchedTerms.reduce((sum, term) => {
      const weight = inverseDocumentFrequency(term);
      return sum + weight * weight;
    }, 0);
    const weightedScore = queryNorm && candidateNorm
      ? matchedWeight / (queryNorm * candidateNorm)
      : 0;
    item.factors.textOverlap.weightedScore = Number(weightedScore.toFixed(4));
    item.factors.textOverlap.weighting = 'inverse-document-frequency';
    item.factors.textOverlap.scoreMeaning = 'Relative ranking signal only; not a probability or confidence estimate.';
    item._rank.weightedOverlap = weightedScore;
  }

  ranked.sort((a, b) => (
    b._rank.weightedOverlap - a._rank.weightedOverlap
    || b._rank.textOverlap - a._rank.textOverlap
    || b._rank.sharedSignals - a._rank.sharedSignals
    || a._rank.distance - b._rank.distance
    || b._rank.updated - a._rank.updated
    || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0)
  ));
  return ranked.slice(0, 10).map(({ _rank, _terms, ...item }) => item);
}

module.exports = { tokenize, escapeJqlString, buildRelatedPastWorkJql, rankRelatedPastWork };
