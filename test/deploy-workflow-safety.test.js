'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const workflow = fs.readFileSync(
  path.join(__dirname, '..', '.github', 'workflows', 'forge-dev-deploy.yml'),
  'utf8'
);

test('legacy Forge development deployment workflow is retired and validation-only', () => {
  assert.match(workflow, /Retired Forge development deployment workflow/);
  assert.match(workflow, /validate-retirement:/);
  assert.doesNotMatch(workflow, /workflow_dispatch/);
  assert.doesNotMatch(workflow, /FORGE_API_TOKEN|forge\\s+(?:install|deploy)|--confirm-scopes/);
});

const testSiteWorkflow = fs.readFileSync(
  path.join(__dirname, '..', '.github', 'workflows', 'forge-test-site-deploy.yml'),
  'utf8'
);

test('test-site deployment is pinned to immutable GitHub Actions releases', () => {
  assert.match(testSiteWorkflow, /actions\/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1/);
  assert.match(testSiteWorkflow, /actions\/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1/);
  assert.match(testSiteWorkflow, /package-manager-cache: false/);
  assert.doesNotMatch(testSiteWorkflow, /uses: actions\/(?:checkout|setup-node)@v\d/);
});

test('test-site deployment is restricted to the exact CI-validated PR #60 release candidate', () => {
  assert.match(testSiteWorkflow, /options:\s*\n\s*- release\/codegeist-clean-mainline-2026-12-02/);
  assert.doesNotMatch(testSiteWorkflow, /security\/untrusted-evidence-text-2026-12-01/);
  assert.doesNotMatch(testSiteWorkflow, /codegeist\/(?:rovo-integrated|forge-foundation)/);
  assert.match(testSiteWorkflow, /expected_source="6951799d78a8b353af4546ba4da94d9f7a50974d"/);
  assert.match(testSiteWorkflow, /app\/b7cbb6a8-de78-4ba8-91fb-48733c1c2157/);
});

test('test-site deployment rejects the connected production tenant and requires two explicit confirmations', () => {
  assert.match(testSiteWorkflow, /PRODUCTION_SITE_DOMAIN: \$\{\{ secrets\.FORGE_PRODUCTION_SITE_DOMAIN \}\}/);
  assert.match(testSiteWorkflow, /ALLOWED_TEST_SITE_DOMAIN: \$\{\{ secrets\.FORGE_TEST_SITE_DOMAIN \}\}/);
  assert.match(testSiteWorkflow, /-z "\$PRODUCTION_SITE_DOMAIN" \|\| -z "\$ALLOWED_TEST_SITE_DOMAIN"/);
  assert.match(testSiteWorkflow, /-z \\"\\$PRODUCTION_SITE_DOMAIN\\" \\|\\| -z \\"\\$ALLOWED_TEST_SITE_DOMAIN\\"/);
  assert.match(testSiteWorkflow, /TARGET_SITE" == "\$PRODUCTION_SITE_DOMAIN"/);
  assert.match(testSiteWorkflow, /TARGET_SITE" != "\$ALLOWED_TEST_SITE_DOMAIN"/);
  assert.doesNotMatch(testSiteWorkflow, /[a-z0-9-]+\.atlassian\.net/);
  assert.match(testSiteWorkflow, /CONFIRM_TEST_SITE_INSTALL" != "true"/);
  assert.match(testSiteWorkflow, /CONFIRM_NOT_PRODUCTION_SITE" != "true"/);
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

test('CI may deploy the Forge development environment but never installs or upgrades a site', () => {
  assert.match(ciWorkflow, /deploy --non-interactive -e development/);
  assert.doesNotMatch(ciWorkflow, /npx\s+--yes\s+@forge\/cli@[^\s]+\s+install\b/i);
  assert.doesNotMatch(ciWorkflow, /forge(?:\s+cli)?\s+install\s+--site/i);
  assert.doesNotMatch(ciWorkflow, /--upgrade\s+all/i);
});

test('CI deployment step is explicitly documented as site-install-free', () => {
  assert.match(ciWorkflow, /Deploy development environment without installing or upgrading any site/);
  assert.match(ciWorkflow, /Detect app changes for development deployment only/);
});
