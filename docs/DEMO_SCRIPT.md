# TraceBack Context Engine — Codegeist 2026 demo script

**Target runtime:** 4:20–4:35 (hard limit: under 5:00)  
**Format:** screen recording of the actual Jira new-issue view, concise English narration, accurate captions.  
**Audio:** narration only is safest. Add music only if it is original or properly licensed. Do not add third-party logos or copyrighted clips.

> **Earlier staging build:** app version 2.5.0 was deployed to Forge staging and upgraded in Jira on `one-atlas-pukn.atlassian.net` ([run #46793463235](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46793463235)), using source snapshot `b8bb3aa5943b32e417e3a72b92e1ba3f6528bc36`. This is **not** the current PR #60 source. The clean-mainline candidate has not been redeployed or browser-accepted. **Do not record the final video yet.** Replace every bracketed placeholder only after browser acceptance, Teamwork Graph source verification, Rovo/MCP checks, and permission-isolation tests pass. Never show mocked or fabricated deployment, pull-request, goal, telemetry, or incident evidence.

## Pre-recording checklist

- [ ] The app is registered, deployed and installed in the test organization.
- [ ] An organization administrator has approved the Teamwork Graph scopes.
- [ ] The GitHub/DevOps connector is enabled in the Atlassian test organization if external records are to be shown.
- [ ] A real Jira Software issue is selected: `[ISSUE-KEY]`.
- [ ] At least one real linked Jira work item is visible.
- [ ] At least one real Jira change-history entry is visible; verify its timestamp and old/new values in Jira.
- [ ] At least one real Teamwork Graph record is visible; record exactly which types returned (goal, deployment, pull request).
- [ ] The displayed records and source URLs have been checked against their source systems.
- [ ] No production-sensitive data, secrets, API tokens, private emails, or unrelated user data are visible.
- [ ] The app is shown in Jira's new issue view, not a mocked browser frame.
- [ ] Captions are accurate; the video is public on YouTube and under five minutes.

## Timed storyboard and narration

### 0:00–0:20 — The problem

**On screen:** Title card with “TraceBack Context Engine” and the problem statement.

**Narration:**  
“When a software issue becomes an incident, the issue itself is only one piece of the story. Engineers still need to connect related Jira work, delivery changes, and the goals behind the work. TraceBack brings the context already linked to the issue into one investigation view.”

### 0:20–0:50 — Open a real Jira issue

**On screen:** Open `[ISSUE-KEY]` in Jira's new issue view. Expand the **Investigate** issue-context panel.

**Narration:**  
“TraceBack opens directly from the Jira issue. It reads the issue as the signed-in user, so the context follows the user's existing Jira permissions. The panel keeps the issue summary and status visible while the investigation starts.”

### 0:50–1:20 — Related Jira work

**On screen:** Show the real inward/outward issue links, their relationship labels, statuses and priorities. Open one source link only if it is safe to show.

**Narration:**  
“First, TraceBack shows the Jira work already connected to this issue. Each relationship is labelled, and links stay within the same Jira site. This is work context, not a claim that one issue caused another.”

### 1:20–2:05 — Teamwork Graph evidence

**On screen:** Show only the real Teamwork Graph sections that returned data: linked goal, external deployment and/or external pull request. Open one or two source links to verify them.

**Narration:**  
“Next, TraceBack queries Atlassian Teamwork Graph for linked delivery context. Here are the records that were actually returned for this issue: [NAME ONLY THE TYPES AND RECORDS VERIFIED IN THE LIVE TEST]. Each item includes its state and a source link, so an engineer can inspect the original record.”

**Important:** If a category is empty, say it is empty or unavailable. Do not imply that no evidence exists elsewhere. Do not claim a GitHub or deployment record is present unless it is visible in the live app and verified at its source.

### 2:05–2:35 — Jira change history and timeline

**On screen:** Show a real Jira status or priority change in the timeline. Show the Jira history coverage state and, if applicable, the partial-history disclosure. Point out that the timeline is anchored to issue creation, not assumed symptom onset.

**Narration:**  
“TraceBack also reads the Jira issue's own change history as the signed-in user. Here we can see a real status or priority transition alongside linked delivery events. The history window is bounded, and TraceBack says when it is partial rather than pretending it has every historical change.”

**Important:** Do not claim the bounded window is complete. Show the newest-page selection and partial state honestly. If the fallback page is shown because the newest-page request failed, say so. Do not expose author identities or private data.

### 2:35–3:05 — Rovo investigation (record only after live acceptance)

**On screen:** Open the TraceBack Investigator Rovo agent. Ask it to summarize the same Jira issue and identify the next evidence checks. Show the actual read-only tool/action invocation and its source-linked response. If MCP is independently accepted, show TraceBack Tools discovery and one real invocation; otherwise do not show or claim MCP.

**Narration:**  
“The same investigation is also available through TraceBack Investigator in Rovo. It uses the same bounded, read-only evidence workflow and keeps its answer tied to the Jira and delivery sources. The agent helps an engineer ask follow-up questions without turning a nearby change into an unsupported root-cause claim.”

**Important:** If Rovo agent discovery, action invocation, or MCP tool invocation has not passed the live acceptance checklist, omit this segment entirely and do not claim the related bonus prize.

### 3:05–3:35 — Suggested next checks

**On screen:** Show the investigation leads and their priority/rationale/source link. Open one source record.

**Narration:**  
“TraceBack turns those observations into suggested next checks. A failed production deployment is prioritised differently from a failed non-production deployment. An open pull request or unresolved linked issue can also be a useful place to investigate. Each suggestion explains what was observed and points back to its source.”

### 3:35–4:05 — Evidence fingerprint and trust boundary

**On screen:** Show the SHA-256 schema-v2 fingerprint, capture time, record counts, and integrity note; then show an availability or partial-history warning.

**Narration:**  
“TraceBack fingerprints the normalized evidence snapshot so an investigator can identify exactly which evidence was returned. This is a reproducibility aid, not a digital signature or immutable audit log. TraceBack does not invent telemetry, assign an uncalibrated confidence score, or claim a root cause from a link or timestamp. If a connector, permission, or record is missing, the panel says so.”

### 4:05–4:25 — Close

**On screen:** Return to the full panel and show the product name.

**Narration:**  
“TraceBack helps software teams start an investigation with more of the context they already have in Atlassian. It is built as a read-only Forge issue-context app and uses Teamwork Graph's curated queries for linked evidence.”

## Claims that must stay out of the video unless independently measured

- Any percentage reduction in MTTR, incident duration, deployment failure rate, or engineering effort.
- “Root cause found”, “caused by”, or “guaranteed diagnosis”.
- “All company context” or “all deployments/PRs”; pagination is bounded and permissions/connectors filter results.
- “Production ready” before the live acceptance checklist is complete.
- “Teamwork Graph bonus qualified” as a proven outcome before the live API call and linked-record test are recorded.

## Final export checklist

- [ ] Runtime is approximately 4:20–4:35 and definitely under 5:00.
- [ ] Narration and captions match what is visible.
- [ ] No secrets, private customer data, or unauthorized copyrighted material.
- [ ] All linked evidence shown is real and source-verified.
- [ ] YouTube visibility is **Public**.
- [ ] Copy the final YouTube URL into the Devpost submission and `docs/SUBMISSION_CHECKLIST.md`.
