# TraceBack Context Engine — Codegeist 2026 submission draft

> **Status: draft only — not ready to submit.** PR #60 remains open, draft and unmerged. The application-source commit `7b8aae1f1785cb026757842c74719e7bfb408dfb` passed exact-head CI [#46844948420](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46844948420): **4,210 tests passed, 0 failed**, zero npm audit vulnerabilities, syntax/frontend checks and Forge CLI 15.1.0 lint (“No issues found”). The current PR head `5f0c1c7072e4718cbe4fd7f871962d27204abee6` also passed exact-head CI [#46846057003](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46846057003). Staging workflow safety validation [#46846056956](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46846056956) passed; deployment was skipped.
>
> Forge app version **2.5.0** was previously installed on the separate developer site using older source snapshot `b8bb3aa5943b32e417e3a72b92e1ba3f6528bc36`. The current PR #60 candidate has **not** been redeployed or browser-accepted. Live Jira panel, genuine Teamwork Graph records, Rovo/MCP invocation, two-user permission isolation, judge installation URL, public YouTube demo and final Devpost submission remain unverified. See [the current release and proof status](CODEGEIST_RELEASE_STATUS_2026-12-02.md) before using any claims.
>
> The latest authorized Atlassian connector check found only a synthetic Jira issue with no changelog histories or linked Jira issues; its Graph response exposed user relationships only, not deployments, pull requests or goals. This is not a full incident demo. The staging workflow now has a manually dispatched current-release branch option pinned to the validated application source, but it must be available from the default branch and explicitly authorized before any staging deployment.
>
> No production deployment, automatic scope consent, Jira mutation, PR merge, Devpost registration or submission has been performed. The earlier `traceback-ai` repository is separate and untouched.

## Recommended category

**Apps for Software Teams**

## Short description

TraceBack brings source-linked Jira and delivery context into one incident investigation workspace, making evidence gaps visible and suggesting what to verify next—without mistaking correlation for root cause.

## Project description

When a software incident appears in Jira, the issue rarely contains the full story. Related work may be spread across other Jira issues, Atlassian goals, deployments and pull requests. Engineers lose time switching between systems and can overinterpret a nearby deployment or linked work item as the cause.

TraceBack Context Engine is a native Atlassian Forge Jira issue-context app. It reads the active Jira issue as the signed-in user, gathers linked Jira work and available Teamwork Graph evidence, and presents the context in one investigation panel. Each result retains its source link and relationship information. The panel distinguishes available, genuinely empty, partial and unavailable evidence so missing permission or failed connectors are not presented as proof that no record exists. Bounded Jira change history is included in the cross-source timeline with partial-history disclosure.

TraceBack creates deterministic investigation leads from observed evidence and timestamps. Each lead explains why it is worth checking, points to its source, and provides a next verification step and a falsifier. These are investigation suggestions—not root-cause predictions, probabilities or claims of causation. The app does not invent telemetry, logs, traces, metrics, deployments or pull requests when those systems are not connected.

The design is deliberately read-only. Jira and Teamwork Graph requests execute as the current user; linked content is treated as untrusted evidence; external links must be HTTPS; and the app does not roll back deployments, change feature flags, edit Jira issues or perform production actions.

## Implemented capabilities in the candidate

- Native Forge `jira:issueContext` panel for Jira's new issue view.
- Current-user Jira issue retrieval and normalization.
- Related Jira work items with relationship labels and safe same-site links.
- Curated Teamwork Graph retrieval for linked Atlassian goals, external deployments and external pull requests.
- Bounded pagination, stable-ID deduplication, request deadlines and partial-result preservation.
- Explicit available, empty, partial and unavailable evidence states.
- Bounded current-user Jira changelog retrieval (newest page up to 50 histories), visible partial/unavailable states, and history-based prompts for issue reopening and priority escalation.
- Cross-source timeline retaining up to 400 newest events; the panel displays the newest 30 chronologically and anchors offsets to Jira issue creation time—not presumed symptom onset.
- Deterministic, source-linked investigation leads with rationale, verification steps and falsifiers.
- Evidence receipt schema v3: canonical SHA-256 evidence snapshot fingerprint plus a separate unkeyed metadata digest. The Jira panel displays both. These are consistency fingerprints, not signatures, immutable audit records or proof of source authenticity.
- Offline verifier command: `npm run verify:receipt < evidence-export.json`. It accepts a full Jira/Rovo investigation result or an explicit snapshot/receipt pair and exits non-zero on mismatch. The checker does not authenticate the source or creator.
- Read-only TraceBack Investigator Rovo agent and GET action, plus TraceBack Tools `rovo:mcp` declaration. Live discovery and invocation remain pending.
- Untrusted-evidence text normalization, URL validation, request deadlines and dependency/security controls.

The application does not connect service telemetry, logs, traces or health metrics, and it does not claim root cause. It does not perform rollback, deployment triggering, feature-flag changes, Jira writes or production operations.

## Why TraceBack is different

TraceBack focuses on **evidence-backed incident investigation**, rather than generating a confident-sounding root-cause answer or becoming a generic release-readiness dashboard.

1. **Provenance:** show where each record came from and how it is linked to the issue.
2. **Completeness:** distinguish returned evidence, empty results, partial results and unavailable sources.
3. **Permission boundaries:** retrieve as the signed-in user and do not disguise missing access as an empty result.
4. **Causality discipline:** treat links and timestamps as context, not proof of cause.
5. **Actionable investigation:** every lead includes a source, next verification step and falsifier.

