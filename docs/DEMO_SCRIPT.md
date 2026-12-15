# TraceBack Context Engine — Codegeist 2026 demo script

**Target runtime:** 4:25–4:40 (hard limit: under 5:00)  
**Format:** screen recording of the actual Jira new-issue view, concise narration and accurate captions.  
**Audio:** narration only is safest. Use no third-party clips or logos. Music is unnecessary.

> **Recording gate — 15 December 2026, 07:10 IST:** Active candidate is draft PR #84, branch `integration/receipt-validation-and-recall-2026-12-14`. Latest validated application/test head `7bc07a419ca576a4e11bbfbd0090bf19d6c393c0` passed **4,352 tests** (0 failed, 0 skipped), 20 synthetic regression scenarios (17 TP, 0 FP, 0 FN, 0 priority mismatches), frontend/syntax lint and Forge CLI validation in workflow [#49439738746](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/49439738746). It still fails the unsupported Forge dependency contract and npm audit gates (six moderate findings). Stable `@forge/manifest@13.10.0` still declares `glob@^13.0.0`; no secure glob release fits that stable range. The `13.11.0-next.5` switch to `glob@^15.0.2` is prerelease-only. Published `cheerio-select@2.1.0` remains on the older css-select/css-what major line. PR #84 inherits a diverged UI baseline: PR #69 is 40 commits ahead and 5 behind PR #65 current head. The current test tenant contains only three explicitly synthetic issues with no issue links or linked delivery evidence; Graph reads return only user relationships. Current competitive-positioning head `3df7d273b37838dd9d0e1fc16b0a8bca2a68a478` has workflow [#49440203239](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/49440203239) in progress; do not claim exact-head CI until complete. The candidate has not been installed or browser-accepted. Do not deploy, install, upgrade, or record the final video yet. Record only after dependency remediation, deliberate stack reconciliation, exact-head CI, live Jira/Teamwork Graph acceptance, Rovo/MCP invocation (if claimed), and two-user isolation. Never show mocked or fabricated delivery evidence as live tenant evidence.
## Pre-recording checklist

- [ ] A separate disposable non-production Atlassian site has been explicitly authorized for this test; no production tenant is used.
- [ ] The exact, stack-reconciled release candidate has passed all required dependency/security gates and has explicit approval for the authorized test site. Do not deploy or install before both conditions are met.
- [ ] Jira panel is browser-accepted on a real test issue in desktop and mobile layouts.
- [ ] Administrator has approved required read-only Teamwork Graph scopes.
- [ ] At least one real linked Jira work item is visible, if available.
- [ ] At least one genuine Teamwork Graph deployment and/or pull-request record is visible, if available; record exact types and source URLs. If none is available, use an explicit empty/partial state and do not manufacture links.
- [ ] At least one real Jira change-history entry is visible; verify timestamp and old/new values in Jira.
- [ ] All displayed records and source URLs are checked against their source systems.
- [ ] Rovo agent discovery and live action invocation pass before including that segment.
- [ ] MCP discovery/invocation passes separately before making any MCP claim; otherwise omit it.
- [ ] Two-user permission-isolation tests pass.
- [ ] No secrets, tokens, private emails, customer data or unrelated user details are visible.
- [ ] Video is public on YouTube, accurately captioned and under five minutes.

## Timed storyboard and narration

### 0:00–0:20 — The problem and product boundary

**On screen:** Title card: “TraceBack Context Engine — From fragmented Jira context to evidence-backed investigation.”

**Narration:**  
“When a software issue becomes an incident, the Jira issue is only one piece of the story. Engineers still need to connect related work, delivery changes and the goals behind that work. Unlike paging or telemetry platforms, TraceBack focuses on the Atlassian context already attached to the work: what is evidenced, what is missing, and what to verify next. It does not pretend a nearby change proves root cause.”

### 0:20–0:50 — Open a real Jira issue

**On screen:** Open `[ISSUE-KEY]` in Jira's new issue view. Expand the **Investigate** issue-context panel.

