'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { SAMPLE_BANNER, buildSampleInputs, buildSampleIncident } = require('../src/domain/sample-incident');
const { buildInvestigationResult } = require('../src/domain/investigation-result');

const root = path.join(__dirname, '..');

test('partial Graph sample includes linked Jira work, a goal, deployment and pull request', () => {
  const sample = buildSampleIncident('partial');
  assert.equal(sample.isSample, true);
  assert.equal(sample.teamworkGraph.status, 'partial');
  assert.equal(sample.teamworkGraph.goals.length, 1);
  assert.equal(sample.teamworkGraph.deployments.length, 1);
  assert.equal(sample.teamworkGraph.pullRequests.length, 1);
  assert.equal(sample.relatedWorkItems.length, 2);
  assert.equal(sample.evidenceReceipt.sourceStates.teamworkGraph, 'partial');
});

test('permission-denied sample preserves unavailable Graph state without inventing records', () => {
  const sample = buildSampleIncident('permission-denied');
  assert.equal(sample.teamworkGraph.status, 'unavailable');
  assert.deepEqual(sample.teamworkGraph.goals, []);
  assert.deepEqual(sample.teamworkGraph.deployments, []);
  assert.deepEqual(sample.teamworkGraph.pullRequests, []);
  assert.match(sample.sampleNote, /does not test your account permissions/i);
  assert.equal(sample.evidenceReceipt.sourceStates.teamworkGraph, 'unavailable');
});

test('sample and live pipeline expose the same normalized investigation result shape', () => {
  const sample = buildSampleIncident('partial');
  const liveShape = buildInvestigationResult(buildSampleInputs('partial'));
  const sampleShape = { ...sample };
  delete sampleShape.isSample;
  delete sampleShape.sampleCase;
  delete sampleShape.sampleBanner;
  delete sampleShape.sampleNote;
  assert.deepEqual(Object.keys(sampleShape).sort(), Object.keys(liveShape).sort());
  assert.deepEqual(sampleShape.evidenceReceipt, liveShape.evidenceReceipt);
  assert.deepEqual(sampleShape.evidenceTimeline, liveShape.evidenceTimeline);
  assert.deepEqual(sampleShape.investigationLeads, liveShape.investigationLeads);
});

test('sample banner is always returned and rendered for every sample mode', () => {
  for (const mode of ['partial', 'permission-denied']) {
    const sample = buildSampleIncident(mode);
    assert.equal(sample.sampleBanner, SAMPLE_BANNER);
  }
  const frontend = fs.readFileSync(path.join(root, 'src/frontend/index.jsx'), 'utf8');
  assert.match(frontend, /\{sampleCase \? \(/);
  assert.match(frontend, /<Text>\{displayedIncident\.sampleBanner\}<\/Text>/);
});

test('sample mode is a local fixture and does not invoke the live resolver', () => {
  const sampleSource = fs.readFileSync(path.join(root, 'src/domain/sample-incident-fixture.js'), 'utf8');
  assert.doesNotMatch(sampleSource, /@forge\/bridge|\binvoke\s*\(/);
  assert.match(sampleSource, /SAMPLE, not your site/);
  const frontend = fs.readFileSync(path.join(root, 'src/frontend/index.jsx'), 'utf8');
  assert.match(frontend, /sample-incident-fixture/);
  assert.doesNotMatch(frontend, /sample-incident['\"];?/);
});

test('unknown sample modes fail closed', () => {
  assert.throws(() => buildSampleIncident('anything-else'), /Unknown TraceBack sample case/);
});
