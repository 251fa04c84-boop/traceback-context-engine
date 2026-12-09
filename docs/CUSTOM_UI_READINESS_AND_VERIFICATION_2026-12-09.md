# TraceBack Context Engine — Custom UI Readiness & Live Verification Procedure (9 December 2026)

## Scope and safety boundaries

- **Read-only access model:** All Jira REST calls and Teamwork Graph GraphQL calls run through `api.asUser()`. No write scopes or mutations exist.
- **Manifest scopes unchanged:** `read:jira-work`, `read:graph:issue:jira`, `read:graph:goal:atlassian`, `read:graph:deployment:external`, `read:graph:pull-request:external`. No Bitbucket scopes, no `--confirm-scopes`.
- **Tenant safety:** Never deploy, install, or upgrade on `traceback-testing.atlassian.net` (flagged as a production tenant). Do not install or upgrade on `one-atlas-pukn.atlassian.net`, `brand7.atlassian.net`, or any other site without explicit confirmation that it is an isolated non-production test tenant.

---

## Evidence Acquisition Readiness Matrix

| Source category | Code & API wiring | Declared scope | Status classification | Next verification step |
| --- | --- | --- | --- | --- |
| **Jira issue fields** (`/rest/api/3/issue/{issueKey}`) | `src/index.js` + `src/services/jira-issue.js` (`normalizeIssue`) | `read:jira-work` | **A. Implemented and verified (unit/mocked); E. Unknown in live Custom UI until test-site run** | Open panel on a test Jira issue and verify `summary`, `status`, `priority`, `description`, `created`, `updated` match Jira. |
| **Jira issue changelog** (`/rest/api/3/issue/{issueKey}/changelog`) | `src/index.js` + `src/services/jira-changelog.js` (bounded 50-item window, newest-first selection, truncation warnings) | `read:jira-work` | **A. Implemented and verified (unit/mocked); B. Awaiting authorized test-site verification** | Edit status/priority on a test issue and confirm history entries and partial-history disclosure appear. |
| **Related Jira work** (`fields.issuelinks`) | `src/domain/incident.js` (`normalizeRelatedIssues`) | `read:jira-work` | **A. Implemented and verified (unit/mocked); B. Awaiting authorized test-site verification** | Link two test issues (`blocks` / `relates to`) and verify safe `/browse/KEY` navigation via bridge. |
| **Related past work** (Jira JQL/text similarity) | `src/services/related-past-work.js` + `src/domain/related-past-work.js` | `read:jira-work` | **A. Implemented and verified (unit/mocked); B. Awaiting authorized test-site verification** | Create two similar issues in a test project and confirm overlap factors and non-causal boundary appear. |
| **Teamwork Graph: Goals** (`jiraWorkItemGoals`) | `src/services/teamwork-graph.js` + `src/domain/teamwork-graph.js` (`id`, `key`, `name`, `description`, `url`, `updatedAt`, `archived`) | `read:graph:issue:jira`, `read:graph:goal:atlassian` | **B. Implemented, awaiting org-admin Teamwork Graph scope approval & test records** | Confirm org-admin consent on test org, link an Atlassian Goal to a test Jira issue, and verify live rendering. |
| **Teamwork Graph: External Deployments** (`jiraWorkItemLinkedExternalDeployments`) | `src/services/teamwork-graph.js` (`displayName`, `label`, `state`, `environment`, `provider`, `url`, `region`, `createdAt`, `lastUpdatedAt`) | `read:graph:issue:jira`, `read:graph:deployment:external` | **B. Implemented, awaiting org-admin consent, connected deployment provider & test records** | Connect a test CI/CD provider, link a failed/successful deployment, and verify timeline + lead generation. |
| **Teamwork Graph: External Pull Requests** (`jiraWorkItemLinkedExternalPullRequests`) | `src/services/teamwork-graph.js` (`title`, `displayId`, `status`, `provider`, `url`, `createdAt`, `lastUpdatedAt`) | `read:graph:issue:jira`, `read:graph:pull-request:external` | **B. Implemented, awaiting org-admin consent, connected SCM provider & test records** | Link an open/merged PR in the test site and verify PR card, timestamps, and non-causal verification lead. |
| **Evidence receipt & offline verification** (`SHA-256`) | `src/domain/evidence-receipt.js` + Custom UI JSON download + `tools/verify-evidence-receipt.js` | None required | **A. Implemented and verified offline; B. Awaiting live JSON export test** | Download `<ISSUE>-traceback-evidence.json` from the panel and verify with `npm run verify:receipt < export.json`. |
| **Custom UI iframe mount (`traceback-custom-ui` -> `dist/frontend-custom`)** | `src/frontend-custom/*` bundled via `npm run build:custom-ui` (`esbuild`) with official `@forge/bridge` into `dist/frontend-custom/{index.html,styles.css,app.bundle.js}` | None extra | **A. Implemented and unit-tested; E. Live Jira desktop & Android Chrome mount unverified until staged** | Deploy to isolated staging test site and observe desktop Chrome + Android Chrome rendering and `forge logs`. |
| **Telemetry / logs / metrics / traces** | None | None | **C. Not implemented (by design)** | Out of scope; UI explicitly discloses telemetry is not connected. |

---

## Safe Live-Verification Procedure (Non-Production Test Tenant Only)

Execute only after confirming the target domain is an isolated non-production developer/test tenant and receiving explicit approval to stage:

1. **Pre-flight checks (local / CI):**
   - `npm ci`
   - `npm test`
   - `npm run evaluate:incidents`
   - `npm run lint:syntax`
   - `npm run lint:frontend`
   - `npx --yes @forge/cli@15.1.0 lint`
2. **Isolated staging deployment & install (never production, never `--confirm-scopes`):**
   - Deploy `work/restore-full-ui-2026-12-09` to the staging environment (`-e staging`) and install/upgrade only on the verified test site.
   - Have the test organization administrator review and approve Teamwork Graph scopes explicitly in Atlassian Admin if required.
3. **Minimum live evidence to collect and record in `docs/ACCEPTANCE_EVIDENCE.md`:**
   - **UI rendering (Desktop Chrome & Chrome on Android):** Screenshot showing expanded `TraceBack Context Engine` panel content (not blank), issue summary, status, priority, and sample toggle.
   - **Resolver execution:** `forge logs --environment staging --since 10m --limit 100 --verbose` confirming `getIssueContext` invocation without uncaught errors.
   - **Jira issue, changelog, and related work:** Observe a test issue with description, >=2 status/priority changes, and >=1 linked Jira issue; verify timeline offsets anchor to `created` and `/browse/KEY` navigation opens the linked issue.
   - **Teamwork Graph categories (goals, deployments, pull requests):**
     - Case 1 (missing org-admin consent / unconfigured connector): confirm panel displays `unavailable` or `empty` honestly with non-blocking warning and never treats absence as proof.
     - Case 2 (consented test org with seeded goal + deployment + PR): confirm all 3 categories render with valid `https://` source links, pagination warnings if >125 items, and ranked leads with verification steps and falsifiers.
   - **Receipt verification:** Download `<KEY>-traceback-evidence.json` from the Custom UI panel and verify `node tools/verify-evidence-receipt.js < <KEY>-traceback-evidence.json` exits `0` (`PASS`), and exits non-zero if a field is tampered.
