'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const workflow = fs.readFileSync(
  path.join(__dirname, '..', '.github', 'workflows', 'forge-dev-deploy.yml'),
  'utf8'
);

test('connected-site Forge development workflow is validation-only', () => {
  assert.match(workflow, /name: Forge development workflow safety gate/);
  assert.match(workflow, /validate-disabled-workflow:/);
  assert.match(workflow, /intentionally validation-only/);
  assert.doesNotMatch(workflow, /workflow_dispatch/);
  assert.doesNotMatch(workflow, /secrets\.|FORGE_API_TOKEN|@forge\/cli@[^\s]+\s+(?:register|deploy|install)|--confirm-scopes/);
  assert.match(workflow, /contents: read/);
});

const testSiteWorkflow = fs.readFileSync(
  path.join(__dirname, '..', '.github', 'workflows', 'forge-test-site-deploy.yml'),
  'utf8'
);

test('test-site deployment is pinned to the exact CI-validated application snapshot', () => {
  const sha = 'ff630a40bcf884c3e1085549ef48298191c4e9d4';
  assert.match(testSiteWorkflow, /actions\/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1/);
  assert.match(testSiteWorkflow, /actions\/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1/);
  assert.match(testSiteWorkflow, /package-manager-cache: false/);
  assert.match(testSiteWorkflow, new RegExp('PR94-CI-validated-' + sha));
  assert.match(testSiteWorkflow, new RegExp('expected_source="' + sha + '"'));
  assert.match(testSiteWorkflow, new RegExp('ref: ' + sha));
  assert.doesNotMatch(testSiteWorkflow, /uses: actions\/(?:checkout|setup-node)@v\d/);
});

test('test-site deployment rejects unapproved snapshots and keeps the existing Forge app ID', () => {
  assert.match(testSiteWorkflow, /Only the exact CI-validated PR #94 application snapshot is selectable/);
  assert.match(testSiteWorkflow, /app\/b7cbb6a8-de78-4ba8-91fb-48733c1c2157/);
  const forgeCommands = testSiteWorkflow.split(String.fromCharCode(10)).filter((line) => line.includes('npx --yes @forge/cli@15.1.0') && (line.includes(' deploy') || line.includes(' install')));
  assert.ok(forgeCommands.length >= 3);
  assert.ok(forgeCommands.every((line) => !line.includes('--confirm-scopes')));
});

test('test-site deployment enforces allowlisted non-production site and explicit confirmations', () => {
  assert.match(testSiteWorkflow, /PRODUCTION_SITE_DOMAIN: \$\{\{ secrets\.FORGE_PRODUCTION_SITE_DOMAIN \}\}/);
  assert.match(testSiteWorkflow, /ALLOWED_TEST_SITE_DOMAIN: \$\{\{ secrets\.FORGE_TEST_SITE_DOMAIN \}\}/);
  assert.match(testSiteWorkflow, /\[\[ "\$ALLOWED_TEST_SITE_DOMAIN" != "\$PRODUCTION_SITE_DOMAIN" \]\]/);
  assert.match(testSiteWorkflow, /\[\[ "\$TARGET_SITE" == "\$ALLOWED_TEST_SITE_DOMAIN" \]\]/);
  assert.match(testSiteWorkflow, /\[\[ "\$TARGET_SITE" != "\$PRODUCTION_SITE_DOMAIN" \]\]/);
  assert.match(testSiteWorkflow, /CONFIRM_TEST_SITE_INSTALL" == "true"/);
  assert.match(testSiteWorkflow, /CONFIRM_NOT_PRODUCTION_SITE" == "true"/);
  assert.match(testSiteWorkflow, /TARGET_SITE" =~ \^\[a-z0-9\]/);
  assert.doesNotMatch(testSiteWorkflow, /traceback-testing\.atlassian\.net|251fa04c84\.atlassian\.net/);
});

test('test-site deployment is staging-only and cannot run from a pull-request event', () => {
  assert.match(testSiteWorkflow, /if: github\.event_name == 'workflow_dispatch' && github\.ref == 'refs\/heads\/main'/);
  assert.match(testSiteWorkflow, /needs: \[validate-workflow, unit-tests\]/);
  assert.doesNotMatch(testSiteWorkflow, /-e production/);
  assert.match(testSiteWorkflow, /deploy --non-interactive -e staging/);
  assert.match(testSiteWorkflow, /install --site "\$TARGET_SITE" --product jira --non-interactive -e staging/);
});

test('test-site workflow validates tests, benchmark, syntax, frontend and audit before deploy job', () => {
  const newline = String.fromCharCode(10);
  const unitStart = testSiteWorkflow.indexOf(newline + '  unit-tests:');
  const deployStart = testSiteWorkflow.indexOf(newline + '  deploy-to-test-site:', unitStart);
  assert.ok(unitStart >= 0 && deployStart > unitStart);
  const unitTests = testSiteWorkflow.slice(unitStart, deployStart);
  const tests = unitTests.indexOf('run: npm test');
  const benchmark = unitTests.indexOf('run: npm run evaluate:incidents');
  const syntax = unitTests.indexOf('run: npm run lint:syntax');
  const frontend = unitTests.indexOf('run: npm run lint:frontend');
  const audit = unitTests.indexOf('run: npm audit --audit-level=moderate');
  assert.ok(tests >= 0 && benchmark > tests && syntax > benchmark && frontend > syntax && audit > frontend);
});

const ciWorkflow = fs.readFileSync(
  path.join(__dirname, '..', '.github', 'workflows', 'ci.yml'),
  'utf8'
);

test('continuous integration is validation-only and cannot deploy or install Forge apps', () => {
  assert.doesNotMatch(ciWorkflow, /@forge\/cli@[^\s]+\s+deploy\b/i);
  assert.doesNotMatch(ciWorkflow, /@forge\/cli@[^\s]+\s+install\b/i);
  assert.doesNotMatch(ciWorkflow, /forge(?:\s+cli)?\s+install\s+--site/i);
  assert.doesNotMatch(ciWorkflow, /--upgrade\s+all/i);
  assert.doesNotMatch(ciWorkflow, /Detect app changes for development deployment/);
});
