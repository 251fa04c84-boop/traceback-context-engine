# TraceBack test-site deployment and live acceptance guide

## Current verified status — 17 December 2026

**Do not dispatch the Forge staging workflow yet.** The current `main` version of `.github/workflows/forge-test-site-deploy.yml` does not yet allowlist the integrated application candidate. PR #90 proposes that change and is still open and unmerged. Its latest exact-head workflow validation passed, but the required independent approving review remains outstanding.

- Latest app candidate: `ff630a40bcf884c3e1085549ef48298191c4e9d4`, on [PR #94](https://github.com/251fa04c84-boop/traceback-context-engine/pull/94).
- Candidate CI: [run #50569020298](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50569020298) — 4,376 tests passed, zero failures, zero npm vulnerabilities, dependency-contract checks, frontend validation, and Forge CLI lint passed.
- Workflow candidate: [PR #90](https://github.com/251fa04c84-boop/traceback-context-engine/pull/90), exact head `d36343b1d676b7452dad0fb3782903eebedb2be4`; only the current candidate branch and exact SHA are allowed.
- PR #90 exact-head validation: [run #50569239271](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50569239271) — `validate-workflow` and `unit-tests` passed; the unit-tests job ran the exact candidate and passed all 4,376 tests with zero npm vulnerabilities; `deploy-to-test-site` was skipped as expected on a pull-request event.
- PR #90 remains unmerged. The main-branch ruleset requires one approving review and the required `unit-tests` check. Do not weaken or bypass those protections.
- The secondary connected GitHub account currently has read-only repository permission. Its earlier COMMENT review was on a previous PR head, is not an approval, and does not satisfy the review gate.
- The accessible Atlassian test site `traceback-dev-2026.atlassian.net` currently contains only synthetic TBTI incident fixtures. Live Jira panel, genuine Teamwork Graph records, Rovo invocation, MCP invocation, and two-user permission isolation remain unverified.

## Why an isolated site is required

The connected Jira site is a production tenant and is explicitly excluded from staging acceptance. Never use `251fa04c84.atlassian.net` or `traceback-testing.atlassian.net` as a test target. Use a separate Atlassian developer site containing no customer or personal production data.

Atlassian developer-site information:
- https://go.atlassian.com/cloud-dev
- https://community.atlassian.com/learning/lesson/set-up-your-local-forge-development-environment

## 1. Verify the workflow before dispatch

Before any staging dispatch, all of the following must be true:

1. PR #90 has been reviewed and merged through the protected `main` branch; do not bypass the repository ruleset.
2. PR #90's current guarded workflow branch pins the application candidate to the exact SHA `ff630a40bcf884c3e1085549ef48298191c4e9d4`. The PR is not yet merged; a branch name alone is not sufficient.
3. The exact candidate still passes its required CI checks.
4. The target site is separately verified as a disposable developer/test site and its domain exactly matches the configured test-site allowlist secret.
5. `FORGE_EMAIL`, `FORGE_API_TOKEN`, `FORGE_PRODUCTION_SITE_DOMAIN`, and `FORGE_TEST_SITE_DOMAIN` are correctly configured in GitHub Actions. Never paste credentials into chat or commit them.
6. The target differs from the configured production domain.
7. The site owner explicitly authorizes the staging deploy/install operation.

The workflow must be dispatched **from `main`**. The application branch is selected only through the workflow input. Both non-production confirmation inputs must be true. Stop if any source pin, target allowlist, credential, or confirmation check fails.

## 2. Deployment and installation boundary

Only after the prerequisites above are met may the operator use GitHub Actions → **Forge test-site deploy**. Enter the exact verified developer-site domain, select the approved exact-SHA candidate, and choose:
- `install` only for a first-time installation;
- `upgrade` only for an existing staging installation.

The workflow targets Forge `staging`. Do not add `--confirm-scopes`, register/re-register the app, use a production environment, or use either excluded tenant. A workflow validation pass is not a deployment, installation, or live acceptance result.

## 3. Teamwork Graph permissions and live acceptance

The app's declared read-only Graph scopes are:
- `read:graph:issue:jira`
- `read:graph:goal:atlassian`
- `read:graph:deployment:external`
- `read:graph:pull-request:external`

After a separately authorized test-site installation, an Atlassian organization administrator must review and explicitly approve only the necessary scopes on that test site. If administrator approval is required, stop and wait; do not bypass the approval flow.

Live acceptance must use genuine records on the isolated site:

- Open a Jira issue in the installed app and verify the Investigate panel renders, including loading, error, and empty states.
- Verify Jira issue fields and linked Jira relationships against source records.
- Exercise Teamwork Graph available, empty, partial, and unavailable states without fabricating evidence.
- Open each evidence link and confirm it resolves to the actual source record.
- Confirm the app distinguishes correlation from causation and clearly labels unavailable or partial evidence.
- Verify Rovo agent discovery and action invocation, recording the exact app build and evidence references.
- Verify MCP tool discovery and invocation with an external MCP client before claiming MCP acceptance.
- Use two approved test users with deliberately different access to verify that authorized records are visible, unauthorized records are omitted or denied, and no cross-user leakage occurs.
- Test evidence receipt/export against the exact source snapshot.

Synthetic fixtures remain regression tests only. They are not real incident evidence or a held-out evaluation set.

## Important boundaries

- This guide does not create the developer site, approve scopes, dispatch workflows, deploy, install, upgrade, register, or publish the app.
- No production tenant or excluded tenant may be used for staging acceptance.
- No live Jira panel, Teamwork Graph, Rovo, MCP, or two-user runtime result is established by static CI.
- Record all acceptance evidence against one exact candidate commit. Do not claim a capability based solely on a manifest declaration or passing unit tests.
- Keep the live acceptance tracking issue open until the required evidence is recorded: [Issue #77](https://github.com/251fa04c84-boop/traceback-context-engine/issues/77).
