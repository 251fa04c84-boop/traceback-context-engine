> **Submission readiness — 2 December 2026.** This remains a draft, not a final submission. The current clean-mainline candidate is [PR #60](https://github.com/251fa04c84-boop/traceback-context-engine/pull/60), open/draft/unmerged. Its exact application-source CI [#46836717571](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46836717571) passed **4,205 tests, 0 failures, 0 skips**, including 100,000 deterministic generated property cases, 2,000 concurrent Graph investigations, 1,000 repeated-cursor attacks, 1,000 concurrent Rovo action invocations and 250 mismatched-issue attacks. npm audit reported **0 vulnerabilities**; syntax, frontend, locked dependency checks and Forge CLI 15.1.0 lint passed. The latest matching staging workflow safety validation [#46836717574](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46836717574) passed with deployment skipped.
>
> App version **2.5.0** was previously deployed and installed on the separate developer site using earlier source snapshot `b8bb3aa5943b32e417e3a72b92e1ba3f6528bc36`; the current PR #60 head has not been redeployed or browser-accepted. Live Jira, genuine Teamwork Graph data, Rovo/MCP invocation, two-user permission acceptance, judge installation URL, public YouTube demo and final Devpost submission remain unverified. See [the current release and proof status](CODEGEIST_RELEASE_STATUS_2026-12-02.md) before using any claims.
>
> PR #58's external-reference review and PR #57's guarded staging workflow remain draft/unmerged. No third-party source code was copied, no production deployment or scope approval was performed, and no Devpost entry was submitted.
# TraceBack Context Engine — Codegeist 2026 submission draft

> **Status: draft only.** This copy is prepared from the current repository implementation and recorded acceptance evidence. Do not submit it as final until the release gates at the end are complete. Replace bracketed fields only with verified facts. An earlier app version 2.5.0 build is installed on the test site; the current clean-mainline PR #60 candidate has not been redeployed. Do not claim live feature acceptance until discovery, invocation and permission checks pass.

## Suggested category

**Apps for Software Teams**

## Short description

TraceBack brings source-linked Jira and delivery context into one investigation workspace, helping engineers see what is connected, what is missing, and what to verify next—without mistaking correlation for root cause.

## Project description

When a software incident appears in Jira, the issue rarely contains the full story. Related work may be spread across other Jira issues, Atlassian goals, deployments, and pull requests. Engineers lose time switching between systems and can easily overinterpret a nearby deployment or linked work item as the cause.

TraceBack Context Engine is a native Atlassian Forge Jira issue-context app. It reads the active Jira issue as the signed-in user, gathers linked Jira work and available Teamwork Graph evidence, and presents that context in one investigation panel. Each result retains its source link and relationship information. The panel distinguishes available, genuinely empty, partial, and unavailable evidence so a missing permission or failed connector is not presented as proof that no record exists. It also places bounded Jira issue-change history into the cross-source timeline, including status and priority changes, with partial-history disclosure.

TraceBack also ranks deterministic investigation leads from observed evidence and timestamps. Each lead explains why it is worth checking and points back to the source record. These are investigation suggestions—not root-cause predictions, probabilities, or claims of causation. The app does not invent telemetry, logs, traces, metrics, deployments, or pull requests when those systems are not connected.

The design is deliberately read-only. Jira and Teamwork Graph requests execute as the current user; linked content is treated as untrusted evidence; external links must be HTTPS; and the app does not roll back deployments, change feature flags, edit Jira issues, or perform production actions.

### What is implemented in the core app

- Native Forge `jira:issueContext` panel for Jira's new issue view.
- Current-user Jira issue retrieval and normalization.
- Related Jira work items with relationship labels and safe same-site links.
- Curated Teamwork Graph retrieval for linked Atlassian goals, external deployments, and external pull requests.
- Bounded pagination, stable-ID deduplication, request deadlines, and partial-result preservation.
- Explicit available, empty, partial, and unavailable states.
- Evidence-linked, deterministic investigation leads with rationale, verification steps, and falsifiers.
- Bounded current-user Jira changelog retrieval (newest 50-entry page), visible partial/unavailable states, and explicit history-based leads for issue reopening and priority escalation.
- Schema-versioned SHA-256 evidence snapshot fingerprint (schema v2) covering normalized Jira changelog and Graph evidence.
- Cross-source timeline keeps the newest 400 events; the panel shows the newest 30 chronologically and explicitly anchors relative offsets to Jira issue creation time.
- History-derived leads for issue reopening and priority escalation include verification steps and falsifiers, not causal claims.
- Cross-source timeline keeps the newest 400 events; the panel shows the newest 30 chronologically and explicitly anchors relative offsets to Jira issue creation time.
- History-derived leads for issue reopening and priority escalation include verification steps and falsifiers, not causal claims.
- Read-only behavior and non-causal language throughout the UI.
- Automated tests for domain logic, request deadlines, pagination, partial GraphQL results, URL safety, normalization, and frontend compilation.

### Rovo Agent and MCP extension — implementation candidate

The clean-mainline candidate PR #60 contains the read-only TraceBack Investigator Rovo Agent and TraceBack Tools Rovo MCP module, both exposing the same investigation action. The action validates issue keys, uses active Jira context when available, and performs reads as the invoking user. An earlier app version 2.5.0 build was deployed to Forge staging and upgraded/installed on `one-atlas-pukn.atlassian.net`; the current clean-mainline PR #60 candidate has not been redeployed. Live discovery, invocation, and permission isolation remain pending.

**PR #60 remains draft/unmerged. The earlier v2.5.0 staging installation is a separate source snapshot; this current candidate is not installed or live-accepted.** PR #59's current application/dependency/CI snapshot is `b8bb3aa5943b32e417e3a72b92e1ba3f6528bc36`; current PR head is documentation-only after that snapshot. Exact-head CI [#46792443951](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46789542588) passed **4,166 tests, 0 failed, 0 skipped**, npm audit **0 vulnerabilities**, syntax checks and frontend compilation. Isolated compatibility run [#46786212861](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46786212861) also passed Forge CLI 15.1.0 lint (“No issues found”). The latest staging deployment/upgrade succeeded in [#46793463235](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46793463235), app version 2.5.0 on `one-atlas-pukn.atlassian.net`. Full-tree inspection still reports one upstream peer mismatch (`react@18.3.1` versus `react-scrolllock@5.0.1`'s declared `^16.3.0` range); there are no missing or extraneous packages. Browser acceptance, effective Graph scope access, Rovo Agent discovery, MCP tool visibility, live action invocation, and two-user permission-boundary tests remain outstanding. Rovo MCP is a Preview feature, not GA; external MCP use also requires administrator enablement, OAuth consent, and the invoking user's app consent entry for reliable `asUser()` calls.

## Why this is different

TraceBack focuses on **investigation evidence integrity**, not an AI-generated root-cause answer. It makes four things visible together:

1. **Provenance:** where each record came from and how it is linked to the issue.
2. **Completeness:** whether the source returned evidence, returned no records, returned partial data, or could not be queried.
3. **Permission boundaries:** evidence follows the signed-in user's access; missing access is not disguised as an empty result.
4. **Reasoned next checks:** suggestions explain which observed record or timestamp makes a follow-up worth investigating.

This is intended to reduce context-switching while keeping the engineer responsible for verifying the cause.

## Judge-criteria alignment

The official judging dimensions are equally weighted. This is an honest evidence map, not a claimed judge score.

| Dimension | TraceBack evidence | Remaining proof needed |
| --- | --- | --- |
| Technology | Native Forge Jira issue context; current-user Jira/Graph reads; bounded pagination and request deadlines; source URL validation; automated tests and frontend compilation. | Fresh Forge CLI validation and live acceptance on a separate test site with real linked records. |
| Design | Context appears inside the Jira issue; source links, relationship labels, and explicit available/empty/partial/unavailable states keep the investigation understandable. | Browser review with engineers, accessibility/usability feedback, and screenshots from the accepted build. |
| Impact | The workflow is designed to reduce system switching and prevent false conclusions from missing or correlated evidence. | A controlled user test with measured task time, system switches, and evidence-interpretation accuracy; no impact percentage is claimed yet. |
| Innovation | Evidence integrity, completeness and provenance are first-class product behavior; investigation leads are explicitly not root-cause predictions. | Demonstrate the advantage against a real incident workflow. Include Rovo/MCP only if the separate extension passes its acceptance gates. |
| Presentation | A real-Jira demo storyboard and under-five-minute structure are prepared. | Record and publish the actual accepted build, add accurate captions, and verify the public YouTube link. |

## Technology

- Atlassian Forge, Jira issue context module, UI Kit, Forge resolver, and Jira REST API.
- Atlassian Teamwork Graph curated GraphQL queries for linked goals, deployments, and pull requests.
- Node.js 24 runtime.
- Bounded asynchronous requests and pagination, deterministic normalization and ranking, source URL validation, and automated Node.js tests.

## Conditional bonus-prize write-ups

These are prepared for the submission form, but **select a bonus only after the corresponding integration is deployed and demonstrated end-to-end**.

### Best Agents — preferred bonus candidate, pending live acceptance

TraceBack Investigator is the preferred bonus candidate because the Forge app includes a reusable `rovo:agent` module and a read-only GET action. The agent is designed to assemble Jira and Teamwork Graph evidence, separate observed facts from missing/partial evidence and hypotheses, reject issue-key mismatches, and avoid unsupported root-cause claims or production mutations.

**Acceptance evidence required before selecting:** [Deploy the candidate to a controlled test site; record agent discovery, a successful live action invocation, source links, and permission-boundary tests. Do not select the bonus based on manifest declarations or automated tests alone.]

### Best apps with Teamwork Graph integration — alternative candidate

TraceBack consumes Atlassian Teamwork Graph through curated GraphQL queries for linked goals, external deployments and pull requests. It preserves source provenance, current-user permissions, bounded pagination, and explicit available/empty/partial/unavailable states. The Jira issue-context panel and the optional Rovo action use this same evidence path; missing access is not misrepresented as proof that no record exists.

**Acceptance evidence required before selecting:** [Insert a live Jira panel capture showing genuine Graph records, the exact Graph response category and source links, and current-user permission/partial-result checks from the accepted test-site build.]

### Best app with Atlassian MCP — alternative candidate

TraceBack Tools exposes the same read-only investigation action through Forge's `rovo:mcp` module. It is designed for Rovo Studio custom agents and, after explicit administrator enablement and OAuth 2.1 consent, third-party MCP-compatible clients. External MCP calls remain user-scoped and require the invoking user's app consent entry for reliable `asUser()` execution.

**Acceptance evidence required before selecting:** [Insert the enabled MCP tool screenshot, OAuth consent result, successful external client invocation, and evidence/permission checks. Rovo MCP is Preview, not GA; disclose this clearly.]

**Not currently targeted:** Best Marketplace published app. TraceBack is not yet published or submitted for Marketplace listing.

## Impact statement

The reproducible pilot plan, task wording, counterbalancing method, metrics, and raw-results template are in [docs/USER_VALIDATION_PROTOCOL.md](USER_VALIDATION_PROTOCOL.md). This is a protocol only; no participant results are claimed.


**Do not insert an unmeasured time-saved or incident-reduction percentage.** The current repository evidence establishes implementation and automated validation, not a measured customer outcome.

For a defensible impact claim, run a small controlled usability test with engineers:
- Ask participants to investigate the same Jira issue once using their normal workflow and once with TraceBack.
- Record task completion time, number of system switches, whether participants correctly distinguish missing data from empty data, and whether they can open the source for each finding.
- Report the number of participants, test tasks, median time difference, and limitations.
- If no test is completed, describe the expected benefit as a design goal, not a measured result.

**Measured result:** [Insert only after the test is run and the method/results are recorded.]

## Demo plan

Use the real Jira new-issue view and a test issue with genuine linked records. The planned video is 4:00–4:20 and must remain under five minutes. Include the Rovo segment only after agent discovery/action invocation pass; omit MCP unless its live invocation is also verified.

1. State the incident-investigation context problem.
2. Open a real Jira issue and the TraceBack Investigate panel.
3. Show related Jira work and relationship labels.
4. Show genuine Teamwork Graph evidence and open its source links.
5. Demonstrate one empty or unavailable state and explain why it is not treated as proof of absence.
6. If live-accepted, demonstrate TraceBack Investigator in Rovo and its actual read-only action call; show MCP only if independently accepted.
7. Show a ranked next check and its evidence rationale.
8. Close with the read-only and correlation-versus-causation boundary.

Do not show synthetic records as real integrations. Do not record the final video until the current build passes live acceptance. Captions must match the narration; publish the final video publicly on YouTube and verify that the link opens without sign-in.

**Demo video:** [Insert verified public YouTube URL after recording.]

## Release and submission checklist

- [ ] Exact application/dependency snapshot passes CI; the latest documentation-only PR head also passes its own CI.
- [ ] The npm audit reports zero findings on the tested candidate; review the documented cross-major glob/minimatch compatibility caveat and the remaining upstream React peer warning before release.
- [ ] A separate Atlassian test site is available.
- [ ] Organization administrator approves the four read-only Teamwork Graph scopes.
- [ ] Genuine linked Jira, goal, deployment, and pull-request records are tested where available.
- [ ] Fresh browser acceptance covers available, empty, partial, unavailable, source links, and permission-denied behavior.
- [ ] Rovo Agent and MCP are validated if they are included in the submitted feature claims.
- [ ] Judge installation link is created and tested by an account that is not the developer.
- [ ] Public YouTube demo is under five minutes and uses only genuine, non-sensitive test data.
- [ ] Final Devpost description, category, bonus write-up, screenshots, source repository, and video link are reviewed for accuracy.
- [ ] Eligibility, prize terms, and submission status are checked in the official Codegeist portal before final submission.

## Automated validation snapshot — 2 December 2026

These are separate branch results. Do not add test counts from different runs or imply automated CI is live Forge acceptance.

| Candidate | Verified CI | Result | Remaining limitation |
| --- | --- | --- | --- |
| Security-reviewed Rovo candidate / PR #59 | Exact app/dependency snapshot [#46792443951](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46788337477), snapshot `b8bb3aa5943b32e417e3a72b92e1ba3f6528bc36` | 4,166 passed; 0 failed; 0 skipped; npm audit 0 findings; strict audit/peer gates, syntax/frontend and locked-tree checks passed | One upstream React peer warning remains. Forge CLI lint passed in isolated experiment #46787558693; no live test-site acceptance. |
| External reference review / PR #58 | [#46676191240](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46676191240), head `0d8f29de4bc4003129a184146c762c172ef2eaf1` | CI passed | Documentation-only review of eleven supplied repositories; no source copied or dependency added. |
| Guarded test-site workflow / PR #57 | [#46788583488](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46788583488), latest workflow head `c7f1498868277c1780d0c1353d753c25bb536664` | Workflow-definition CI passed | Exact candidate snapshot pin is `b8bb3aa5943b32e417e3a72b92e1ba3f6528bc36`; production-site rejection, app-ID guard and manual confirmations are source-reviewed; workflow has not been dispatched. |

The core app, security candidate, and staging workflow are still draft/unmerged. The current candidate has been installed on the separate test site, but has not been browser-accepted. Do not claim a judge installation, live Teamwork Graph, Rovo, or MCP result based on CI or installation success alone.


## 2 December candidate enhancement update
The latest exact-head candidate `a78b492c212b91e0025351097a543ff345b49dea` passed [CI #46833870154](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46833870154): **4,192 tests, 0 failures, 0 skipped**, zero npm audit vulnerabilities, locked dependency validation, syntax and frontend checks, and Forge CLI 15.1.0 lint (“No issues found”). [Staging workflow validation #46833870120](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46833870120) passed with deployment skipped.

New product changes:
- SHA-256 evidence snapshot fingerprint is now deterministic across retrieval order, including duplicate-identity records with different content; coverage metadata is strictly allowlisted.
- Investigation leads now include an actionable verification step and a falsifier describing what would lower the lead's relevance.
- Equal-priority leads and timeline ties use deterministic ordering.
- The app remains read-only; no uncalibrated probability/confidence score was added.

These are automated/source-level validations. Live Jira/Graph/Rovo/MCP and two-user acceptance remain unverified; the latest candidate was not deployed by these CI runs.


### Jira change-history enhancement — 2 December
The candidate now reads Jira's paginated issue changelog as the invoking user. It requests the newest bounded page (up to 50 entries), because Jira's changelog endpoint is oldest-first; it marks the result partial when older history is omitted and preserves the first page as partial evidence if the newest-page request fails. Only selected fields and old/new display values are retained; author identity and arbitrary metadata are excluded. The panel and Rovo action share this evidence path.

The common timeline includes Jira status and priority changes. The lead engine identifies a resolved/closed issue reopening and a priority escalation as verification prompts, not as proof of recurrence or customer impact. The evidence fingerprint is schema v2 and covers the normalized changelog, source state, loaded/total counts and truncation. Official API reference: https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issues/


### Timeline recency and timestamp semantics
The timeline retains the newest 400 valid source events; the Jira panel displays the newest 30 while preserving chronological order. Relative offsets are explicitly measured against the Jira issue's creation timestamp, which is not necessarily the true symptom onset. The UI and Rovo instructions say this directly to prevent an issue-creation timestamp from being presented as an independently established incident start.
