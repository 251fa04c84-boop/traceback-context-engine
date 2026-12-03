# Safe Forge staging workflow — Android/Termux operator guide

## Current status

The guarded Forge test-site workflow is proposed in PR #60 and PR #57 remains the separate workflow-only prerequisite. Neither workflow has been dispatched in this work. This guide documents the manual process; it is not authorization to deploy or install.

**Never use the production tenant.** The workflow must target only the separately verified developer/test site whose exact domain is stored in the FORGE_TEST_SITE_DOMAIN GitHub Actions secret.

## Preconditions

Before anyone dispatches the workflow:

1. PR #57 must be separately reviewed and merged into main so the guarded manual workflow is available from the default branch.
2. PR #60 must have exact-head CI passing, including unit tests, incident benchmark, syntax, frontend and Forge CLI lint.
3. The selected PR #60 release branch must still match the pinned application/test/dependency snapshot below. Documentation-only commits are allowed; any changed source, tests, tools, package manifests, Forge manifest or CI workflow requires a new exact-head CI run and pin review.
4. The operator must independently confirm that the target is a separate Atlassian developer/test site, not a customer or production site.
5. The entrant must explicitly approve the staging dispatch. This document does not dispatch it.

## Required GitHub Actions secrets

In repository Settings → Secrets and variables → Actions, verify these repository secrets exist:

- FORGE_EMAIL
- FORGE_API_TOKEN
- FORGE_PRODUCTION_SITE_DOMAIN
- FORGE_TEST_SITE_DOMAIN

The workflow fails closed if either site-domain secret is missing. It also rejects a target that does not exactly equal FORGE_TEST_SITE_DOMAIN or if the configured test and production domains are equal. Never put credentials or site domains in source code, workflow inputs, issues, or chat.

## Exact manual dispatch steps

After the preconditions above are satisfied and explicitly approved:

1. Open GitHub Actions → **Forge test-site deploy**.
2. Choose **Run workflow**.
3. Select branch **release/codegeist-clean-mainline-2026-12-02**.
4. In target_site, enter the exact non-production domain stored in FORGE_TEST_SITE_DOMAIN. Do not include https:// or a path.
5. Set install_mode to **install** only if this app has never been installed on that developer site in Forge staging. Use **upgrade** only if this app is already installed there in Forge staging.
6. Set **confirm_test_site_install** to true only after confirming the target is a separate developer/test site.
7. Set **confirm_not_production_site** to true only after confirming it is not the connected production tenant.
8. Review the inputs and manually start the workflow.
9. Inspect every job and stop if the source pin, secrets, target-site allowlist, explicit confirmations, test suite or Forge lint fails.

Do not add --confirm-scopes. If an administrator approval is required for Teamwork Graph scopes, stop and obtain it explicitly through the test organization administrator. Never change manifest scopes to work around a failed check.

## Immutable source snapshot

The workflow pins the PR #60 source/test/dependency snapshot to:

**40ecd08ea0024d39c8c7a6caf2dfa7cd948cd3b8**

The workflow checks that this exact commit is an ancestor of the selected release branch and rejects changes to src, test, tools, package.json, package-lock.json, manifest.yml or the CI workflow after that snapshot. Documentation-only commits are permitted. The workflow runs npm ci, npm test, npm run evaluate:incidents, npm run lint:syntax, npm run lint:frontend and Forge CLI 15.1.0 lint before the staging deployment step.

The main CI workflow is validation-only and contains no Forge deploy/install/upgrade command. The staging deployment job runs only for workflow_dispatch. Ordinary pull-request and push events execute the safety-validation job and skip deployment. This work has not dispatched the staging workflow.

## After a separately approved test-site install

Record each human-run check in ACCEPTANCE_EVIDENCE.md:

- Jira panel opens on a real test issue and displays the correct issue.
- Jira related-work links remain same-site.
- Teamwork Graph available, empty, partial, unavailable and permission-denied behavior is honest.
- Genuine linked Graph records and source URLs are checked at their origins.
- Related past work returns only records visible to the invoking user.
- Rovo agent discovery, skill selection and action invocation are tested.
- MCP visibility and invocation are tested separately.
- Two users with different permissions cannot see each other's restricted evidence.
- Panel, Rovo and MCP have matching evidence classes, source states, timestamps, caveats and receipt.

A successful deployment or install is not live acceptance. Do not use a sample fixture as a live Graph record. Do not publish a judge link or demo until the same candidate passes these checks.

## Safety boundaries

- No production deployment, installation, upgrade or mutation.
- No app registration or re-registration.
- No Bitbucket scopes and no manifest scope changes.
- No automatic scope consent.
- No Jira writes, rollback, feature-flag change or deployment trigger.
- No deployment is performed by this guide.
