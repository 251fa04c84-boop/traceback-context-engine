'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const staging = read('.github/workflows/forge-test-site-deploy.yml');
const development = read('.github/workflows/forge-dev-deploy.yml');
const ci = read('.github/workflows/ci.yml');
const guide = read('docs/DEPLOY_TO_TEST_SITE_ANDROID.md');

test('staging deployment is manual and requires explicit confirmation', () => {
  assert.match(staging, /if: github\.event_name == 'workflow_dispatch'/);
  assert.match(staging, /confirm_staging_deploy:/);
  assert.match(staging, /CONFIRM_STAGING_DEPLOY" != "true"/);
  assert.match(staging, /default: false/);
});

test('staging deployment checks out only the reviewed candidate branch', () => {
  assert.match(staging, /feature\/rovo-discovery-metadata-2026-11-29/);
  assert.doesNotMatch(staging, /codegeist\/forge-foundation|codegeist\/rovo-integrated/);
});

test('staging workflow deploys only to Forge staging and never installs a site', () => {
  assert.match(staging, /deploy --non-interactive -e staging/);
  assert.match(staging, /no Jira or Confluence site was installed or upgraded/i);
  assert.doesNotMatch(staging, /npx\s+--yes\s+@forge\/cli@[^\s]+\s+install\b/i);
  assert.doesNotMatch(staging, /--site\b|--upgrade\b|--confirm-scopes\b/);
  assert.doesNotMatch(staging, /-e production|--environment\s+production/);
  assert.doesNotMatch(staging, /TARGET_SITE|INSTALL_MODE|CONFIRM_TEST_SITE_INSTALL/);
});

test('staging workflow pins GitHub Actions and disables package-manager caching', () => {
  assert.match(staging, /actions\/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1/);
  assert.match(staging, /actions\/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1/);
  assert.match(staging, /package-manager-cache: false/);
  assert.doesNotMatch(staging, /uses: actions\/(?:checkout|setup-node)@v\d/);
});

test('development and CI workflows cannot install or upgrade Jira sites', () => {
  for (const [name, source] of [['development', development], ['CI', ci]]) {
    assert.doesNotMatch(source, /npx\s+--yes\s+@forge\/cli@[^\s]+\s+install\b/i, name);
    assert.doesNotMatch(source, /--site\s|--upgrade\s+all|--confirm-scopes/, name);
  }
  assert.match(development, /deploy --non-interactive -e development/);
  assert.match(ci, /Deploy development environment without installing or upgrading any site/);
});

test('staging guide accurately documents deploy-only behavior and live acceptance prerequisites', () => {
  assert.match(guide, /deploy-only/i);
  assert.match(guide, /cannot install or upgrade the app on any Jira or Confluence site/i);
  assert.match(guide, /already-existing staging installation/i);
  assert.match(guide, /two approved staging test accounts/i);
  assert.match(guide, /does not prove that the Forge app/i);
});
