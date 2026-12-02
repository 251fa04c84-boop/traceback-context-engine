# Codegeist 2026 release and proof status — 2 December 2026

**Status: engineering candidate; not ready for final submission.** This page is the current evidence index for the clean-mainline candidate. It separates automated verification, earlier staging installation, and live acceptance so that CI results are not mistaken for proof of real Atlassian tenant behavior.

## Current candidate

- Repository: `251fa04c84-boop/traceback-context-engine`
- Candidate PR: [#60 — clean-mainline integration](https://github.com/251fa04c84-boop/traceback-context-engine/pull/60)
- Branch: `release/codegeist-clean-mainline-2026-12-02`
- Latest exact-head validated PR source commit: `7b8aae1f1785cb026757842c74719e7bfb408dfb`.
- PR status: open, draft, unmerged. Do not merge without explicit approval.
- The old `traceback-ai` repository is a separate earlier hackathon project. It is not part of this Codegeist project and must remain untouched.

## Latest verified application-source verification

[Latest exact-head CI run #46844948420](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46844948420) completed successfully on PR #60 source commit `7b8aae1f1785cb026757842c74719e7bfb408dfb`.

| Check | Verified result |
|---|---:|
| Node test-runner tests | **4,210 passed; 0 failed; 0 skipped** |
| Deterministic generated property cases | **100,000** |
| Concurrent Teamwork Graph investigations | **2,000** |
| Repeated-cursor attack scenarios | **1,000** |
| Concurrent full Rovo action invocations | **1,000** |
| Concurrent mismatched-issue attacks | **250** |
| Oversized-cursor regression | Passed; maximum cursor length **2,048 characters** |
| npm audit | **0 vulnerabilities** |
| Locked dependency tree and patched ProseMirror checks | Passed |
| JavaScript syntax and frontend compilation | Passed |
| Forge CLI 15.1.0 manifest/source lint | Passed — **No issues found** |

The validated PR head includes evidence receipt schema v3: a normalized evidence SHA-256 plus a second unkeyed metadata digest, with checks for altered timestamps, issue keys, source states, record counts, truncation claims, and integrity-note text. The Jira panel displays both digests. A standalone offline CLI (`npm run verify:receipt`) verifies either a snapshot/receipt pair or a full Jira/Rovo investigation result; its tests cover valid, tampered and malformed inputs. Neither digest is a digital signature or proof of source authenticity; an unkeyed digest can be recomputed by a party able to alter the receipt. The generated property cases are executed inside the test suite; they are not 100,000 separately registered test-runner entries. Concurrency tests use mocked clients. They demonstrate deterministic request/context isolation in the tested code, not live two-account tenant authorization.

The matching staging workflow safety validation [#46844948438](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46844948438) passed; its deployment job was skipped. No deployment, installation, upgrade, or scope grant occurred in that run.

## Current live connector evidence — not candidate acceptance

A read-only check through the currently authorized Atlassian connector retrieved the synthetic Jira issue `KAN-1` on `authorized connector site (domain withheld)`. Its description explicitly identifies it as test data, not a customer incident. The issue has no changelog histories or Jira issue links. Its Teamwork Graph response exposed user relationships only; no linked deployment, pull request, or goal evidence was returned. This is a useful negative-evidence case, but it is not a complete incident fixture and does not validate the Forge panel, Rovo action, or MCP tool.

The separate staging developer site `separate developer/test site (domain withheld)` is not currently authorized in the Atlassian connector. Do not bypass that authorization boundary. The latest PR #60 candidate has not been browser-tested on that site.

The staging workflow now offers only the earlier security-reviewed branch or the current PR #60 release branch. The release branch is pinned to exact application-source commit `7b8aae1f1785cb026757842c74719e7bfb408dfb`; before staging, the workflow checks that application source, tests, verifier tools, dependency manifests, Forge manifest and CI workflow have not drifted from that validated snapshot. Exact workflow-safety validation [#46845708113](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46845708113) passed; the deployment job was skipped. The workflow remains manual and requires explicit test-site and non-production confirmations. It must be available from the repository default branch before normal `workflow_dispatch` use; no dispatch or deployment has occurred.

## Earlier staging installation — separate evidence

Forge app version **2.5.0** was deployed to Forge staging and successfully upgraded/installed on the separate developer site `separate developer/test site (domain withheld)` in [workflow run #46793463235](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46793463235).

That installed build corresponds to the earlier tested source snapshot `b8bb3aa5943b32e417e3a72b92e1ba3f6528bc36`. The current PR #60 candidate includes later source and test hardening, including the cursor-size limit. **The current PR #60 head has not been redeployed to the developer site and has not passed live browser acceptance.**

The connected production tenant `connected production Jira tenant (domain withheld)` remains excluded. No production installation, production scope approval, Jira mutation, or automated scope consent has been performed.

## Latest candidate upgrades

- Deterministic SHA-256 evidence snapshot fingerprint schema v2 with stable record/event ordering, allowlisted coverage metadata, and normalized Jira changelog evidence.
- Evidence receipt schema v3 adds a second SHA-256 digest binding the capture timestamp and receipt metadata to the evidence fingerprint; verification rejects altered valid timestamps, source states, counts, truncation claims, and integrity notes. This remains an unkeyed integrity check, not a digital signature or authenticity proof.
- Bounded current-user Jira changelog retrieval (newest page up to 50), partial fallback, allowlisted field changes, and history-based leads for issue reopening and priority escalation.
- Timeline retains the newest 400 events; the panel shows the newest 30 chronologically and labels offsets relative to Jira issue creation, not presumed symptom onset.
- Every investigation lead includes a concrete verification step and a falsifier/condition that would lower its relevance.
- Equal-priority leads and timeline ties have deterministic ordering.
- Latest exact-head CI [#46844948420](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46844948420) validates these changes: 4,210 tests passed, zero audit vulnerabilities, syntax/frontend checks, and Forge CLI 15.1.0 lint passed (“No issues found”).
- Matching staging workflow safety validation [#46844948438](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46844948438) passed; its deployment job was skipped. No site update occurred.

## Product capability in the candidate

- Native Forge Jira issue-context panel.
- Current-user Jira issue retrieval, bounded Jira changelog history, and linked Jira work-item context.
- Teamwork Graph curated reads for goals, external deployments and pull requests.
- Bounded pagination, per-category partial-result reporting, cursor-loop detection and cursor-size limits.
- Explicit available, empty, partial and unavailable evidence states.
- Source-linked deterministic investigation leads with verification steps and falsifiers; includes Jira history signals without unsupported root-cause or probability claims.
- Cross-source timeline keeps the newest 400 events; the panel shows the newest 30 chronologically and anchors offsets to Jira issue creation time.
- Read-only TraceBack Investigator Rovo agent and GET action.
- TraceBack Tools `rovo:mcp` module exposing the same read-only action.
- Untrusted-evidence text normalization, URL checks, request deadlines and dependency/security controls.

The app does not provide rollback, deployment triggering, feature-flag changes, Jira writes, or production operations.

## Competition strategy and evidence gates

- Recommended category: **Apps for Software Teams**.
- Preferred bonus candidate: **Best Agents — Rovo**, but only after agent discovery and a successful live action invocation are recorded.
- Alternative bonus candidate: **Best apps with Teamwork Graph integration**, if genuine Graph records, source links and user-permission behavior are more completely demonstrated.
- The Devpost form allows one bonus selection. Do not select an unverified bonus. Rovo MCP is a separate optional integration and is Preview, not GA; do not claim MCP bonus acceptance without a live tool invocation and administrator-approved exposure/OAuth flow.
- Differentiation: TraceBack focuses on investigation evidence provenance, completeness and causality discipline, rather than presenting a generated root-cause answer or a decision ledger. Keep comparisons factual and avoid unverified competitor claims.
- The eleven supplied external repositories were reviewed for patterns and licensing in PR #58. No external source code or third-party runtime dependencies were copied.

## Project provenance

The current repository was created on **16 November 2026**, and the earliest located product-design artifact is `docs/superpowers/specs/2026-11-16-traceback-codegeist-design.md`. Use **16 November 2026** as the project start date only if the entrant confirms there was no earlier TraceBack Context Engine-specific work outside this repository. Do not use the separate TraceBack AI project's history or dates.

## Outstanding release and submission gates

1. Redeploy the exact PR #60 candidate to the separate developer site only after an explicitly authorized staging deployment.
2. Browser-accept the Jira issue-context panel on a real test issue.
3. Confirm administrator-approved Teamwork Graph scopes on the test site and verify genuine linked goal/deployment/pull-request records where available.
4. Verify Rovo agent discovery and a successful live GET action invocation.
5. Verify TraceBack Tools MCP visibility and invocation only if that integration will be claimed; external MCP requires separate administrator enablement and OAuth consent.
6. Complete two real test-user permission-isolation checks with deliberately different Jira access.
7. Generate and test the official judge installation/distribution link using an account other than the developer.
8. Record a public, captioned YouTube demo under five minutes using only verified, non-sensitive test data.
9. The entrant personally confirms eligibility, project-start declaration, AI-tool disclosures and competition terms, then reviews and submits through Devpost.

No user-impact percentage or MTTR improvement is measured yet. The user-validation protocol in `docs/USER_VALIDATION_PROTOCOL.md` must be run before making quantified impact claims.

## Safety and governance

- PR #60 remains draft/open/unmerged.
- Do not touch PR #9 or PR #12.
- Keep the prior `traceback-ai` repository untouched and separate.
- Do not deploy to `connected production Jira tenant (domain withheld)`, grant production scopes, auto-confirm scopes, merge PRs, register or submit to Devpost, or accept competition terms without the required explicit authorization.
- A successful CI run, Forge lint, or earlier staging installation is not live customer acceptance or a guarantee of competition placement.


## Devpost account and registration status — 2 December
The connected Devpost account currently has no Codegeist 2026 registration and no TraceBack Codegeist project. The account's existing projects are unrelated, so none was modified. The Codegeist registration form reports `can_register: true` and `already_registered: false`; registration requires entrant-supplied answers and explicit agreement to the official rules and eligibility declaration. No registration, project creation, prize opt-in, or submission has been performed.

The Devpost submission form permits one primary category and one optional bonus selection. The same Submission can win up to one Grand Prize and one Bonus Prize. Recommended primary category remains **Apps for Software Teams**. The bonus should be selected only after live acceptance: Teamwork Graph is the most direct core-product fit; Rovo is also a candidate; MCP requires separate live discovery/consent validation; Marketplace requires a listing submission or published listing.


## Public-repository privacy and license review update — 2 December 2026

- Candidate documentation and PR description have been redacted to remove the known Atlassian tenant domains and tenant cloud ID. A scan of all 80 changed-file patches found no obvious private-key, GitHub-token, Slack-token, AWS-key, bearer-token or known tenant-cloud-ID patterns. Generic example domains in test fixtures are synthetic. Pattern scanning is not a guarantee that all private data or credentials are absent.
- Retired the legacy Forge development deployment workflow; it is now validation-only. The guarded test-site workflow uses GitHub Actions secrets for the production-domain block and exact non-production test-site allowlist, and fails closed if either is missing or mismatched.
- Staging workflow safety validation [#46854021457](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46854021457) passed; the deployment job was skipped. No deployment or scope consent was triggered.
- Exact CI [#46854021503](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46854021503) passed on code/workflow commit `350c0b08055458e16e4a936d852f7bd828920728`: **4,205 tests passed, 0 failed**, npm audit **0 vulnerabilities**, syntax/frontend checks passed, and Forge CLI lint reported **No issues found**. The current PR head `dacbe2a9b5729843000eb635682105831539f777` adds only license-inventory documentation after that validated code/workflow commit.
- Added a package-lock metadata inventory covering 404 locked package entries. Nine Forge SDK packages use `SEE LICENSE IN LICENSE.txt`; those exact upstream license files and non-package assets still require manual review. Atlassian Forge Terms prohibit GPL, Affero and other copyleft code in Forge apps; this remains a release gate.
- PR #60 remains open, draft and unmerged. No public distribution, judge installation, production deployment, registration or final submission has been performed.
