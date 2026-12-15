# Competitive strategy refresh — 15 December 2026

**Scope:** public Codegeist 2026 submissions and current commercial incident-investigation products. Competitor feature statements below are self-published claims, not independently verified product tests. This is positioning research, not a prediction of judging results.

## What the strongest adjacent products are proving

### Commercial incident-investigation platforms

| Product | Publicly described strength | Implication for TraceBack |
|---|---|---|
| [incident.io Investigations](https://incident.io/) | Connects telemetry, code changes and past incidents; returns sourced findings/confidence and can draft a pull request for human review. | Do not compete on generic AI root-cause claims or remediation automation. Win on Atlassian-native provenance, bounded evidence and transparent missing/partial states. |
| [Rootly AI SRE](https://rootly.com/ai-sre) | Markets parallel investigation across alerts, telemetry, deploys and past incidents, with ranked hypotheses, evidence and suggested fixes. | Related-issue ranking alone is not enough. TraceBack must show the exact Jira/Teamwork Graph records, source state, timeline boundaries and falsifiers. |
| [PagerDuty SRE Agent](https://www.pagerduty.com/) | Strong incident response/on-call ecosystem with agent-led investigation and diagnostics. | TraceBack should complement—not imitate—paging, alert routing and broad operational automation. |
| [Datadog](https://www.datadoghq.com/) / [Better Stack](https://betterstack.com/) | Investigation tied to observability telemetry such as metrics, logs, traces and events. | TraceBack must explicitly disclose that it does not currently ingest telemetry; never imply it has observability-grade root-cause evidence. |

These vendors have broader commercial integrations and mature incident workflows. TraceBack is not a like-for-like replacement for their incident response platforms. Its narrower opportunity is to make Atlassian's Jira and Teamwork Graph context more inspectable and reproducible for an engineer already working in Jira. Sources: [2026 market overview](https://www.ciopages.com/state-of-play/incident-management/2026), [incident.io 2026 comparison](https://incident.io/blog/5-best-ai-powered-incident-management-platforms-2026), [Rootly AI SRE](https://rootly.com/ai-sre).

### Codegeist 2026 public submission signals

| Public submission | Publicly described workflow | What TraceBack must prove to stand apart |
|---|---|---|
| [GhostGeist](https://devpost.com/software/ghostgeist) | Finds untracked GitHub PRs, uses AI to triage and reconcile work through Jira, Rovo and MCP. | Show incident investigation over a source-aware timeline, not just cross-tool reconciliation. |
| [ReleasePulse](https://devpost.com/software/releasepulse-codegeist-2026) | Release confidence scoring, Jira/Confluence/PR context, Rovo actions, MCP bridge and a live sandbox. | Avoid an arbitrary 0–100 score. Show evidence completeness, caveats, receipt verification and actionable next checks. |
| [TriagePilot](https://devpost.com/software/triagepilot-zb760l) | Explainable issue triage, duplicate detection and consistent Rovo/Forge workflows. | Make recurrence matches explicitly non-causal and show chronology plus Teamwork Graph delivery evidence. |
| [Support Clock](https://devpost.com/software/support-clock) | Governance-focused Jira app using Forge, Rovo, MCP and Teamwork Graph. | Deliver a similarly crisp, judge-friendly path, but centered on incident context and verification. |
| [Retrace](https://devpost.com/software/retrace-6i7jep) | Publicly claims the panel, Rovo and MCP return the same deterministic trace hash. | This is a direct challenge to TraceBack's cross-surface consistency story. Demonstrate the same evidence classes, state semantics and receipt across all three surfaces on the same live issue and caller identity. |

These descriptions are taken from public Devpost pages and are not independent verification of their claims. The official [Codegeist challenge](https://codegeist2026.devpost.com/) gives equal 20% weight to technological implementation, design, potential impact, innovation and presentation. It also requires a working Forge app and a judge-accessible installation path; bonus modules do not substitute for a working end-to-end demonstration.

## Strategic decision: own the evidence-to-next-check loop

**Positioning statement:** *TraceBack turns fragmented Jira and Teamwork Graph records into a permission-respecting, source-linked incident investigation that shows what is known, what is missing, and what to verify next—without pretending correlation is causation.*

This is a deliberately narrower claim than “AI root-cause analysis.” It is credible against commercial observability-first agents and adjacent Codegeist triage/release tools.

### Highest-value execution priorities

1. **Prove one live investigation end to end.** Use a real, authorized test issue with genuine linked delivery records. Show issue links, changelog coverage, Teamwork Graph states, related past work, next-check falsifiers and source links. The existing TBTI-1 fixture is synthetic and currently lacks linked deployment/PR/service/goal records; it cannot prove this.
2. **Prove surface parity.** Invoke the same investigation from the Jira panel, Rovo and MCP under the same authorized user. Compare evidence classes, timestamps, source states, links, caveats and receipt. Do not claim any bonus category from manifest declarations alone.
3. **Prove permission isolation.** Use two separate accounts with deliberately different Jira visibility. Demonstrate that restricted Jira and Graph evidence never crosses user boundaries.
4. **Make evidence quality visible in the first screen.** Keep “available / empty / partial / unavailable” distinct, show the evidence window and truncation, and separate observed facts, relationships, hypotheses and unknowns.
5. **Make receipt verification understandable.** Demonstrate unchanged export passes and a changed export fails. State plainly that unkeyed SHA-256 detects changes to the supplied snapshot; it does not authenticate a source, signer or immutable audit history.
6. **Finish product reliability before feature expansion.** Resolve the supported dependency tree and PR stack, then validate the accepted exact head. Do not add a generic AI chat box, uncalibrated confidence ring, automatic remediation or new external dependency just to match competitor feature lists.
7. **Reduce judge friction.** Provide a public, under-five-minute video, a verified judge installation link, clear setup instructions and a synthetic sample path that cannot be confused with live tenant evidence.

### What not to build now

- A pager/on-call scheduler, Slack incident command center or telemetry platform.
- A causal root-cause score without telemetry and independently labelled evidence.
- Automatic Jira/production writes; the current read-only boundary is a trust differentiator.
- More integrations before the current Jira, Teamwork Graph, Rovo and MCP paths are proven.
- A second unmaintained sandbox or duplicate scoring engine.

## Honest current competitive position — 15 December 2026, 07:10 IST

**Strong foundations:** evidence-first investigation synthesis; explicit available/empty/partial/unavailable states; bounded Jira history and source-aware chronology; deterministic related-past-work ranking with visible matched terms and shared metadata; canonicalized evidence receipts with fail-closed source-state verification; falsifiable next checks; read-only as-user design; static Jira/Rovo/MCP/Teamwork Graph integration surfaces; and broad automated regression coverage.

**Latest validated engineering evidence:** exact code/test head `119dc352d04a3a36ecc037c82d2f4d3ce9c24178`, workflow [#49441112751](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/49441112751), passed **4,353 tests**, the 20-scenario synthetic regression (17 TP, 0 FP, 0 FN, 0 priority mismatches), lockfile/tree checks, ProseMirror validation, syntax/frontend lint and Forge CLI validation. It failed only the mandatory cross-major Forge dependency contract and npm audit gates (six moderate findings). These are synthetic/automated results, not real-incident accuracy or live tenant acceptance.

**Not yet demonstrated:** live Jira panel acceptance on the current candidate; genuine linked Teamwork Graph deployment/PR evidence; Rovo runtime invocation; MCP runtime invocation; real two-account isolation; independent held-out real-incident evaluation; measured investigation-time impact; judge installation path; and public demo video. A fresh read-only query found only three TBTI issues, all explicitly synthetic; their issue links are empty and Graph reads show only user relationships, not delivery evidence.

**Integration blocker:** PR #84 is based on PR #69 head `fc72ff2514459a9474b2f566b550925012393b5b`. Direct comparison with PR #65 current head `3b15d93482dc864bfc774aa74d725f57f636a5b5` is diverged by 40 commits ahead and 5 behind. Reconcile on a fresh branch and rerun exact-head CI before release review.

**Dependency blocker:** stable `@forge/manifest@13.10.0` still declares `glob@^13.0.0`; the prerelease `13.11.0-next.5` changes to `glob@^15.0.2` but is not a stable fix. No secure glob release is known inside the manifest's stable range. Published `cheerio-select@2.1.0` remains on `css-select@^5.1.0` / `css-what@^6.1.0`, while the current css-what advisories are fixed in 8.1.0. Keep the dependency and audit gates closed until a supported stable chain exists.

**Competitive verdict:** TraceBack has a credible niche, not a proven lead. Its strongest path is observable proof of the end-to-end auditable investigation—source completeness, chronology, receipts, transparent match reasons and falsifiers—plus cross-surface consistency and a frictionless judge demonstration. Do not compete on similarity scores alone, and do not claim bonus categories based only on manifest declarations.

---

# Competitive positioning — Codegeist 2026

**Research snapshot:** 15 December 2026  
**Candidate reviewed:** PR #84, branch `integration/receipt-validation-and-recall-2026-12-14`; application/test changes include receipt/recall validation plus duplicate-handling fix `67adb1dc355a6b1305982ff4878d697eba0b51d9` and regression test `47f7324b5d595f527769f424546a5ab787d51bde`. CI run #49338307804 on the subsequent documentation head passed 4,340 tests and functional checks but failed the dependency contract and audit gates; later documentation-only commits have no exact-head CI result.  
**Purpose:** identify a defensible product position from publicly visible competitor claims. This is not a ranking, private judging feedback, or independent verification of competitor implementations.

## What public submissions demonstrate

### Support Clock

Public Devpost description: https://devpost.com/software/support-clock

The submission presents a focused software-governance product: a Jira-native register for end-of-support runtimes, time-bounded administrator-approved exceptions, a coding-assistant check, and a pull-request check. Its public write-up reports 425 tests, a real Jira-site walkthrough, a public-project dataset, explicit refusal behavior, and a short judge path. It lists Forge, Rovo, MCP and Teamwork Graph technologies.

**Competitive lesson:** a narrow product with a crisp user journey, polished board, concrete evidence, and a reproducible live-site walkthrough can look more complete than a much broader platform. TraceBack must make its incident-investigation journey equally easy to understand and verify.

### GhostGeist

Public Devpost description: https://devpost.com/software/ghostgeist

The submission describes detection and reconciliation of GitHub pull requests that lack Jira issue links, contextual triage, a Jira command center, and human-approved issue creation/linking. It explicitly claims Rovo agent, MCP, and Marketplace bonus positioning, plus a public installation link and a judge walkthrough.

**Competitive lesson:** competitors are packaging several Atlassian surfaces into a coherent workflow, not merely exposing a backend action. TraceBack already declares `rovo:skill`, `rovo:agent`, `rovo:mcp`, and an action in its manifest, but declarations alone do not prove runtime discovery or invocation. The live journey must be demonstrated before claiming those bonus integrations as working.

### TriagePilot — closest functional comparator

Public Devpost description: https://devpost.com/software/triagepilot-zyvtbg

TriagePilot describes deterministic, explainable issue triage; related/duplicate detection; assignee recommendations; Confluence runbook retrieval; a human-approved Apply flow; and shared panel, Rovo and MCP surfaces. Its public write-up claims a verified demo with all three surfaces and a successful external MCP session.

**Competitive lesson:** TraceBack cannot rely on having a Rovo agent and MCP module in the manifest. It needs one consistent evidence engine across panel, Rovo and MCP, with each surface tested using the same caller permissions. Its advantage must be the richer investigation timeline, provenance and explicit uncertainty—not just issue triage.

### Ticket Triage — live Rovo and Teamwork Graph proof

Public Devpost description: https://devpost.com/software/ticket-triage

The submission says it was verified live on a real Jira issue, suggested a priority with rationale, labels, an assignee informed by Teamwork Graph, and a structured issue description while leaving the issue unchanged. It claims a Rovo agent and Teamwork Graph bonus positioning.

**Competitive lesson:** a safe read-only workflow can still feel valuable if it makes a concrete decision recommendation and demonstrates real graph-backed context. TraceBack should make its “next check” recommendation equally concrete, while preserving its no-root-cause boundary.

### QualityTrace — direct recurrence and evidence competitor

Public Devpost description: https://devpost.com/software/qualitytrace

QualityTrace is the closest adjacent product to TraceBack's related-past-work feature. Its public write-up describes recurrence detection over Jira incidents, shared-term explanations, TF-IDF ranking, FMEA risk scoring, guided 5-Why/CAPA workflows, a Rovo agent, and a Confluence 8D report. It also claims deployment and installation on a second clean site.

**Competitive lesson:** related-issue matching alone is not a defensible differentiator. TraceBack must show why its incident workflow is broader and more rigorous: multi-source delivery chronology, explicit source completeness, bounded changelog context, a receipt that fingerprints the normalized response, and next checks with falsifiers—while refusing to claim root cause without evidence. Avoid adding a generic similarity score or copying QualityTrace's manufacturing-specific 8D/CAPA workflow.

### ReleasePulse — judge experience and visual polish

Public Devpost description: https://devpost.com/software/releasepulse-codegeist-2026

The submission advertises a live interactive sandbox, public demo video, transparent 0–100 release-confidence scoring, multiple Forge surfaces, and a short three-step judge journey. Its public page emphasizes a no-provisioning sandbox so judges can try the workflow quickly.

**Competitive lesson:** judge friction is a competitive risk. TraceBack needs a tested, low-friction installation and a sample walkthrough that is unmistakably labelled synthetic, alongside a live path that proves actual Jira/Graph access. Do not add a second sandbox or score ring just for appearance; make the real investigation path fast and legible.

### Decision Debt Radar — seeded demo plus honest live mode

Public Devpost description: https://devpost.com/software/decision-debt-radar

The submission describes a seeded demo that works on empty sites, a separate bounded live scan, evidence excerpts, deterministic risk scoring, and a read-only Rovo agent. It explicitly distinguishes seeded findings from live workspace evidence.

**Competitive lesson:** TraceBack's sample mode should be clearly separated from live evidence, with no possibility that synthetic records appear to be tenant data. Its current sample banner is a good foundation; the judge instructions should explicitly show how to switch between sample and live modes and how to identify each.

### ShipCheck — release readiness and triage

Public GitHub description: https://github.com/darendrarp/codegeist-2026-shipcheck

ShipCheck presents a release-readiness dashboard across Jira, Bitbucket and Confluence, with a deterministic 0–100 release score, hard blocker rules, a Rovo agent, MCP tools and Teamwork Graph owners. Its public description includes a live interactive demo and explains the scoring rules.

**Competitive lesson:** a deterministic score is attractive when every deduction maps to a named blocker, but TraceBack should not compete by inventing a second generic readiness number. Its product value is the investigation path: what evidence exists, what is missing, which events are temporally related, and what an engineer should verify next.

### TriagePilot — multi-surface triage execution

Public Devpost description: https://devpost.com/software/triagepilot-zyvtbg

Its current public write-up describes a shared deterministic engine across Jira panel, Rovo agent and five read-only MCP tools, with Teamwork Graph persisted queries and a documented authenticated MCP client flow using OAuth authorization-code + PKCE. It claims a verified live demo across all three surfaces.

**Competitive lesson:** the gap is concrete. TraceBack's manifest declares the Rovo agent and MCP modules, but the current connected Atlassian tools do not expose an operation to invoke this custom app's Rovo agent or MCP endpoint. A manifest declaration is not runtime proof. TraceBack must close that proof gap before claiming the corresponding bonus tracks.

### ShipCheck and QualityTrace change the scoring strategy

QualityTrace publicly describes TF-IDF recurrence matching, and ShipCheck publicly describes explainable deterministic release scoring. Therefore, the new IDF-weighted related-work ranking is useful product quality, but it is **not unique differentiation**. TraceBack's defensible innovation must be the complete evidence investigation chain: source completeness, timestamped cross-source chronology, verifiable normalized receipt, transparent next-check rationale and explicit falsifiers. The product should avoid a generic similarity score or a generic release score unless one is necessary to the investigation workflow.

### Codegeist 2026 entrant benchmark — 15 December 2026

The following are self-published Devpost descriptions, so the capabilities and live-test statements are competitor claims, not independent audits.

| Entrant | Publicly described differentiator | What TraceBack must prove or do differently |
|---|---|---|
| [TriagePilot](https://devpost.com/software/triagepilot-zyvtbg) | Deterministic Jira triage, duplicate detection, runbook suggestions, Jira panel + Rovo + five read-only MCP tools; its write-up claims a verified panel, Rovo conversation and authenticated MCP session. | Do not claim a three-surface advantage until our own panel/Rovo/MCP acceptance is recorded. Our differentiated workflow must be incident chronology + source completeness + verifiable investigation receipt, not priority/assignee triage. |
| [QualityTrace](https://devpost.com/software/qualitytrace) | Recurrence matching using TF-IDF and explicit shared terms; public write-up claims a clean-site production install. | IDF-style matching is not unique. TraceBack must expose why evidence is relevant, how it was captured, what is missing and which hypotheses remain unproven. |
| [ShipCheck](https://devpost.com/software/shipcheck-ljr6hn) | Release-readiness GO/CAUTION/NO-GO scoring from Jira/Confluence and Forge; another public ShipCheck entry describes Bitbucket, Rovo/MCP and Teamwork Graph owners. | Avoid generic readiness scoring. Focus on an incident's sequence of changes, affected work, related history and next falsifiable checks. |
| [Triage Coach](https://devpost.com/software/triage-coach) | Human-approved Jira issue triage with a deterministic score and Rovo language layer. | Emphasize incident response depth, provenance and explicit uncertainty rather than another triage score. |

**Positioning correction:** TraceBack's IDF-weighted related-work retrieval is a supporting technique, not a unique moat. Competitors already describe TF-IDF or deterministic ranking. The defensible product story is the *whole auditable investigation*: bounded source collection, explicit complete/partial/unavailable states, time-ordered cross-source evidence, normalized/fingerprinted receipts, related investigations with transparent match reasons, and next checks with falsifiers. Every one of those elements must be demonstrated with live data before it is marketed as a live capability.

### New public entrants found in the 15 December sweep

| Entrant | Self-published evidence | Strategic response |
|---|---|---|
| [Incident Triage Copilot](https://devpost.com/software/incident-triage-copilot) | Describes automatic JSM/Jira incident triage, past-incident similarity, Teamwork Graph resolver ranking, Rovo and MCP; claims a live human-approved priority change. | Competes directly for incident triage and graph bonus. TraceBack should avoid automatic assignment/priority as its central value; emphasize investigation provenance, timeline and uncertainty. |
| [Tripwire](https://devpost.com/software/tripwire-2co87q) | Describes 176 Jest tests, multiple security reviews, clean-site install, and production MCP Inspector OAuth testing. | Raises the bar for evidence of clean install, security review and external MCP validation. TraceBack currently lacks those live acceptance proofs. |
| [ContextPulse](https://devpost.com/software/contextpulse-forge-rovo-release-intelligence) | Describes Rovo actions and an interactive simulator with JSON-RPC MCP calls for release intelligence. | A polished simulator helps explain a product but is not equivalent to a live tenant test. TraceBack's demo must clearly distinguish synthetic fixtures from actual Graph records. |
| [Watchdesk](https://devpost.com/software/watchdesk-9vha2m) | Describes live JSM triage with Rovo, MCP, Teamwork Graph and signed drafts; claims a complete live flow. | Stronger security and cross-surface demonstration claims increase the proof bar. TraceBack should not claim these bonuses until its own runtime invocations and user isolation are observed. |

This sweep reinforces that implementation breadth is no longer enough. Competitors increasingly describe working Rovo/MCP surfaces, clean installs, external-client testing and security reviews. TraceBack's highest-value work is to close the live proof gap while preserving its differentiator, not to add more speculative feature modules.

### Additional public entrants found in the 15 December morning sweep

| Entrant | Publicly described proof | What it means for TraceBack |
|---|---|---|
| [Ticket Triage](https://devpost.com/software/ticket-triage) | Claims a live verified read-only Rovo triage on a real Jira issue, with suggested priority, labels, assignee and drafted description; targets Best Agents and Teamwork Graph. | Judges can compare TraceBack against a live read-only agent, not just a manifest. Our demo must show a deeper investigation workflow and actual evidence lineage. |
| [Pipo Tigre](https://devpost.com/software/pipo-tigre-jira-triage-agent) | Describes Forge Node 24, Rovo agent, MCP server, Custom UI, Teamwork Graph and an installation link with no-configuration instructions. | Raises the bar on judge setup and clean-install friction. TraceBack currently lacks an accepted install link. |
| [Skyline for Jira](https://devpost.com/software/skyline-for-jira) | Describes a three-dimensional Jira project city, time-travel timelapse, six Rovo actions, five MCP tools, Teamwork Graph, grounding tests and Marketplace review. | Competes on presentation and cross-surface breadth. TraceBack should keep its UI simpler but make evidence provenance and incident chronology unmistakably useful. |
| [Sprint Risk Radar](https://devpost.com/software/sprint-risk-radar-transparent-sprint-risk-scoring-in-jira) | Describes transparent per-point sprint risk scoring, a Rovo agent and three MCP tools. | Deterministic, explainable scores are now common. TraceBack must avoid selling a generic score and instead show investigation evidence and falsifiers. |
| [Final-Final](https://devpost.com/software/final-final) | Describes Confluence edit triggers, Jira issue panel, Rovo/MCP shared tools and a guided demo with or without Confluence. | Highlights the value of a self-contained demo path and clear behavior when connected context is absent. |
| [Decision Keeper](https://devpost.com/software/codegeist-decision-mcp) | Describes five read-only MCP tools for finding decisions, explaining issue state, ownership and blocked work with evidence permalinks. | Competes for the MCP bonus. TraceBack's MCP story needs a verified external-client invocation, not just the declared module. |

**Updated positioning:** the crowded field already contains read-only triage agents, deterministic sprint-risk scores, release-intelligence tools, 3D project dashboards and evidence-linked decision MCP tools. TraceBack's defensible wedge is *incident investigation across time*: correlate issue history with delivery signals, show exactly which sources were available or missing, preserve the reasoning in a verifiable receipt, and give an engineer a falsifiable next check. The current test tenant has no genuine deployment/PR relationships, so this wedge is implemented but not yet demonstrated live.

### Judge-rubric implications

The current organizer rubric assigns equal weight (20% each) to technological implementation, design, potential impact, innovation/idea and presentation. This changes the optimization order:

| Criterion | Current TraceBack evidence | Highest-value improvement |
|---|---|---|
| Technological implementation | 4,350-test prior code head; exact latest code head pending CI; mandatory dependency gates still fail; runtime integration unproven. | Resolve supported dependencies, reconcile the stack, then pass exact-head CI and live runtime acceptance. |
| Design | Custom UI code and mobile-oriented regression coverage exist; no accepted live panel/browser walkthrough. | One polished incident journey, explicit source states, readable chronology, clear next checks, desktop + mobile browser proof. |
| Potential impact | Credible software incident-investigation problem; no measured user outcome or real-incident validation. | Obtain authorized engineer feedback and a qualifying de-identified real-incident evaluation; do not invent MTTR savings. |
| Innovation/idea | Evidence receipt, bounded source coverage, falsifiable leads and causality guardrails are meaningful; TF-IDF/IDF itself is not novel. | Demonstrate how source completeness + chronology + receipts + falsifiers solve an investigation gap that generic triage scores do not. |
| Presentation | Timed demo storyboard exists, but no accepted live recording or judge install. | Record one honest under-five-minute end-to-end flow from the accepted build; show real sources and visibly label synthetic fallback data. |

**Execution priority:** do not spend the remaining time adding decorative features. The biggest rubric gain comes from moving design, impact and presentation from code/documentation claims to independently observable live proof, while removing the dependency/security release blocker.

## TraceBack's defensible distinction

TraceBack should own the **evidence-first incident investigation** problem rather than imitate a general-purpose Jira copilot:

1. **Chronology with boundaries:** assemble Jira history, related past work, deployments, pull requests and goals into a timeline, while stating which timestamps are known and which sources are partial, missing or unavailable.
2. **Evidence integrity, not false certainty:** a normalized SHA-256 fingerprint helps detect changes to the returned snapshot; it must never be presented as a signature, authenticated source, immutable audit log, or causal proof.
3. **Ranked next checks, not invented root cause:** explain why each investigation lead is relevant, identify missing evidence, and give an operator a concrete next verification step.
4. **Permission-respecting and read-only:** use the current user's access; avoid making production changes or treating absent graph relationships as proof that no record exists.
5. **Past-incident learning:** surface related Jira investigations with transparent text, metadata and recency factors rather than an opaque similarity score.

This combination is a stronger story than “AI summarizes an issue”: it is an auditable investigation workflow that helps an engineer decide what to verify next.

### TraceBack's related-work ranking improvement

The current PR #84 application candidate now uses inverse-document-frequency-weighted overlap across the bounded Jira candidate set. This increases the relative contribution of rare, incident-specific terms compared with common words. Candidate summary and rich-text description terms are balanced under the same cap as the target issue. The normalized receipt preserves the score only for the recognized weighting method, fingerprints changes to that score, and fixes its meaning as a **relative ranking signal—not a probability, confidence estimate, or causal likelihood**.

This is deliberately narrower than claiming a complete TF-IDF model: term frequency is binary within the bounded token sets. The output retains the actual matched terms and metadata factors so an operator can inspect why an issue ranked highly. This improves on raw overlap counts without adding runtime dependencies or an opaque model.

## Current competitive scorecard (evidence-based)

| Dimension | TraceBack current evidence | Gap versus strongest public examples |
|---|---|---|
| Product concept | Specific incident-investigation workflow | Must show the complete user journey on a live Jira issue |
| Evidence / trust | Receipt normalization, source states, chronology, explicit no-causation language | Need judge-visible proof and clear explanation of fingerprint limits |
| Related context | Related-past-work recall and Teamwork Graph consumption code | Test tenant currently lacks linked deployment/PR examples |
| Rovo / MCP | Modules and actions declared in manifest | Runtime discovery and invocation not yet verified |
| UI / usability | Custom UI implementation and automated frontend checks | Current-candidate desktop/mobile browser acceptance remains unverified |
| Reliability | Application tests and synthetic regression checks pass on current candidate | Exact-head CI still fails dependency policy/audit gates |
| Security | Read-only design, user-scoped access, offline isolation coverage | Real two-account runtime isolation remains unverified |
| Evaluation | Held-out evaluator has dataset and adjudication safeguards | No qualifying real-incident dataset or held-out result |
| Presentation | Positioning and acceptance evidence exist in repository | Need concise public demo, judge install path and real screenshots |

## Highest-value product strategy

**Priority 1 — make one end-to-end investigation undeniable.** Use one synthetic but realistic incident with a Jira issue, at least one genuine linked deployment, one linked pull request, changelog events, and a related past issue. Demonstrate the source records, timeline, source completeness, receipt verification, ranked leads and next checks. Do not manufacture links or claim that synthetic data is real.

**Priority 2 — close the trust gap.** Pass the dependency contract and audit gates using a published, supported dependency chain. Do not bypass the guard with cross-major overrides, suppress audit findings, or weaken tests.

**Priority 3 — prove the Atlassian integration surfaces.** Verify the current candidate's Jira panel, Rovo agent/action/skill and MCP tool on the authorized test tenant. Record actual invocation evidence. Keep bonus claims out of the submission until verified.

**Priority 4 — prove isolation.** Run two separate user accounts against records with intentionally different visibility. Confirm that each surface returns only the caller's authorized evidence and that no cached result crosses users.

**Priority 5 — earn evaluation credibility.** Obtain an authorized, de-identified real-incident dataset with independent annotations and adjudication, or explicitly state that only synthetic regression tests are available. Never call synthetic metrics real-world accuracy.

**Priority 6 — make the judge path frictionless.** Provide a tested installation link, exact setup steps, one clear journey, sanitized screenshots, and a public video under five minutes. The first 30 seconds should explain the incident pain and the evidence-first distinction.

## Submission positioning

Suggested one-line pitch:

> TraceBack turns fragmented Jira and delivery context into a verifiable incident timeline, transparent investigation leads, and concrete next checks—without pretending correlation is causation.

Suggested category: **Apps for Software Teams**.

Potential bonus tracks: **Teamwork Graph**, **Rovo Agents**, and **Atlassian MCP** only after each integration is live-tested and evidence is recorded. Do not claim Marketplace publication unless a listing or review ticket exists.

## Non-negotiable honesty gates

- Public competitor pages describe their authors' claims; they are not independently audited here.
- No competitor ranking or probability of winning is asserted.
- A manifest declaration is not runtime acceptance.
- A successful synthetic benchmark is not real-world incident accuracy.
- Empty Graph results may reflect missing relationships, permissions, scopes or retention; do not overstate absence.
- No production install, deploy, upgrade, scope change, merge or tenant mutation is authorized by this strategy document.


## Repository-level competitor verification — 15 December 2026

This pass checked public source repositories, not only Devpost descriptions. The following are source-level observations; they do not independently prove the competitors' live installations or demo claims.

### ShipCheck — `l0K1ngg/shipcheck`

- Its checked-in Forge manifest declares a Jira issue panel, `rovo:agent`, `rovo:mcp`, and three shared actions: `get-triage`, `get-next-work`, and `draft-triage-summary`.
- Its pure `src/triage.js` contains deterministic scoring, untrusted-issue-text handling, and a human-approval gate; its checked-in tests cover score bands, injection detection/filtering, and the approval gate.
- The manifest includes `write:jira-work` for the panel's human-confirmed comment workflow, while the Rovo/MCP action descriptions are read-only. Its README states that Teamwork Graph is intentionally not targeted.
- TraceBack response: retain our stricter investigation boundary and avoid competing on generic issue scores. Our differentiation is incident chronology, evidence completeness, cross-source provenance and falsifiable investigation leads.

### MeetBrief — `Sourendas/ayra-meetbrief-forge`

- Its checked-in manifest declares a Jira issue panel, Confluence global page, Rovo agent and three actions. Its README describes brief history in Forge KVS and user-triggered Jira comment write-back.
- The repository explicitly says Teamwork Graph scopes were removed for the first deploy because they were restricted; this is a useful reminder not to treat a planned integration as a demonstrated one.
- TraceBack response: demonstrate real linked delivery evidence and honest source-state reporting, rather than a general-purpose meeting brief.

### Precedent — `softkleenex/precedent`

- Its checked-in README describes a quote-backed decision registry from Confluence, Jira issue checks, a Rovo agent/skill and four MCP tools. It reports held-out evaluation sets and publishes precision/recall figures with domain-specific variation.
- These metrics are the author's reported evaluation, not an independent audit. Nevertheless, the public write-up is stronger than a synthetic-only score because it explains frozen held-out sets and limitations.
- TraceBack response: move beyond the current synthetic incident benchmark only with authorized, independently annotated real-incident cases; otherwise label results synthetic and make no real-world accuracy claim.

### What this changes in TraceBack priorities

1. Do not add a generic scoring feature. It is already crowded and adds little differentiation.
2. Finish the same-input Jira/Rovo canonical evidence parity regression and require exact-head CI.
3. Add MCP parity only when a real MCP invocation path is available; do not simulate it and call it runtime acceptance.
4. Prioritize a clean judge install, one end-to-end incident walkthrough, and a defensible evaluation protocol. Codegeist's five rubric dimensions are equally weighted, and its official requirements include a working Forge installation path and a public demo video under five minutes.


## User-nominated competitor source review — 15 December 2026

This is a bounded repository review, not a census of all entrants and not an independent live-product audit. The user reports that the incident-lane field is now around 45 repositories; this review does not independently verify that count.

### Change Suspects — `HyunsikParker/change-suspects`

- Its README and manifest show a Jira issue panel plus project page, a Rovo agent and three MCP-exposed actions.
- It ranks resolved/deployed changes before an incident using recency, shared labels/components, text overlap and recorded risk.
- The panel supports recording deploy times and marking a suspected cause; its manifest includes `write:jira-work`. The README says the app does not read deployment events itself; deploy time is supplied by a Jira issue property or user entry.
- Competitive implication: it has a strong focused “what changed just before this broke?” story and broader project-level workflow. TraceBack should differentiate on permission-aware evidence completeness, source-state provenance, immutable-style snapshot consistency checks and explicit falsifiers—not claim a unique recency/text ranking algorithm.

### ResolveProof — `zcqsaz/resolveproof`

- Its README and manifest describe a Jira issue panel, closure workflow validator, Rovo evidence agent, stored sign-off receipts and an hourly privacy-reporting trigger.
- It checks recurring Jira issues and Confluence guidance, requires owner-entered verification, and validates receipt freshness/revisions at issue close. The README explains storage of signer identity and reviewed records, plus personal-data reporting/deletion behavior.
- Competitive implication: this is a serious trust/evidence competitor, especially around auditable closure. TraceBack's distinct use case is incident investigation before root-cause confirmation, not enforcing a closure gate. We should show a live incident timeline, explicit source completeness, explainable leads and falsifiable next checks.

### FireDrill — `Auenchanters/FireDrill`

- Its README describes playable incident drills, an incident matcher over MCP, human-published drill generation from resolved incidents, a readiness view and an optional Jira trigger.
- It advertises 240 passing tests and reports five live MCP matcher calls returning the same prior incident; those are project-authored claims and were not independently replayed in this review.
- Competitive implication: its differentiator is incident preparedness and training, not live investigation provenance. TraceBack should not copy the simulation loop; it should make the evidence behind an active incident inspectable.

### OpsProof — `tomyiyi/opsproof`

- The checked-in root `manifest.yml` declares a native Jira issue panel and `read:jira-work`. A root README was not found in this inspection, so no further capability or live-status claim is made.
- Competitive implication: a manifest alone is not proof of a working panel. TraceBack's submission must show a real browser-accepted app, not only its manifest and passing unit tests.

### Incident Memory — `billmal071/incident-memory`

- Its README says the app provides a Rovo incident-memory agent with similar-incident, runbook and recent-change searches, a judge installation link and a setup flow that loads fictional seed data.
- The README explicitly labels the seed records fictional and includes a TODO for demo video/screenshots. The manifest exposes multiple read-only actions, while one investigation action description says it stores results in app storage.
- Competitive implication: clear demo onboarding and an installation link help judges. TraceBack needs equally clear setup instructions, but must keep sample data visibly separate from real evidence.

### FixMemory — `thiennp/fixmemory`

- Its README and manifest describe a Jira issue panel, automatic capture trigger, Rovo agent/skills and MCP tools. The quickstart includes a judge install link and a sample incident walkthrough.
- The workflow includes actions that can post Jira comments and create Confluence postmortem pages after user confirmation; it is therefore broader but not strictly read-only.
- Competitive implication: past-fix reuse and polished judge onboarding are strengths. TraceBack's read-only boundary and provenance model should remain a deliberate product choice, not be weakened to match write-back breadth.

### Breach Clock — `bastien509/breachclock`

- Its README positions the project for Apps for Specialized Industries and documents deterministic legal-notice deadline calculations with linked statutory sources.
- The README status table says the deadline engine is done with 31 tests, while the Jira panel is in progress and Rovo/MCP are planned.
- Competitive implication: it is adjacent to incident response but targets regulatory notification deadlines, not engineering incident investigation.

### ContextGuard — `Sealkeeper/contextguard-forge-rovo`

- Its README advertises a live interactive console and a 2.5-minute demo video; its manifest declares a Rovo agent and multiple incident/risk/rollback actions.
- The README claims a cross-product context graph, deterministic blast-radius scoring and database-safe rollback planning. These are repository claims, not independent verification of a live Forge install or actual rollback safety.
- Competitive implication: it competes strongly on cross-product breadth and presentation. TraceBack should lead with the safer, narrower promise: read-only incident evidence, transparent source states, receipt integrity checks and next falsifiable checks—never executable rollback advice.

### What TraceBack should do next

1. **Prove the panel in Jira.** This is now the critical path. Unit tests and a Rovo manifest are not a substitute.
2. **Keep read-only scope as a differentiator.** Several competitors include or advertise write-back actions; TraceBack's no-mutation boundary is a safety advantage if demonstrated clearly.
3. **Make the evidence chain visible.** Show source-state, timestamps, source links, factor explanations, receipt fingerprint and one falsifier on the same real issue.
4. **Make onboarding judge-ready.** A clear install link, setup steps, screenshots and a public demo under five minutes are table stakes.
5. **Do not claim unique ranking or perfect accuracy.** Deterministic scores, text similarity and synthetic tests are crowded and easy to overstate.

Sources reviewed: public repository README/manifest files linked from the competitor repository names above. Claims in those repositories are self-reported unless independently verified.
