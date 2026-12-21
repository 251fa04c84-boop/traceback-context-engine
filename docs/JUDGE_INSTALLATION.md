# Current judge-installation status — 20 December 2026

**NOT READY FOR PUBLIC JUDGE INSTALLATION.** The guarded DEV workflow [#50607274505](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50607274505) deployed Forge staging app version 2.8.0. The install step reported the app was already installed; no uninstall/reinstall was attempted. Browser acceptance confirmed the TBTI-1 panel and separate STG Investigate action render, and the panel's JSON download action is available. This is isolated DEV acceptance, not a public judge installation.

PR #97 [remains open/unmerged](https://github.com/251fa04c84-boop/traceback-context-engine/pull/97), awaiting independent review. Its exact-head CI [#50609426000](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50609426000) passed all checks, including Forge CLI lint and zero-vulnerability npm audit. The actual downloaded 7,922-byte panel JSON passed the corrected PR #101 verifier locally; a separately tampered temporary copy was rejected with exit code 1. This proves internal consistency/tamper detection only, not source authenticity.

## Current blockers

- No official public Forge judge installation/share URL has been generated or verified.
- No clean judge account has completed an end-to-end install.
- PRs #97, #98, #99, #100 and #101 remain open/unmerged. Latest review checks returned zero independent reviews; the code stack still requires genuine independent review before ordered integration.
- The exact deployed/installed source snapshot has not been independently identified from the live panel.
- The downloaded JSON verifier check is complete locally using PR #101's corrected verifier; source authenticity remains outside the unkeyed receipt's guarantees.
- Rovo invocation, external MCP-client invocation and two-user live permission isolation remain unverified.
- TBTI-1 returned no external deployment, pull-request, repository, service or goal records in the scoped Graph query.
- Held-out real-incident evaluation and public demo video under five minutes remain outstanding.

## Safety and distribution

- Do not use the isolated DEV tenant URL as a public judge install link.
- No production deployment, install, upgrade, public sharing or Marketplace distribution is authorized by this document.
- Do not use `--confirm-scopes`; do not expand manifest scopes.
- A successful Forge staging deployment and a working DEV panel do not prove public judge access, Rovo/MCP runtime acceptance, or effective external Graph access.
- The entrant/admin must personally generate and test the official judge installation URL and provide the required setup instructions.

---

# Current judge-installation status — 19 December 2026

**NOT READY FOR PUBLIC JUDGE INSTALLATION.** PR #94's exact CI-validated candidate is `ff630a40bcf884c3e1085549ef48298191c4e9d4`; CI [run #1899](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50569020298) passed 4,376 tests, the 20-case synthetic regression evaluator, build/lint, Forge CLI lint and strict npm audit (0 vulnerabilities). Synthetic benchmark consistency is not real-world RCA accuracy.

The Jira panel was manually observed on isolated synthetic DEV tenant `traceback-dev-2026.atlassian.net`, app v2.4.0, from an earlier application source snapshot. PR #94's current candidate has not been redeployed there. This is not a judge installation.

## Current blockers

- No public Forge judge installation/share URL has been generated or verified.
- No clean judge account has completed an end-to-end install.
- Current candidate has not been redeployed and browser-accepted on isolated DEV.
- Independent human review of PR #94 is outstanding; the PR remains draft and unmerged.
- Rovo/MCP invocation, two-user permission isolation, genuine linked Teamwork Graph records and installed-panel export/receipt round-trip remain unverified.
- Public demo video under five minutes has not been recorded and published.

## Safety and distribution

- Do not use the isolated DEV tenant URL as a public judge install link.
- No production deployment, install, upgrade, public sharing or Marketplace distribution is authorized by this document.
- Do not use `--confirm-scopes`; do not expand manifest scopes.
- A successful Forge deployment/installation is not proof of browser acceptance, effective Graph access, or public judge access.
- The entrant/admin must personally generate and test the official judge installation URL and provide the required setup instructions.


---


---

# TraceBack Context Engine — judge installation and acceptance guide

> **Historical status only:** Forge app version 2.0.0 was deployed to Forge staging and installed on `separate Atlassian test/production tenant (domain withheld)` on 18 November 2026. This is not the current PR #59 app/dependency snapshot (`b8bb3aa5943b32e417e3a72b92e1ba3f6528bc36`), and it is not live acceptance or a judge installation. Browser, Teamwork Graph, Rovo and MCP acceptance remain pending. Workflow [#44271541973](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44271541973) ran on 18 November 2026 with source branch `codegeist/rovo-integrated`, target `separate Atlassian test/production tenant (domain withheld)`, install mode `install`, and Forge environment `staging`. Its job logs confirm app version **2.0.0** was deployed and the Jira installation completed. The CLI listed the four read-only Teamwork Graph scopes, but the workflow did not use `--confirm-scopes`; administrator consent and effective Forge runtime access are therefore unverified. The install-time candidate branch tip (`71f9af078948b1899350857c449b8d2c81fe140c`) and subsequent candidate heads through `55f034324dd5a00eaf2eb0338d1637deeaa8490a` differ only in documentation files, not app source. This proves staging deployment/installation, not browser UI, live Graph, Rovo discovery, or MCP invocation acceptance. This is not a production distribution or judge installation link. Do not use the staging site as a public judge installation target.

## Latest staging installation evidence

- **Latest staging installation:** app version **2.5.0** is installed on `separate Atlassian test/production tenant (domain withheld)`; deployment and upgrade succeeded in [run #46793463235](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46793463235). The app uses validated source snapshot `b8bb3aa5943b32e417e3a72b92e1ba3f6528bc36`. Forge CLI lint passed and no `--confirm-scopes` flag was used.

- Site: `separate Atlassian test/production tenant (domain withheld)` (separate free developer site)
- Forge environment: `staging`
- Installed app version: **2.5.0**
- Installed source/dependency snapshot: `b8bb3aa5943b32e417e3a72b92e1ba3f6528bc36`
- Latest staging deployment and Jira upgrade: **PASS** in [workflow #46793463235](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46793463235); Forge CLI confirmed the app is at the latest version in Jira.
- Workflow: [#46790799671](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46790799671)
- Forge CLI lint: **No issues found**
- Deployment: **✔ Deployed**
- Jira installation: **✔ Install in Jira complete**
- Teamwork Graph administrator approval: **not verified** (install omitted `--confirm-scopes`)
- Browser/Jira panel acceptance: **not performed**

## Distribution-link gate — production authorization required

Atlassian's current [Forge distribution guide](https://developer.atlassian.com/platform/forge/distribute-your-apps/) states that a Forge app must first be deployed to the **production** environment before enabling sharing and generating the install link in Developer Console. A staging deployment/install does not create a public judge link.

The app is currently deployed only to Forge `staging` and installed on the separate developer site. **No production deployment, distribution-status change, or public sharing link has been performed.** These are external distribution actions and require the app owner's explicit approval after the staging/browser acceptance gates pass.

For Codegeist judges outside the app owner's Atlassian organization, Atlassian's distribution guide describes the **Sharing** distribution status; **Sharing within organization** is limited to users belonging to an organization of the app owner. The owner must review app details, permissions, compatible products, and sharing scope in Developer Console before enabling it. The install link must then be copied from the Distribution page and tested with a clean non-contributor admin account.

Do not use the staging site URL, Forge app ID, or a guessed developer-console URL as a substitute for the official generated installation link. Generating a replacement link invalidates the previous link, so do not regenerate it casually.

## What judges should evaluate

TraceBack is a read-only Jira issue-context app for software teams. It assembles:
- the active Jira issue and its existing linked Jira work items;
- Teamwork Graph goals, external deployments and external pull requests linked to that issue, when those records are available to the current user;
- deterministic, source-linked investigation leads that explain what to inspect next without claiming root cause.

The Rovo candidate also includes a read-only **TraceBack Investigator** agent and a **TraceBack Tools** MCP module. The agent exposes one GET action: **Get Jira investigation evidence**. It does not create or update Jira issues, trigger deployments, roll back services, or change feature flags.

## Before a judge installation link can be issued

The app owner must complete all of the following:
1. Preserve the zero-vulnerability npm audit result on the final frozen source/lockfile and complete independent compatibility review of the cross-major `glob`/`minimatch` overrides and the documented React peer warning.
2. Complete exact-head CI, authenticated Forge CLI lint and a successful Forge production deployment.
3. Complete independent browser acceptance on the already-installed Rovo/MCP candidate in the separate staging site.
4. Obtain administrator approval for the four read-only Teamwork Graph scopes if the Teamwork Graph bonus is claimed.
5. Verify the Rovo agent in Rovo discovery and the MCP tool in Rovo Studio. For external MCP clients, the site/org administrator must explicitly enable external MCP exposure and the test user must complete OAuth 2.1 consent.
6. Complete the security, privacy, support and distribution metadata required by Atlassian.
7. Generate the official judge installation link through Forge distribution controls and verify it with a clean test account.

Until those steps are complete, no install URL should be published or promised.

## Judge setup once the official link exists

1. Open the official Forge installation URL supplied in the final Devpost submission.
2. Review the app name, requested permissions and data access. An Atlassian organization/site administrator must approve the installation and any organization-wide scopes.
3. Install the app on a Jira Cloud site that has Jira Software and the new issue view enabled.
4. Open a representative Jira issue and select **Investigate** in the issue-context panel.
5. Verify the Jira summary, status, priority, description and linked Jira work items against their source issues.
6. Inspect the Teamwork Graph sections. Each category may be available, empty, partial or unavailable depending on the linked records, scopes, connector configuration and current-user permissions.
7. Open source links and verify the linked goal, deployment or pull request in its original source system.
8. Review suggested next checks. Confirm each is grounded in an observed source record and does not present correlation as causation.

## Rovo Agent acceptance

1. In Rovo, discover **TraceBack Investigator**.
2. Ask it to investigate the active Jira issue.
3. Verify it invokes **Get Jira investigation evidence**.
4. Confirm it reports issue context, evidence categories, completeness/access status, ranked investigation leads and explicit unknowns.
5. Ask it to investigate a different issue key while a Jira issue context is active. The action must reject the mismatch before making Jira or Graph requests.
6. Confirm the action uses the invoking user's authorization and does not mutate Jira or production systems.

## MCP acceptance

1. In Rovo Studio, confirm **TraceBack Tools** exposes **Get Jira investigation evidence**.
2. For an external MCP client, the organization/site administrator must explicitly enable the selected app tools in Connected apps.
3. Connect the client to the official app endpoint using Atlassian OAuth 2.1 consent.
4. Invoke the read-only investigation tool with a permitted test issue.
5. Confirm results respect the invoking user's existing permissions. A missing scope or denied permission must not be bypassed with app-level authorization.

## Expected honest behavior

- **Available:** usable linked evidence was returned.
- **Empty:** the query returned no linked records visible to the current user; this does not prove no records exist elsewhere.
- **Partial:** some evidence was returned, but one or more categories/pages could not be completed.
- **Unavailable:** the source could not be queried or returned usable evidence.
- A Jira relationship or timestamp is never presented as proof of incident cause.
- Missing telemetry, logs, traces and alerts are not synthesized.
- The app is read-only; no action may perform a rollback, deployment, flag change or Jira mutation.

## Current verified limitations

- Staging inventory rechecked 20 November 2026: the connected Atlassian integration can access `separate Atlassian test/production tenant (domain withheld)` (cloud ID `[tenant cloud ID withheld]`) and sees exactly one Jira Software project, **My Kanban Space (KAN)**, project ID `10000`, plus one simple board (**KAN board**, ID `1`). The project reports **zero issues**, and JQL `project = KAN ORDER BY updated DESC` returns none. Workflow [#44271541973](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44271541973) deployed and installed Forge app version **2.0.0** from `codegeist/rovo-integrated` on the Forge staging environment. Its logs show the four Graph scopes were listed but no `--confirm-scopes` flag was used, so scope consent and runtime access remain unverified. A read-only JiraSpace Teamwork Graph lookup through the ChatGPT Atlassian connector returned zero relationships; this is not a Forge app runtime test. No staging issue or genuine linked goal/deployment/pull-request fixture is available. Browser UI acceptance, effective Graph scope access, Rovo discovery/action invocation, MCP Studio visibility and external OAuth consent remain pending. No test data has been fabricated.
- The inspected production-tenant Jira sample DEMO-7 has one related Jira work item, but the Teamwork Graph probe returned no linked goals, external deployments or external pull requests. This is not test-site evidence and must not be used to claim staging acceptance.
- The four granular Teamwork Graph scopes are requested by the manifest, but administrator approval and runtime usability remain unverified. ChatGPT connector access does not prove Forge scope consent.
- Rovo discovery, Rovo Studio MCP visibility, external OAuth 2.1 consent and real action invocation have not yet been live-accepted.
- The public demo video and official judge installation URL do not yet exist.

For the test-site deployment workflow and admin scope request, see [DEPLOY_TO_TEST_SITE_ANDROID.md](DEPLOY_TO_TEST_SITE_ANDROID.md) and [TEAMWORK_GRAPH_ADMIN_APPROVAL.md](TEAMWORK_GRAPH_ADMIN_APPROVAL.md).
