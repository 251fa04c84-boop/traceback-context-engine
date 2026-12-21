> **Authoritative status update — 21 December 2026:** The isolated synthetic DEV site has a live TraceBack Jira panel on TBTI-1. Guarded workflow [#50607274505](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50607274505) deployed Forge Staging 2.8.0; the install step reported the app was already installed, so no reinstall occurred. Browser acceptance observed the TBTI-1 panel, evidence controls and JSON download. The exact installed source binding has not been independently surfaced. The actual downloaded 7,922-byte panel JSON passed the corrected PR #101 verifier; a separately tampered temporary copy was rejected and the original remained untouched. This proves internal consistency/tamper detection only—not source authenticity, creator identity or a digital signature. PRs #97–#101 remain open/unmerged. Exact-head CI was green on the previously recorded heads, but the latest documentation update in PR #98 requires its own fresh CI result. The normal merge attempt for independent documentation PR #98 was rejected by GitHub because at least one approving review from a reviewer with write access is required. No independent review is recorded. Do not bypass this rule or represent an AI/code inspection as a human approval. Rovo discovery/invocation, external MCP client invocation, live two-user isolation, genuine external Teamwork Graph records, public judge installation and the public demo video remain unverified or outstanding. No bonus-category acceptance is claimed.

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
- The manifest also declares Rovo agent/skill/action and MCP modules. Their live discovery and invocation are not verified and are not claimed as demonstrated functionality in this submission draft.

## Current evidence and limitations

- **Live Jira panel:** guarded Staging 2.8.0 deployment to the isolated synthetic DEV target was followed by browser observation of the TBTI-1 issue panel. The panel showed three timeline events, two next checks, two related Jira items and zero returned Teamwork Graph external records. TBTI-1 through TBTI-4 are synthetic. This is a single test-site observation, not customer validation or production use.
- **Downloaded evidence export:** the actual 7,922-byte JSON downloaded from the panel was verified locally using the corrected PR #101 verifier. The original passed internal snapshot/receipt consistency validation. A separately tampered temporary copy was rejected, and the original remained untouched. The unkeyed SHA-256 receipt is not a signature and does not authenticate the source, creator or origin.
- **Automated quality:** exact-head CI completed successfully on the five PR heads before this final documentation-status correction. The latest PR #98 docs-only commit is `e411dcb2643223eca1f3c351da6a8ed959ba7750`; its fresh CI run #50714619767 was queued at the time of this update. Synthetic tests and benchmarks establish regression behavior on fixtures only, not real-world RCA accuracy or business impact.
- **Pull-request integration:** #97 → #99 → #100 → #101 is the code-verifier stack; #98 is independent documentation. All remain open/unmerged. The normal merge attempt for #98 was blocked by GitHub's requirement for at least one approving review from a reviewer with write access. No independent review is recorded.
- **Rovo:** agent declaration exists, but live discovery and action invocation are unverified.
- **MCP:** staging external exposure is enabled, but external OAuth consent, client discovery and invocation are unverified.
- **Teamwork Graph:** the observed TBTI-1 context returned no external deployment, pull-request, repository, service or goal records. This does not prove such records do not exist elsewhere.
- **Permissions:** automated mocked tests do not replace a live test with two distinct authorized Atlassian accounts. Two-user live isolation is unverified.
- **Impact:** no held-out real-incident accuracy, MTTR reduction, investigation-time saving or customer impact has been measured.
- **Distribution and demo:** no official public Forge judge installation URL or public YouTube demo is verified. Both remain outstanding.

All test issues and benchmark scenarios are synthetic. No production incident, real operational telemetry, real-world RCA accuracy or measured MTTR reduction is claimed.

## Category
**Recommended main category: Apps for Software Teams.**

This category best matches the demonstrated Jira incident-investigation workflow. Do not select a bonus category unless its eligibility and corresponding functionality are demonstrated and documented on the final build.

## Judge access and demo — mandatory, not yet ready
- Official Forge judge installation URL: `[ENTRANT MUST GENERATE AND VERIFY]`
- Public YouTube demo (under five minutes): `[ENTRANT MUST RECORD, UPLOAD PUBLICLY AND VERIFY]`
- Judge setup instructions: [JUDGE_INSTALLATION.md](JUDGE_INSTALLATION.md)
- Demo storyboard and real-file tamper walkthrough: [DEMO_SCRIPT.md](DEMO_SCRIPT.md)

The isolated DEV tenant URL is not a judge installation link. Do not publish it as one. The current branch has not been promoted to Forge production or enabled for external sharing. No production deployment or sharing action is authorized by this draft.

## App identity
- Forge app ID: `b7cbb6a8-de78-4ba8-91fb-48733c1c2157`
- Source repository: https://github.com/251fa04c84-boop/traceback-context-engine
- Mainline application snapshot used by the guarded staging workflow: `f251d61c62c1bda964459fd3272ed728ef9ecba8`
- Verifier hardening under review: PRs #97, #99, #100 and #101.
- Documentation refresh under review: PR #98.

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
- [ ] Independent human review is complete; merge only through the approved review process.
- [ ] Final application source and exact-head CI are frozen and recorded.
- [ ] Entrant/admin completes release and distribution approvals; no production action is implied by this draft.
- [ ] Official Forge sharing/install link is generated and tested with a clean judge account.
- [ ] Judge instructions are validated end-to-end.
- [ ] Public YouTube demo is under five minutes and shows the actual final build, actual downloaded JSON and real tamper rejection.
- [ ] All synthetic data is clearly labelled in the video and write-up.
- [ ] Rovo/MCP/Teamwork Graph bonus claims are selected only if their exact requirements are proven.
- [ ] Entrant verifies start date, submitter type, country, organization, AI disclosure and all legal eligibility declarations.
- [ ] Entrant completes the Devpost form and retains the submission receipt.
