# Staging deployment record — 2 December 2026

## Result

TraceBack Context Engine **app version 2.1.0** was deployed to the Forge `staging` environment and installed into Jira on the separate provisioned Atlassian developer site:

- Site: `one-atlas-pukn.atlassian.net`
- Deployment/install workflow: [GitHub Actions run #46790799671](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46790799671)
- Workflow commit: `d628b60a013faa64613a65308cacb88a726faf5d`
- Source branch checked out: `security/untrusted-evidence-text-2026-12-01`
- Validated application/dependency/test/CI snapshot: `62b54ee852b735270a2621c0d4c1a6eb98aca00a`
- PR #59 branch head at the time of deployment: `fa6acc6af99e48ede22a8bfb9a5c9e9860ada4db`; commits after the validated snapshot were documentation-only.

## Workflow checks

The successful job verified the candidate snapshot and site target; required Forge credentials from GitHub Actions secrets; installed the committed lockfile; ran the full application tests, dependency-tree checks, syntax checks and frontend compilation; ran pinned Forge CLI 15.1.0 lint (**“No issues found”**); deployed to Forge `staging`; and installed the app into Jira on the separate developer site.

## Dependency and test evidence

Exact-head PR CI [#46789542588](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46789542588) passed **4,166 tests, 0 failures, 0 skips**; npm audit reported **0 critical, 0 high, 0 moderate, 0 low**. The isolated dependency compatibility experiment [#46786212861](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46786212861) also passed the full tests, syntax/frontend checks, zero-vulnerability audit and Forge CLI lint. See [DEPENDENCY_AUDIT.md](DEPENDENCY_AUDIT.md) for the cross-major `glob`/`minimatch` override caveat and the remaining React peer warning.

## Requested scopes and consent boundary

The Forge CLI listed these scopes during installation: `read:jira-work`, `read:graph:issue:jira`, `read:graph:goal:atlassian`, `read:graph:deployment:external`, and `read:graph:pull-request:external`.

The workflow did **not** pass `--confirm-scopes`. Installation completed, but this record does not claim that organization-admin approval or effective Teamwork Graph runtime access has been verified. An authorized administrator must verify the effective permissions on the test site before any Teamwork Graph bonus claim.

The Forge CLI printed a generic warning that development apps are being installed on a production site. The target was the specifically verified, separate developer/demo site above; it was not the connected production tenant. The workflow blocked `251fa04c84.atlassian.net`.

## What this proves — and does not prove

**Proven:** the validated TraceBack source snapshot passed automated checks, Forge CLI lint, Forge staging deployment, and Jira installation on the separate developer site.

**Not yet proven:** browser rendering/interaction of the Jira issue panel; real linked Teamwork Graph evidence; administrator approval and runtime access for Graph scopes; Rovo agent discovery/action invocation; Rovo MCP tool visibility/invocation; two-user permission isolation; public judge installation/distribution; public demo video; Devpost registration/submission.

This is not a production release, public judge installation link, or substitute for remaining live acceptance tests.
