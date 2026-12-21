# TraceBack Context Engine — Codegeist 2026 demo script

**Target runtime:** 4:15–4:40 (hard limit: under 5:00).  
**Recording target:** actual Jira issue view on the isolated synthetic DEV tenant, with the currently observed TraceBack panel.  
**Data:** TBTI-1 through TBTI-4 are synthetic test issues. Keep the synthetic-data disclaimer visible.  
**Build boundary:** guarded workflow [#50607274505](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50607274505) deployed Forge Staging 2.8.0 to the isolated DEV target. The install step reported the app was already installed. Browser acceptance confirmed the TBTI-1 panel, evidence controls and JSON download. The exact installed source binding has not been independently surfaced. Do not describe this as production or public judge installation.

## Recording gates

- [ ] Record the actual Jira panel; do not substitute mockups, generated screens or screenshots from another build.
- [ ] Keep TBTI-1's synthetic-data notice visible when practical.
- [ ] Blur the signed-in account email, avatar identifiers and any personal details.
- [ ] Do not show credentials, tokens, browser profiles, private URLs unrelated to the demo or unrelated tenant data.
- [ ] Use the actual downloaded file and the actual verifier output described below. Do not recreate or edit the output to look successful.
- [ ] Record the exact terminal result with both the original file and a separately tampered temporary copy. Never modify the original download.
- [ ] Do not claim the SHA-256 receipt authenticates the source or creator; it proves internal consistency only.
- [ ] Do not claim Rovo/MCP invocation, two-user isolation, external Teamwork Graph records or public judge access.
- [ ] Keep the final video under five minutes; publish it publicly and test the URL signed out.

## Timed storyboard and narration

### 0:00–0:20 — Product and problem
**On screen:** Simple title card, then Jira.

**Narration:**  
“When an incident lands in Jira, the issue rarely contains the whole investigation story. Engineers still need to connect related work, understand the available history and decide what to verify next. TraceBack brings that context into the Jira issue and keeps evidence gaps visible.”

### 0:20–0:55 — The incident in Jira
**On screen:** Open synthetic issue TBTI-1 and show the TraceBack issue panel. Keep the synthetic-data notice visible.

**Narration:**  
“This is TBTI-1, a synthetic incident created only for product testing—not a real customer or production incident. TraceBack opens directly in the Jira issue view and presents the context available to the signed-in user. It is a read-only investigation aid, not an automated remediation tool.”

### 0:55–1:35 — Timeline and linked Jira work
**On screen:** Show issue summary and the three timeline events. Point to the explicit TBTI-2 `relates to` relationship and open its source only if it helps.

**Narration:**  
“The panel assembles the issue details, available change history and linked Jira work. Here it shows three timeline events and an explicit relationship to another synthetic Jira issue. That link is evidence of a Jira relationship—not proof that the other issue caused this incident. The engineer can follow the source and judge its relevance.”

### 1:35–2:10 — Related-work relevance
**On screen:** Show the two related Jira items. Highlight the synthetic TBTI-4 candidate and meaningful technical overlap; do not present a relevance score as probability.

**Narration:**  
“TraceBack filters generic boilerplate so that common words like ‘incident’ or ‘deployment’ do not dominate related-work discovery. In this synthetic example, meaningful overlap includes API, latency, p95 and 5xx. The relevance value is a ranking signal to help prioritize inspection. It is not a probability, root-cause confidence or causal conclusion.”

### 2:10–2:45 — Evidence gaps and next checks
**On screen:** Show two next checks and the Teamwork Graph sections with zero returned external records.

**Narration:**  
“The panel suggests two concrete next checks. It also reports that this query returned no linked Teamwork Graph goal, deployment or pull-request records. Empty means no records were returned for this user and query; it does not prove those records do not exist elsewhere. TraceBack makes the gap visible instead of inventing delivery evidence.”

### 2:45–3:20 — Evidence snapshot and provenance
**On screen:** Show the snapshot fingerprint, receipt fingerprint and JSON download control. Click the download button only if recording a fresh download; otherwise show the already-downloaded original file without exposing private device paths.

**Narration:**  
“The panel can export a JSON evidence snapshot and receipt. The snapshot fingerprint identifies the normalized evidence content, while the receipt records the consistency metadata used by the offline verifier. These are unkeyed SHA-256 hashes. They are not a digital signature, source authentication, creator identity or an immutable audit log.”

### 3:20–4:10 — Real downloaded-file verification and tamper detection
**On screen:** Switch to the actual terminal session that verified the downloaded 7,922-byte file. Show the original-file result, then the separately tampered temporary-copy result. Keep the output readable.

**Use the actual previously recorded output (do not fabricate or retype it):**

```text
=== ORIGINAL DOWNLOAD ===
PASS: receipt is internally consistent with the supplied normalized snapshot.
LIMIT: this unkeyed SHA-256 check does not authenticate the source, creator, or receipt origin.
=== TAMPERED TEMPORARY COPY ===
FAIL: receipt does not match the supplied normalized snapshot and metadata.
PASS: tampering rejected; original download untouched.
```

**Narration:**  
“This is the actual downloaded panel JSON, not a synthetic-only unit-test fixture. The original file passes the internal consistency check. A separate temporary copy was modified, and the verifier rejected it; the original download remained untouched. This demonstrates tamper detection for the supplied snapshot. Because the hash is unkeyed, it does not prove who produced the file or where it came from.”

### 4:10–4:35 — Close
**On screen:** Return to the Jira panel, then product title and public repository.

**Narration:**  
“TraceBack helps software teams investigate with the context that is actually available, see what is missing and choose what to verify next. Its central rule is simple: evidence before conclusions, and correlation is not causation.”

## Optional bonus segments — omit unless newly verified on the final build

- **Rovo:** Include only after a judge-facing user discovers TraceBack Investigator and successfully invokes its real action on the exact final build. Show the discovery and invocation. Otherwise make no Rovo bonus claim.
- **MCP:** Include only after an authorized Rovo Studio or external MCP client completes discovery and a real tool invocation, including OAuth consent where required. An enabled exposure setting alone is not invocation evidence.
- **Teamwork Graph:** Include only if genuine linked deployment, pull-request, repository, service or goal records are returned and their original source links can be opened. Do not stage or fabricate records.
- **Two-user isolation:** Include only after two distinct authorized Atlassian accounts demonstrate the expected access separation live.

## Claims prohibited unless separately measured and proven

- Real-world RCA accuracy, MTTR reduction, incident-duration reduction or engineering-time savings.
- Root cause found, causal relationship proven or guaranteed diagnosis.
- Complete organizational context or all deployments/pull requests.
- Production-ready or publicly judge-installable before final distribution acceptance.
- Live Rovo/MCP runtime, two-user isolation or bonus eligibility without direct evidence.
- Signed, immutable or source-authenticated evidence receipts.

## Final export checklist

- [ ] Recording shows the actual Jira panel and actual terminal verification.
- [ ] Synthetic data is clearly disclosed throughout.
- [ ] Personal identifiers are blurred; no secrets or tokens appear.
- [ ] Original JSON and tampered temporary copy are distinct; original remains untouched.
- [ ] Captions match the narration and actual UI.
- [ ] Video is under five minutes.
- [ ] YouTube visibility is Public; test the URL in a signed-out/private browser.
- [ ] Add the public video URL to the final submission materials.
