## Current submission-branch checkpoint — 15 December 2026

**Judge-readable source branch:** [submission/codegeist-app-2026-12-15](https://github.com/251fa04c84-boop/traceback-context-engine/tree/submission/codegeist-app-2026-12-15), created from the latest PR #84 app/test head `f6e03d6539a85b533163563250043f1eeba6dd31`. This branch is for public source review; it is not on the staging workflow allowlist and must not be deployed through the pinned-snapshot workflow.

**Latest exact-head application/test validation:** [run #49465988830](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/49465988830), commit `f6e03d6539a85b533163563250043f1eeba6dd31`:
- 4,354 tests passed, 0 failed, 0 skipped.
- Jira resolver handler and Rovo action same-input evidence snapshot/digest parity test passed.
- Synthetic incident regression, syntax lint, frontend build/lint and Forge CLI validation passed.
- Release remains blocked by unsupported `glob@14.0.6` vs Forge Manifest `^13.0.0`, plus six moderate npm audit findings.

**Default branch:** `main` contains governance and workflow files but no app manifest or application source. This branch exposes the application tree without changing `main`.

**Pinned staging source:** the main-branch workflow allowlists only exact snapshots `65698605a17a16ed4c450f0c84bbb4bb01317a49` and `10b6eae52fad2e845b62bbdd2ccc8600e6991653`. The latter previously passed an older CI run, but that result does not establish current audit clearance or live panel acceptance. The new submission branch is not allowlisted; no staging dispatch was made.

**Policy preparation:** added privacy and terms drafts for owner review. No `LICENSE` file was added because the owner must select a license and confirm rights to all contributions. See `docs/LICENSE_DECISION_REQUIRED.md`.

**Live acceptance remains pending:** panel visible on the developer site; real Graph evidence and admin consent; Rovo and MCP runtime calls; two-user isolation; held-out evaluation; judge installation link; public YouTube demo. No claim of live acceptance is made.

---

## Current status update — 15 December 2026, 07:08 IST

**Active candidate:** draft PR [#84](https://github.com/251fa04c84-boop/traceback-context-engine/pull/84), branch `integration/receipt-validation-and-recall-2026-12-14`, latest code/test head `119dc352d04a3a36ecc037c82d2f4d3ce9c24178`. PR remains open, draft, unmerged and undeployed.

**Latest completed application/test head:** `119dc352d04a3a36ecc037c82d2f4d3ce9c24178`, GitHub Actions [run #49441112751](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/49441112751):
- **4,353 tests passed, 0 failed, 0 skipped.**
- Synthetic incident regression: 20 scenarios, 17 TP, 0 FP, 0 FN, 0 priority mismatches; synthetic fixtures only, not real-world accuracy.
- Lockfile/dependency-tree inspection, ProseMirror validation, syntax lint, frontend lint and Forge CLI manifest/source validation passed.
- Mandatory release gates failed: unsupported cross-major Forge `glob` contract and npm audit (**6 moderate, 0 high, 0 critical**).

**Product-trust improvements:** evidence receipts canonicalize related-work terms and derive counts from retained evidence; missing or whitespace-only Jira identities are unavailable and do not generate orphaned timeline events, facts, source URLs or verified relationships. The receipt source state is now consistent with that unavailable state, and forged `available` source metadata is rejected even when its digest is recomputed. The UI labels source coverage “Evidence completeness”, not confidence, and explains its reasons.

**Dependency hold:** stable `@forge/manifest@13.10.0` still declares `glob@^13.0.0`; no secure `glob` release is known inside that range. `13.0.7` remains affected by CVE-2026-137196; patched `14.0.9` is outside the contract; `14.0.6`/14.0.7 are affected by GHSA-HP5P; `15.0.3` is outside the contract. The six css-what audit findings remain unresolved because published `cheerio-select@2.1.0` still depends on the older css-select/css-what major line. Do not use a prerelease, cross-major override, audit suppression or weakened dependency guard.

**Integration stack:** PR #65 head is `3b15d93482dc864bfc774aa74d725f57f636a5b5`; PR #69 head is `fc72ff2514459a9474b2f566b550925012393b5b`. Direct compare shows PR #69 is 40 commits ahead and 5 behind PR #65's current head. PR #84 is based on PR #69's head. Reconcile this diverged stack on a fresh branch before release review; do not force-push, retarget or merge around the mismatch.

**Branch protection:** repository ruleset “Protect main - TraceBack” is active on the default branch and `main`; it blocks deletion/non-fast-forward, requires one approval, dismisses stale reviews, requires resolved review threads, and has no bypass actors. Required status context `unit-tests` matches the current Actions check name.

**Competitive position:** current public entrant review covers TriagePilot, QualityTrace, ShipCheck, Triage Coach, Incident Triage Copilot, Tripwire, ContextPulse and Watchdesk. IDF/TF-IDF matching and deterministic scores are not unique. TraceBack's strongest defensible story is the end-to-end auditable investigation: source completeness, chronology, transparent match reasons, verifiable receipts and falsifiable next checks. The five judging criteria each carry 20%; design, impact and presentation still need live proof.

**Live acceptance:** fresh read-only project search found exactly three TBTI issues, TBTI-1/2/3; all explicitly label themselves synthetic and have empty Jira issue-link arrays. Teamwork Graph reads for all three returned only creator/reporter/user relationships—no deployment, pull request, repository, service or goal records. Live Jira panel desktop/mobile acceptance, real Teamwork Graph evidence, Rovo runtime invocation, MCP runtime invocation, real two-user permission isolation, qualifying held-out real-incident evaluation, judge installation link and public demo video remain pending. No tenant changes or deployment occurred.

The detailed tables below contain historical records unless explicitly updated against the current exact candidate. Do not copy an earlier green result into the current release status.


# Codegeist 2026 submission and release checklist

**Current feature/release candidate:** PR #62, branch `codex/receipt-related-past-work-v4-2026-12-02`, targeting the protected release candidate branch. PR #62 remains open, draft and unmerged.  
**Release decision:** NOT READY FOR LIVE ACCEPTANCE OR SUBMISSION.  
**Safety:** no production deployment, install, upgrade, registration, scope consent, PR merge, or Devpost submission is authorized by this checklist.

## 1. Automated engineering gates

| Gate | Required evidence | Current state |
|---|---|---|
| Exact-head unit tests | GitHub Actions run on the exact current PR head | PR #62 head `f1d80b59846a01b529fab4b51aefe13a03f2787e` passed exact-head GitHub Actions run [#47843660490](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47843660490). Local Termux validation on this same commit: 4,274 tests passed, 0 failed, 0 skipped; incident benchmark, syntax lint, frontend lint and receipt demo all exited successfully. CI completed all workflow steps successfully. Synthetic regression is fixture consistency only, not real-world RCA accuracy. |
| Incident benchmark | npm run evaluate:incidents on exact head; report synthetic regression output and limitations | Passed in PR merge-ref validation #47792828942 for candidate `b7c0180`: 20 synthetic scenarios, 17 TP, 0 FP, 0 FN, 0 priority mismatches; not real-world accuracy |
| Syntax and frontend | npm run lint:syntax and npm run lint:frontend on exact head | Passed in PR merge-ref validation #47792828942 for candidate `b7c0180` |
| Forge manifest/source lint | Forge CLI 15.1.0 lint on exact head | Passed in PR merge-ref validation #47792828942 for candidate `b7c0180`: “No issues found” |
| Dependency audit | Exact-head npm audit and dependency tree report | Passed in PR merge-ref validation #47792828942 for candidate `b7c0180`: 0 vulnerabilities |
| Surface contract | Panel and Rovo use shared result builder; every MCP tool maps to GET; every manifest handler export exists | Automated contract tests passed on current PR #62 application/test candidate parent `75ab1659844f8512d62f074b46305074d874d4bd`; live invocation remains unverified |
| Sample mode | Same normalization/result shape as live pipeline; persistent banner; isolated partial and permission-denied fixtures | Automated sample-mode tests passed on current PR #62 application/test candidate parent `75ab1659844f8512d62f074b46305074d874d4bd`; live permission behavior remains unverified |
| Related past work | Jira-only JQL, escaped user-derived values, deterministic factors/ranking, current-user read test | Automated service tests passed on current PR #62 application/test candidate parent `75ab1659844f8512d62f074b46305074d874d4bd`; two-user live isolation remains unverified |
| Receipt demo | Export → verify pass → mutate evidence → verify fail closed | Automated receipt and CLI tests passed on current PR #62 application/test candidate parent `75ab1659844f8512d62f074b46305074d874d4bd`; run the demo locally before recording |

Do not copy a result from an earlier commit into the current-head status. A green CI run validates only the commit it checked out. PR #62 changes automatically trigger validation CI. Do not dispatch the separate staging/deployment workflow; no deployment is authorized.

## 2. Forge staging workflow readiness (not a deployment authorization)

- [ ] Any future explicitly authorized staging workflow must pin the exact CI-validated PR #62 application/test/dependency snapshot and verify that its target is a separate non-production test site.
- [ ] FORGE_EMAIL and FORGE_API_TOKEN exist as GitHub Actions secrets.
- [ ] FORGE_PRODUCTION_SITE_DOMAIN and FORGE_TEST_SITE_DOMAIN both exist as GitHub Actions secrets.
- [ ] The configured test-site domain is independently verified as a separate non-production developer site.
- [ ] The target domain must exactly equal the test-site secret and differ from the production-site secret.
- [ ] Both manual confirmations are required: separate test site and not production.
- [ ] Workflow source selector is restricted to the approved release candidate.
- [ ] No --confirm-scopes, no app registration/re-registration, no production environment, and no automatic installation to the production tenant.
- [ ] Manual dispatch has been reviewed by the entrant and explicitly authorized.

**This project work does not dispatch the staging workflow.** No staging workflow dispatch is authorized; no deployment or installation is performed.

## 3. Human-run live acceptance evidence

Record each check in docs/ACCEPTANCE_EVIDENCE.md. Leave results blank until a human runs the check on an authorized separate test site.

- [ ] Jira issue-context panel opens in Jira's new issue view and shows the correct active issue.
- [ ] Jira linked-work links resolve to the same site and expected issue.
- [ ] Jira changelog available, empty, partial and unavailable states are represented honestly.
- [ ] Teamwork Graph available, empty, partial and unavailable states are represented honestly.
- [ ] At least one genuine linked goal, deployment and/or pull request is inspected at its source; record only categories that actually exist.
- [ ] Permission-denied behavior is observed with a test user who lacks access; do not treat the synthetic sample as a live authorization test.
- [ ] Related past work returns only Jira issues visible to the invoking user, with safe same-site links and factor explanations.
- [ ] Two users with different permissions are tested against the same issue and their visible results are compared.
- [ ] No user can retrieve another user's restricted Jira/Graph evidence.
- [ ] Rovo Investigator is discoverable to an authorized user and its action is invoked successfully.
- [ ] Rovo Skill is packaged and attached to the agent; live skill selection/discovery is separately checked where available.
- [ ] TraceBack Tools MCP is visible to an authorized admin/user and its tool is invoked successfully in the intended client.
- [ ] Panel, Rovo and MCP return the same evidence classes, source states, timestamps, links, caveats and receipt for the same input.

## 4. Receipt demonstration

- [ ] Run npm run demo:receipt -- ./artifacts/evidence-export.json.
- [ ] Confirm the unchanged export verifies with exit code 0.
- [ ] Confirm the tampered export is rejected with exit code 1.
- [ ] State that this verifies internal consistency only; the hash is unkeyed and does not authenticate the source or creator.
- [ ] Do not present the synthetic sample export as a real customer incident.

## 5. Judge-facing presentation

- [ ] Capture a screenshot of the accepted live Jira panel; do not use sample-mode content as live evidence.
- [ ] Record the same accepted build shown in the screenshot.
- [ ] Publish a public YouTube demo under five minutes with captions.
- [ ] Keep narration factual; do not claim root cause, measured MTTR reduction, or unverified Graph/Rovo/MCP behavior.
- [ ] Generate and verify the official Forge judge installation URL. A staging-site URL is not the public judge installation link.
- [ ] Confirm the app listing/install permissions and instructions are usable by judges.
- [ ] Fill in the Devpost project description and judging-criteria answers with links to actual evidence.

## 6. Bonus-category decision

Primary category: **Apps for Software Teams**.

Choose at most one bonus category only after matching live acceptance is complete:
- **Best Rovo Agents:** only after agent discovery, skill availability and successful live action invocation are recorded.
- **Best Atlassian MCP:** only after MCP visibility and an actual MCP client invocation are recorded.
- **Best Teamwork Graph integration:** only after genuine linked Graph records and permission-filtered behavior are verified.

Do not select a bonus based only on manifest declarations, mocks, fixtures or automated unit tests.

## 7. Entrant-only declarations

The entrant must personally confirm:
- legal age of majority and all competition eligibility requirements;
- project provenance and truthful project start date;
- acceptance of competition rules, privacy terms and AI-tool disclosure requirements;
- whether Atlassian Developer Terms Section 6(f) applies to this complementary app;
- the exact final Forge app installation URL, public demo URL and Devpost project details.

No registration, eligibility declaration, acceptance of terms, public distribution or submission is performed by this checklist.

## 8. Dependency and legal caveats

- glob@14.0.6 and minimatch@11.0.10 overrides cross the upstream Forge manifest's declared major range; compatibility risk remains.
- react@18.3.1 does not satisfy react-scrolllock@5.0.1's declared react@^16.3.0 peer range; this warning remains documented.
- The declared package license metadata scan is not a complete legal clearance.
- Atlassian Developer Terms Section 6(f) requires entrant review; no legal determination is made here.


## Exact latest branch-head validation — 7 December 2026

PR #62 branch `codex/receipt-related-past-work-v4-2026-12-02` at `a2b9d3333af181fbba119b0f81b78b2e01880d90` passed GitHub Actions [run #47788999769](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47788999769); the `unit-tests` job conclusion was success.

- 4,273 tests passed; 0 failed; 0 skipped.
- 20 synthetic incident fixtures: 17 TP, 0 FP, 0 FN, 0 priority mismatches.
- npm audit: 0 vulnerabilities; lockfile/dependency-tree checks and patched ProseMirror validation passed.
- Syntax lint and frontend bundle lint passed.
- Forge CLI 15.1.0 manifest/source validation reported “No issues found.”
- This validates automated checks only. It does not establish browser acceptance, live Graph admin consent/linked delivery records, Rovo/MCP invocation, two-user permission isolation or real-world RCA accuracy.

### Reference-driven adoption status

- Jira Social Repository: research candidate only. It is a historical Jira dataset, not ground-truth incident causality; license/provenance/schema and incident-time evidence suitability must be reviewed before any dataset use.
- danluu/post-mortems and OpenRCA: methodology/case-discovery only; not Jira-shaped held-out evidence.
- Playwright: browser acceptance test design reference; not installed or added to runtime dependencies. A real browser run remains outstanding.
- FSRT: Forge static analyzer reference; no FSRT scan has been executed or claimed. Forge CLI lint is not equivalent to FSRT.
- ranx: optional independent offline ranking-metric cross-check; no dependency added and no ranx comparison claimed.

No deployment, installation, upgrade, registration, scope change, merge or tenant mutation was performed. PR #62 remains draft and unmerged.


## Exact current-head validation — 7 December 2026 (run #47790670196)

PR #62 branch `codex/receipt-related-past-work-v4-2026-12-02` at `fd15450437cc0595a629756bc970fb952ad7e9dc` passed GitHub Actions [run #47790670196](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47790670196).

- Unit tests and labelled synthetic incident regression fixtures passed.
- npm audit reported 0 vulnerabilities.
- Syntax lint and frontend lint passed.
- Forge CLI 15.1.0 manifest/source validation reported “No issues found.”
- Regression coverage verifies preservation of the `not_searched` related-past-work state through snapshot normalization, receipt creation and offline verification.

The PR remains draft and unmerged. Live Forge browser acceptance, export round-trip in the installed app, Rovo/MCP invocation, Graph admin consent/linked records, two-user permission isolation and held-out real-incident evaluation remain outstanding. No deployment, installation, upgrade, registration, scope change or tenant mutation was performed.

## Exact current-head status update — 7 December 2026

PR #62 head `0ebd7fedb073e3a933de5c95c8d4c98a06e619a1` passed exact-head GitHub Actions run [#47837382570](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47837382570). All 16 steps in the `unit-tests` job succeeded, including lockfile/dependency-tree checks, patched ProseMirror validation, npm audit, unit tests, synthetic incident evaluation, syntax/frontend lint and Forge CLI 15.1.0 manifest/source validation.

Local Termux validation on this same commit also passed: 4,274 tests, 0 failures, 0 skipped; syntax lint, synthetic incident evaluation and frontend bundle lint exited successfully. This is automated engineering evidence only. It does not close any human-run live acceptance or submission gate below.

**Current decision remains NOT READY FOR LIVE ACCEPTANCE OR SUBMISSION.** PR #62 remains draft and unmerged. No staging workflow was dispatched, and no installation, deployment, upgrade, registration, scope consent, tenant mutation or PR merge occurred. All human-run acceptance, judge-facing presentation and entrant-only declaration checkboxes remain open until the specified evidence is independently produced.

## Local receipt demonstration — 7 December 2026

- [x] Synthetic export generated and unchanged receipt verified locally in Termux.
- [x] Mutated deployment evidence was rejected by the offline verifier.
- [x] Demo script exited 0; repository working tree was clean.
- [ ] Live installed Jira panel export and receipt round-trip acceptance remains outstanding.

The demonstration uses synthetic fixture data and unkeyed SHA-256. It does not authenticate evidence sources or creators and is not a substitute for live app acceptance.



## Latest documentation-head CI — 7 December 2026

The current PR #62 documentation head `100f57f9f6cc611978d1d285bde68e478296b3ba` passed GitHub Actions [run #47848037994](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47848037994) (run number 1517). All steps in the `unit-tests` job completed successfully: lockfile installation, dependency-tree inspection, patched ProseMirror validation, dependency audit, unit tests, labelled incident regression evaluation, syntax lint, frontend lint and Forge CLI manifest/source validation.

This run validates the latest documentation-only PR head and inherited source; it does not add a new numerical test-count or audit-count claim. The recorded local Termux result of 4,274 passed tests applies to application/test candidate `f1d80b5`, not this later docs-only head. Do not conflate those commits.

**Release decision remains NOT READY FOR LIVE ACCEPTANCE OR SUBMISSION.** Live Forge installation/browser acceptance, genuine linked Graph delivery evidence and administrator-consent verification, Rovo/MCP invocation, two-user permission isolation, independently adjudicated held-out evaluation, accepted-build demo and entrant-only submission declarations remain outstanding. PR #62 remains open, draft and unmerged. No deployment, installation, upgrade, registration, scope change, merge or tenant mutation was performed.

## Latest exact documentation-head CI — 7 December 2026 (run #1521)

PR #62 head `fdbde789dd0eab197716e2840c84bee31a81631c` passed exact-head GitHub Actions [run #47850086219](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47850086219). All 13 substantive `unit-tests` job steps succeeded, including locked dependency installation, dependency-tree inspection, patched ProseMirror validation, dependency audit step, automated tests, labelled incident regression evaluation, syntax lint, frontend lint and Forge CLI manifest/source validation. The job summary does not expose numeric test or audit counts; none are asserted for this run.

This is a documentation-only follow-up. The separately recorded local result of 4,274 tests applies to application/test candidate `f1d80b5`, not this documentation commit. No live Forge, Rovo, MCP, Graph-consent, two-user or held-out-data acceptance is implied. PR #62 remains draft and unmerged.

## Exact latest PR-head status — 7 December 2026 (run #1524)

PR #62 head `43bf037319ef4515626065c89ad63d720bac46fb` passed exact-head GitHub Actions [run #47852568204](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47852568204). All 13 substantive `unit-tests` job steps succeeded, including locked dependency installation, dependency-tree inspection, patched ProseMirror validation, dependency audit step, automated tests, labelled incident regression evaluation, syntax lint, frontend lint and Forge CLI manifest/source validation.

The latest code change makes annotator-pair orientation deterministic independent of input annotation order and uses a locale-independent identifier comparator. Its regression test verifies the deliberately reversed annotation order yields observed agreement 0 and Cohen's kappa -1 for the two-rater fixture. This is evaluator correctness coverage, not a held-out incident result or real-world RCA accuracy claim.

PR #62 remains open, draft and unmerged. No exact-head live installation, deployment, upgrade, registration, scope consent, tenant mutation or staging workflow dispatch occurred. Human-run live acceptance, Rovo/MCP invocation, two-user isolation and judge-facing submission evidence remain outstanding.
