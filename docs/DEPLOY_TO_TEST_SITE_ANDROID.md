# TraceBack staging deployment and runtime acceptance

## Environment boundary

The connected non-production Atlassian tenant is **`brand7.atlassian.net`**. The earlier/production TraceBack tenant is **`251fa04c84.atlassian.net`** and must never be used for staging acceptance.

A fresh read-only inspection recorded on 25 November 2026 found:

- One Jira Software project: **My Kanban Space (KAN)**, ID `10000`.
- KAN has **zero Jira issues** and no configured Incident issue type.
- Teamwork Graph context for Confluence space **SD** returned four page targets (three templates and one execution tracker). These are not incident-linked evidence.
- Connector-side Graph access does not prove that the Forge app's `api.asUser().requestTeamworkGraph()` call succeeds with effective scopes.

## Staging workflow boundary

The manual [Forge staging deploy workflow](https://github.com/251fa04c84-boop/traceback-context-engine/actions/workflows/forge-test-site-deploy.yml) is deliberately **deploy-only**:

- It checks out only the reviewed candidate branch `feature/rovo-discovery-metadata-2026-11-29`.
- It requires an explicit `confirm_staging_deploy` input.
- It runs lockfile installation, tests, syntax checks, frontend compilation and Forge CLI lint before deployment.
- It deploys only to the Forge **staging environment**.

The workflow contains no `forge install`, `forge install --upgrade`, `--site`, `--upgrade`, or `--confirm-scopes` command. It cannot install or upgrade the app on any Jira or Confluence site, and it cannot grant administrator scopes.

**This automation does not dispatch the workflow.** A separate explicit authorization is required before any Forge staging deployment. A staging deployment by itself does not install the app on a site.

The development deployment workflow is separate and deploys only to Forge **development**. It does not install or upgrade the app on a Jira site.

## Existing installation and live acceptance prerequisites

A Jira panel/Rovo runtime test requires an already-existing staging installation. The connected read-only Atlassian operation catalog did not expose an app-installation inventory operation, so the installed app version and effective scope grants could not be independently confirmed.

Do not attempt live panel, Rovo or MCP acceptance until the staging owner/admin can confirm:

1. An existing TraceBack staging installation, including its installed version.
2. Whether the four read-only Graph scopes are already approved for that installation:
   - `read:graph:issue:jira`
   - `read:graph:goal:atlassian`
   - `read:graph:deployment:external`
   - `read:graph:pull-request:external`
3. One genuine non-production Jira incident with authentic linked Teamwork Graph evidence (goal, external deployment or external pull request).
4. Two approved staging test accounts with intentionally different access to at least one linked record.

Do not install or upgrade an app, create Jira/Confluence data, or approve scopes to fill these gaps without separate explicit authorization.

## Acceptance sequence

Once the prerequisites exist:

- Verify the Jira panel against the real incident as the permitted user.
- Invoke the Rovo action on the same issue and compare normalized evidence, timeline, coverage and source links.
- Verify Graph unavailable, empty, partial and available states remain distinct.
- Repeat as the restricted user and confirm inaccessible object titles, URLs and details are not exposed.
- Test external MCP discovery, OAuth consent and invocation separately.
- Record sanitized runtime errors, request correlation IDs when available, exact app version, effective scope state and the two-user comparison.

Until then, keep all PRs draft and unmerged. No Jira/Confluence data, links, permissions, scopes, site installations or production environments should be changed to manufacture a green demo.
