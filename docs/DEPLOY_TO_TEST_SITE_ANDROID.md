# Deploy TraceBack to a separate free Atlassian test site from Android

## Current status — 14 December 2026

<badge>NOT READY FOR DEPLOYMENT</badge>

The guarded staging workflow from PR #72 is merged to `main` as `a2670a105cfb72b1e92640d5a0046da9ba4f2c1f`. The `Protect main - TraceBack` ruleset is active and requires one approval, resolved review threads, and the `unit-tests` status check. The isolated developer site `traceback-dev-2026.atlassian.net` is accessible through the connected Atlassian account.

These prerequisites do **not** authorize or establish a successful deployment. The workflow still accepts only the two exact source snapshots listed below. The newer PR #60/#65/#69 candidates are not approved exact-SHA release candidates, and their current CI runs fail dependency-contract checks. Latest staging workflow runs for PR #65 and PR #60 completed validation with the deployment job skipped. No live TraceBack panel acceptance is established.

Keep deployment and installation on hold until a supported dependency tree passes the complete exact-head CI gates, the selected SHA is explicitly reviewed and allowlisted through a separate workflow change, and the site owner confirms the staging operation.

- Merged workflow hardening PR: https://github.com/251fa04c84-boop/traceback-context-engine/pull/72
- Active main ruleset: Protect main - TraceBack
- Isolated developer site: `traceback-dev-2026.atlassian.net`
- PR #65 validation run (deployment skipped): https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/49216882825
- PR #60 validation run (deployment skipped): https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/49216858239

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
