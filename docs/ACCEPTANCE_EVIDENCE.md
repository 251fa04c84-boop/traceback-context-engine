# AUTHORITATIVE ACCEPTANCE STATUS — 20 DECEMBER 2026

This update supersedes earlier status statements below where they conflict; historical records remain for audit trail.

- **Staging deployment:** guarded workflow [#50607274505](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50607274505) deployed Forge Staging 2.8.0 to the isolated DEV target. The install step reported the app was already installed; no reinstall occurred. No production environment was touched.
- **Live Jira panel:** synthetic issue TBTI-1 rendered with 3 timeline events, 2 next checks, 0 contradictions, 0 returned Teamwork Graph records, 2 related Jira items, evidence summary/unknowns, snapshot fingerprint, copy actions and JSON download. The exact installed source binding has not been independently surfaced. TBTI-1 through TBTI-4 are synthetic.
- **Actual downloaded export:** the panel download produced a 7,922-byte JSON file retrieved on the user's Android device. The corrected PR #101 CLI verifier returned PASS for internal snapshot/receipt consistency. A separately tampered temporary copy was rejected (exit code 1); the original file was not modified. This unkeyed SHA-256 check does not authenticate source, creator, or origin and is not a digital signature.
- **Rovo:** no Chat/Ask Rovo entry was visible on checked Jira/JSM/Confluence surfaces; live agent discovery and invocation remain unverified.
- **MCP:** Staging external exposure is enabled and the manifest declares a read-only tool; external OAuth consent, client discovery and invocation remain unverified.
- **Teamwork Graph:** the fresh TBTI-1 query returned Jira issue links/user relationships but no external deployment, pull-request, repository, service or goal records. This does not prove those records do not exist elsewhere.
- **Two-user isolation:** only one live assignable Atlassian identity was verified; distinct-user runtime isolation remains unverified.
- **Code review:** PRs #97–#101 and documentation PR #98 remain open/unmerged pending genuine independent review. Do not treat self-review or green CI as approval.
- **Judge distribution:** no verified public Forge installation URL or public YouTube demo is recorded. The entrant must complete the public demo, installation/distribution, legal/provenance declarations and Devpost submission personally.

No production deployment/install/upgrade, scope expansion, excluded-tenant access, review bypass, fabricated evidence or Devpost submission occurred.

---

# CURRENT ACCEPTANCE STATUS — 20 DECEMBER 2026

Application source candidate `ff630a40bcf884c3e1085549ef48298191c4e9d4` passed [CI #50569020298](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50569020298): 4,376 tests passed, 0 failed, 0 skipped; 20 synthetic benchmark scenarios (17 TP, 0 FP, 0 FN, 0 priority mismatches; F1 1.0); dependency-tree checks, patched ProseMirror validation, syntax/frontend lint, Forge CLI lint and strict npm audit (0 vulnerabilities). The mainline snapshot PR #95 then passed [CI #50572411253](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50572411253): 4,385 tests, 0 failures, 0 skipped, with the same synthetic benchmark and zero audit findings. Its guarded staging workflow [#50572411239](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50572411239) passed validation; deployment was skipped on the PR event. These synthetic results are fixture regression consistency only, not real-world RCA accuracy.

The Jira issue-context panel was manually observed on isolated synthetic test tenant `traceback-dev-2026.atlassian.net`, Forge DEV environment `traceback-day2-2026`, app v2.4.0 from an earlier application source snapshot. The current application source candidate has not been redeployed there.

The observed panel displayed TBTI-1, bounded Jira history, an explicit TBTI-2 relationship, and synthetic related-work candidate TBTI-4. TBTI-2/TBTI-3 boilerplate-only similarity matches were excluded. Graph goal/deployment/pull-request categories were empty. All sample issues and metrics are synthetic.

Rovo agent invocation, MCP client invocation, two-user isolation, genuine linked Graph delivery records, final judge installation access and public demo remain UNVERIFIED or PENDING. The actual downloaded panel export and tamper check are now verified as an unkeyed internal-consistency check; see the authoritative update above. PR #95 is ready for independent review but remains unmerged; PR #94 is closed as superseded. Independent human review is outstanding. No production deployment or mutation occurred.


---

# Live acceptance evidence — human-run record

**Current application source:** `ff630a40bcf884c3e1085549ef48298191c4e9d4`; current mainline snapshot: ready-for-review PR #95. The additional snapshot-only tests exercise seeded generated invariants, mocked two-user permission isolation, and panel/Rovo shared-result parity. They are deterministic fixtures and do not substitute for live acceptance.

**Environment:** isolated development/test tenant `traceback-dev-2026.atlassian.net`, Forge environment `traceback-day2-2026`. App version **2.4.0** deployed successfully and installed on this test tenant. No production deployment, install, upgrade, or mutation occurred.

## Human-run acceptance observations — 18 December 2026

| Check | Observed result | Interpretation |
|---|---|---|
| Jira issue-context panel | TBTI-1 panel rendered after refresh on app v2.4.0 | Pass for this isolated test tenant |
| Jira issue snapshot | TBTI-1 summary, Open status, Medium priority displayed | Pass |
| Jira change history/timeline | 3 timeline events; Jira history available; one history record | Pass for available bounded sample; not full history guarantee |
| Explicit linked Jira work | TBTI-2 shown as a `relates to` link | Pass; relationship is not proof of causation |
| Empty Teamwork Graph state | 0 linked goals, deployments, pull requests; UI labels Graph as empty and explains limitations | Empty-state rendering pass; actual linked delivery data and admin consent remain unverified |
| Evidence receipt | v4 SHA-256 evidence and receipt metadata digests displayed | Pass for normalized snapshot consistency; not signature or source-authenticity proof |
| Boilerplate similarity filtering | TBTI-2 and TBTI-3 not returned as text-similarity matches after v2.4.0 | Pass for this synthetic fixture set |
| Positive text similarity | Synthetic TBTI-4 returned for TBTI-1 with 5/12 matched terms: `5xx`, `api`, `deployment`, `latency`, `p95`; IDF-weighted relative match 0.288 | Pass; ranking signal only, not confidence or causation |
| Rovo agent discovery/action | Not yet tested in the live Rovo UI | Unverified |
| MCP visibility/client invocation | Not yet tested with Rovo Studio or an external MCP client | Unverified |
| Two-user permission isolation | No two-account live comparison yet | Unverified |
| Real linked Teamwork Graph delivery records | No genuine linked deployment, PR, or goal shown in panel | Unverified |

**Important evidence boundary:** TBTI-1 through TBTI-4 are explicitly synthetic test issues. TBTI-4 was created solely to validate positive Jira text similarity. No Jira issue links were added to TBTI-4. TBTI-1's explicit TBTI-2 relationship is separate from the TBTI-4 text-similarity result. No real telemetry, logs, traces, deployments, pull requests, goals, customer impact, or root cause were demonstrated.

**Instructions:** retain sanitized screenshots of the accepted panel and keep all unverified checks labelled as such. Never use the synthetic sample as live customer evidence.

## Jira issue-context panel

| Account | Issue key | Timestamp | Expected | Observed | Screenshot link |
|---|---|---|---|---|---|
|  |  |  |  |  |  |

## Teamwork Graph source states

| Graph state | Account | Issue key | Timestamp | Expected | Observed | Screenshot link |
|---|---|---|---|---|---|---|
| Available |  |  |  |  |  |  |
| Empty |  |  |  |  |  |  |
| Partial |  |  |  |  |  |  |
| Unavailable |  |  |  |  |  |  |
| Permission denied |  |  |  |  |  |  |

## Rovo discovery and invocation

| Check | Account | Issue key | Timestamp | Expected | Observed | Screenshot link |
|---|---|---|---|---|---|---|
| Agent discovery |  |  |  |  |  |  |
| Skill discovery/selection |  |  |  |  |  |  |
| Investigation action invocation |  |  |  |  |  |  |

## Atlassian MCP visibility and invocation

| Check | Account | Issue key | Timestamp | Expected | Observed | Screenshot link |
|---|---|---|---|---|---|---|
| MCP tools visible to authorized user |  |  |  |  |  |  |
| MCP investigation tool invocation |  |  |  |  |  |  |

## Two-user permission isolation

| Account | Issue key | Timestamp | Expected | Observed | Screenshot link |
|---|---|---|---|---|---|
| User A — authorized records |  |  |  |  |  |
| User B — restricted records |  |  |  |  |  |
| Cross-user leakage check |  |  |  |  |  |

## Shared-surface parity

| Surface | Account | Issue key | Timestamp | Expected | Observed | Screenshot link |
|---|---|---|---|---|---|---|
| Jira panel |  |  |  |  |  |  |
| Rovo action |  |  |  |  |  |  |
| MCP tool |  |  |  |  |  |  |


## Historical candidate status — 6 December 2026 (superseded)

PR #62 exact head `423996849013419bc32863c669d78a19d1d4a0a0` passed validation-only CI run [#47657694532](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47657694532). This does not fill any human observation field below. No current-candidate deployment, installation, live Jira/Graph acceptance, Rovo/MCP invocation or two-user permission-isolation test is claimed. Keep every observation blank until directly observed on an authorized separate test site.


## Connected Atlassian read checks — 7 December 2026

These observations were made through the connected Atlassian integration against the disposable site `traceback-testing.atlassian.net`. They are connector/API observations, **not** acceptance of the current Forge app build or browser panel.

| Check | Observed result | Interpretation |
|---|---|---|
| Jira project discovery | Project `KAN` (`My Kanban Space`) returned | Jira project read works for the connected account |
| Synthetic issue discovery | `KAN-1`, `KAN-2`, `KAN-3` returned | Three labelled test issues are visible |
| Issue/comment reads | `KAN-1` and `KAN-2` issue/comment context returned | Issue and comment retrieval works through the connector |
| Teamwork Graph issue/comment context | Context/object hydration returned for `KAN-1` and `KAN-2` | Jira work item/comment Graph path is observable |
| External Graph categories | Targeted `ExternalDeployment`, `ExternalPullRequest`, `ExternalRepository`, and `ExternalService` queries returned no relationships for `KAN-1` or `KAN-2` | No external delivery evidence is available in this test data; integration failure is not established |
| Rovo search | Query for `"KAN-1" API service outage` returned zero results | Rovo discovery/action invocation remains unverified |
| Jira changelog depth | `KAN-1` and `KAN-2` each returned one history entry: a single status transition from `To Do` to their current workflow status | The synthetic records verify basic history retrieval only; they do not provide a rich incident timeline or independent deployment/change corroboration |
| Comment depth | One synthetic comment returned for each of `KAN-1` and `KAN-2` | Comments explicitly preserve uncertainty; no root cause is established |
| External delivery links | Full Graph context for `KAN-1` and `KAN-2` showed Jira user/comment relationships but no external deployment or pull-request targets in the returned relationship set | These tested issues do not supply linked delivery evidence; this is not proof that the site or Graph integration lacks all such data |

The issue descriptions/comments explicitly preserve uncertainty: deployment is a hypothesis only, and no root cause is confirmed. Do not infer causation from temporal proximity.

The earlier human-run acceptance tables below are historical and remain blank. The 20 December 2026 Staging 2.8.0 panel and downloaded-export observations are recorded in the authoritative update at the top. MCP client invocation and second-user permission-isolation are still not claimed.


## Latest exact-head CI validation — 7 December 2026

PR #62 head `85bdf57fd89bf5d320c2eac8beeaa862c8be2812` passed GitHub Actions [run #47786554991](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47786554991). The `unit-tests` job completed successfully: 4,273 tests passed, 0 failed, 0 skipped; 20 synthetic incident regression scenarios reported 17 true positives, 0 false positives, 0 false negatives and 0 priority mismatches; dependency audit reported 0 vulnerabilities; syntax lint, frontend bundle lint and Forge CLI 15.1.0 validation passed. This is automated validation only, not live Forge app acceptance or real-world RCA accuracy. The candidate remains undeployed, uninstalled, draft and unmerged.


## Additional native Jira link and Rovo capability checks — 7 December 2026

- Read-only Jira `listJiraIssueRemoteIssueLinks` checks returned an empty link list (`data: []`) for each synthetic issue `KAN-1`, `KAN-2`, and `KAN-3`. This independently confirms that these issues have no native Web links in Jira's issue Web links section; it does not establish that external deployment/PR integrations are unavailable site-wide.
- Atlassian operation discovery for Rovo agent listing and invocation did not surface a dedicated Rovo agent discovery/invocation operation in the connected operation catalogue. Rovo search remains a separate capability; a zero-result search is not an invocation test. Record agent discovery/invocation as unverified rather than unavailable universally.
- No remote links or Graph relationships were created to manufacture demo evidence. All checks in this section were read-only.


## PR scope/dependency diff audit — 7 December 2026

Compared PR #62's current branch `package.json` with base branch `release/codegeist-clean-mainline-2026-12-02`: runtime dependencies are unchanged, and devDependencies are unchanged. The package diff adds the `evaluate:held-out` script and extends syntax lint to cover the held-out evaluator; no dependency was added or upgraded. The PR changed-file list does not include `manifest.yml`, so this PR introduces no manifest or Forge scope diff. This is a source-diff observation, not a substitute for administrator consent or a live permission test.


## Official Teamwork Graph scope semantics audit — 7 December 2026

The current manifest requests exactly the object scopes used by the curated Graph fields in `src/services/teamwork-graph.js`:

| Query/evidence | Required object scopes | Manifest declaration |
|---|---|---|
| Jira work item traversal | `read:graph:issue:jira` | Present |
| Linked goals (`jiraWorkItemGoals`) | `read:graph:goal:atlassian` plus Jira issue scope | Both present |
| Linked deployments (`jiraWorkItemLinkedExternalDeployments`) | `read:graph:deployment:external` plus Jira issue scope | Both present |
| Linked pull requests (`jiraWorkItemLinkedExternalPullRequests`) | `read:graph:pull-request:external` plus Jira issue scope | Both present |

Official Atlassian references: [Teamwork Graph scopes](https://developer.atlassian.com/platform/teamwork-graph/scopes/) and [curated queries](https://developer.atlassian.com/platform/teamwork-graph/curated-queries/). Atlassian documents that every object type needs both an app-declared scope and site-admin grant. Critically, an ungranted scope can make a query return successful but empty results; this is not surfaced as a GraphQL error. Admin restrictions and the current user's normal product permissions also filter results. Therefore the observed empty Graph responses for KAN-1/KAN-2 cannot distinguish genuinely unlinked records from missing admin consent, disabled scopes, or user-level visibility. The UI's empty-state caveat is necessary and must remain. Scope declarations in the PR are correct for the current curated query object types, but actual admin consent remains unverified.

Atlassian's Forge `requestTeamworkGraph` documentation confirms calls execute as the current user and require both manifest scopes and current-user Graph permissions: [requestTeamworkGraph reference](https://developer.atlassian.com/platform/forge/apis-reference/ui-api-bridge/requestTeamworkGraph/). No manifest change or scope expansion is proposed by this audit.


## Additional current-user PR index query — 7 December 2026

The connected Atlassian `getPullRequests` read was queried with text terms for `KAN-1` / `API service outage` and `KAN-2` / `suspected deployment regression`. Both returned zero hydrated PRs (`scope: graph_candidates`, `postHydrationFilters: queryText`). This is an additional negative observation in the current user's graph-indexed PR candidate scope only. It does not establish that no PR exists elsewhere in the organization, outside the connector's indexed data, or outside the current user's visibility. No PR was created or linked as part of this check.


## Latest documentation-head CI — 7 December 2026

The current PR #62 documentation head `fd3854d1b0237b7bf9710281cbcbcc0ae7badcdd` passed GitHub Actions run [#47788018151](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47788018151). The `unit-tests` job completed successfully: 4,273 tests passed, 0 failed, 0 skipped; 20 synthetic incident scenarios reported 17 true positives, 0 false positives, 0 false negatives and 0 priority mismatches; npm audit reported 0 vulnerabilities; syntax lint, frontend lint and Forge CLI 15.1.0 manifest/source validation passed (`No issues found`). The reviewed upstream React peer-range mismatch (`react-scrolllock@5.0.1` declares React 16 while the app uses React 18.3.1) remains as a non-blocking warning and is documented in `docs/DEPENDENCY_AUDIT.md`. This is validation-only and does not establish live Forge, Graph, Rovo/MCP or two-user acceptance, nor real-world RCA accuracy.


## Latest exact-head CI — 7 December 2026 (run #47788281023)

PR #62 head `179023ce8faf9a98e4a6b730eaf0a777e6c9766b` passed validation-only GitHub Actions run [#47788281023](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47788281023). The `unit-tests` job completed successfully:

- **4,273 tests passed; 0 failed; 0 skipped.**
- The 20-scenario synthetic incident evaluator reported 17 true positives, 0 false positives, 0 false negatives and 0 priority mismatches.
- Dependency audit reported 0 vulnerabilities.
- Lockfile/dependency-tree checks, patched ProseMirror validation, syntax lint and frontend bundle lint passed.
- Forge CLI 15.1.0 validation reported “No issues found.” The CLI warned that 16.1.0 is newer; no upgrade was applied.

This is exact-head automated validation only. It does not establish live Forge panel acceptance, Graph admin consent/linked external evidence, Rovo/MCP invocation, two-user permission isolation, or real-world RCA accuracy. PR #62 remains draft and unmerged; no deployment, installation, upgrade, registration, scope change or tenant mutation occurred.


## Latest exact branch-head CI — 7 December 2026 (run #47788999769)

PR #62 head `a2b9d3333af181fbba119b0f81b78b2e01880d90` passed validation-only GitHub Actions run [#47788999769](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47788999769). The `unit-tests` job completed successfully: **4,273 tests passed, 0 failed, 0 skipped**; 20 synthetic incident scenarios reported 17 TP, 0 FP, 0 FN and 0 priority mismatches; npm audit reported 0 vulnerabilities; lockfile/dependency-tree checks, patched ProseMirror validation, syntax lint, frontend lint and Forge CLI 15.1.0 manifest/source validation passed (“No issues found”). This exact-head CI result validates automated checks only. It does not establish browser acceptance, live Graph admin consent or linked external evidence, Rovo/MCP invocation, two-user permission isolation, or real-world RCA accuracy. The head is a documentation-only update after the application/test candidate. PR #62 remains draft and unmerged; no deploy, install, upgrade, registration, scope change or tenant mutation occurred.


## Exact-head validation — 7 December 2026 (related-past-work receipt integrity)

PR #62 head `fd15450437cc0595a629756bc970fb952ad7e9dc` passed GitHub Actions [run #47790670196](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47790670196). The run completed successfully on the exact current branch head.

- Unit tests, labelled incident regression fixtures, dependency-tree checks, patched ProseMirror validation, syntax lint and frontend lint passed.
- npm audit reported 0 vulnerabilities.
- Forge CLI 15.1.0 manifest/source validation completed with “No issues found.”
- Regression coverage confirms a related-past-work search skipped for insufficient safe issue/project context remains `not_searched` in the canonical snapshot, receipt source states and offline receipt verification. It is not collapsed into `unavailable` or misrepresented as an empty search.
- PR head and branch head both resolve to the validated SHA above. PR #62 remains open, draft and unmerged.

This is automated validation only. It does not establish live Forge panel/export acceptance, Rovo or MCP invocation, Graph admin consent or linked external delivery records, two-user permission isolation, or real-world RCA accuracy. No install, deploy, upgrade, registration, scope change or tenant mutation occurred.


## Fresh read-only Jira and Teamwork Graph probe — 7 December 2026

A fresh connected-Atlassian read-only check was performed against the disposable synthetic Jira fixture KAN-1:

- Jira issue read returned `[SYNTHETIC] API service outage`, status `In Progress`, priority `High`, and the `synthetic` / `traceback-test` labels. Its description explicitly says this is fabricated test data and the cause is unknown.
- The Jira changelog returned one status transition, `To Do → In Progress`. This is a status-change observation, not proof of a deployment or cause.
- Teamwork Graph summary and full traversal returned the issue, its synthetic investigation comment and user relationships. No linked ExternalDeployment, ExternalPullRequest, ExternalRepository, ExternalService or Goal target appeared in this traversal.
- The Graph response explicitly warns that some relationship families are TTL-limited to a 90-day retention window. Therefore this result is scoped to the connected caller, this issue, this traversal and the available retention window; it is not evidence that no such records exist elsewhere in the site or outside that window.
- All calls were read-only. No issue, comment, relationship, permission or tenant setting was changed.

This probe confirms that the connected test tenant currently supplies Jira issue/changelog data and a limited Graph context, but it does not satisfy the external-delivery-evidence acceptance case. The synthetic comment remains a lead for investigation only; no causal conclusion is supported.


## Latest exact branch-head CI — 7 December 2026 (run #47793358283)

PR #62 branch head `75ab1659844f8512d62f074b46305074d874d4bd` passed validation-only GitHub Actions run [#47793358283](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47793358283). The `unit-tests` job completed successfully: 4,274 tests passed, 0 failed, 0 skipped; 20 synthetic incident scenarios reported 17 true positives, 0 false positives, 0 false negatives and 0 priority mismatches; npm audit reported 0 vulnerabilities; lockfile/dependency-tree checks, patched ProseMirror validation, syntax lint, frontend lint and Forge CLI 15.1.0 manifest/source validation passed (”No issues found”). This is automated validation only, not live Forge app acceptance or real-world RCA accuracy. The candidate remains undeployed, uninstalled and browser-unaccepted; all human-run acceptance fields above remain blank until observed.


## Latest exact branch-head CI — 7 December 2026 (run #47836173299)

The current PR #62 branch head `0d402b7e29433e33535a6c3d776e021bb8929323` passed GitHub Actions [run #47836173299](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47836173299). All CI steps completed successfully: lockfile install, complete dependency-tree inspection, patched ProseMirror validation, dependency audit, unit tests, synthetic incident evaluation, syntax lint, frontend lint and Forge CLI manifest/source validation. The application/test parent candidate's recorded test and synthetic metrics are stated above; this branch-head run confirms the documentation-only follow-up did not break the CI pipeline. This remains automated validation only and does not satisfy live Forge, Rovo, MCP, two-user or held-out-data acceptance.

## Latest exact branch-head CI — 7 December 2026 (run #47836736512)

PR #62 exact branch head `beb2880dccc830d6b1ecdc36de2ccc2f7c83ec4f` passed GitHub Actions [run #47836736512](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47836736512) (run number 1500). The `unit-tests` job completed successfully. Lockfile installation, full locked dependency-tree inspection, patched ProseMirror validation, npm audit, `npm test`, synthetic incident fixture evaluation, syntax lint, frontend lint, and Forge CLI manifest/source validation all passed. This confirms automated validation of the current documentation head; it does not establish live Forge installation/browser acceptance, Graph admin consent or linked external records, Rovo/MCP invocation, two-user permission isolation, or real-world RCA accuracy. PR #62 remains open, draft and unmerged. No installation, deployment, upgrade, registration, scope change or tenant mutation occurred.

## Exact current-head CI and local validation — 7 December 2026

PR #62 head `0ebd7fedb073e3a933de5c95c8d4c98a06e619a1` passed GitHub Actions run [#47837382570](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47837382570). The `unit-tests` job completed successfully; all 16 job steps succeeded, including lockfile installation, complete dependency-tree inspection, patched ProseMirror validation, npm audit, unit tests, synthetic incident evaluation, syntax lint, frontend lint and Forge CLI 15.1.0 manifest/source validation. This run validates this exact documentation head and the application/test source inherited from the previously validated candidate. It does not establish live Forge acceptance or real-world RCA accuracy.

A separate local validation on the same checked-out commit in Termux (Node v24.22.3, npm 12.2.3) also completed successfully: `npm test` reported 4,274 passed, 0 failed, 0 skipped; `npm run lint:syntax`, `npm run evaluate:incidents` and `npm run lint:frontend` all exited 0. The frontend bundle was 78.8 KB. These local results are environment-specific corroboration, not a substitute for CI or live acceptance.

PR #62 remains open, draft and unmerged. No deployment, installation, upgrade, registration, scope change or tenant mutation occurred. Remaining live acceptance gates are unchanged: authorized current-candidate installation and browser-panel/export acceptance; genuine linked Graph records and admin-consent behavior; live Rovo and MCP invocation; two-user permission isolation; independently adjudicated held-out evaluation; and accepted-build demo/submission artifacts.

## Local synthetic evidence-receipt demonstration — 7 December 2026

The user ran `npm run demo:receipt -- ./artifacts/evidence-export.json` from the Termux checkout after syncing the application/test candidate to `67b02e24e2e9d401698841f5f5ffc3f5d1c407e9`.

- Step 1 exported a synthetic investigation fixture and the offline verifier returned exit code 0: the receipt was internally consistent with the supplied normalized snapshot.
- Step 2 changed the synthetic deployment state in a separate tampered export; the verifier returned the expected failure (“receipt does not match the supplied normalized snapshot and metadata”).
- The demo script itself exited 0, confirming both expected outcomes. The repository working tree was clean after the run.
- The verifier explicitly states that unkeyed SHA-256 does not authenticate the source, creator or receipt origin.

This is a reproducible synthetic tamper-detection demonstration only. It is not a live Jira export, digital signature, authenticated audit trail or proof of source authenticity. Live installed-app export acceptance remains outstanding.

## Latest exact-head CI — 7 December 2026 (run #47841012529)

PR #62 exact head `4182b2bdd486660675e9b02ac70074ea71f89f89` passed GitHub Actions [#47841012529](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47841012529). Every step in the `unit-tests` job succeeded, including locked dependency installation, dependency-tree and patched ProseMirror checks, npm audit, unit tests, synthetic incident evaluation, syntax lint, frontend lint and Forge CLI 15.1.0 manifest/source validation. This is exact-head automated validation only. It does not establish live Forge browser acceptance, Graph admin consent or genuine linked external records, Rovo/MCP invocation, two-user permission isolation, or real-world RCA accuracy. PR #62 remains draft and unmerged; no deployment, installation, upgrade, registration, scope change or tenant mutation occurred.


## Latest documentation-head validation and read-only probe — 7 December 2026

The PR #62 documentation head `100f57f9f6cc611978d1d285bde68e478296b3ba` passed GitHub Actions run [#47848037994](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47848037994) (run number 1517). The `unit-tests` job completed successfully, including lockfile installation, dependency-tree inspection, patched ProseMirror validation, dependency audit, unit tests, labelled incident regression evaluation, syntax lint, frontend lint and Forge CLI manifest/source validation. No new numerical test-count or audit-count claim is made for this documentation-head run. The separately recorded local result of 4,274 tests applies to application/test candidate `f1d80b5`, not this later docs-only head.

A fresh read-only Atlassian connector check returned KAN-1 as a synthetic Jira issue with one comment and one status transition. Teamwork Graph summary showed user and comment relationships; no deployment, pull-request or goal relationship appeared in that issue's returned summary. The response included a 90-day retention warning for some relationship families. This is a scoped connector observation only, not Forge app/browser acceptance, proof of tenant-wide absence, proof of Graph admin consent, or a root-cause finding. No tenant records, links, permissions or settings were changed.

PR #62 remains open, draft and unmerged. Human-run acceptance fields remain blank. Live app installation/browser acceptance, Graph admin-consent and genuine linked-record verification, Rovo/MCP invocation, two-user permission isolation, held-out evaluation and submission artifacts remain outstanding.

## Latest exact-head validation and read-only tenant probe — 7 December 2026

PR #62 head `fdbde789dd0eab197716e2840c84bee31a81631c` passed exact-head GitHub Actions [run #47850086219](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47850086219). All 13 substantive `unit-tests` job steps succeeded: locked dependency installation, full dependency-tree inspection, patched ProseMirror validation, dependency audit step, automated tests, labelled incident regression evaluation, syntax lint, frontend lint and Forge CLI manifest/source validation. The job summary does not expose numeric test or audit counts.

A subsequent read-only connector check on `traceback-testing.atlassian.net` confirmed KAN-1 remains explicitly synthetic, In Progress and High priority, with one synthetic investigation comment and no issue links in the returned Jira evidence. Teamwork Graph summary returned user and comment relationships; no deployment, pull-request or goal relationship appeared. The response again warned that some relationship families are limited to a 90-day retention window. This is scoped caller-visible evidence only: it does not prove site-wide absence, app runtime access, Graph admin consent, or root cause. No tenant records, links, permissions or settings were changed.

PR #62 remains open, draft and unmerged. No installation, deployment, upgrade, registration, scope change or merge occurred. The automated CI result does not close the human-run live acceptance gates.

## Latest exact PR-head CI — 7 December 2026 (run #1524)

PR #62 head `43bf037319ef4515626065c89ad63d720bac46fb` passed exact-head GitHub Actions [run #47852568204](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47852568204). All 13 substantive `unit-tests` job steps succeeded, including automated tests, labelled synthetic incident regression evaluation, syntax/frontend lint, dependency checks and Forge CLI manifest/source validation. The retrieved job summary does not expose a numeric test count or audit vulnerability count; neither is asserted for this run.

The evaluator regression fixes inconsistent annotator-pair orientation when annotation input order differs and confirms the expected two-rater disagreement fixture. This is evaluator correctness coverage only. It is not a held-out incident result, real-world RCA accuracy, or live product acceptance. The human observation tables above remain blank until directly observed on an authorized test site. PR #62 remains open, draft and unmerged; no install, deployment or tenant mutation occurred.


### Exact-head follow-up — 20 December 2026

- Candidate application/test commit: `ff630a40bcf884c3e1085549ef48298191c4e9d4`; GitHub Actions [run #1899](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50569020298) passed: **4,376 tests, 0 failures, 0 skipped**, 20 synthetic regression scenarios (17 TP, 0 FP, 0 FN, 0 priority mismatches; F1 1.0), dependency-tree checks, patched ProseMirror validation, syntax/frontend lint, Forge CLI lint (`No issues found`) and strict npm audit (0 vulnerabilities).
- Added a field-level Teamwork Graph permission-denial regression: readable deployment evidence remains available as `partial`, the result carries `reason: permission-denied`, and the warning does not expose restricted upstream error details.
- Removed one duplicated Jira `search/jql` pagination regression test while retaining the remaining test.
- These are deterministic service/fixture checks only. They do not establish live Teamwork Graph records, real-user authorization isolation, Rovo/MCP runtime acceptance, or real-world RCA accuracy.
