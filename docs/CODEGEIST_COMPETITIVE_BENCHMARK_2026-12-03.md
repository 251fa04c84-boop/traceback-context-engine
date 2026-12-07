# Codegeist 2026 competitive benchmark and TraceBack response — 3 December 2026

## Scope and evidence standard

This is a public-repository/README review, not a full clone, independent execution, tenant installation, or validation of competitor claims. Capability descriptions and benchmark numbers below are attributed to the authors. No competitor source code is copied.

Reviewed:
- https://github.com/qybaihe/precedent
- https://github.com/vanichitkara/precedent
- https://github.com/Emart29/precedent
- https://github.com/Luecria/triage-copilot

## Competitor capability comparison

| Project | Publicly described strengths | Evidence / caveats |
|---|---|---|
| qybaihe/precedent | Broad decision-memory workflow: Confluence decision capture, Jira issue/project panels, create-time warning, workflow validator, JQL properties, decision radar/log/inbox, Rovo, nine MCP actions, Teamwork Graph connector, coding-agent brief and tripwires | README describes a large Forge feature surface and a 68-test pure-logic suite. README also says its external MCP endpoint authenticated but refused tools/list on the author's test sites; Rovo Studio tools worked. Repository metadata showed last push 29 Oct 2026, so freshness is uncertain. |
| vanichitkara/precedent | Permission-filtered decision ledger across panel, dashboard, Rovo and MCP; Teamwork Graph blast radius; decision capture and conflict review | README documents a two-account permission test and says restricted source-page decisions disappear for the second account across surfaces. This is an author-reported test, not independently reproduced. Installation link was still TODO in the reviewed README. |
| Emart29/precedent | Decision conflict/revisit detection; exact quote verification against source text; Rovo, MCP and Teamwork Graph; held-out evaluation | README reports held-out 30-item results: 93% conflict precision (14/15), 100% conflict recall (14/14), 75% revisit precision (3/4), 100% revisit recall (3/3), and 2 false alarms among 14 quiet items. The authors identify the held-out errors. These are author-reported, not independently reproduced. |
| Luecria/triage-copilot | Seven-check DoD checklist, deterministic 0–100 severity, Teamwork Graph-informed assignee ranking, duplicate discovery, Jira panel, Rovo agent and six MCP tools | README describes confirmation-gated writes for assignee/comment/duplicate link. It is a broad triage assistant, not a full incident evidence reconstruction product. Claims are not independently tenant-tested here. |

## TraceBack's defensible differentiation

TraceBack should not attempt to out-feature Precedent at decision capture or Triage Copilot at general issue triage. Those are different product centers. Its strongest product thesis is **incident evidence reconstruction with explicit uncertainty and independently checkable exports**:

1. Reconstruct a time-ordered incident view from Jira issue history and linked delivery context (deployments, pull requests and goals).
2. Distinguish direct observations from investigative leads; every lead includes rationale, next verification step and a falsifier. Temporal proximity or a failed deployment is never represented as causal proof.
3. Show source state and coverage (available, empty, partial, unavailable), including truncation and timestamp coverage, rather than silently treating missing data as a negative finding.
4. Include related past Jira work with ranking factors, freshness and truncation state in receipt v4.
5. Provide an offline SHA-256 consistency verifier for the exact normalized evidence snapshot.

**Important integrity boundary:** the receipt is unkeyed SHA-256. It detects mismatch against a supplied receipt but does not authenticate Jira, the author, the capture time, or the origin. It is not a digital signature, immutable audit log, or proof of causation. Do not market it as cryptographic provenance.

## Latest exact-head CI validation — 3 December 2026

