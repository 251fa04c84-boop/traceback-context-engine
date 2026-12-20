> **Authoritative status update — 20 December 2026:** PRs #95 and #96 are merged. The reviewed application source snapshot used by the guarded Forge workflow is `ff630a40bcf884c3e1085549ef48298191c4e9d4`. Guarded workflow [#50607274505](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50607274505) deployed Forge staging app version 2.8.0 successfully to the isolated DEV workflow target. The subsequent install step reported the app was already installed; no uninstall/reinstall was attempted. Browser acceptance then confirmed the TBTI-1 Jira panel and the separate STG Investigate panel render, and the panel JSON download action works. The actual downloaded 7,922-byte JSON passed the PR #100 CLI verifier locally; a separately tampered temporary copy was rejected with exit code 1. This verifies internal consistency only, not source authenticity. PR #97 adds panel-envelope compatibility; PR #99 enforces schemaVersion 1; PR #100 hardens malformed-envelope rejection. All remain open/unmerged pending independent review and ordered integration. The real-file CLI round-trip is complete; the unkeyed SHA-256 receipt does not authenticate source or creator. Latest exact-head CI passed for PR #97 [#50609426000](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50609426000), PR #98 [#50648228139](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50648228139), PR #99 [#50647576913](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50647576913) and PR #100 [#50648192293](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50648192293). Repository settings currently show zero collaborators, so no independent GitHub approver is available yet. Rovo invocation, external MCP-client invocation, two-user live isolation, genuine linked Graph DevOps records, held-out real-incident evaluation, public judge install URL and public demo remain unverified/pending. Do not claim bonus eligibility. The remaining content below is a draft; older status statements must be read as historical where they conflict with this update.

# TraceBack Context Engine — Codegeist 2026 submission draft

> Draft only. The entrant must personally verify legal declarations, project provenance, installation access, video publication, bonus eligibility and submit the final Devpost form. Do not claim unverified integrations.

## Project title
TraceBack Context Engine

## Tagline
Evidence-first incident investigation, directly inside Jira.

## Short description
TraceBack is a read-only Atlassian Forge app that assembles Jira issue context, related work and available delivery signals into a transparent investigation view. It distinguishes observed facts from hypotheses, exposes missing evidence, and suggests verifiable next checks—without pretending that correlation proves root cause.

## The problem
During an incident, the Jira issue rarely contains the complete investigation context. Related issues, change history, deployments, pull requests and organizational goals may be scattered across Atlassian work. Engineers spend time reconstructing those connections and can mistake missing data or temporal proximity for proof.

## The solution
TraceBack adds an Investigate panel to Jira issue context. It:
- reads the active Jira issue and relevant issue history as the invoking user;
- finds related Jira work using explicit relationships and deterministic technical-term relevance;
- queries available Teamwork Graph context for linked goals, deployments and pull requests;
- shows source-linked observations and distinguishes available, empty, partial and unavailable evidence;
- ranks deterministic next checks and explains what to verify;
- keeps observations, hypotheses, unknowns and falsifiers separate.

TraceBack is read-only. It does not modify Jira issues, trigger deployments, roll back services or change feature flags. It does not invent logs, traces, telemetry or root causes.

## What makes it different
TraceBack treats evidence quality as a first-class product feature. Rather than presenting a confident AI diagnosis from incomplete context, it shows where each lead came from, what is missing, and what would disprove a hypothesis. The result is an investigation workflow that is explainable and permission-aware.

## Technology and Forge requirement
- Atlassian Forge app with Jira issue-context module and resolver.
- Node.js runtime and a custom Jira issue-context UI.
- Jira REST reads executed as the invoking user.
- Atlassian Teamwork Graph API integration for related organizational and delivery context, subject to available records, permissions and site configuration.
- Deterministic relevance filtering, bounded pagination, source validation and investigation-lead ranking.
- Manifest also contains Rovo agent/skill/action and MCP modules; their live discovery and invocation are not yet verified and are not claimed as demonstrated functionality in this submission draft.

## Current evidence and limitations

