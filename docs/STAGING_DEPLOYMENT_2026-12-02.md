# Staging deployment record — 2 December 2026

## Result

**PASS — Forge staging deploy and Jira installation completed.**

- GitHub Actions run: [#46790799671](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46790799671)
- Trigger: push to the one-time operations branch `ops/deploy-one-atlas-pukn-2026-12-02`
- Selected app source branch: `security/untrusted-evidence-text-2026-12-01`
- Validated source/dependency/CI snapshot: `62b54ee852b735270a2621c0d4c1a6eb98aca00a`
- App ID: `ari:cloud:ecosystem::app/b7cbb6a8-de78-4ba8-91fb-48733c1c2157`
- Forge environment: `staging`
- Target: `one-atlas-pukn.atlassian.net` (separate free Atlassian developer/demo site, provisioned 2 December 2026; expiry recorded by the workflow as 2 March 2027)
- Deployed app version: **2.1.0**
- Product installation: Jira
- Forge CLI: pinned `@forge/cli@15.1.0`

## Job evidence

The successful job `deploy-to-provisioned-demo-site` reports:

- `npm ci` — success.
- `npm test` — **4,166 passed, 0 failed, 0 skipped**.
- `npm ls prosemirror-view --all` — success.
- Syntax checks — success.
- Frontend compilation — success.
- Forge CLI lint — **No issues found**.
- Forge deploy — **`✔ Deployed`**.
- Forge reports version **2.1.0** deployed to `staging`.
- Jira installation — **`✔ Install in Jira complete!`**.
- CLI confirms the staging app is installed in Jira on `one-atlas-pukn.atlassian.net`.

## Scopes and authorization

The install requested:

- `read:jira-work`
- `read:graph:issue:jira`
- `read:graph:goal:atlassian`
- `read:graph:deployment:external`
- `read:graph:pull-request:external`

The workflow did **not** use `--confirm-scopes`. Do not infer administrator approval or effective Teamwork Graph runtime access from successful installation. A site/org administrator must review and approve the Graph scopes separately.

## What this does not prove

- The Jira issue-context panel renders in a real browser.
- The test site contains real Jira issues with linked Teamwork Graph goals, deployments, or pull requests.
- Teamwork Graph reads return records under an ordinary test user's permissions.
- Rovo agent discovery/action invocation works end-to-end.
- Rovo MCP discovery/invocation works end-to-end.
- Two-user permission isolation has passed live acceptance.
- A judge installation URL or Marketplace/Forge distribution link is available.

The connected ChatGPT Atlassian data connector currently exposes `brand7.atlassian.net`, not `one-atlas-pukn.atlassian.net`; it cannot be used to inspect the newly provisioned site in this session. The installed candidate must therefore remain **deployed/installed, browser acceptance pending**.

## Safety

- The target was the separately provisioned developer/demo site, not `251fa04c84.atlassian.net`.
- No production deployment/install was performed.
- No automatic scope consent was granted.
- No Jira issues, goals, deployments, pull requests, or relationships were created or modified.
- No PR was merged and no Devpost submission was made.
