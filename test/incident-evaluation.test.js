'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const scenarios = require('./fixtures/incident-evaluation.v1.json').scenarios;
const { buildInvestigationLeads } = require('../src/domain/investigation');
const { evaluate } = require('../tools/incident-benchmark-lib');


test('versioned incident fixtures match labelled lead identities and priorities', () => {
  for (const scenario of scenarios) {
    const actual = buildInvestigationLeads(scenario.input).map(({ id, priority }) => ({ id, priority }));
    assert.deepEqual(actual, scenario.expected, scenario.id);
  }
});

test('every emitted investigation lead includes a verification step and falsifier', () => {
  for (const scenario of scenarios) {
    const leads = buildInvestigationLeads(scenario.input);
    for (const lead of leads) {
      assert.ok(lead.rationale, scenario.id + ': missing rationale');
      assert.ok(lead.verificationStep, scenario.id + ': missing verification step');
      assert.ok(lead.falsifier, scenario.id + ': missing falsifier');
      if (['deployment', 'pullRequest'].includes(lead.sourceType)) {
        assert.match(lead.rationale, /does not establish|not proof|not independent proof/i, scenario.id + ': causal boundary missing');
      }
    }
  }
});

test('deployment and open-PR priority decays when source records are stale', () => {
  const staleDeployment = buildInvestigationLeads(scenarios.find((item) => item.id === 'failed-prod-stale').input)[0];
  const stalePullRequest = buildInvestigationLeads(scenarios.find((item) => item.id === 'open-pr-stale').input)[0];
  assert.equal(staleDeployment.priority, 'low');
  assert.equal(stalePullRequest.priority, 'low');
  const unknownTiming = buildInvestigationLeads(scenarios.find((item) => item.id === 'unknown-deployment-time').input)[0];
  assert.equal(unknownTiming.priority, 'medium');
  assert.match(unknownTiming.rationale, /timing relative to issue creation is unknown/i);
  assert.match(unknownTiming.rationale, /not elevated to high priority/i);

  const afterIncident = buildInvestigationLeads(scenarios.find((item) => item.id === 'failed-prod-after-incident').input)[0];
  assert.equal(afterIncident.priority, 'medium');
  assert.match(afterIncident.rationale, /recorded after issue creation/i);
  assert.match(afterIncident.rationale, /response or follow-up event/i);

  const staleAfterIncident = buildInvestigationLeads(scenarios.find((item) => item.id === 'failed-prod-after-incident-stale').input)[0];
  assert.equal(staleAfterIncident.priority, 'low');
});

test('open PRs updated within seven days keep medium priority and an accurate age explanation', () => {
  const lead = buildInvestigationLeads(scenarios.find((item) => item.id === 'open-pr-within-seven-days').input)[0];
  assert.equal(lead.priority, 'medium');
  assert.match(lead.rationale, /updated within seven days/i);
});

test('benchmark reports micro and per-source metrics plus priority mismatches', () => {
  const result = evaluate();
  assert.equal(result.scenarioCount, 18);
  assert.equal(result.falsePositives, 0);
  assert.equal(result.falseNegatives, 0);
  assert.equal(result.priorityMismatches, 0);
  assert.equal(result.precision, 1);
  assert.equal(result.recall, 1);
  assert.ok(result.bySourceType.deployment);
  assert.ok(result.bySourceType.pullRequest);
  assert.ok(result.details.some((scenario) => scenario.id === 'graph-unavailable'));
  assert.equal(result.details.find((scenario) => scenario.id === 'graph-unavailable').priorityMismatches, 0);
});

module.exports = { evaluate };


test('benchmark CLI exposes per-scenario expected and actual leads', () => {
  const output = execFileSync(process.execPath, ['tools/evaluate-incident-benchmark.js'], {
    encoding: 'utf8'
  });
  const summary = JSON.parse(output);
  assert.equal(summary.version, '1.1.0');
  assert.equal(summary.scenarios.length, scenarios.length);
  const graphUnavailable = summary.scenarios.find((scenario) => scenario.id === 'graph-unavailable');
  assert.ok(graphUnavailable);
  assert.ok(Array.isArray(graphUnavailable.expected));
  assert.ok(Array.isArray(graphUnavailable.actual));
  assert.equal(typeof graphUnavailable.priorityMismatches, 'number');
  assert.equal(graphUnavailable.priorityMismatches, 0);
});