GitHub Actions [run #47103764881](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47103764881) completed successfully on exact PR #62 head `c59514bf5170063249dc3f0972c0d826597c8f96`.

- **4,241 tests passed; 0 failed.** This includes a CLI-level regression test that parses the emitted benchmark JSON and checks per-scenario expected/actual evidence.
- All 18 labelled synthetic incident scenarios passed: 15 true positives, 0 false positives, 0 false negatives, and 0 priority mismatches. Precision/recall/F1 are 1.0 on these fixtures only; this is not a held-out or real-world accuracy measurement.
- Dependency audit reported **0 vulnerabilities**. Lockfile installation, full dependency-tree inspection, and patched ProseMirror validation passed.
- Syntax lint and frontend lint passed. Forge manifest/source validation completed; CLI output included “No issues found.”
- The reviewed `react-scrolllock@5.0.1` / React 18.3.1 peer-range mismatch remains documented in `docs/DEPENDENCY_AUDIT.md`; no automatic upgrade was applied.
- CI is validation-only. No deployment, installation, upgrade, registration, scope change, production access, or tenant mutation occurred.

Run #47103764881 validates the benchmark CLI per-scenario output and its regression test. It does not turn the 18 visible synthetic fixtures into an independent test set or establish live tenant acceptance.

## Benchmark evaluator v1.1.0 — validated, synthetic-only

Evaluator version 1.1.0:
- Reports aggregate and per-source-type TP/FP/FN and precision/recall/F1.
- Reports priority mismatches separately, so an identity match at the wrong priority is visible.
- Includes each scenario's expected and actual lead lists plus its priority-mismatch count in CLI JSON.
- Has a CLI-level regression test that parses the output and verifies the per-scenario details.
- Exits nonzero on false positives, false negatives, or priority mismatches.

Exact-head CI run #47103764881 passed this evaluator and the CLI regression test. At the validated head, the 18 fixtures were synthetic, visible to developers, and used by the regression suite. Their perfect score was a consistency check against those labels—not held-out evaluation, independent validation, or real-world root-cause accuracy. Do not change fixture labels merely to improve the score.

## Deployment chronology hardening — exact-head CI passed 3 December 2026

A follow-up source review identified a ranking flaw: failed deployments were prioritized using absolute timestamp distance, so a failure recorded after issue creation could receive the same high priority as a failure recorded before incident onset. Missing timestamps were also elevated to high. The implementation now requires known timing and a failed production deployment within 24 hours **before** issue creation for high priority. Unknown timing and post-creation events within 24 hours are medium; post-creation events older than 24 hours are low. The rationale calls out post-incident failures as possible response/follow-up events, not evidence of initial cause.

Two synthetic adversarial cases were added (post-incident failure within 24 hours and more than 24 hours after issue creation), and the unknown-timing expected priority was corrected. The fixture set now contains 20 scenarios. The first exact-head run #47104500536 exposed four stale test assumptions about unknown timestamps; the tests were corrected by adding explicit pre-incident timestamps to cases asserting high priority and expecting medium priority plus the non-elevation rationale when timing is unknown. No tests were removed or skipped and no application rule was weakened to obtain a green run.

GitHub Actions [run #47104818808](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47104818808) passed on exact PR #62 head `77e2a43b54eed53f4dfcb3f5f889d5e9a146aa85`. All 4,241 tests passed; 0 failed and 0 skipped. The 20-scenario synthetic evaluator completed with zero false positives, zero false negatives and zero priority mismatches. The two new post-incident cases resolved to medium and low respectively; the unknown-time case resolved to medium. Syntax lint, frontend lint, dependency checks and Forge CLI 15.1.0 validation (“No issues found”) also passed.

These remain transparent synthetic regression fixtures, not a genuinely held-out evaluation. A separate independently labelled challenge set and authorized live two-user testing remain open requirements. CI is validation-only; no deployment, installation, upgrade or tenant mutation occurred.

## Gap analysis and prioritized work

### P0 — Evidence and evaluation quality
- Expand the labelled incident benchmark with a genuinely held-out set that is authored before tuning and never used to adjust ranking rules.
- Include hard negatives: unrelated failed deployments, same-time changes in a different service, old merged PRs, reopened issues caused by administrative transitions, incomplete/permission-filtered Graph results, and contradictory timestamps.
- Report per-class precision/recall, false-positive examples, coverage, and confidence intervals where sample size permits. Keep synthetic and live results separate.
- Add a benchmark protocol and immutable fixture versioning. Never change labels merely to improve the score.

### P0 — Permission and surface parity
- Independently verify two-user visibility boundaries on an explicitly authorized disposable Atlassian site.
- Confirm that Jira panel, Rovo action and MCP action return the same user-scoped evidence and source-state caveats.
- Test that one user's inaccessible Jira/Graph records never leak through cached or shared state to another user.
- Do not add scopes or change the manifest without a separate permission review. Do not test on production.

### P1 — Incident-specific depth
- Add evidence grouping by service/component and a clear distinction between temporal correlation, direct operational status, and verified causal linkage.
- Surface missing evidence that would most reduce uncertainty (e.g. no telemetry, no deployment-to-service mapping, no changelog coverage), with a concrete next check.
- Make contradictory and stale evidence visible, not merely lower-ranked.
- Ensure a reviewer can move from every lead to its exact source record.

### P1 — Judge-ready proof
- Prepare one reproducible incident walkthrough with a deliberate false lead and a falsifier that changes the ranking.
- Export the full result and verify its receipt offline; also demonstrate that modifying a field causes verification to fail.
- Clearly label all seeded examples as synthetic. Do not imply a live deployment or acceptance until a human has tested the current candidate on an authorized site.

## Product decisions

- Do not copy Precedent's decision ledger, create-time guardrails, workflow enforcement or Triage Copilot's generic DoD/assignee/write workflow.
- Do not add an LLM or external service merely to match competitors; deterministic, auditable evidence handling is the differentiator.
- Keep all Jira and Teamwork Graph reads user-scoped and the app read-only.
- No production tenant access, deployment, installation, upgrade, scope expansion, or tenant mutation is authorized by this research.
- No claim that TraceBack is "better" or "wins" is justified until the live proof and independent evaluation gaps above are closed.


## External incident and RCA evaluation resources — reviewed 6 December 2026

These repositories were reviewed as public research inputs. They were not cloned, executed, independently reproduced, or added as application dependencies.

### Incident discovery sources

- [danluu/post-mortems](https://github.com/danluu/post-mortems): curated links to public production postmortems; useful for discovering diverse incident narratives and failure categories.
- [icco/postmortems](https://github.com/icco/postmortems): structured incident metadata and source links built on the danluu collection. Treat it as an index/enrichment of overlapping incidents, not an independent dataset to double-count.
- [upgundecha/howtheysre](https://github.com/upgundecha/howtheysre): broad SRE resource collection useful for discovering incident-response and reliability references; it is not a clean labelled incident corpus.

### RCA and agent-evaluation methodology

- [Microsoft OpenRCA](https://github.com/microsoft/OpenRCA): multi-modal RCA methodology over metrics, traces, logs and dependency context. Its telemetry-oriented data is not Jira-shaped.
- [RCAEval](https://github.com/phamquiluan/RCAEval): blind evaluation, separated labels/predictions and reproducible scoring are the strongest methodological references for TraceBack's held-out evaluator. Its cases are microservice failures, not Jira investigations.
- [Microsoft AIOpsLab](https://github.com/microsoft/AIOpsLab): controlled fault scenarios and repeatable agent evaluation can inform adversarial synthetic regression design; its Kubernetes environment is not required by this app.
- [ITBench](https://github.com/itbench-hub/ITBench): realistic SRE/IT task structure and interpretable benchmark reporting can inform judge-facing scenario design; its task environments are not Jira evidence.
- [ranx](https://github.com/AmenRa/ranx): an offline information-retrieval metric cross-check for ranking metrics such as P@k and recall. It is a Python evaluation toolkit, not an RCA dataset or an application dependency.

### Adoption decision and safeguards

1. Use the public postmortem repositories only to discover and index candidate cases. Keep the original source URL and metadata; do not copy third-party postmortem text into the public repository. Check the license of each repository and each linked article independently.
2. Treat public postmortems as hindsight narratives. A case may be scored only against evidence demonstrably available at a declared incident-time cutoff. If the underlying Jira/Graph records do not exist, label the case as a public case study or reconstructed/synthetic case—not as a real Jira incident.
3. Borrow RCAEval's blind split and label-separation discipline, OpenRCA's multi-source evidence reasoning, and AIOpsLab/ITBench's adversarial scenario design. Do not import their telemetry datasets and claim they validate Jira retrieval.
4. Use ranx only as a separate offline cross-check against the native Node evaluator. Do not add Python, ranx, or any of these repositories to the Forge app runtime.
5. Keep the frozen held-out set unseen while changing ranking rules. Public-source convenience samples are not representative evidence of production accuracy; report incident counts, source coverage, denominators and uncertainty.

**Result:** these resources improve case discovery and evaluation methodology, but they do not close the genuine Jira held-out evaluation, two-user permission-isolation, live Teamwork Graph, or Rovo/MCP acceptance gates.


## Additional references supplied — 7 December 2026

These references were screened for specific value to TraceBack. No code or dataset was copied, no repository was cloned or executed, and no dependency was added.

### Jira-shaped research data

- [marcoortu/jira-social-repository](https://github.com/marcoortu/jira-social-repository) describes a historical Jira dataset covering more than 1,000 projects, 700,000+ issue reports and 2 million+ comments across Apache, Spring, JBoss and CodeHaus ecosystems. It is potentially useful for research into issue/comment structure and developer communication. It is **not** a live incident benchmark: its age, domain coverage, schema compatibility, licensing, provenance, and whether any records support incident-time evidence reconstruction must be checked before any use. It contains no demonstrated mapping to this app's Teamwork Graph deployment/PR links. Do not import the archive into the repo or treat issue sentiment/emotion labels as root-cause labels.

### Test and security engineering references

- [microsoft/playwright](https://github.com/microsoft/playwright) is a strong reference for browser acceptance testing: isolated contexts, role/label-based locators, auto-waiting, and failure traces. The next useful application is a small end-to-end acceptance suite for the Jira panel, evidence-source state rendering, export, and receipt tamper detection. Do not add Playwright to runtime dependencies. Any new test dependency or CI workflow change should be reviewed separately against the current dependency policy and CI environment; current CI success is not browser acceptance.
- [atlassian-labs/FSRT](https://github.com/atlassian-labs/FSRT) is relevant as a Forge security-analysis reference. Use it as a checklist/input for static review of manifest permissions, resolver boundaries, user-context execution, and unsafe data handling; it does not prove this app is secure and does not replace Forge CLI lint or live permission-isolation testing.
- [AmenRa/ranx](https://github.com/AmenRa/ranx) is useful as an independent offline metric cross-check for information-retrieval ranking (for example P@k and recall@k). It is Python-based and should remain an optional research/evaluation tool, not an app dependency. Cross-check metric definitions and denominator conventions before comparing its output to TraceBack's evaluator.
- [danluu/post-mortems](https://github.com/danluu/post-mortems) and [microsoft/OpenRCA](https://github.com/microsoft/OpenRCA) remain methodology/discovery references. Public postmortems are hindsight narratives; OpenRCA's telemetry-oriented cases are not Jira-shaped. Neither is a qualifying held-out dataset for TraceBack without a documented evidence-time cutoff, authorized source mapping, independent labels and adjudication.

### Adoption decision

Prioritize the live browser acceptance and two-user permission test before adding more synthetic scenarios. The Jira social dataset is a research candidate only; Playwright is a future test-harness option; FSRT is a review aid; ranx is an offline cross-check. None closes the currently open live-acceptance or held-out-evaluation gates by itself.
