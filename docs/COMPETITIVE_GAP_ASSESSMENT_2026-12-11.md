# Competitive gap assessment and execution plan — 2026-12-11

## Purpose

Turn the current engineering strengths of TraceBack Context Engine into a judge-visible, evidence-backed product advantage. This is a strategy and gap-analysis artifact, not a claim that competitors have been independently tested.

## Evidence standard

- Competitor capabilities below are taken from their public repository README/project descriptions reviewed on 2026-12-11.
- Treat competitor feature and deployment statements as author claims until independently reproduced.
- Do not infer competitor quality, reliability, adoption, security, or judging rank from feature lists.
- TraceBack capabilities are only called complete when supported by code, exact-head CI, or explicitly documented live evidence.
- Synthetic fixtures are not real-world validation.

## Competitor review

| Project | Publicly described strengths | Gap TraceBack must close |
|---|---|---|
| Incident Time Machine — https://github.com/mtc0205/incident-time-machine | JSM issue-created digest, similar resolved incidents, time-windowed Bitbucket deployment/PR correlation, Confluence postmortems, responder ranking, issue panel, Rovo agent and MCP. README claims 127 passing unit tests and an install link. | We currently have not demonstrated an end-to-end live app flow, historical incident retrieval, Confluence knowledge retrieval, or a judge-ready installation/demo. Preserve stricter evidence-vs-hypothesis semantics; never label temporal proximity as causation. |
| Incident Triage Copilot — https://github.com/real0xSI/incident-triage-copilot | Human-approved incident triage, suggested priority/owner, Rovo agent, MCP read-only tools, Teamwork Graph. README claims deployed/installed versions and a live issue-panel approval test. | Our developer-site Jira fixtures prove connector-level reads, not app installation or resolver execution. Need exact app-level live proof after authorized installation, while preserving our read-only constraint. |
| ShipGuard — https://github.com/tungnguyen84/shipguard-forge | Issue readiness scoring, project-level release radar, Confluence runbook search, release brief, Rovo agent/skill/MCP. | We need a clearer operational outcome and a compact dashboard/demo narrative. Do not expand into broad release management unless it directly supports incident investigation. |
| StaleSignal — https://github.com/Maulidian14/stalesignal | Stale-work discovery and explanations using Jira plus Teamwork Graph teams, comments and goals; Rovo and MCP. | Make Teamwork Graph evidence visible and explain empty/partial/unavailable results. Our Graph smoke evidence is connector-level only; app resolver remains unverified. |
| Precedent — https://github.com/qybaihe/precedent | Decision register, conflict detection across Jira/Confluence/workflows, project radar, Rovo/MCP, Teamwork Graph connector. | Different product category; borrow its clear multi-surface product story, not its enforcement scope. Keep TraceBack focused on incident investigation. |
| Context Pack — https://github.com/kapilshipturtle/context-pack | Jira issue panel, readiness board/settings, comprehensive context pack and coding-agent handoff with Jira/Confluence/Teamwork Graph/Rovo/MCP. | Present a complete, portable incident context pack with provenance and receipt verification, not just a narrative summary. |

## TraceBack's defensible differentiator

TraceBack should own **verifiable incident investigation**, not generic AI incident summarization:

1. Evidence ledger: every fact has a source, source state, capture boundary and provenance.
2. Temporal reconstruction: issue history, changelog, related work, deployments and PRs are ordered with explicit missing-data boundaries.
3. Competing hypotheses: each hypothesis carries supporting evidence, counter-evidence, a next verification step and a falsifier.
4. Causal restraint: timing and association never become causal claims without operational telemetry and independent verification.
5. Integrity receipt: deterministic snapshot digest and receipt verification make later changes detectable when compared with a trusted receipt.
6. Permission honesty: all app reads remain asUser; inaccessible/empty/partial evidence is shown distinctly.

## Prioritized execution plan

### P0 — Release integrity (must finish before calling the candidate ready)

- [ ] Obtain a completed exact-head CI run for PR #78, including Forge CLI validation.
- [ ] Keep the dependency audit as a hard release gate. Current run 48751532993 ends failed because npm audit reports 6 moderate, 0 high and 0 critical vulnerabilities.
- [ ] Resolve the css-what/Cheerio selector dependency chain only through a published, compatible upstream release or written Atlassian-supported guidance. No force overrides, unsafe major downgrades, or audit bypass.
- [ ] Reconcile stacked PR bases and review the full target-branch diff before any merge proposal.
- [ ] Keep PRs draft/unmerged until exact-head CI is complete and the owner explicitly authorizes merge.

### P1 — Judge-visible proof (highest product leverage)

- [ ] Prepare one deterministic, clearly labelled synthetic incident walkthrough using TBTI-1/TBTI-2/TBTI-3.
- [ ] Show issue → evidence sources and their states → timeline → verified facts → hypotheses/counter-evidence → unknowns/falsifiers → downloadable evidence receipt.
- [ ] Include an empty-Graph case and a partial/unavailable-source case; explain that absence of returned evidence is not proof that no evidence exists.
- [ ] Verify receipt export and tamper detection in the demo.
- [ ] Clearly label all incident metrics and data as synthetic. Do not call this real-world validation.

### P2 — Differentiation (only after P0/P1)

- [ ] Make the evidence ledger and hypothesis comparison the visual center of the UI.
- [ ] Add a concise investigation brief that is directly derived from the structured evidence model, with citations/links back to source records.
- [ ] Improve the incident timeline's explanation of coverage, truncation, and time-window limitations.
- [ ] Add a reproducible benchmark protocol using a larger independently annotated incident set and a recency-only baseline. Do not make performance claims from the three synthetic fixtures.
- [ ] Verify Rovo and MCP discovery/invocation on an authorized isolated site before claiming those integrations are live.

## Hard constraints

- Keep the app read-only and asUser.
- Do not add or change Forge manifest scopes or Bitbucket scopes.
- No production tenant installation, deployment, upgrade, registration, re-registration, or scope grant without explicit authorization.
- No force-push, no PR merge, no PR ready-state change, no Devpost submission without explicit authorization.
- No new runtime dependencies, external network calls, LLM calls, or secrets.
- Do not use synthetic data as real validation.
- Report facts, hypotheses, unknowns, and falsifiers separately.

## Current verified state at time of writing

- PR #69 head: `fe3c97cc81390c6cfbcbfd6cd69fa72ae14bb427`; open, draft, unmerged.
- PR #78 head: `1a96e15de89e6965d4e5e99c3790a49d170e827e`; open, draft, unmerged; stacked on PR #69.
- PR #78 CI run 48751532993: tests, fixture checks, syntax lint and frontend lint passed; Forge CLI validation completed with "No issues found"; final dependency-audit release gate failed.
- The audit reports 6 moderate, 0 high, 0 critical findings in the locked selector dependency chain.
- Jira connector reads on the isolated developer site succeeded for the three labelled synthetic TBTI issues. This is not proof that the app's own resolver works live.
- No app install/deploy, scope grant, production tenant change, merge, or Devpost submission was performed.

## Success criterion

A judge can follow one synthetic incident from its Jira source through a complete, permission-respecting, provenance-preserving investigation; understand exactly what is known and unknown; verify the evidence receipt; and see the app's own live Forge/Rovo/MCP behavior only where that behavior has actually been demonstrated.