The product promise is: **From fragmented Jira context to evidence-backed incident investigation.**

## Judging criteria alignment

The five judging dimensions are equally weighted. This is an evidence map, not a claimed score.

| Dimension | Current evidence | Proof still needed |
| --- | --- | --- |
| Technological implementation | Forge Jira issue context, current-user Jira/Graph reads, bounded pagination, request deadlines, receipt verification, adversarial/concurrency tests, CLI lint | Live test-site installation and end-to-end acceptance |
| Design | Investigation appears inside Jira; source links, relationship labels and explicit evidence states; timeline and falsifiable leads | Browser review, accessibility checks and feedback from engineers |
| Potential impact | Workflow is designed to reduce context switching and false conclusions from missing/correlated evidence | Controlled user study; no time-saving or MTTR percentage is currently measured |
| Innovation | Evidence completeness, provenance, causality discipline and independently checkable receipt | Demonstrate advantage on a real, source-verified incident workflow |
| Presentation | Under-five-minute storyboard and reproducible CI evidence | Record actual accepted build, captions, public video and tested judge installation link |

## Rovo and MCP extensions — conditional claims

The candidate declares the read-only TraceBack Investigator Rovo agent and TraceBack Tools `rovo:mcp` module. Their presence in `manifest.yml` and automated tests are not live acceptance.

**Preferred bonus candidate: Best Agents — Rovo**, only after:
- agent discovery on the test site;
- successful live GET action invocation;
- source-linked response verification;
- permission-boundary tests using distinct users.

**Alternative bonus candidate: Best apps with Teamwork Graph integration**, if genuine linked goals/deployments/pull requests and current-user permission behavior are more completely demonstrated.

The Devpost form permits one optional bonus selection. Do not select an unverified bonus. Rovo MCP is Preview, not GA; do not claim MCP acceptance without live tool discovery, administrator enablement, OAuth consent and a successful invocation. Marketplace is not currently targeted because the app is not published or listed.

## Impact statement

No customer outcome or time-saving result has been measured. The study design is in [docs/USER_VALIDATION_PROTOCOL.md](USER_VALIDATION_PROTOCOL.md). It proposes a small exploratory pilot with 5–8 engineers, counterbalanced tasks and measurements for completion time, context switches, source traceability, evidence-state accuracy and unsupported causal claims. This sample is useful for usability discovery, not population-wide claims.

Do not insert an unmeasured percentage for MTTR, incident duration, engineering effort or deployment failure reduction. If the study is not completed, describe the benefit as a design goal only.

## Demo plan

Target runtime: **4:20–4:35**, hard limit under five minutes. Use the actual Jira new-issue view and only genuine, source-verified test data.

1. State the incident-investigation context problem.
2. Open a real Jira issue and the TraceBack Investigate panel.
3. Show linked Jira work and relationship labels.
4. Show only genuine Teamwork Graph records returned by the accepted build; open source links.
5. Show Jira change history and explain its bounded/partial state.
6. If live-accepted, demonstrate TraceBack Investigator and its actual read-only action call. Omit MCP unless separately accepted.
7. Show a suggested next check with rationale, source and falsifier.
8. Show evidence SHA-256, metadata digest and integrity disclaimer. If an export is available, briefly run the offline verifier.
9. Close with the read-only and correlation-versus-causation boundary.

Never show synthetic records as real integrations. Do not record the final video until the current candidate passes live acceptance. Captions must match narration; publish the final video publicly on YouTube and verify it opens without sign-in.

**Public demo URL:** [insert only after recording and verification]

## Release and submission checklist

- [x] Exact application-source CI: 4,210 tests passed; zero npm audit vulnerabilities; syntax/frontend checks and Forge CLI lint passed.
- [x] Offline receipt verifier added and covered by tests.
- [x] Guarded staging workflow includes an exact pin for the current release candidate; validation passed, deployment skipped.
- [ ] Make the guarded workflow available from the default branch through an approved merge.
- [ ] Explicitly authorize deployment to a separate developer/test site; do not deploy to the connected production tenant.
- [ ] Browser-accept the current candidate's Jira panel.
- [ ] Verify genuine linked Jira and Teamwork Graph records where available.
- [ ] Verify Rovo discovery and live action invocation.
- [ ] Verify MCP discovery/invocation only if it will be claimed.
- [ ] Complete two-user permission-isolation checks with real accounts and deliberately different Jira access.
- [ ] Prepare a public, sanitized submission repository and verify it contains no secrets or private data.
- [ ] Generate and test the official judge installation/distribution link using a non-developer account.
- [ ] Record a public, captioned YouTube demo under five minutes using the accepted build.
- [ ] Entrant confirms eligibility, project-start date, AI-tool disclosures, feedback fields and official competition terms.
- [ ] Entrant reviews and submits through Devpost.

## Provenance and entrant declarations

The current repository's earliest located product-design artifact is dated **16 November 2026**. Use that as the project start date only if the entrant confirms there was no earlier TraceBack Context Engine-specific work outside this repository. Do not use the separate TraceBack AI project's history or dates.

The entrant must personally confirm:
- legal age of majority and competition eligibility;
- project start date and new-vs-existing project declaration;
- AI tools used and required disclosures;
- official rules, terms, and any prize-specific eligibility;
- permission to publish the source repository and demo.

No registration, project creation, prize opt-in or final submission has been performed.
