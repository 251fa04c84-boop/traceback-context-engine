# Codegeist judge demonstration runbook

**Status (20 December 2026):** This is a truthful, repeatable demonstration of TraceBack's incident evidence reconstruction thesis. This is a script and readiness checklist, not evidence that the live Jira panel, Rovo, Teamwork Graph resolver, or MCP endpoint has passed acceptance.

## The one-sentence pitch

TraceBack turns fragmented Jira incident context into an evidence-backed investigation timeline, while separating observed facts from leads that still need verification.

## Recommended five-minute flow

### 0:00–0:30 — State the problem

"During an incident, the Jira issue is only one fragment. Relevant issue history, deployments, pull requests, and earlier related work are scattered. A useful investigation must connect evidence without pretending correlation proves causation."

### 0:30–1:15 — Open the synthetic incident

Use only the isolated test site `traceback-dev-2026.atlassian.net` and synthetic issue `TBTI-1` ("[SYNTHETIC TEST] API latency spike after deployment").

Say explicitly that the issue is synthetic and does not describe a real customer incident. Do not show production data, real customer identifiers, credentials, or private tenant content.

**Gate:** do not present this step as a live app-panel demo until the exact reviewed candidate is installed on the isolated test site and the panel has been manually verified. If not verified, show a clearly labelled static walkthrough instead.

### 1:15–2:15 — Explain the evidence timeline

Walk through the available issue context and the source-state labels. Explain the difference between:
- a directly observed Jira or delivery-system record;
- an investigative lead that has a rationale and a next verification step;
- unavailable, empty, partial, or truncated source data.

Do not say "this deployment caused the incident" merely because its timestamp is nearby or its state is failed. Use "temporally related lead; causation not established" unless independent causal evidence exists.

### 2:15–3:15 — Demonstrate falsifiability

Choose one lead and show:
1. why the lead was surfaced;
2. what source record supports it;
3. what a human investigator should verify next;
4. what observation would weaken or falsify the lead.

If the source is unavailable or permission-filtered, say so. Do not turn missing evidence into a negative finding.

### 3:15–4:00 — Explain integrity and limitations

If showing an evidence receipt, describe it as a normalized snapshot with an unkeyed SHA-256 consistency check. It can detect a mismatch against the supplied receipt; it does not authenticate Jira, the author, capture time, or origin. It is not a digital signature, immutable audit log, or proof of causation.

### 4:00–5:00 — Close on trust boundaries

Explain that evidence is user-scoped and read-only. Show two-user isolation only after an authorized test with two distinct accounts proves that restricted records do not leak across users or cached state.

Mention Rovo, Teamwork Graph, and MCP as live capabilities only after each has been independently invoked on the test tenant and the exact request/response evidence is recorded. Otherwise label them "implemented, acceptance pending."

## Demo acceptance checklist

- [ ] Exact candidate commit is recorded and all required CI gates pass.
- [ ] Candidate is installed only on the isolated test tenant; no production deployment.
- [ ] Jira issue panel opens and renders on desktop and mobile.
- [ ] The same issue produces consistent evidence across Jira panel and Rovo action, if both are claimed.
- [ ] Teamwork Graph resolver is invoked successfully with expected user context; empty/partial/unavailable states are shown accurately.
- [ ] MCP authentication and tool invocation are demonstrated, if claimed.
- [ ] Two-user permission isolation is tested with separate accounts and restricted records.
- [ ] Receipt verifier detects a deliberately modified snapshot and does not claim authenticity.
- [ ] All screenshots/video use synthetic data and identify the exact candidate build.
- [ ] Any unverified capability is explicitly disclosed rather than implied to work.

## Judge questions and precise answers

**Does TraceBack identify root cause?**  
It reconstructs evidence and proposes falsifiable investigative leads. It does not infer causation from temporal proximity.

**Is the benchmark score real-world accuracy?**  
No. The current 20-scenario set is a synthetic regression suite. It is not held-out evaluation or proof of real-world accuracy.

**Does the receipt prove who created the evidence or when?**  
No. Its unkeyed SHA-256 check detects content mismatch only; it is not a signature or trusted timestamp.

**Is every integration live?**  
Only integrations that have been exercised on the isolated test tenant and recorded in the acceptance evidence may be described as verified. Others must be labelled pending.

**What happens when data is missing?**  
TraceBack should expose source coverage and partial/unavailable states rather than interpreting missing data as proof that nothing happened.

## Submission asset checklist

- [ ] 5-minute screen recording with narration.
- [ ] Short architecture diagram showing Jira, Forge resolver, Graph context, and evidence synthesis boundaries.
- [ ] Screenshot of the incident timeline using synthetic data.
- [ ] Screenshot of source coverage / partial-data handling.
- [ ] Screenshot or short clip of receipt verification, with the integrity limitation stated.
- [ ] Exact release commit and CI run linked in the project README.
- [ ] Written list of verified versus pending integrations.
- [ ] No submission or legal-term acceptance without the project owner's explicit action.

