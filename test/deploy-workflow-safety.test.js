'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const workflow = fs.readFileSync(
  path.join(__dirname, '..', '.github', 'workflows', 'forge-dev-deploy.yml'),
  'utf8'
);

test('connected-site Forge development workflow is validation-only and cannot mutate tenants', () => {
  assert.match(workflow, /name: Forge development workflow safety gate/);
  assert.match(workflow, /validate-disabled-workflow:/);
  assert.match(workflow, /intentionally validation-only/);
  assert.doesNotMatch(workflow, /workflow_dispatch/);
  assert.doesNotMatch(workflow, /secrets\.|contents:\s*write|@forge\/cli@[^\s]+\s+(?:register|deploy|install)\b|--confirm-scopes/);
});

const testSiteWorkflow = fs.readFileSync(
  path.join(__dirname, '..', '.github', 'workflows', 'forge-test-site-deploy.yml'),
  'utf8'
);

test('test-site workflow pins every external GitHub Action to an immutable commit SHA', () => {
  const actionLines = testSiteWorkflow.split('\n').filter((line) => /^\s*uses:\s/.test(line));
  assert.ok(actionLines.length > 0, 'At least one external action must be used');
  for (const line of actionLines) {
    assert.match(line, /uses:\s+[^@\s]+@[a-f0-9]{40}(?:\s|$)/, line);
  }
  assert.doesNotMatch(testSiteWorkflow, /uses:\s+actions\/[^@\s]+@v\d/);
});

test('test-site deployment is restricted to the exact CI-validated PR #60 release candidate', () => {
  assert.match(testSiteWorkflow, /options:\s*\n\s*- release\/codegeist-clean-mainline-2026-12-02/);
  assert.doesNotMatch(testSiteWorkflow, /security\/untrusted-evidence-text-2026-12-01/);
  assert.doesNotMatch(testSiteWorkflow, /codegeist\/(?:rovo-integrated|forge-foundation)/);
  assert.match(testSiteWorkflow, /expected_source="[a-f0-9]{40}"/);
  assert.match(testSiteWorkflow, /app\/b7cbb6a8-de78-4ba8-91fb-48733c1c2157/);
});

test('test-site deployment rejects the connected production tenant and requires two explicit confirmations', () => {
  assert.match(testSiteWorkflow, /PRODUCTION_SITE_DOMAIN: \$\{\{ secrets\.FORGE_PRODUCTION_SITE_DOMAIN \}\}/);
  assert.match(testSiteWorkflow, /ALLOWED_TEST_SITE_DOMAIN: \$\{\{ secrets\.FORGE_TEST_SITE_DOMAIN \}\}/);
  assert.match(testSiteWorkflow, /-n "\$PRODUCTION_SITE_DOMAIN" \&\& -n "\$ALLOWED_TEST_SITE_DOMAIN"/);
  assert.match(testSiteWorkflow, /TARGET_SITE" == "\$PRODUCTION_SITE_DOMAIN"/);
  assert.match(testSiteWorkflow, /TARGET_SITE" == "\$ALLOWED_TEST_SITE_DOMAIN"/);
  assert.doesNotMatch(testSiteWorkflow, /[a-z0-9-]+\.atlassian\.net/);
  assert.match(testSiteWorkflow, /CONFIRM_TEST_SITE_INSTALL" == "true"/);
  assert.match(testSiteWorkflow, /CONFIRM_NOT_PRODUCTION_SITE" == "true"/);
  assert.match(testSiteWorkflow, /TARGET_SITE" =~ \^\[a-z0-9\]/);
});

test('test-site deployment never auto-consents to Forge scopes or targets production', () => {
  assert.doesNotMatch(testSiteWorkflow, /^\s*(?:npx\s+--yes\s+@forge\/cli@[^\s]+\s+)?(?:deploy|install)\b[^\n]*--confirm-scopes/m);
  assert.doesNotMatch(testSiteWorkflow, /-e production/);
  assert.match(testSiteWorkflow, /deploy --non-interactive -e staging/);
  assert.match(testSiteWorkflow, /install --site "\$TARGET_SITE" --product jira --non-interactive -e staging/);
});

test('test-site deployment runs tests and frontend checks before Forge lint and deployment', () => {
  const tests = testSiteWorkflow.indexOf('run: npm test');
  const benchmark = testSiteWorkflow.indexOf('run: npm run evaluate:incidents');
  const syntax = testSiteWorkflow.indexOf('run: npm run lint:syntax');
  const frontend = testSiteWorkflow.indexOf('run: npm run lint:frontend');
  const lint = testSiteWorkflow.indexOf('run: npx --yes @forge/cli@15.1.0 lint');
  const deploy = testSiteWorkflow.lastIndexOf('deploy --non-interactive -e staging');
  assert.ok(tests >= 0 && benchmark > tests && syntax > benchmark && frontend > syntax && lint > frontend && deploy > lint);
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
