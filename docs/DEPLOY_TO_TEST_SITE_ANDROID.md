# Safe Forge staging deployment from Android

## Current status

The guarded staging workflow is tracked in [PR #57](https://github.com/251fa04c84-boop/traceback-context-engine/pull/57). It is still draft/unmerged, so do not expect the workflow to be available on the repository's default `main` branch until it is reviewed and merged. No deployment has been run through this workflow.

The connected site `connected production Jira tenant (domain withheld)` is a production tenant. It is explicitly blocked by the workflow and must never be used as the staging target.

## 1. Confirm the separate developer/test site

A historical staging install used `authorized connector site (domain withheld)`, but its recorded Jira project had zero issues and no linked evidence. You may reuse `authorized connector site (domain withheld)` **only if you personally verify it is still a separate developer/test site, remains under your control, and is not a production/customer tenant**. Otherwise:

1. Open [Atlassian developer-site signup](https://go.atlassian.com/cloud-dev) on your phone.
2. Sign in with the Atlassian account that owns the registered TraceBack Forge app.
3. Create a separate developer/test site with Jira Software.
4. Copy only that site's domain, for example `separate Atlassian test/production tenant (domain withheld)`.

Never use `connected production Jira tenant (domain withheld)`; it is the connected production tenant. Do not put production/customer data in the test site. The workflow cannot create the site for you.

## 2. Configure GitHub Actions secrets

In the repository's GitHub Settings → Secrets and variables → Actions, ensure these repository secrets exist:

- `FORGE_EMAIL`
- `FORGE_API_TOKEN`
- `FORGE_PRODUCTION_SITE_DOMAIN` — exact connected production tenant domain, stored only as a GitHub Actions secret
- `FORGE_TEST_SITE_DOMAIN` — exact approved non-production developer/test tenant domain, stored only as a GitHub Actions secret

The workflow fails closed unless both site-domain secrets are configured, the selected target exactly matches the test-site secret, and it differs from the production-site secret. These values must never be committed or placed in workflow inputs.

Never paste the API token or password into ChatGPT, an issue, a commit, or a workflow input. The workflow reads the secrets directly. If they are missing, it stops before running Forge commands.

## 3. Run the guarded staging workflow

After PR #57 is reviewed and merged into `main`:

1. Open [GitHub Actions → Forge test-site deploy](https://github.com/251fa04c84-boop/traceback-context-engine/actions/workflows/forge-test-site-deploy.yml).
2. Choose **Run workflow**.
3. Select `security/untrusted-evidence-text-2026-12-01` to test the current Rovo/MCP candidate with evidence-text hardening and the ProseMirror dependency mitigation.
4. Enter only the separate developer-site domain, such as `separate Atlassian test/production tenant (domain withheld)`.
5. Choose `install` for the first staging install. Choose `upgrade` only if this TraceBack app is already installed on that test site in Forge `staging`.
6. Check both confirmations: separate developer/test site, and not the connected production tenant.
7. Start the workflow and review the logs.

### Immutable candidate check

The selected security branch must contain the exact CI-validated application/test/dependency snapshot:

`62b54ee852b735270a2621c0d4c1a6eb98aca00a`

The workflow checks that this commit is an ancestor of the selected branch and rejects any later changes to application source, tests, dependency manifests, Forge manifest, or the CI workflow. Documentation-only commits are allowed. If application code or dependencies change, CI must pass and the pin must be reviewed and updated before staging.

The validated snapshot passed **4,166 tests**, syntax/frontend checks and the `npm ls prosemirror-view --all` assertion. Its npm audit reports **0 high and 2 moderate** findings; it is not a vulnerability-free dependency tree.

### What the workflow does

- Verifies the exact existing TraceBack app ID.
- Installs the committed lockfile using `npm ci`.
- Runs the complete test suite, ProseMirror dependency-tree check, syntax checks and frontend compilation.
- Runs Forge CLI lint using the pinned CLI version.
- Deploys only to Forge `staging`.
- Installs/upgrades only on the explicitly entered separate Jira test site.

It does **not** register or re-register the app, deploy to Forge production, install on the connected production tenant, or use `--confirm-scopes`. Teamwork Graph scope approval remains a separate administrator action.

## 4. Review Teamwork Graph permissions

The manifest requests these read-only scopes:

- `read:graph:issue:jira`
- `read:graph:goal:atlassian`
- `read:graph:deployment:external`
- `read:graph:pull-request:external`

After installation, an Atlassian organization administrator must review and explicitly approve the required scopes on the **test organization**. If installation reports that administrator approval is required, stop and obtain that approval; do not add a scope-confirmation flag or bypass the check.

See [docs/TEAMWORK_GRAPH_ADMIN_APPROVAL.md](TEAMWORK_GRAPH_ADMIN_APPROVAL.md) for the scope request and data boundaries.

## 5. Live acceptance after installation

- Open a Jira issue in the new issue view and open the Investigate panel.
- Verify Jira issue fields and linked Jira relationships.
- Test Teamwork Graph available, empty, partial and unavailable states.
- Open source links and confirm they lead to the real source records.
- Confirm investigation leads are evidence-backed and do not treat timing or a relationship as proof of cause.
- Test Rovo agent discovery and live action invocation.
- Test with at least two users who have different Jira permissions; verify there is no cross-user evidence leakage.
- Do not claim the Atlassian MCP bonus unless MCP is enabled by the administrator, OAuth consent is completed, and an external MCP client successfully invokes the tool.

## Important boundaries

- A successful CI run or staging install is not live acceptance.
- This workflow does not create the developer site or approve Teamwork Graph scopes.
- It does not create a judge installation link, publish the app, record a demo, or submit to Devpost.
- Do not begin production distribution until the test-site acceptance gates have passed and the release has been explicitly approved.
