# Codegeist 2026 execution strategy — 29 November 2026

## Competitive thesis

**TraceBack shows incident responders what the connected delivery evidence supports, what remains unknown, and what to verify next—without turning correlation into a root-cause claim.**

Primary category: **Apps for Software Teams**. This is the closest match to incident response, deployment awareness and issue triage.

Bonus strategy:
1. **Teamwork Graph** is the strongest bonus candidate because the product consumes the Graph API for linked goals, deployments and pull requests. Claim eligibility only after a genuine Forge-runtime Graph query and linked-record result are captured.
2. **Best Agents** is a credible secondary bonus candidate only after installed Rovo discovery and invocation are demonstrated.
3. **Atlassian MCP** is a credible secondary bonus candidate only after Rovo MCP discovery, tool invocation and OAuth/permission behavior are demonstrated.
4. Do not divert effort to Marketplace publication before the core judge-installable workflow works. A Marketplace listing or review ticket is a separate requirement.

The official rules allow one grand prize and one bonus prize per submission. The five Stage Two criteria are equally weighted: technological implementation, design, potential impact, innovation and presentation. Stage One is a pass/fail viability screen. Sources: https://codegeist2026.devpost.com/rules

## What must be proven

| Judge criterion | Product proof | Required artifact |
|---|---|---|
| Technological implementation | Real Forge panel; Jira current-user read; Teamwork Graph linked records; bounded pagination; Rovo action and MCP parity where claimed | Installed app version, exact commit, redacted runtime traces, source links, CI run |
| Design | One coherent issue investigation flow; clear provenance, coverage and next checks; no misleading confidence UI | Short task-based usability review and final demo capture |
| Potential impact | Responder can reconstruct context and identify next verification steps faster or with less context switching | Small, honest user study with baseline/task times and anonymized observations; no unsupported MTTR claims |
| Innovation | Evidence classes, explicit unknowns, current-user access and non-causal ranking are built into the workflow | Side-by-side walkthrough of direct facts, relationships, temporal clues, hypotheses and missing sources |
| Presentation | Real app functioning end-to-end, concise story, verified sources, readable narration | Public YouTube video under five minutes and judge setup guide |

## Technical execution gates

### P0 — correctness and trust

- Keep the read-only/current-user access boundary across panel, Rovo and MCP.
- Verify returned Jira issue identity before Graph enrichment.
- Preserve empty, partial, unavailable and not-integrated states.
- Keep temporal association, direct status, relationship and lifecycle evidence separate.
- Do not present heuristic scores as calibrated probabilities. The engine may retain numeric values internally for deterministic sorting, but the user-facing UI should communicate ordinal priority, evidence type, rationale and source—not a score out of 100.
- Keep source URLs HTTPS-only and do not render untrusted content as instructions.
- Test duplicate source records, malformed fields, conflicting context, partial pagination, and permission-filtered results.

### P0 — runtime evidence

- Obtain a dedicated authorized staging tenant and a genuine Jira issue with linked Graph evidence.
- Confirm effective read scopes with the staging administrator.
- Capture the same issue through the Jira panel and Rovo action.
- Run two-user access tests: an authorized user and a user intentionally denied access to a linked record.
- Verify no restricted record title, URL, identifier or derived summary leaks to the restricted user.
- Only then claim Teamwork Graph and Rovo runtime acceptance.

### P1 — product and judge experience

- Provide a judge-safe install link and exact setup steps.
- Run a 5–8 person task-based evaluation with software engineers/responders. Record task completion, time-to-find-source, number of context switches, and trust/clarity feedback. Do not convert a small sample into generalized performance claims.
- Record one real incident workflow: issue → evidence ledger → timeline → ranked checks → source verification → Rovo parity.
- Keep the video under five minutes and use only real source records and redacted data.

## Current verified repository position

As of 29 November 2026:

- PRs #26–#30 are draft and unmerged. Their correct stack order is #26 → #27 → #28 → #29 → #30.
- PR #26 exact-head CI passed Rovo discovery metadata checks.
- PR #27 exact-head CI passed deploy-only workflow safety checks; no deployment was triggered.
- PR #28 exact-head CI passed issue-response identity validation tests.
- PR #29 exact-head CI passed external-reference documentation checks.
- PR #30 exact-head CI passed dependency installation, patched ProseMirror validation, tests, syntax lint and frontend lint. Forge CLI validation and deployment were skipped.
- Source review of the current candidate found Jira and Graph reads through current-user APIs; no `asApp()`, Jira write operation or app-owned evidence cache in the inspected source paths.
- A live Forge runtime, effective Graph scopes, real linked incident evidence, two-user permission isolation, Rovo discovery/invocation, and MCP invocation remain unverified.
- The connected staging snapshot previously showed project KAN with zero Jira issues. Do not fabricate an incident or linked evidence.

## Deadline and submission controls

The official submission deadline is **22 December 2026 at 12:00 pm Pacific Time**, which is **23 December 2026 at 1:30 am India Standard Time**. Confirm the current rules before final submission: https://codegeist2026.devpost.com/rules

Submission is not complete without:
- a judge-accessible installation link;
- detailed setup/configuration instructions;
- an English project description and explanation of the Forge/Atlassian integration;
- a public YouTube demo shorter than five minutes;
- selected category and any bonus-prize write-up;
- a final check that the submitted commit/build matches the demonstrated app.

## Stop conditions

Do not claim a bonus prize integration from a manifest declaration alone. Do not claim production readiness, root-cause detection, reduced MTTR, full observability coverage, or permission isolation without direct evidence. Do not deploy/install, grant scopes, alter tenant data, merge stacked PRs, or use fabricated demo data without the relevant explicit authorization.