**Narration:**  
“TraceBack opens directly from the Jira issue. It reads the issue as the signed-in user, so the context follows the user's existing Jira permissions. The panel keeps the issue summary and status visible while the investigation starts.”

### 0:50–1:20 — Related Jira work

**On screen:** Show genuine inward/outward issue links, relationship labels, statuses and priorities. Open one source link only if safe.

**Narration:**  
“First, TraceBack shows Jira work already connected to this issue. Each relationship is labelled, and links stay within the same Jira site. A relationship is useful context; it is not proof that one issue caused another.”

### 1:20–1:50 — Related past investigations

**On screen:** Show one or two genuine related Jira issues and their text-overlap, shared-label/component and recency factors. Open one same-site source link if safe.

**Narration:**  
“TraceBack also searches bounded related past work. It weights distinctive terms more heavily than common ones and shows the matched terms, shared metadata and timing behind each match. The relative match value is not a confidence score. These are leads for comparison, not proof that an older issue has the same cause.”

**Important:** Do not claim that a related issue is a duplicate or the same root cause. Show the actual search state and truncation warning.

### 1:50–2:20 — Teamwork Graph evidence

**On screen:** Show only the genuine Teamwork Graph categories returned by the accepted build: goal, external deployment and/or external pull request. Open one source link.

**Narration:**  
“Next, TraceBack queries Atlassian Teamwork Graph for linked delivery context. These are the records actually returned for this issue: [NAME ONLY THE TYPES AND RECORDS VERIFIED IN THE LIVE TEST]. Each item includes its state and source link, so an engineer can inspect the original record.”

**Important:** If a category is empty, partial or unavailable, say exactly that. Do not imply that no evidence exists elsewhere. Never claim a GitHub or deployment record is present unless it is visible in the live app and verified at its source.

### 2:20–2:50 — Jira history, timeline and evidence completeness

**On screen:** Show a real Jira status or priority change in the timeline, the evidence-completeness badge, and the specific reasons shown beneath it (for example, missing operational telemetry or partial history).

**Narration:**  
“TraceBack does more than show a timeline: it explains how complete the available evidence is and why. Here we can see the Jira status transition, linked delivery events, and the remaining gap—operational telemetry is not connected. The history window is bounded, and timeline offsets are anchored to issue creation, not assumed symptom onset.”

**Important:** Do not call the newest bounded page a complete history. Do not expose author identities or private data.

### 2:50–3:20 — Rovo investigation (conditional)

**On screen:** Only after live acceptance, open TraceBack Investigator. Ask it to investigate the same issue. Show the actual read-only action invocation and source-linked response.

**Narration:**  
“The same investigation is available through TraceBack Investigator in Rovo. It uses the same bounded, read-only evidence workflow and keeps its answer tied to Jira and delivery sources. It helps an engineer ask follow-up questions without turning a nearby change into an unsupported root-cause claim.”

**Important:** If agent discovery or live action invocation has not passed, omit this segment entirely. Do not claim the Rovo bonus prize based on the manifest or automated tests.

### 3:20–3:50 — Suggested next checks

**On screen:** Show investigation leads and their rationale, source link, verification step and falsifier. Open one source record.

**Narration:**  
“TraceBack turns observations into suggested next checks. A failed production deployment is prioritized differently from a failed non-production deployment. Each suggestion explains what was observed, what to verify next, and what would weaken the lead. These are investigation prompts, not root-cause findings.”

### 3:50–4:20 — Evidence receipt and offline verification

**On screen:** Show the evidence SHA-256, receipt metadata SHA-256, capture time, record counts and integrity disclaimer. If a full investigation JSON export is available, run:

```sh
npm run verify:receipt < evidence-export.json
```

Show the PASS output only for the exact export being checked.

**Narration:**  
“TraceBack fingerprints the normalized evidence snapshot and its receipt metadata. A reviewer can run the offline verifier against the investigation export to check that the receipt matches the supplied snapshot. These are unkeyed SHA-256 checks—not a digital signature, source-authenticity proof or immutable audit log. TraceBack does not invent telemetry, assign an uncalibrated confidence score or claim root cause from a link or timestamp.”

