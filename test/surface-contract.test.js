'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { buildInvestigationResult } = require('../src/domain/investigation-result');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n');

test('Jira panel and Rovo action call the same shared investigation result builder', () => {
  const index = read('src/index.js');
  const resolver = read('src/domain/jira-investigation-resolver.js');
  const rovo = read('src/domain/rovo-investigation-action.js');
  assert.match(index, /require\('\.\/domain\/jira-investigation-resolver'\)/);
  assert.match(resolver, /require\('\.\/investigation-result'\)/);
  assert.match(rovo, /require\('\.\/investigation-result'\)/);
  assert.match(resolver, /return buildInvestigationResult\(/);
  assert.match(rovo, /return buildInvestigationResult\(/);
  assert.match(resolver, /api\.asUser\(\)\.requestJira/);
  assert.match(rovo, /api\.asUser\(\)\.requestJira/);
});

test('shared builder returns identical evidence classes, source states and receipt for every surface', () => {
  const issue = {
    key: 'SAMPLE-42',
    summary: 'Payment retry investigation',
    description: 'Synthetic test issue',
    issueType: 'Bug',
    status: 'In Progress',
    priority: 'High',
    created: '2026-12-01T10:00:00Z',
    relatedWorkItems: [{ key: 'SAMPLE-41', summary: 'Queue retry', status: 'Open', issueType: 'Task', priority: 'Medium', relationship: 'blocks', url: '/browse/SAMPLE-41' }]
  };
  const teamworkGraph = {
    source: 'Atlassian Teamwork Graph',
    status: 'partial',
    warning: 'One category could not be loaded.',
    truncatedCategories: [],
    goals: [{ id: 'goal-1', name: 'Checkout reliability', url: 'https://example.test/goals/1', archived: false }],
    deployments: [{ id: 'dep-1', title: 'Production rollout', state: 'FAILED', environment: 'Production', environmentType: 'PRODUCTION', provider: 'Example', url: 'https://example.test/deployments/1', createdAt: '2026-12-01T09:30:00Z' }],
    pullRequests: [{ id: 'pr-1', title: 'Retry payment', status: 'MERGED', provider: 'Example', url: 'https://example.test/pull/1', updatedAt: '2026-12-01T09:45:00Z' }]
  };
  const changelog = { status: 'partial', histories: [{ id: 'history-1', created: '2026-12-01T11:00:00Z', items: [{ field: 'status', from: 'Open', to: 'In Progress' }] }], total: 2, truncated: true };
  const first = buildInvestigationResult({ issue, teamworkGraph, changelog, capturedAt: '2026-12-02T00:00:00Z' });
  const second = buildInvestigationResult({ issue, teamworkGraph, changelog, capturedAt: '2026-12-02T00:00:00Z' });
  assert.deepEqual(first.evidenceTimeline.coverage, second.evidenceTimeline.coverage);
  assert.deepEqual(first.evidenceReceipt.sourceStates, second.evidenceReceipt.sourceStates);
  assert.deepEqual(first.evidenceReceipt, second.evidenceReceipt);
  assert.deepEqual(first.investigationLeads, second.investigationLeads);
  assert.equal(first.teamworkGraph.status, 'partial');
  assert.equal(first.evidenceReceipt.sourceStates.jiraChangelog, 'partial');
  assert.equal(first.evidenceTimeline.coverage.jiraChangelog.untimedRecords, 0);
  assert.equal(first.evidenceTimeline.coverage.jiraChangelog.unobservedRecords, 1);
  assert.match(first.evidenceBoundary, /not proof of causation/);
});

test('every rovo:mcp tool is backed by a GET action and every manifest handler exists', () => {
  const manifest = read('manifest.yml');
  const index = read('src/index.js');
  const mcpSection = manifest.split('  rovo:mcp:')[1]?.split('  action:')[0] || '';
  const toolsSection = mcpSection.split('      tools:')[1] || '';
  const toolKeys = [...toolsSection.matchAll(/^        - ([a-z0-9-]+)$/gm)].map((match) => match[1]);
  assert.ok(toolKeys.length > 0, 'manifest must declare at least one MCP tool');

  const actionStart = manifest.search(/^  action:$/m);
  const functionStart = manifest.search(/^  function:$/m);
  const actionSection = actionStart >= 0 && functionStart > actionStart
    ? manifest.slice(actionStart, functionStart)
    : '';
  for (const key of toolKeys) {
    const start = actionSection.indexOf('    - key: ' + key);
    assert.ok(start >= 0, 'MCP tool has a matching action: ' + key);
    const next = actionSection.indexOf('    - key:', start + 1);
    const action = actionSection.slice(start, next < 0 ? actionSection.length : next);
    assert.match(action, /actionVerb:\s*GET/, 'MCP action must be read-only: ' + key);
  }

  // Match the top-level YAML key exactly; an action's nested "function:" field
  // must not be mistaken for the manifest's top-level function module.
  const functionModuleStart = manifest.search(/^  function:$/m);
  const resourcesStart = manifest.search(/^resources:$/m);
  const functionSection = functionModuleStart >= 0 && resourcesStart > functionModuleStart
    ? manifest.slice(functionModuleStart, resourcesStart)
    : '';
  const handlers = [...functionSection.matchAll(/^      handler: ([a-zA-Z0-9_.]+)$/gm)].map((match) => match[1]);
  assert.ok(handlers.length > 0, 'manifest must declare functions');
  for (const handler of handlers) {
    const [moduleName, exportName] = handler.split('.');
    assert.equal(moduleName, 'index', 'handler module must be index.js');
    if (exportName === 'handler') {
      assert.match(index, /exports\.handler\s*=/, 'resolver handler export must exist');
    } else {
      assert.match(index, new RegExp('exports\\.' + exportName + '\\s*='), 'manifest handler export must exist: ' + handler);
    }
  }
  assert.match(index, /exports\.getTracebackInvestigation\s*=/);
});


test('Rovo skill metadata, packaged playbook and agent attachment stay synchronized', () => {
  const manifest = read('manifest.yml');
  const skill = read('skills/incident-investigation-playbook/SKILL.md');
  assert.match(manifest, /rovo:\n    tag: tracebk/);
  assert.match(manifest, /rovo:skill:\n    - key: incident-investigation-playbook/);
  assert.match(manifest, /source:\n        dir: skills\/incident-investigation-playbook/);
  assert.match(manifest, /skills:\n        - incident-investigation-playbook/);
  assert.match(manifest, /conversationStarters:/);
  assert.match(skill, /name: incident-investigation-playbook/);
  assert.match(skill, /allowed-tools: get-traceback-investigation/);
  assert.match(skill, /falsifier/i);
  assert.match(skill, /not proof of causation/i);
  assert.match(read('docs/ROVO_AGENT.md'), /incident-investigation-playbook/);
});


test('related past work retrieval is wired into both user-scoped surfaces', () => {
  const resolver = read('src/domain/jira-investigation-resolver.js');
  const rovo = read('src/domain/rovo-investigation-action.js');
  const service = read('src/services/related-past-work.js');
  assert.match(resolver, /fetchRelatedPastWork\(api, route, normalizedIssue\)/);
  assert.match(rovo, /fetchRelatedPastWork\(api, route, normalizedIssue\)/);
  assert.match(service, /apiClient\.asUser\(\)\.requestJira/);
  assert.doesNotMatch(service, /\.asApp\(\)/);
});


test('live Jira panel exports only the canonical snapshot and receipt for offline verification', () => {
  const frontend = read('src/frontend/index.jsx');
  assert.ok(frontend.includes('FileCard'));
  assert.ok(frontend.includes('fileType="application/json"'));
  assert.ok(frontend.includes('schemaVersion: 1'));
  assert.ok(frontend.includes('evidenceSnapshot: displayedIncident.evidenceSnapshot'));
  assert.ok(frontend.includes('evidenceReceipt: displayedIncident.evidenceReceipt'));
  assert.ok(frontend.includes('Evidence snapshot unavailable; export is disabled.'));
  assert.doesNotMatch(frontend, /JSON\.stringify\(displayedIncident, null, 2\)/);
  assert.ok(frontend.includes('new Blob'));
  assert.ok(frontend.includes('{!sampleCase ?'));
});

test('Jira panel exposes distinct untimed, unobserved and truncated source coverage', () => {
  const frontend = read('src/frontend/index.jsx');
  assert.match(frontend, /Source coverage:/);
  assert.match(frontend, /value\.untimedRecords/);
  assert.match(frontend, /value\.unobservedRecords/);
  assert.match(frontend, /value\.truncated/);
});
