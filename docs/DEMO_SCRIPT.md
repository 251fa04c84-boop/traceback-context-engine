> **Authoritative recording update — 20 December 2026:** A fresh read-only browser preflight confirmed the synthetic DEV issue TBTI-1 and populated TraceBack Context Engine panel. The panel shows 3 timeline events, 2 next checks, 0 contradictions, 0 returned Graph records, 2 related Jira items, evidence summary/unknowns, a snapshot fingerprint, copy actions and a JSON download button. A subsequent click on “Download TBTI-1-traceback-evidence.json” produced the panel's successful-download confirmation. The UI exposed snapshot SHA-256 `fd74cfaa205cb732c73d5a6825edf25f48dcb4bf195e673c1631eb80d717504a` and receipt SHA-256 `635ca6a0ab2059b8d32f0aada2af7518b41d0fb55c508755b79c7bd13de54a6c`, the downloaded 7,922-byte file was subsequently retrieved on-device and passed the PR #101 CLI verifier; a separately tampered temporary copy was rejected with exit code 1. This confirms internal consistency only, not source authenticity. A separate Rovo directory check returned 404 across five routes and showed no Rovo app entry; live Rovo invocation is not available to this test user. No external MCP client invocation or OAuth consent was performed. The fresh Teamwork Graph context returned only Jira issue links/user relationships, with no external delivery records. PR #97, #98, #99, #100 and #101 are open/unmerged with zero independent reviews at the latest check. Exact-head CI passed for #97 (run #50609426000), #99 (run #50647576913), #100 (run #50648192293) and #101 (run #50650153645); the current #98 exact-head run is recorded in its live PR checks because this document is part of #98. PR #99–#101 are verifier hardening follow-ups. Guarded workflow [#50607274505](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50607274505) deployed Forge staging version 2.8.0 and the install step reported the app was already installed. Keep TBTI-1 explicitly synthetic; blur the signed-in account email and personal identifiers. Do not claim Rovo/MCP invocation, two-user isolation, external Graph records, public judge access or production readiness.

# TraceBack Context Engine — Codegeist 2026 demo script