- Exact-head PR #94 CI [#1899](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50569020298) passed on commit `ff630a40bcf884c3e1085549ef48298191c4e9d4`: 4,376 tests passed, 0 failed, 0 skipped; 20 synthetic benchmark cases (17 true positives, 0 false positives, 0 false negatives, 0 priority mismatches; F1 1.0); successful dependency checks, build/lint, Forge CLI lint and zero npm audit vulnerabilities.
- The benchmark measures fixture regression consistency only, not real-world RCA accuracy or business impact.
- The Jira panel was manually observed on isolated synthetic DEV site `traceback-dev-2026.atlassian.net`, app v2.4.0, from an earlier application source snapshot. The latest PR #94 candidate has not been redeployed there.
- The test panel showed Jira issue/history and an explicit related Jira issue. Graph goal/deployment/pull-request result categories were empty in the observed run.
- All test issues and benchmark scenarios are synthetic. No production incident, real operational telemetry, real-world RCA accuracy or measured MTTR reduction is claimed.
- Rovo agent invocation, external MCP client invocation, two-user live isolation, genuine linked Graph delivery records, installed-panel export/receipt round-trip and final-build judge installation are unverified.

## Category
**Recommended main category: Apps for Software Teams.**

This category best matches the demonstrated Jira incident-investigation workflow. Do not select a bonus category unless its eligibility and corresponding functionality are demonstrated and documented on the final build.

## Judge access and demo — mandatory, not yet ready
- Official Forge judge installation URL: `[ENTRANT MUST GENERATE AND VERIFY]`
- Public YouTube demo (under five minutes): `[ENTRANT MUST RECORD, UPLOAD PUBLICLY AND VERIFY]`
- Judge setup instructions: [JUDGE_INSTALLATION.md](JUDGE_INSTALLATION.md)
- Demo storyboard: [DEMO_SCRIPT.md](DEMO_SCRIPT.md)

The isolated DEV tenant URL is not a judge installation link. Do not publish it as one. The current branch has not been promoted to Forge production or enabled for external sharing. No production deployment or sharing action is authorized by this draft.

## App identity
- Forge app ID: `b7cbb6a8-de78-4ba8-91fb-48733c1c2157`
- Source repository: https://github.com/251fa04c84-boop/traceback-context-engine
- Current code candidate: PR #94, branch `fix/related-work-boilerplate-filter-2026-12-18`.
- Current candidate PR: https://github.com/251fa04c84-boop/traceback-context-engine/pull/94

## Project start-date evidence — entrant confirmation required

The repository's earliest located record for TraceBack Context Engine is **16 November 2026**: the repository creation timestamp and a dated initial design artifact. This is an evidence-supported earliest located date, not proof that no earlier sketches, prototypes or uncommitted work existed. The entrant should use 16 November 2026 only if it accurately reflects the actual start of this Codegeist project and disclose any earlier work if applicable. Do not use the 29 October 2026 creation date of the separate TraceBack AI repository as the start date for this project.

## Entrant-only fields to complete in Devpost
The Devpost form requires the entrant to provide or confirm:
- Submitter type and country of residence.
- Canada province response (enter N/A if not resident in Canada).
- Organization name (enter N/A if not representing one).
- Exact project start date and whether the project existed before October 27, 2026.
- Judge installation URL and any setup/testing instructions.
- App ID and technology explanation.
- Main category and rationale.
- Forge-building experience and AI tools used.
- Required eligibility checkboxes and any applicable team declarations.

Do not guess the project start date, submitter type, organizational representation, or legal eligibility answers. The entrant must verify these personally.

## AI-tool disclosure — draft for entrant review
Development involved AI-assisted coding and review workflows, including ChatGPT, Google AI Studio and Anti Gravity, alongside GitHub and Atlassian developer tooling. The entrant must correct this list to match the tools actually used by every team member and the form's wording.

## Suggested category rationale
TraceBack belongs in Apps for Software Teams because it helps software engineers investigate Jira incidents by bringing related work and available delivery context into one read-only workflow. It emphasizes traceable evidence, explicit unknowns and verifiable next checks rather than unsupported root-cause claims.

## Final pre-submit checklist
- [x] Fresh exact-head CI passes on PR #94 head `a28ad7db11a6615e3afe7933703ab6d45b099c24` (run #1877).
- [ ] Independent human review is complete; merge only through the approved review process.
- [ ] Entrant/admin completes release and distribution approvals; no production action is implied by this draft.
- [ ] Official Forge sharing/install link is generated and tested with a clean judge account.
- [ ] Judge instructions are validated end-to-end.
- [ ] Public YouTube demo is under five minutes and shows the actual final build.
- [ ] All synthetic data is clearly labelled in the video and write-up.
- [ ] Rovo/MCP/Teamwork Graph bonus claims are selected only if their exact requirements are proven.
- [ ] Entrant verifies start date, submitter type, country, organization, AI disclosure and all legal eligibility declarations.
- [ ] Entrant completes the Devpost form and retains the submission receipt.
