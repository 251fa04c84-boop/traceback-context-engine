# Staging deployment record — 2 December 2026

## Current installed build

TraceBack Context Engine **app version 2.5.0** is deployed to Forge `staging` and successfully upgraded/installed in Jira on the separate provisioned developer site:

- Site: `separate developer/test site (domain withheld)`
- Successful deployment/upgrade: [workflow #46793463235](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46793463235)
- Ops workflow commit: `d64a664e1cc28a70568d0f3364ae9a91b99e89ac`
- Validated application/dependency/test snapshot: `b8bb3aa5943b32e417e3a72b92e1ba3f6528bc36`
- PR #59 security branch head before this documentation correction: `ce44baf95f6fbaafeb4f6a646fe8c750c4332a08`; all commits after the validated application snapshot are documentation-only.

The successful job verified the exact source snapshot and non-production site; required Forge credentials; ran npm ci, all tests, dependency checks, syntax/frontend checks and Forge CLI lint; deployed to Forge staging; and used `forge install --upgrade all` to upgrade the existing Jira app. Forge CLI confirmed that the app was at the latest version in Jira.

## Current validation

- Exact application/dependency snapshot CI [#46792443951](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46792443951): **4,166 passed, 0 failed, 0 skipped**; syntax/frontend checks; npm audit **0 critical, 0 high, 0 moderate, 0 low**.
- PR #59 latest-head CI [#46816829842](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46816829842): **completed successfully** on documentation-only commit `1e6804a20fcb1f1cfa517fd43dba2decc7456e4e`. It installed the committed lockfile, validated the dependency tree, reported zero npm audit vulnerabilities, and completed the unit-test command, syntax checks and frontend compilation. Forge CLI validation/deployment were skipped by the pull-request workflow guard; this run is not a fresh Forge CLI lint or deployment.
- The full dependency tree still has one reviewed peer mismatch: `react@18.3.1` versus `react-scrolllock@5.0.1`'s declared `react@^16.3.0` range. The `glob@14.0.6` and `minimatch@11.0.10` overrides cross the upstream `@forge/manifest@13.9.1` declared glob major range. Zero audit findings do not eliminate these compatibility caveats.
- Isolated dependency experiment [#46786212861](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46786212861): zero-vulnerability audit, 4,166 tests, syntax/frontend checks and Forge CLI lint passed.

## Deployment history

- [#46790799671](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46790799671) deployed and installed version 2.1.0.
- [#46792679769](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46792679769) deployed version 2.2.0, but plain install failed because the app was already installed.
- [#46793111700](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46793111700) deployed version 2.3.0, but plain install failed for the same reason.
- The workflow was corrected to use `--upgrade all`; [#46793463235](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46793463235) deployed version **2.5.0** and successfully upgraded the existing Jira installation.

## Scope and consent boundary

The CLI listed `read:jira-work`, `read:graph:issue:jira`, `read:graph:goal:atlassian`, `read:graph:deployment:external`, and `read:graph:pull-request:external`. No workflow used `--confirm-scopes`. Upgrade completion does not prove organization-admin approval or effective Teamwork Graph runtime access.

The CLI printed a generic warning that development apps are being installed on a production site. The target was the separate developer/demo site above, not connected production tenant `connected production Jira tenant (domain withheld)`; the workflow explicitly blocked that tenant.

## What this proves — and does not prove

**Proven:** the timestamp-hardened candidate passed automated checks, Forge CLI lint during the successful staging workflow, Forge staging deployment, and Jira upgrade/install on the separate developer site. The latest documentation-only PR #59 head also passes its PR CI.

**Not yet proven:** browser rendering/interaction; real linked Teamwork Graph evidence; administrator approval/runtime access; Rovo discovery/action; MCP visibility/invocation; two-user permission isolation; public judge installation/distribution; public demo video; Devpost registration/submission.

This is not a production release or a public judge installation link.