**Target runtime:** 3:30–4:15 (hard limit: under 5:00).  
**Recording:** capture the actual Jira issue view on the isolated synthetic DEV tenant; use the currently visible TraceBack issue panel, not a separate Investigate action.  
**Data:** TBTI-1 through TBTI-4 are synthetic test issues. Keep that disclaimer visible.  
**Current acceptance (20 December 2026):** guarded workflow [#50607274505](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50607274505) deployed Forge staging version 2.8.0 to the isolated DEV workflow target. The install step reported the app was already installed; no reinstall occurred. Browser acceptance confirmed the TBTI-1 Jira panel and separate STG Investigate panel render, including investigation summary, timeline, fingerprint and JSON download action. The exact installed source binding has not been independently surfaced. The actual downloaded 7,922-byte JSON passed the PR #101 verifier; a tampered temporary copy was rejected. The receipt remains an unkeyed consistency check, not source authentication. PR #97 adds panel-envelope compatibility; PR #99 enforces schemaVersion 1; PR #100 hardens malformed-envelope rejection; PR #101 rejects malformed envelope shapes and preserves full-result parsing. All remain open pending independent review and ordered integration. Record only the current observed UI and label all test issues synthetic. Do not claim Rovo/MCP invocation, two-user isolation, external Graph records, public judge access or production readiness.

## Recording gates
- [ ] Freeze the exact application commit intended for judging.
- [ ] Run fresh exact-head CI and preserve its URL.
- [ ] Deploy/install only after the app owner explicitly authorizes the appropriate release action. No production deployment is authorized by this script.
- [ ] Verify the exact build in the isolated test site before recording.
- [ ] Do not show private information, credentials, tokens or real customer data.
- [ ] Do not claim Rovo/MCP invocation, two-user isolation or genuine linked delivery records unless independently demonstrated.
- [ ] Record under five minutes, upload to YouTube as Public, and verify the URL opens without sign-in.

## Timed storyboard and narration

### 0:00–0:20 — Opening
**On screen:** Title card.

**Narration:**  
“When an incident lands in Jira, the issue rarely contains the whole story. Engineers still need to understand related work, inspect the history, and decide what to verify next. TraceBack brings the available investigation context into the Jira issue itself.”

### 0:20–0:55 — The incident
**On screen:** Open synthetic Jira issue TBTI-1. Keep the synthetic-data banner/disclaimer visible. Show the visible TraceBack Context Engine issue panel.

**Narration:**  
“This is a synthetic incident created only for product testing—not a real customer or production incident. The TraceBack panel is embedded in the Jira issue view and presents the context available to the signed-in user. The goal is to help an engineer start an investigation without leaving the work item.”

### 0:55–1:35 — Jira history and linked work
**On screen:** Show the issue summary, status, priority, timeline and the explicit TBTI-2 `relates to` relationship. Open the Jira source issue only if useful.

**Narration:**  
“Here TraceBack shows the issue details and the available Jira history. It also surfaces an explicit relationship to another synthetic Jira issue. That relationship is useful context, but it is not proof that the related issue caused the incident. TraceBack keeps the source relationship visible so the engineer can inspect it.”

### 1:35–2:15 — Related-work relevance
**On screen:** Show the related-work section. Point out that boilerplate-only candidates are filtered and the synthetic TBTI-4 candidate is matched on meaningful technical terms. Do not enlarge the numeric score as if it were confidence.

**Narration:**  
“Related work is not selected just because two issue descriptions both say ‘incident’ or ‘deployment’. TraceBack filters generic boilerplate and looks for meaningful technical overlap. In this synthetic example, the candidate matches terms such as API, latency, p95 and 5xx. The relevance value is a ranking signal—not a probability, root-cause confidence or causal conclusion.”

### 2:15–2:55 — Evidence gaps and next checks
**On screen:** Show the empty Graph sections and the next-check suggestions. Keep the zero-record state visible.

**Narration:**  
“TraceBack also checks for linked Teamwork Graph context. In this test run, no linked goals, deployments or pull requests were returned. Empty means no records were returned to this query and user; it does not prove those records do not exist elsewhere. The panel makes that gap visible instead of inventing delivery evidence. The suggested checks are prompts for verification, not a diagnosis.”

### 2:55–3:30 — Evidence integrity
**On screen:** Show the evidence snapshot/receipt hashes if visible in the installed panel. If demonstrating offline verification, show the exact synthetic export and verifier output separately; clearly label it as a local synthetic demonstration.

**Narration:**  
“TraceBack also fingerprints the normalized evidence snapshot and receipt metadata. The offline verifier can detect changes to the supplied snapshot. These are unkeyed SHA-256 hashes, not a digital signature, proof of source authenticity or an immutable audit log.”

### 3:30–3:55 — Close
**On screen:** Return to the Jira panel, then product title and repository URL.

**Narration:**  
“TraceBack helps software teams investigate with the context that is actually available, see what is missing, and choose what to verify next. It is designed to keep evidence and uncertainty visible—because correlation is not causation.”

## Optional segments — include only after live acceptance

### Rovo
Only include if a judge-facing user can discover TraceBack Investigator and invoke the actual investigation action on the exact final build. Show the real tool invocation and source-linked response. Otherwise omit the entire segment and do not claim the Best Agents bonus.

### MCP
Only include if the app's MCP tools are enabled and an authorized Rovo Studio or external MCP client successfully invokes the tool. Show the actual client and response. Otherwise omit the segment and do not claim the MCP bonus.

### Teamwork Graph
The current observed panel had zero returned Graph goal/deployment/pull-request records. Do not stage or fabricate records. If genuine linked records become available and are returned by the final build, show their original source links and clearly identify what was actually observed.

## Claims prohibited unless separately measured and proven
- Real-world RCA accuracy, MTTR reduction, incident-duration reduction or engineering-time savings.
- Root cause found, causal relationship proven, or guaranteed diagnosis.
- Complete organizational context or all deployments/pull requests.
- Production-ready or judge-installable before final distribution acceptance.
- Live Rovo/MCP runtime, two-user isolation or bonus eligibility without direct evidence.
- Signed, immutable or source-authenticated evidence receipts.

## Final export checklist
- [ ] The recording shows the exact final build intended for judging.
- [ ] Synthetic data is clearly disclosed throughout.
- [ ] Captions match the narration and actual UI.
- [ ] Video is under five minutes.
- [ ] YouTube visibility is Public; test the URL in a signed-out/private browser.
- [ ] No private data, tokens, secrets or unauthorized third-party content appears.
- [ ] Add the public video URL to Devpost and the final submission checklist.