### 4:20–4:40 — Close

**On screen:** Return to the full Jira panel and product name.

**Narration:**  
“TraceBack helps software teams start an investigation with more of the context already linked in Atlassian. It makes evidence gaps visible, keeps source provenance close, and helps engineers decide what to verify next—without confusing correlation with causation.”

## Reproducible offline receipt beat

Run this from the repository root on Node.js 24:

~~~sh
npm ci
npm run demo:receipt -- ./artifacts/evidence-export.json
~~~

The script exports a synthetic normalized investigation result to the first file, verifies the unchanged export (expected exit code 0), changes one deployment evidence field in a second file, and verifies the altered export (expected exit code 1). It fails if either expected result differs. The artifacts directory is git-ignored.

To run the verifier manually:

~~~sh
npm run verify:receipt < ./artifacts/evidence-export.json
npm run verify:receipt < ./artifacts/evidence-export.json.tampered.json
~~~

The second command is expected to fail closed with exit code 1. These records use a synthetic SAMPLE-42 issue and example.test URLs; never present them as live Jira or Teamwork Graph evidence. This demonstrates tamper detection for the supplied fixture, not source authenticity.

## Claims that must stay out of the video unless independently measured

- Any percentage reduction in MTTR, incident duration, deployment failure rate or engineering effort.
- “Root cause found”, “caused by” or “guaranteed diagnosis”.
- “All company context” or “all deployments/PRs”; pagination is bounded and permissions/connectors filter results.
- “Production ready” before live acceptance is complete.
- “Teamwork Graph bonus qualified” before a live API call and linked-record test are recorded.
- “Rovo agent works” or “MCP works” without actual live discovery and invocation.
- “Cryptographically signed”, “immutable receipt” or “authenticated evidence”; the receipt uses unkeyed hashes.

## Final export checklist

- [ ] Runtime is 4:25–4:40 and definitely under 5:00.
- [ ] Narration and captions match what is visible.
- [ ] All linked evidence shown is real and source-verified.
- [ ] The accepted build is the same build used in the recording.
- [ ] No secrets, private customer data or unauthorized copyrighted material.
- [ ] YouTube visibility is **Public** and the URL opens without sign-in.
- [ ] Copy the final YouTube URL into the Devpost submission and `docs/SUBMISSION_CHECKLIST.md`.


## Reference-driven browser acceptance design — 7 December 2026

Playwright is a design reference for the future live browser run, not a dependency in the Forge app. Its isolated browser contexts, role/label-based locators and retrying assertions are appropriate for reliable acceptance. Do not claim Playwright execution until a browser suite is actually installed, run and recorded.

Minimum browser scenarios when the current candidate is explicitly authorized for a disposable test site:

1. Open the Jira issue panel from issue A; assert the displayed key and summary match the active issue.
2. Trigger a delayed load, then switch to issue B; assert the late response for A cannot overwrite B (the frontend uses a request sequence guard).
3. Verify available, empty, partial and unavailable source states have distinct, accurate copy; permission-denied sample remains visibly synthetic.
4. Confirm related past work shows its Jira-only similarity factors and safe same-site issue links, and does not label similarity as causation.
5. Download the full investigation export; verify unchanged receipt passes and a changed evidence field fails offline.
6. Use two separate authorized test accounts with different Jira visibility; confirm no restricted issue or Graph evidence crosses account contexts.
7. If enabled, discover and invoke Rovo and MCP separately; compare their evidence classes, source states, links, caveats and receipt to the panel.

Capture screenshots/traces only after removing secrets, private account data and customer content. The browser suite must use separate clean contexts per user; a single shared context cannot prove tenant/user isolation.

## Local synthetic receipt-demo result — 7 December 2026

The user ran the documented command successfully from Termux on the synchronized application/test candidate. The synthetic export passed offline verification; after changing the deployment state in the tampered copy, verification failed closed as expected. The script exited 0 and the repository working tree remained clean.

This confirms the offline demonstration path only. It does not prove that an installed Jira panel export works, and it does not authenticate source systems, creators or receipt origins. Keep the live export/browser acceptance gate open.

