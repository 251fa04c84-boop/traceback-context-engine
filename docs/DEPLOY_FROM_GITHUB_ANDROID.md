# Safe Forge deployment from GitHub Actions

> **The legacy development-deploy workflow described in older revisions is not the release path. Do not use it to install the current candidate on `connected production Jira tenant (domain withheld)`. That is the connected production tenant.**

Use the guarded test-site workflow only:

- Workflow source and instructions: [docs/DEPLOY_TO_TEST_SITE_ANDROID.md](DEPLOY_TO_TEST_SITE_ANDROID.md)
- Manual workflow: [Forge test-site deploy](https://github.com/251fa04c84-boop/traceback-context-engine/actions/workflows/forge-test-site-deploy.yml)
- Current candidate: `security/untrusted-evidence-text-2026-12-01`; the staging workflow verifies the CI-tested source/test/dependency snapshot `62b54ee852b735270a2621c0d4c1a6eb98aca00a` and rejects later app-source, test, dependency-manifest, or Forge-manifest changes (see [PR #59](https://github.com/251fa04c84-boop/traceback-context-engine/pull/59) and [PR #57](https://github.com/251fa04c84-boop/traceback-context-engine/pull/57)).

## Safety requirements

1. Use a separate Atlassian developer/test site, never the connected production tenant.
2. Select only a candidate branch explicitly listed in the guarded workflow. The workflow verifies that the security branch contains the exact CI-tested source/test/dependency snapshot and rejects later changes to application code or dependency files.
3. Add `FORGE_EMAIL` and `FORGE_API_TOKEN` as GitHub Actions repository secrets. Never paste credentials into chat, commits, issues, or workflow inputs.
4. Confirm both test-site checkboxes. The workflow rejects `connected production Jira tenant (domain withheld)`.
5. Review the four requested read-only Teamwork Graph scopes with an Atlassian organization administrator. The workflow deliberately does not use `--confirm-scopes`.
6. Stop if the site is not clearly a separate test organization, if credentials are missing, or if administrator approval is unclear.

## What the guarded workflow does

- Checks out the selected candidate branch and validates its exact commit pin where required.
- Installs the committed lockfile with `npm ci`.
- Runs the test suite, syntax checks, frontend compilation, and Forge CLI lint.
- Deploys only to the Forge `staging` environment.
- Installs or upgrades only on the explicitly entered separate Jira test site.
- Does not register or re-register the app, does not auto-confirm scopes, and cannot target the connected production tenant.

## Important

A successful CI run is not a live acceptance result. After a test-site install, complete the browser, Teamwork Graph, Rovo, MCP, and two-user permission checks in [docs/ACCEPTANCE_TESTS.md](ACCEPTANCE_TESTS.md). Do not generate a judge installation link or record a final demo until the selected candidate passes those checks.

The historical Forge development deployment workflow may remain in repository history for audit purposes, but this document supersedes its old instructions.
