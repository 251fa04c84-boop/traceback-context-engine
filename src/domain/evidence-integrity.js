'use strict';

const { buildInvestigationLeads, normalizeSourceUrl } = require('./investigation');

function buildEvidenceIntegritySections({
  issue = {},
  relatedWorkItems = [],
  teamworkGraph = {},
  investigationLeads
} = {}) {
  const facts = [];
  const hypotheses = [];
  const unknowns = [];
  const verificationSteps = [];
  const seenFacts = new Set();
  const seenUnknowns = new Set();

  function addUnknown(item) {
    if (seenUnknowns.has(item.id)) return;
    seenUnknowns.add(item.id);
    unknowns.push({ ...item, evidenceClass: 'unknown', sourceUrl: '' });
  }

  function addFact({ sourceType, sourceId, statement, url }) {
    const id = sourceType + ':' + sourceId;
    if (seenFacts.has(id)) return;
    seenFacts.add(id);
    const sourceUrl = normalizeSourceUrl(url);
    if (!sourceUrl) {
      addUnknown({
        id,
        sourceType,
        sourceId,
        statement: 'A ' + sourceType + ' record was returned, but no inspectable source URL is available. Verify the record directly before relying on its metadata.'
      });
      return;
    }
    facts.push({
      id,
      sourceType,
      sourceId,
      statement,
      sourceUrl,
      evidenceClass: 'fact'
    });
  }

  if (typeof issue.key === 'string' && /^[A-Z][A-Z0-9_]*-[1-9]\\d{0,9}$/.test(issue.key)) {
    const issueUrl = '/browse/' + issue.key;
    const fields = [
      issue.summary ? 'summary: ' + issue.summary : '',
      issue.status ? 'status: ' + issue.status : '',
      issue.issueType ? 'type: ' + issue.issueType : '',
      issue.priority ? 'priority: ' + issue.priority : ''
    ].filter(Boolean);
    addFact({
      sourceType: 'jiraIssue',
      sourceId: issue.key,
      statement: 'Jira issue ' + issue.key + (fields.length ? ' — ' + fields.join('; ') : ' was retrieved.'),
      url: issueUrl
    });
  }

  for (const item of Array.isArray(relatedWorkItems) ? relatedWorkItems : []) {
    if (!item || typeof item !== 'object' || typeof item.key !== 'string') continue;
    addFact({
      sourceType: 'jiraIssue',
      sourceId: item.key,
      statement: 'Related Jira issue ' + item.key + ' has status ' + String(item.status || 'Unknown')
        + ' through the ' + String(item.relationship || 'linked') + ' relationship.',
      url: item.url || '/browse/' + item.key
    });
  }

  const graphCollections = [
    ['goal', Array.isArray(teamworkGraph.goals) ? teamworkGraph.goals : []],
    ['deployment', Array.isArray(teamworkGraph.deployments) ? teamworkGraph.deployments : []],
    ['pullRequest', Array.isArray(teamworkGraph.pullRequests) ? teamworkGraph.pullRequests : []]
  ];
  for (const [sourceType, records] of graphCollections) {
    for (const record of records) {
      if (!record || typeof record !== 'object') continue;
      const sourceId = String(record.id || record.key || record.displayId || record.title || record.name || '');
      if (!sourceId) continue;
      const label = String(record.name || record.title || record.displayName || record.key || sourceId);
      const state = record.state || record.status;
      const statement = sourceType === 'deployment'
        ? 'Linked deployment "' + label + '" reports state ' + String(state || 'UNKNOWN') + '.'
        : sourceType === 'pullRequest'
          ? 'Linked pull request "' + label + '" reports status ' + String(state || 'UNKNOWN') + '.'
          : 'Linked goal "' + label + '" is present in Teamwork Graph' + (typeof record.archived === 'boolean' ? ' (archived: ' + record.archived + ')' : '') + '.';
      addFact({ sourceType, sourceId, statement, url: record.url });
    }
  }

  const leads = Array.isArray(investigationLeads)
    ? investigationLeads
    : buildInvestigationLeads({ issue, relatedWorkItems, teamworkGraph });

  for (const lead of leads) {
    if (!lead || typeof lead !== 'object') continue;
    const sourceUrl = normalizeSourceUrl(lead.url);
    if (lead.sourceType !== 'availability' && sourceUrl) {
      hypotheses.push({
        id: lead.id,
        sourceType: lead.sourceType,
        sourceId: lead.sourceId,
        title: lead.title,
        statement: lead.rationale,
        sourceUrl,
        evidenceClass: 'hypothesis'
      });
    } else if (lead.sourceType !== 'availability') {
      addUnknown({
        id: lead.id,
        sourceType: lead.sourceType,
        sourceId: lead.sourceId,
        statement: lead.rationale
      });
    }
    verificationSteps.push({
      id: lead.id,
      title: lead.title,
      detail: lead.rationale,
      sourceUrl,
      evidenceClass: sourceUrl ? 'hypothesis' : 'unknown'
    });
  }

  const status = String(teamworkGraph.status || 'unavailable').toLowerCase();
  const truncated = Array.isArray(teamworkGraph.truncatedCategories)
    ? teamworkGraph.truncatedCategories.filter((category) => ['goals', 'deployments', 'pullRequests'].includes(category))
    : [];
  if (status !== 'available' || truncated.length > 0) {
    addUnknown({
      id: 'teamwork-graph:coverage',
      sourceType: 'teamworkGraph',
      sourceId: 'coverage',
      statement: teamworkGraph.warning || (
        truncated.length
          ? 'Teamwork Graph pagination is incomplete; additional linked records may exist.'
          : 'Teamwork Graph evidence is ' + status + '. The available records do not establish complete coverage.'
      )
    });
  }

  return { facts, hypotheses, unknowns, verificationSteps };
}

module.exports = { buildEvidenceIntegritySections };
