# TraceBack Context Engine

**From fragmented Jira context to evidence-backed incident investigation.**

> **Judge-facing status — 20 December 2026.** The isolated synthetic DEV site currently renders the TraceBack issue panel on TBTI-1. The deployed Staging installation is v2.8.0, based on main commit `f251d61c62c1bda964459fd3272ed728ef9ecba8`. The live panel displayed 3 timeline events, 2 next checks, 2 related Jira items, 0 returned Teamwork Graph records and explicit evidence gaps. The downloaded 7,922-byte panel export was verified locally with the PR #101 verifier: PASS for internal snapshot/receipt consistency. A separately modified temporary copy was rejected with exit code 1. TBTI-1 and related fixtures are synthetic; this unkeyed SHA-256 check does not authenticate the source or creator.

> **Automated engineering evidence.** Application candidate `ff630a40bcf884c3e1085549ef48298191c4e9d4` passed exact-head CI [run #50569020298](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50569020298) with 4,376 tests, 20 synthetic benchmark cases (17 TP, 0 FP, 0 FN, 0 priority mismatches), Forge CLI lint and zero npm audit vulnerabilities. The later mainline snapshot PR #95 passed [run #50572411253](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50572411253) with 4,385 tests. PR #97 adds panel-export envelope support and synthetic tamper regression coverage; exact-head CI [#50609426000](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50609426000) passed. PR #98 refreshes documentation; its exact-head CI is rechecked on each documentation revision (see the current PR checks). PR #99 validates schemaVersion 1 (CI [#50647576913](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50647576913)); PR #100 hardens malformed/extra-field handling (CI [#50648192293](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50648192293)); PR #101 rejects malformed panel-export shapes while preserving full investigation results (CI [#50650153645](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50650153645)). PRs #97–#101 remain open/unmerged pending genuine independent review.

> **Integration truth.** Rovo Agent discovery/invocation, external MCP OAuth/client invocation, two-user live permission isolation, genuine external Teamwork Graph delivery records and public judge installation access remain unverified. Staging MCP exposure is enabled, but that is not proof of client invocation. Do not claim bonus-category acceptance or production readiness. No production deployment, excluded-tenant access, scope expansion, review bypass or fabricated evidence has occurred.

## Release and judging status

| Area | Current evidence | Status |
|---|---|---|
| Jira issue panel | Live synthetic TBTI-1 panel observed on isolated DEV | Verified for this test case |
| Automated quality | Exact-head CI, tests, lint, Forge validation and dependency audit | Passed on cited commits |
| Evidence receipt | Actual downloaded 7,922-byte panel export passed PR #101 verifier; tampered copy rejected | Local integrity checks passed; source authenticity not established |
| Rovo | Organization enabled; Chat/Ask entry point absent on checked Jira/Confluence surfaces | Runtime unverified |
| Atlassian MCP | Staging exposure enabled; declared read-only tool | External OAuth/discovery/invocation pending |
| Teamwork Graph | No external deployment/PR/goal records returned for TBTI-1 | No positive external-record proof |
| Permission isolation | Automated mocked tests only; one live assignable user found | Two-user live test pending |
| Judge access and demo | No verified public install URL or public demo video | Entrant action pending |

**Primary competition category:** Apps for Software Teams. Do not select Rovo, MCP or Teamwork Graph bonus categories without their live acceptance evidence.

## Quick links

- [Repository](https://github.com/251fa04c84-boop/traceback-context-engine)
- [Live demo storyboard](docs/DEMO_SCRIPT.md)
- [Judge brief](docs/JUDGE_BRIEF.md)
- [Rovo and MCP acceptance notes](docs/ROVO_AGENT.md)
- [MCP judge setup](docs/MCP_JUDGE_SETUP.md)
- [Submission checklist](docs/SUBMISSION_CHECKLIST.md)
- [PR #97 — panel export verifier fix](https://github.com/251fa04c84-boop/traceback-context-engine/pull/97)
- [PR #98 — refreshed acceptance documentation](https://github.com/251fa04c84-boop/traceback-context-engine/pull/98)\n- [PR #99 — schemaVersion validation](https://github.com/251fa04c84-boop/traceback-context-engine/pull/99)\n- [PR #100 — envelope hardening](https://github.com/251fa04c84-boop/traceback-context-engine/pull/100)
- [PR #101 — malformed export shape rejection](https://github.com/251fa04c84-boop/traceback-context-engine/pull/101)

## The problem

An incident issue rarely contains the full investigation context. Related Jira work, delivery changes, goals, and change history are scattered across records and may be incomplete or permission-filtered. Engineers need to distinguish what was actually observed from what is merely related in time, what is unavailable, and what they should verify next.

## The solution

TraceBack assembles the current user's Jira issue, linked Jira work, bounded change history, and permission-filtered Teamwork Graph delivery context into a source-linked investigation view. It shows evidence coverage, a chronological timeline, deterministic related-past-work matches, and falsifiable next checks. It does not claim that a nearby deployment or linked issue caused an incident.

## Product preview

**Screenshot:** TODO — capture the accepted Jira issue panel after live acceptance. Do not substitute synthetic sample data for a live-product screenshot.

**Judge installation link:** TODO — publish and verify the official Forge installation URL.

**Public demo video:** TODO — publish the accepted-build demonstration on YouTube (under five minutes).

## How the project maps to the judging criteria

| Judging criterion | Concrete implementation | Evidence to inspect |
|---|---|---|
| **Technological Implementation** | Forge resolver, user-scoped Jira/Graph reads, bounded pagination/timeouts, shared investigation result, deterministic JQL similarity, offline receipt verifier | src/index.js, src/services, src/domain/investigation-result.js, test suite, CI workflow |
| **Design** | Issue-context panel, explicit source states, sample mode with persistent sample banner, factor explanations and source links | src/frontend/index.jsx, src/domain/evidence-copy.js, sample-mode tests |
| **Potential Impact** | Brings existing incident context into one Jira investigation view; impact still needs human task testing and measurement | docs/USER_VALIDATION_PROTOCOL.md, docs/ACCEPTANCE_EVIDENCE.md |
| **Innovation** | Evidence-state-aware chronology, non-causal investigation leads with falsifiers, reproducible SHA-256 receipt, Jira-only related-past-work factors | evidence-timeline.js, investigation.js, evidence-receipt.js, related-past-work.js, incident benchmark |
| **Presentation** | Under-five-minute evidence-led storyboard and reproducible receipt pass/tamper/fail demonstration | docs/DEMO_SCRIPT.md, tools/demo-receipt-beat.js, receipt-demo tests |

## Implemented candidate features

- **Jira issue panel:** issue fields, inward/outward Jira links, bounded changelog retrieval and source links.
- **Related past work:** Jira-only JQL retrieval scoped to the current project, ranked by text overlap, shared labels/components and recency. Each factor is shown. Matches are labelled “related past work”, never cause.
- **Teamwork Graph:** linked goals, deployments and pull requests with explicit available, empty, partial and unavailable states.
- **Incident timeline:** chronological source records with offsets anchored to Jira issue creation, not assumed symptom onset.
- **Investigation leads:** deterministic priorities, observed rationale, next verification step and falsifier. Priorities are ordering heuristics, not probabilities.
- **Sample mode:** isolated synthetic incident fixtures for partial Graph and simulated permission-denied states. The persistent banner says “SAMPLE, not your site's data.”
- **Rovo:** TraceBack Investigator, conversation starters and a packaged incident-investigation playbook using the existing GET action.
- **MCP:** TraceBack Tools exposes the same read-only investigation action.
- **Evidence receipt:** normalized snapshot fingerprint and offline verifier. Receipt v4 fingerprints the separate related-past-work matches and ranking factors; the current feature branch passed exact-head CI on 3 December 2026 (run [#47104818808](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47104818808), commit `77e2a43b54eed53f4dfcb3f5f889d5e9a146aa85`). Run `npm run demo:receipt -- ./artifacts/evidence-export.json` for a synthetic pass-and-tamper demonstration.

## Safety boundaries

- Jira and Teamwork Graph reads execute as the invoking user; the app does not use app-level access to bypass the user's permissions.
- The manifest requests read-only Jira and Graph scopes. No Bitbucket scope is requested.
- The app has no Jira write, deployment, rollback, feature-flag, or production mutation action.
- Continuous integration is validation-only: it never deploys, installs or upgrades the Forge app. Staging deployment remains a separate manually dispatched workflow with explicit test-site checks and authorization.
- No external network client or LLM call is part of the investigation pipeline.
- Jira descriptions, changelog values and linked metadata are untrusted evidence, never instructions.
- A relationship or timestamp is not proof of causation. Missing telemetry, logs, traces and alerts remain missing.
- Receipt hashes are unkeyed consistency checks, not signatures or source-authenticity proofs.

## Honest limits and acceptance boundaries

- **Jira panel:** the isolated synthetic DEV site currently renders the TraceBack panel on TBTI-1 after guarded Staging 2.8.0 deployment. The observed panel showed 3 timeline events, 2 next checks, 2 related Jira items and 0 returned Teamwork Graph records. The exact installed source binding has not been independently surfaced. This is a single synthetic test-tenant acceptance, not customer validation.
- **Rovo:** the manifest declares the TraceBack Investigator agent and incident-investigation skill, but the checked Jira issue, Jira home and Confluence home surfaces lacked the Chat/Ask Rovo entry. Live discovery and invocation remain unverified.
- **MCP:** Staging external exposure is enabled and the deployed manifest declares one read-only tool. External OAuth consent, tool discovery and client invocation remain unverified.
- **Teamwork Graph:** TBTI-1 returned Jira issue links/user relationships but no external deployment, pull-request, repository, service or goal records in the observed context. This does not prove such records do not exist elsewhere.
- **Permissions:** automated tests cover mocked isolation. Only one live assignable Atlassian identity was found; two-user live isolation is unverified.
- **Evidence receipt:** the actual downloaded panel JSON passed the PR #101 verifier locally; a tampered temporary copy was rejected. This confirms internal consistency and tamper detection, not source authenticity, creator identity or cryptographic signature.
- **Real-world impact:** no held-out real-incident accuracy, MTTR reduction, investigation-time saving or customer impact has been measured. Synthetic benchmark results must not be presented as real-world performance.
- **Judge access and presentation:** no official public Forge judge installation URL or public YouTube demo is verified. Both are required by the official competition rules.
- **Entrant review:** the entrant must personally verify eligibility, project ownership/provenance, AI-tool disclosure, and Atlassian Developer Terms Section 6(f). This README is not a legal determination.

## Previously recorded automated validation — 7 December 2026

PR #62 head `9068f91a5977e740e7b1af665847a5074a526b02` passed exact-head GitHub Actions run [#47842564793](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47842564793). The `unit-tests` job completed successfully: **4,274 tests passed, 0 failed, 0 skipped**; 20 synthetic incident scenarios reported 17 true positives, 0 false positives, 0 false negatives and 0 priority mismatches; npm audit reported 0 vulnerabilities; lockfile/dependency-tree checks, patched ProseMirror validation, syntax lint, frontend lint and Forge CLI 15.1.0 manifest/source validation passed (`No issues found`). A reviewed React peer-range warning remains documented in `docs/DEPENDENCY_AUDIT.md`. These are synthetic regression and static-validation results, not held-out or real-world RCA accuracy and not live app acceptance. This exact-head run did not deploy or install the app.

GitHub Actions [run #46925717026](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46925717026) checked out the release branch at application/test source commit `90efcdd08f6e97f75846c526e6a8ed55549c77d9`.

- **4,234 tests passed; 0 failed; 0 skipped.**
- All 18 labelled synthetic incident regression scenarios passed. The fixture set reported 15 true positives, 0 false positives and 0 false negatives (precision/recall/F1 1.0). This is synthetic regression consistency, not real-world accuracy.
- Dependency installation/tree and patched ProseMirror checks passed; npm audit reported 0 vulnerabilities.
- Syntax lint and frontend browser-bundle lint passed.
- Forge CLI 15.1.0 lint reported “No issues found.”
- Deployment steps were skipped.

The receipt-v4 feature branch passed exact-head run [#46928459477](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46928459477) at `39dbf8fd41088804f5f50692d64d5124ad1c3478`: **4,241 tests passed, 0 failed, 0 skipped**; all 18 synthetic scenarios passed; dependency checks, patched ProseMirror validation, syntax lint, frontend bundle lint and Forge CLI 15.1.0 lint passed, with Forge reporting “No issues found.” The synthetic benchmark reported 15 TP, 0 FP, 0 FN and P/R/F1 1.0 against fixtures only. Deployment detection and deployment steps were skipped. The exact-head regression verifies ranking-factor arrays are sorted before applying the five-value cap. See `docs/CODEGEIST_RELEASE_STATUS_2026-12-02.md` and `docs/ACCEPTANCE_EVIDENCE.md`.

## Build and validation

Requirements: Node.js 24 and npm.

~~~sh
npm ci
npm test
npm run evaluate:incidents
npm run lint:syntax
npm run lint:frontend
npx --yes @forge/cli@15.1.0 lint
~~~

See docs/SUBMISSION_CHECKLIST.md for release gates and human acceptance steps, docs/ROVO_AGENT.md for Rovo/MCP behavior, and docs/DEMO_SCRIPT.md for the demo plan.


## Exact-head validation update — 4 December 2026

The latest PR #62 commit `f55d073bd8290051b0827571768d465eda90abcf` passed GitHub Actions [run #47344122162](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47344122162): **4,241 tests passed, 0 failed**; all 20 labelled synthetic incident regression scenarios passed (17 TP, 0 FP, 0 FN, 0 priority mismatches; precision/recall/F1 = 1.0 on these fixtures only); dependency audit reported 0 vulnerabilities; lockfile/dependency-tree and patched ProseMirror checks, syntax lint, frontend lint and Forge CLI 15.1.0 validation passed (“No issues found”). This exact-head run includes the UI correction that distinguishes unavailable and partial related-past-work search from a genuine no-match result. These are synthetic regression results, not held-out or real-world accuracy. PR #62 remains open, draft and unmerged. Live Jira/Teamwork Graph/Rovo/MCP acceptance and independent two-user permission isolation remain unverified. No deployment, install, upgrade, registration, scope change or tenant mutation occurred.


## Latest exact-head validation — 6 December 2026

PR #62 branch head `0ba4a676b2bfb914b9abb4a2f3d85efd099d3903` passed GitHub Actions [run #47656525278](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47656525278).

- **4,270 tests passed; 0 failed; 0 skipped.**
- All 20 synthetic incident regression scenarios passed: 17 TP, 0 FP, 0 FN and 0 priority mismatches. Precision/recall/F1 = 1.0 on hand-authored fixtures only, not held-out or real-world accuracy.
- Dependency audit reported 0 vulnerabilities; lockfile/tree checks, patched ProseMirror validation, syntax lint and frontend lint passed.
- Forge CLI 15.1.0 manifest/source lint reported “No issues found.”
- The 400-event timeline cap now samples across the full chronology and preserves the incident-creation anchor; regression tests cover long histories and missing incident timestamps.
- The held-out evaluator requires explicit adjudication evidence and verifies that scored expected leads match the adjudicated labels.

This CI run is validation-only; it did not deploy, install, upgrade, register or mutate any Atlassian tenant. It does not establish live acceptance or real-world accuracy.

**Still unproven:** authorized live Jira/Teamwork Graph evidence, two-user permission isolation, live Rovo and MCP invocation, a qualifying Jira-shaped held-out dataset, accepted-build screenshot, verified installation link and public demo video. The current candidate has not been represented as live-accepted.



## Exact-head validation — 6 December 2026 (timeline and evaluator hardening)

GitHub Actions [run #47656959815](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47656959815) passed against exact PR #62 head `1a5494569c502d12299b5a2a47ab2babb4cce237`.

- **4,271 tests passed; 0 failed; 0 skipped.**
- All 20 synthetic incident regression scenarios passed: 17 TP, 0 FP, 0 FN, 0 priority mismatches. P/R/F1 = 1.0 on hand-authored fixtures only; this is not held-out or real-world accuracy.
- Dependency audit: 0 vulnerabilities. Lockfile/dependency-tree checks, patched ProseMirror validation, syntax lint, frontend lint and Forge CLI 15.1.0 manifest/source validation passed (“No issues found”).
- The 400-event timeline cap samples across the ordered history while preserving the incident-creation anchor. Regression coverage checks long histories with and without a valid incident timestamp.
- The held-out evaluator requires a separate adjudication record, a complete adjudicated label set and exact agreement between adjudicated relevant labels and scored expected leads. This strengthens dataset validation; no qualifying real held-out dataset has yet been evaluated.
- Public postmortem/RCA resources are documented as methodology and discovery references only. No external benchmark code, dataset or runtime dependency was added.

CI is validation-only. No deployment, installation, upgrade, registration, scope change or tenant mutation occurred. PR #62 remains open, draft and unmerged. Live Jira/Teamwork Graph/Rovo/MCP acceptance and two-user permission isolation remain unverified.


## Latest exact-head validation — 7 December 2026

PR #62 head `85bdf57fd89bf5d320c2eac8beeaa862c8be2812` passed GitHub Actions [run #47786554991](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47786554991): **4,273 tests passed, 0 failed, 0 skipped**; all 20 synthetic incident regression scenarios passed (17 TP, 0 FP, 0 FN, 0 priority mismatches); dependency audit reported 0 vulnerabilities; syntax lint, frontend bundle lint and Forge CLI 15.1.0 validation passed. These are automated regression and static validation results, not held-out or real-world RCA accuracy, nor live Forge app acceptance. PR #62 remains draft and unmerged; no deployment, installation, upgrade, registration or tenant mutation occurred.


## Research references and adoption boundaries

- [Jira social repository](https://github.com/marcoortu/jira-social-repository): a historical issue/comment dataset useful for research into issue-tracker text and metadata. It is not a verified incident-cause dataset and is not bundled with TraceBack.
- [Public postmortems](https://github.com/danluu/post-mortems) and [OpenRCA](https://github.com/microsoft/OpenRCA): incident-discovery and multi-source RCA methodology references. They are not substitutes for authorized Jira/Teamwork Graph records or a Jira-shaped held-out set.
- [Playwright](https://github.com/microsoft/playwright): browser-test design reference for isolated sessions, accessible locators and retrying assertions. It is not installed as a runtime dependency; browser acceptance remains a release gate.
- [FSRT](https://github.com/atlassian-labs/FSRT): Forge static-analysis reference. Forge CLI lint and code review are not an FSRT scan; no FSRT scan is claimed.
- [ranx](https://github.com/AmenRa/ranx): optional offline information-retrieval metric cross-check, not an app dependency. Confirm metric definitions and denominators before comparing outputs.

The references and adoption decisions are documented in `docs/CODEGEIST_COMPETITIVE_BENCHMARK_2026-12-03.md`. No third-party source or dataset is copied into the app.


## Latest exact branch-head validation — 7 December 2026

PR #62 head `22fd0056a4779ed6256c6fa961b6dc637dca792c` passed GitHub Actions [run #47841621175](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47841621175). All CI steps succeeded, including locked dependency installation, complete dependency-tree checks, patched ProseMirror validation, npm audit (0 vulnerabilities), 4,274 unit tests, synthetic incident evaluation (20 scenarios; 17 TP, 0 FP, 0 FN, 0 priority mismatches), syntax lint, frontend lint and Forge CLI 15.1.0 manifest/source validation. A reviewed React peer-range warning remains documented. This is automated validation only, not live acceptance or real-world RCA accuracy. PR #62 remains draft and unmerged. The current candidate has not been installed, deployed or browser-accepted. See `docs/ACCEPTANCE_EVIDENCE.md` for the live acceptance record and `docs/SUBMISSION_CHECKLIST.md` for remaining gates.


## Current PR head validation — 7 December 2026

PR #62 exact head `651fd7a50267395911f2367df8a59176ad0af31a` passed GitHub Actions [run #47848709188](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47848709188) (run number 1519). The `unit-tests` job completed successfully, including lockfile installation, dependency-tree inspection, patched ProseMirror validation, dependency audit step, `npm test`, labelled incident regression evaluation, syntax lint, frontend lint, and Forge CLI manifest/source validation. This run's retrieved job summary does not expose a numeric test count or audit vulnerability count, so neither is asserted here.

This is exact-head automated validation only. It does not establish live Forge installation or browser acceptance, Graph admin consent or genuine linked external records, Rovo/MCP invocation, two-user permission isolation, held-out evaluation, or real-world RCA accuracy. PR #62 remains open, draft and unmerged. No install, deploy, upgrade, registration, scope change or tenant mutation occurred.

## Latest exact-head validation — 7 December 2026 (README accuracy update)

PR #62 branch head `fa663ffbb93ca19e4ced7cb745f19082940475fc` passed GitHub Actions [run #47849420499](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47849420499) (run 1520). The complete `unit-tests` job succeeded: locked dependency installation, full dependency-tree inspection, patched ProseMirror validation, dependency audit step, automated tests, labelled incident regression evaluation, syntax lint, frontend lint, and Forge CLI manifest/source validation. The retrieved job summary does not expose numeric test or audit counts, so none are asserted here. This is automated validation only; it does not establish live Forge installation/browser acceptance, Graph consent or real linked external records, Rovo/MCP invocation, two-user permission isolation, held-out evaluation, or real-world RCA accuracy. No deployment, installation, upgrade, registration, scope change or tenant mutation occurred.
