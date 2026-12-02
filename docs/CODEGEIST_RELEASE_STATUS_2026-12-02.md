# Codegeist 2026 release and proof status — 2 December 2026

**Status: not submission-ready.** This document is the current evidence ledger. A passing unit-test run is not live product acceptance, and an older staging install is not proof that the current candidate works.

## Current candidate

- Repository: `251fa04c84-boop/traceback-context-engine`
- PR: [#60 — clean-mainline integration](https://github.com/251fa04c84-boop/traceback-context-engine/pull/60)
- Branch: `release/codegeist-clean-mainline-2026-12-02`
- Candidate commit at this status update: `40ecd08ea0024d39c8c7a6caf2dfa7cd948cd3b8`
- PR #60 remains open, draft and unmerged. Do not merge without explicit approval.
- The earlier `traceback-ai` repository is separate and untouched.

## Automated verification — carefully separated

The latest completed CI run currently evidenced is [#46911685010](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46911685010), which checked out merge commit `c19feac` containing PR head `f1b06fb8220580a07e717abbde523cad946e76a7`. It passed **4,205 tests, 0 failures**, dependency audit, syntax checks, frontend compilation and Forge CLI 15.1.0 lint (“No issues found”). The matching workflow run is not a validation of later source changes.

Since that run, the candidate source has changed in `src/domain/investigation.js` and a new 17-scenario synthetic incident-evaluation benchmark has been added. The current candidate commit `3ecd682650adf57dbf3e014db5694e848f387af3` has **not yet been validated by a completed CI run**. Do not describe the current head as passing until exact-head CI completes.

### New investigation-quality work in the current candidate

- Versioned synthetic dataset: `test/fixtures/incident-evaluation.v1.json` (17 labelled scenarios).
- Regression tests: exact expected lead identity and priority, required rationale/verification/falsifier, and non-causal language.
- Command: `npm run evaluate:incidents`.
- Ranking refinement: failed deployments more than 24 hours from issue creation decay to low priority; unknown timestamps are not assumed recent. Open pull requests last updated more than seven days from issue creation decay to low priority. Recent merged PRs retain a separate 24-hour window.
- The thresholds are explicit heuristics, not calibrated probabilities. A perfect score on hand-authored synthetic fixtures is only regression consistency, not real-world accuracy or a measured competitor advantage.

## Live acceptance — still the critical blocker

- A read-only connector check on the currently authorized site found only synthetic Jira issue `KAN-1`, with no changelog histories or linked Jira issues. Teamwork Graph returned user relationships only; no linked deployment, pull request or goal evidence was available. This is a negative-evidence example, not a complete incident demo.
- The separate staging developer site is not currently authorized through the Atlassian connector. Do not bypass that authorization boundary.
- Forge app version **2.5.0** was previously installed/upgraded on a separate developer site using older source snapshot `b8bb3aa5943b32e417e3a72b92e1ba3f6528bc36`. That is not the current PR #60 candidate.
- The current PR #60 head has not been redeployed or browser-accepted. No live Jira panel acceptance, genuine Teamwork Graph record validation, Rovo discovery/action invocation, MCP invocation, or two-user permission-isolation test is evidenced.
- The staging workflow is now pinned to the exact PR #60 source snapshot `40ecd08ea0024d39c8c7a6caf2dfa7cd948cd3b8`. The pin is prepared but the source snapshot has not completed exact-head CI; the workflow remains undispatched. No staging or production deployment is authorized by this status update.

## Product capability in the candidate

- Native Forge Jira issue-context panel and current-user Jira reads.
- Isolated sample mode for partial Graph and simulated permission-denied fixtures, always carrying the sample banner.
- Jira-only related-past-work retrieval with deterministic text-overlap, shared-label/component and recency factors; these are related records, not causal evidence.
- Bounded Jira changelog retrieval and related Jira work context.
- Teamwork Graph reads for linked goals, external deployments and pull requests.
- Explicit available, empty, partial and unavailable evidence states.
- Bounded pagination, source-linked timeline and deterministic investigation leads with rationale, next verification step and falsifier.
- Read-only Rovo agent/action, packaged `rovo:skill` playbook and `rovo:mcp` declaration; live discovery/invocation remain unverified.
- Evidence receipt schema v3 and offline verifier. The receipt currently does not fingerprint the separate related-past-work search results or their ranking factors. SHA-256 digests are unkeyed consistency checks, not signatures or source-authenticity proof.

## Competition strategy and remaining proof gates

The competitor audit covers 106 distinct repositories at README/metadata level, with deeper review of a smaller incident-relevant shortlist. It is not a full source/test audit of all 106, and competitor README metrics are treated as author-reported claims.

The most important gaps are:
1. **Live permission proof:** two distinct users must see only the records their own permissions allow.
2. **Real evidence:** use a disposable test tenant with a genuine linked Jira issue, Graph deployment/PR/goal records and change history; record what is unavailable rather than seed fake records.
3. **Shared-surface parity:** demonstrate that Jira panel, Rovo and MCP return the same evidence states, timestamps, source references and caveats.
4. **Product design:** browser-review the actual panel for hierarchy, scanability, accessibility and a clear first-run path; synthetic unit tests cannot grade UX.
5. **Impact evidence:** collect a small, privacy-safe engineer task test. Do not claim reduced MTTR or time savings without measurement.
6. **Presentation:** record the accepted build in a public YouTube video under five minutes and provide a judge-accessible Forge installation link.

Recommended category: **Apps for Software Teams**. Preferred bonus candidate: **Best Agents — Rovo**, only after live agent discovery and action invocation. Otherwise consider **Best apps with Teamwork Graph integration** only if genuine Graph records and permission behavior are demonstrably stronger. Do not select an unverified bonus.

## Entrant-only decisions

The entrant must personally confirm legal age/eligibility, project provenance/start date, acceptance and applicability of Atlassian Developer Terms (including Section 6(f)), AI-tool disclosures and competition terms. No registration, merge, scope consent, deployment, public demo or submission has been performed here.


## Feature implementation update — 2 December 2026

- PR #60 now contains isolated local sample mode (partial Graph and simulated permission-denied cases), Jira-only related-past-work retrieval with deterministic text/label/component/recency factors, shared panel/Rovo result construction, MCP/manifest contract tests, a packaged Rovo skill, and a reproducible receipt tamper demo.
- The README, submission checklist, blank human acceptance evidence template, merge plan and manual staging guide have been refreshed.
- The current staging source pin is `40ecd08ea0024d39c8c7a6caf2dfa7cd948cd3b8`. The staging workflow remains undispatched; the pin is a prepared source snapshot, not evidence that CI or live acceptance passed.
- Exact-head CI is still pending. The latest completed CI on an earlier feature commit ran 4,225 tests: 4,217 passed, 8 failed. Subsequent commits address the failing test contracts; no completed CI run for the current source snapshot is available. Do not describe the current candidate as green.
- The 18-case synthetic incident benchmark is included in CI after npm test. It has not yet run on the current candidate.
- No live Jira panel, real linked Graph records, Rovo/MCP invocation or two-user isolation has been accepted. No deployment, install, upgrade, scope change, merge or submission was performed.


## Related-past-work coverage refinement

The Jira-only related-past-work search now parses Jira rich-text descriptions for text overlap and reports a partial source state when Jira's result total exceeds the 25-issue retrieval cap. The source pin is `40ecd08ea0024d39c8c7a6caf2dfa7cd948cd3b8`; the change and its new tests are not yet backed by a completed exact-head CI run.


## CI dispatch availability

The repository CI workflow now also supports manual workflow_dispatch so an authorized maintainer can run the full validation against the current release branch when bot-authored commits do not trigger pull-request/push events. No workflow_dispatch was invoked from this session. Exact-head validation remains pending.
