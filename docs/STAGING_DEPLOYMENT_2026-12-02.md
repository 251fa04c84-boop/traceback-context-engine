# Staging deployment record — 2 December 2026

## Current installed build

TraceBack Context Engine **app version 2.5.0** is deployed to Forge `staging` and successfully upgraded/installed in Jira on the separate provisioned developer site:

- Site: `one-atlas-pukn.atlassian.net`
- Successful deployment/upgrade: [workflow #46793463235](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46793463235)
- Ops workflow commit: `d64a664e1cc28a70568d0f3364ae9a91b99e89ac`
- Validated application/dependency/test snapshot: `b8bb3aa5943b32e417e3a72b92e1ba3f6528bc36`
- PR #59 head at the time of this record: `c31f3617240ec7749d545998eb3e5e2cdfa9359d`; changes after the source snapshot are documentation-only.

The successful job verified the exact source snapshot and non-production site; required Forge credentials; ran npm ci, all tests, dependency checks, syntax/frontend checks and Forge CLI lint; deployed to Forge staging; and used `forge install --upgrade all` to upgrade the existing Jira app. Forge CLI confirmed that the app was at the latest version in Jira.

## Deployment history

- [#46790799671](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46790799671) deployed and installed version 2.1.0.
- [#46792679769](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46792679769) deployed version 2.2.0, but plain install failed because the app was already installed.
- [#46793111700](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46793111700) deployed version 2.3.0, but plain install failed for the same reason.
- The workflow was corrected to use `--upgrade all`; [#46793463235](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46793463235) deployed version **2.5.0** and successfully upgraded the existing Jira installation.

## Test and security evidence

- Exact source CI [#46792443951](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46792443951): **4,166 passed, 0 failed, 0 skipped**, syntax/frontend checks; npm audit **0 critical, 0 high, 0 moderate, 0 low**.
- Latest completed PR-head CI [#46794739226](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46794140827) passed; current documentation-only head is being revalidated in [#46794739226](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46794473349).
- Isolated dependency experiment [#46786212861](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46786212861): zero-vulnerability audit, 4,166 tests, syntax/frontend checks and Forge CLI lint passed.
- See [DEPENDENCY_AUDIT.md](DEPENDENCY_AUDIT.md) for cross-major `glob`/`minimatch` override caveats and the reviewed React/react-scrolllock peer warning.

## Scope and consent boundary

The CLI listed `read:jira-work`, `read:graph:issue:jira`, `read:graph:goal:atlassian`, `read:graph:deployment:external`, and `read:graph:pull-request:external`. No workflow used `--confirm-scopes`. Upgrade completion does not prove organization-admin approval or effective Teamwork Graph runtime access.

The CLI printed a generic warning that development apps are being installed on a production site. The target was the separate developer/demo site above, not connected production tenant `251fa04c84.atlassian.net`; the workflow explicitly blocked that tenant.

## What this proves — and does not prove

**Proven:** the timestamp-hardened candidate passed automated checks, Forge CLI lint, Forge staging deployment, and Jira upgrade/install on the separate developer site.

**Not yet proven:** browser rendering/interaction; real linked Teamwork Graph evidence; administrator approval/runtime access; Rovo discovery/action; MCP visibility/invocation; two-user permission isolation; public judge installation/distribution; public demo video; Devpost registration/submission.

This is not a production release or a public judge installation link.
