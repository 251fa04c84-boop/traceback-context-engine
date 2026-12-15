## Updated staging workflow policy — 15 December 2026

A proposed staging-only risk-acceptance path is being reviewed in [PR #85](https://github.com/251fa04c84-boop/traceback-context-engine/pull/85). It does **not** change the strict application CI/merge gate.

For the exact already-allowlisted full Custom UI source snapshot `10b6eae52fad2e845b62bbdd2ccc8600e6991653`, the workflow will require an additional manual boolean acknowledgement (default false). If acknowledged, it accepts only the exact reviewed dependency state:
- `glob@14.0.6` against `@forge/manifest` declared `^13.0.0` (unsupported cross-major contract; not vendor-cleared).
- Six moderate npm audit package entries: `@forge/bridge`, `@forge/manifest`, `cheerio`, `cheerio-select`, `css-select`, and `css-what`.
- Exactly three css-what advisories: GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942, GHSA-9j36-46c5-8qff.
- Any high/critical finding, any additional package/advisory, changed package versions or changed dependency contract fails closed.

This is a narrowly scoped exception for a manually authorized isolated Forge staging install only. It does not clear or suppress the advisories, establish compatibility, authorize production deployment, permit merging, or change the main PR CI gate. The workflow still requires exact source SHA, target-site allowlist, both non-production confirmations, and Forge staging environment. No `--confirm-scopes` is used.

**Current state:** PR #85 is not yet approved or merged. No deployment or installation has been dispatched. The user must explicitly confirm the risk acknowledgement and test-site target before any staging run.

# Deploy TraceBack to a separate free Atlassian test site from Android

## Current status — 10 December 2026

**Do not dispatch a staging deployment yet.** The repaired staging workflow is currently on draft PR #72, not on the default `main` branch. PR #72's workflow-validation CI passed, but its deployment job was skipped. The repository's protected-main/ruleset enforcement and a dedicated developer site have not been verified. Keep all deployment and installation steps below on hold until those prerequisites are independently confirmed and explicitly authorized.

- Draft workflow PR: https://github.com/251fa04c84-boop/traceback-context-engine/pull/72
- Workflow security issue: https://github.com/251fa04c84-boop/traceback-context-engine/issues/73
- Latest workflow validation run: https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/48540769159

## Why an isolated site is required

The connected Jira site is a production tenant and is explicitly excluded from staging acceptance. Do not use `251fa04c84.atlassian.net` or `traceback-testing.atlassian.net` as a test target. Use a separate, disposable Atlassian developer site containing no customer or personal production data.

Atlassian developer-site information:
- https://go.atlassian.com/cloud-dev
- https://community.atlassian.com/learning/lesson/set-up-your-local-forge-development-environment

## 1. Create and verify a separate developer site

When ready to prepare the environment:

1. Open https://go.atlassian.com/cloud-dev on your phone.
2. Sign in with the Atlassian account that owns the registered TraceBack Forge app.
3. Create a new developer site; do not reuse either excluded production tenant.
4. Include Jira Software and complete the setup.
5. Record the new site domain and verify its owner, non-production purpose, and availability.
6. Do not share an API token, password, or other secret in chat or in the repository.

Creating the site does not authorize an app deployment or installation.

## 2. Verify the trusted workflow before any dispatch

The repaired workflow is currently proposed in draft PR #72. It accepts only these application-source branches:

- `release/codegeist-clean-mainline-2026-12-02` — pinned source snapshot `65698605a17a16ed4c450f0c84bbb4bb01317a49`.
- `work/restore-full-ui-2026-12-09` — pinned source snapshot `10b6eae52fad2e845b62bbdd2ccc8600e6991653`.

The old branch names `codegeist/rovo-investigator` and `codegeist/forge-foundation` are not valid inputs for this workflow.

Before dispatch is considered, all of the following must be true:

- PR #72 has been independently reviewed and the workflow is present on the default `main` branch through an explicitly authorized change.
- Main-branch protection or an appropriate ruleset is active and verified.
- GitHub Actions secrets `FORGE_EMAIL`, `FORGE_API_TOKEN`, `FORGE_PRODUCTION_SITE_DOMAIN`, and `FORGE_TEST_SITE_DOMAIN` are configured correctly.
- The test-site secret exactly matches the separately verified developer site and differs from the production-site secret.
- The selected source branch resolves to the exact pinned, CI-reviewed commit; the workflow rejects descendants and any other commit.
- The site owner has explicitly authorized the staging deploy/install operation.

The workflow must be dispatched **from `main`**. The application branch is selected only in the `source_branch` input, and the workflow checks out the exact pinned commit rather than trusting a moving branch head. Do not select a candidate branch as the workflow ref. Never bypass a failed validation or use a production site. Forge credentials are scoped to the deploy and install steps, not the job-wide environment.

## 3. Deployment and installation boundary

If and only if the prerequisites above are met and explicit authorization is granted, the operator may use GitHub Actions → **Forge test-site deploy**. Enter the exact verified developer-site domain, select the appropriate pinned source branch, and choose `install` only for a first installation or `upgrade` only for an existing staging installation.

Both non-production confirmation inputs must be true. Stop immediately if the workflow rejects the target, credentials, source snapshot, or confirmations. Do not add `--confirm-scopes`, register/re-register the app, or use any production environment.

The workflow uses existing Forge credentials and targets the Forge `staging` environment. It does not create the Atlassian developer site or grant administrator consent.

## 4. Teamwork Graph permissions and live acceptance

The manifest's read-only Graph scopes are:

- `read:graph:issue:jira`
- `read:graph:goal:atlassian`
- `read:graph:deployment:external`
- `read:graph:pull-request:external`

After a separately authorized test-site installation, an Atlassian organization administrator must review and explicitly approve only the necessary scopes on that test site. Never request or grant these scopes on the excluded production tenant. If administrator approval is required, stop and wait for the administrator; do not bypass the approval flow.

Live acceptance must use genuine records on the isolated site:

- Open a Jira issue in the new issue view and inspect the Investigate panel.
- Verify Jira issue fields and linked Jira relationships.
- Exercise Teamwork Graph available, empty, partial, and unavailable states without fabricating records.
- Open each evidence link and confirm it resolves to the actual source record.
- Verify suggestions cite records and do not present correlation as causation.
- Enable and test Rovo Investigator, recording discovery, action invocation, evidence links, and permission-boundary results.
- Claim the Atlassian MCP bonus only after an administrator enables the relevant preview exposure, OAuth consent is completed, and an external MCP client successfully invokes the tool.

Use two approved test users with deliberately different access to validate permission isolation. Do not use production data.

## Important boundaries

- A developer site must be created and verified separately; this guide does not create it.
- PR #72 validation success is not deployment success or live acceptance.
- No live Jira, Forge Teamwork Graph runtime, Rovo, external MCP, or two-user permission-isolation result is established by static tests.
- The workflow does not approve scopes, create a judge installation link, publish the app, or perform production distribution.
- Do not proceed with deployment, installation, upgrade, scope approval, merge, or release without the required explicit authorization.