## Integration topology and release readiness — 14 December 2026

This section records the currently observed PR topology so that a demo or release is not accidentally assembled from incompatible branches.

| Workstream | Current PR / head | Observed state | Release interpretation |
|---|---|---|---|
| Clean-mainline baseline | [PR #60](https://github.com/251fa04c84-boop/traceback-context-engine/pull/60), `313c48d1d75acf2287be2852e785df1107d95a94` | Open; CI fails the unsupported cross-major Forge dependency override guard | Not releasable; do not deploy |
| Custom UI race/recovery | [PR #69](https://github.com/251fa04c84-boop/traceback-context-engine/pull/69), `fc72ff2514459a9474b2f566b550925012393b5b` | Draft; based on the Custom UI restore branch, not main | Valuable implementation/test work, but not an independent mainline release candidate |
| Receipt timeline hardening | [PR #82](https://github.com/251fa04c84-boop/traceback-context-engine/pull/82), `09ffd300969d4f07f229264ab2c8b1a3fe9667a4` | Draft; stacked on PR #69; CI still blocked by dependency-contract/audit findings | Do not cherry-pick or merge as a standalone release |
| Demo and dependency documentation | [PR #83](https://github.com/251fa04c84-boop/traceback-context-engine/pull/83), `2a85f41922776afb2e6dad3413b4e67b540fc3bf` | Draft; documentation-only; targets main | Reviewable documentation, not runtime integration |

### Integration rule

PR #69 and PR #82 form a dependent branch chain; PR #60 is a separate clean-mainline candidate. Their changes must not be merged independently in arbitrary order. First establish a semver-valid, supported Forge dependency tree. Then create one integration candidate from the chosen mainline base, port the required Custom UI and receipt changes in a controlled sequence, and run every required gate on that exact final commit.

### Current acceptance blockers

- Dependency remediation: **open**; no safe upstream fix for the css-what path has been demonstrated.
- Held-out evaluation: **not run**; the existing 20-case benchmark is synthetic regression only.
- Live Jira panel desktop/mobile acceptance: **not verified**.
- Teamwork Graph resolver, Rovo action, and MCP invocation: **not independently accepted live**.
- Two-user permission isolation: **not verified**.
- Judge video and screenshots: **not produced as release evidence**.

Do not describe any of these as complete until the corresponding evidence is captured against the exact candidate commit on the isolated test tenant. No production deployment, scope change, PR merge, submission, or legal acceptance is authorized by this runbook.


## Isolated test-tenant read-only acceptance probe — 14 December 2026

A read-only check through the connected Atlassian account confirmed access to the intended site `traceback-dev-2026.atlassian.net` (cloud ID `982834c7-acc2-426b-83d6-a63309ebd19f`) and the three seeded Jira Service Management incident fixtures:

| Issue | Fixture | Read-only result |
|---|---|---|
| [TBTI-1](https://traceback-dev-2026.atlassian.net/browse/TBTI-1) | API latency after fictional deployment | Present; explicitly synthetic; no logs, deployment records, or telemetry attached |
| [TBTI-2](https://traceback-dev-2026.atlassian.net/browse/TBTI-2) | Background job failures / queue growth | Present; explicitly synthetic; no real logs, alerts, or telemetry attached |
| [TBTI-3](https://traceback-dev-2026.atlassian.net/browse/TBTI-3) | Authentication errors after configuration change | Present; explicitly synthetic; no real user data, identity records, credentials, or logs attached |

Teamwork Graph context reads succeeded for all three Jira work items. The returned relationships in each probe were limited to the creator/reporter identity; no deployment, pull request, repository, service, or related-work evidence was returned. Hydrating the TBTI-1 ARI returned its issue content. This proves that the connected account can read the test fixtures and invoke the general Teamwork Graph context/object read path. It does **not** prove that TraceBack's Forge resolver, installed app, Rovo action, or MCP tool is wired to that path or works in the Jira UI.

### What this probe closes and what remains open

- **Closed:** test-tenant account reachability; existence and synthetic labeling of the three seeded Jira fixtures; baseline Teamwork Graph context/object read availability.
- **Not closed:** Jira app panel rendering on desktop/mobile; TraceBack resolver execution under the app's as-user context; meaningful linked delivery evidence; Rovo invocation; MCP invocation; two-user isolation; held-out/real-incident evaluation.
- **Dataset decision:** these three fixtures are deliberately synthetic and contain no operational evidence. They are unsuitable as a held-out real-incident dataset. Do not report their fabricated metrics as measured incident outcomes.

This probe made no Jira edits, comments, transitions, app installs, deployments, permission changes, or production requests. The exact tested site and issue keys are recorded so the same checks can be repeated after a reviewed candidate is available.


### Additional integration boundary check

The connected Atlassian account exposes Jira issue reads and Teamwork Graph context/object reads. A catalog discovery for a Rovo-agent invocation and a custom Forge MCP-tool invocation did not return an executable operation for either capability. Therefore this connector session can validate the Atlassian data plane, but cannot stand in for a Rovo agent call or TraceBack's own MCP endpoint call. Those acceptance items remain open pending an invocation through the actual installed app/agent endpoint and captured request/response evidence.


## CI gate recheck — 14 December 2026 (latest observed runs)

A fresh log inspection of PR #60 run 49216858307 and PR #82 run 49238999077 confirms that the application checks complete before the release gates stop the job:

- PR #60: 4,235 tests passed; the 18-scenario synthetic regression benchmark reported 15 true positives, zero false positives, zero false negatives, and explicitly labels itself synthetic-only. Syntax and frontend bundle checks completed. The dependency contract guard then rejected `glob@14.0.6` because `@forge/manifest` declares `^13.0.0`, and the audit gate reported six moderate findings.
- PR #82: Custom UI bundle generation and Forge lint completed; the dependency contract guard rejected `glob@14.0.6` against the same `@forge/manifest` `^13.0.0` range. The audit gate independently reported six moderate findings.

These are release-gate failures, not evidence that unit tests or the UI build failed. Do not bypass the guard, downgrade the audit gate, or retain cross-major overrides merely to obtain green CI. The acceptable resolution is a supported dependency graph whose resolved versions satisfy every parent semver contract and whose audit is clean (or has an explicitly reviewed, policy-compliant exception). Until then, PR #60 and PR #82 remain blocked; no deployment or merge is justified.


## Upstream dependency compatibility investigation — 14 December 2026

The three css-what advisories are fixed in `css-what@8.1.0`; the upstream release notes describe the selector escaping and deep-recursion fixes. However, the currently published dependency chain used by this project remains on older contracts: `cheerio-select@2.1.0` declares `css-select@^5.1.0` and `css-what@^6.1.0`, while the locked `css-select@5.2.2` also declares `css-what@^6.1.0`. Thus pinning css-what 8.1.0 at the root does not satisfy the published parent ranges.

A review of the upstream `cheerio-select` repository's current development manifest shows a migration to `css-select@^7.0.0` and `css-what@^8.0.0`. But the npm registry still lists `cheerio-select@2.1.0` as its latest published release (published five years ago). An unpublished repository manifest is not a usable release dependency and must not be substituted into the lockfile or treated as a stable upstream fix.

**Decision:** do not apply the css-what 8.1.0 override to the current tree, and do not consume an unpublished Git branch, arbitrary tarball, or forced package graph. Revisit only when a published, supported Cheerio / cheerio-select / css-select release chain declares compatible ranges and passes the full test suite, Forge lint, dependency-contract guard, and audit. The css-what 8.1.0 security fix itself is confirmed by the upstream release notes; the compatible integration route is still unavailable in the currently published parent chain.

### Current PR state snapshot

As of the 14 December 2026 recheck, PR #60 is open and no longer marked draft; PRs #69, #82, and #83 remain open drafts. PR #60's non-draft state is not an approval or release authorization: its latest observed CI still fails the dependency-contract and audit gates. PR #69 and #82 remain blocked; PR #83 is documentation-only. Do not merge, deploy, or treat any of these states as acceptance evidence.


## Offline multi-user isolation test audit — 14 December 2026

Reviewed `test/no-deploy-multi-user-acceptance.test.js` in PR #69. It exercises concurrent synthetic caller contexts through the Rovo investigation pipeline, verifies that each caller receives only its own synthetic Jira/Graph deployment evidence, rejects a mismatched active issue key before API access, and exercises the issue-context resolver with asymmetric Graph access (one mocked caller receives a deployment; the other receives an unavailable state with no deployment leak). The fake API makes `asApp()` throw, so the exercised paths cannot silently fall back to app-level authorization in this test.

**Acceptance boundary:** this is a valuable offline isolation regression test, not proof of real two-account permission isolation. Both identities, Jira responses, Graph responses, and permission differences are mocked in-process. It does not prove that two distinct Atlassian accounts, their actual permissions, Forge invocation contexts, or a deployed Jira panel behave the same way. Keep the live two-user acceptance item open until the exact reviewed app candidate is installed on the isolated test site and the same issue is checked by two genuinely distinct accounts, with evidence showing that the restricted account receives no privileged records. Do not create or alter permissions to simulate this without explicit authorization.

## Rovo / MCP invocation capability check — 14 December 2026

A fresh connected Atlassian operation-catalog discovery for running an existing Rovo agent returned no executable Rovo-agent invocation operation. A separate discovery for invoking a custom Forge MCP tool or app MCP endpoint likewise returned no matching executable operation. The catalog exposed Jira/Teamwork Graph reads and other unrelated operations, which cannot substitute for invoking TraceBack's own Rovo action or MCP endpoint.

**Acceptance boundary:** Rovo and custom MCP runtime acceptance remain open. The existing Forge source/tests and Jira/Graph connector reads are not runtime invocation evidence. Close these items only with a real invocation against the installed isolated-test candidate and a captured request/response (including the executing user context and issue key). No production call, installation, scope change, or mutation was attempted during this check.
