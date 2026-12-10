# Codegeist 2026 submission and release checklist

**Current feature candidate:** PR #62, branch `codex/receipt-related-past-work-v4-2026-12-02`, exact validated head `4d576da4f4156551818af72d55517af306d57c70`. PR #62 remains open, draft and unmerged.
**Release decision:** NOT READY FOR LIVE ACCEPTANCE OR SUBMISSION.
**Safety:** no production deployment, install, upgrade, registration, scope consent, PR merge, or Devpost submission is authorized by this checklist.

## 1. Automated engineering gates

| Gate | Required evidence | Current state |
|---|---|---|
| Exact-head unit tests | GitHub Actions run on exact current PR #62 head | **Passed** in [run #47853355770](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47853355770): 4,275 passed, 0 failed, 0 cancelled, 0 skipped, 0 todo. |
| Incident benchmark | `npm run evaluate:incidents` on exact head | **Passed**: benchmark v1.1.0, 20 hand-authored synthetic scenarios; 17 TP, 0 FP, 0 FN, 0 priority mismatches; P/R/F1 = 1.0 on fixtures only. Not real-world or held-out accuracy. |
| Syntax and frontend | `npm run lint:syntax` and `npm run lint:frontend` | **Passed** in exact-head run #47853355770. Frontend lint is not browser or accessibility acceptance. |
| Forge manifest/source lint | Forge CLI 15.1.0 | **Passed** in exact-head run #47853355770: “No issues found.” |
| Dependency audit | Locked install, dependency tree and current npm audit | **EXPERIMENT ONLY, NOT ACCEPTED:** PR #76 exact-head CI #48570649392 reports 0 vulnerabilities and passes 4,276 tests, but its css-what@8.1.0 override is outside css-select@6.0.0's declared ^7.0.0 range. It is marked do-not-merge. PR #62's original lockfile remains audit-blocked pending an upstream-published compatible selector release or Atlassian-supported dependency update. |
| Surface contract | Shared investigation response and read-only Rovo/MCP action contracts | Automated contract tests are included in the exact-head suite; live panel/Rovo/MCP parity remains unverified. |
| Sample mode | Persistent synthetic-data disclosure and partial/permission-denied fixtures | Automated tests pass; this does not simulate or prove real account permission enforcement. |
| Related past work | Jira-only search, ranking-factor provenance and receipt coverage | Automated tests pass; two-user live isolation remains unverified. |
| Evidence receipt v4 | Snapshot schema v3 / receipt schema v4; related-past-work state, matches and allowlisted ranking factors | Automated tests pass, including legacy v2/v3 verification; hashes remain unkeyed consistency checks, not source authentication. |
| Browser/UI acceptance | Real Jira panel, accessibility, loading/race states and export round-trip | **Not yet accepted.** Frontend compilation is not a real browser test; Playwright has not been run for this candidate. |

Exact-head CI evidence: [run #47853355770](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47853355770), commit `4d576da4f4156551818af72d55517af306d57c70`. A green run validates only that exact commit. Do not copy its results to a later code commit without a new exact-head run.

**Current audit decision:** no release-safe fix has been accepted. The PR #76 experiment passed tests and audit but forces css-what@8.1.0 outside css-select@6.0.0's declared range; do not merge it. Keep PR #62 marked audit-blocked. Wait for an upstream-published compatible cheerio-select release or an Atlassian-supported Manifest/Cheerio update, then regenerate the lockfile and run the complete exact-head suite. Do not run npm audit fix --force, force incompatible transitive overrides, or weaken CI.

## 2. Forge staging workflow readiness — blocked, not authorization

- [ ] PR #72's workflow changes are independently reviewed and integrated through an explicitly authorized, trusted change.
- [ ] `main` branch protection or a suitable ruleset is enabled and independently verified. The last repository check found `main` unprotected with no active rulesets.
- [ ] A separate isolated Atlassian developer/test site is created and independently verified; do not use either excluded production tenant.
- [ ] The site's owner and non-production purpose are verified.
- [ ] Required Forge credentials and exact site-domain secrets are configured in GitHub Actions without sharing secrets in chat or repository files.
- [ ] The deployment target exactly matches the verified test-site domain and differs from production.
- [ ] The source commit is the exact CI-reviewed application snapshot, not a moving branch head or unreviewed descendant.
- [ ] A site owner explicitly authorizes the specific staging deploy/install operation.
- [ ] No `--confirm-scopes`, app registration/re-registration, production environment or production tenant operation is used.

**Separate security PR:** PR #72 is open and draft on `security/staging-workflow-trust-anchor-2026-12-10`, based on `main`; it is not integrated into PR #62. Exact head `f52e13eb4d296e894df845722336a989d356b7d2` passed `validate-workflow` and `validate-disabled-workflow`; `deploy-to-test-site` was skipped in [run #48541200891](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/48541200891). This is workflow validation only, not deployment evidence.

**Do not dispatch the staging workflow.** No isolated test site, trusted main-branch path or explicit deploy authorization has been verified. No deployment, installation, upgrade, registration, scope consent or tenant mutation was performed.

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


The full live Jira/Graph/Rovo/MCP/two-user acceptance prerequisite checklist is tracked in [issue #77](https://github.com/251fa04c84-boop/traceback-context-engine/issues/77). Do not submit until the checklist is evidenced against one accepted build.
