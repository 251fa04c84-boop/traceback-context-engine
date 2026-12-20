# Codegeist 2026 — submission form preparation sheet

**Prepared:** 2 December 2026  
**Purpose:** Keep the final Devpost form answers ready without inventing entrant declarations or claiming unverified integrations. This is a preparation document, not a submission and not legal agreement.

Official event: https://codegeist2026.devpost.com/  
Submission deadline from the current Devpost event record: **22 December 2026, 12:00 noon Pacific Time** (23 December 2026, 1:30 a.m. India Standard Time). Current phase: submissions open. The form and deadline must be rechecked immediately before submission.

## Required deliverables

- Publicly playable demo video: **required** (YouTube or Vimeo per the event's current instructions; this project plan targets YouTube).
- Judge installation URL: **required**.
- App ID: **required**.
- Project start date, new/existing status, technology requirement, category and category rationale: **required**.
- No website or ZIP upload is required by the current form schema.

## Prepared form answers

| Form field | Prepared answer / status |
| --- | --- |
| Submitter Type | **Entrant must choose:** Individual / Team / Organization. |
| Submitter Country of Residence | **Entrant must confirm actual country of residence** before selecting. |
| Canadian province | Enter `N/A` only if the entrant/team does not reside in Canada. |
| Organization Name | Enter `N/A` only if not representing an organization. |
| Project start date | **Recommended: 16 November 2026**, based on the repository creation timestamp and the first dated product-design artifact. Entrant must confirm that no earlier TraceBack Context Engine-specific work existed outside this repository. |
| New or Existing before 27 October 2026 | **Recommended: New**, because the earliest located records for TraceBack Context Engine are after 27 October and the earlier TraceBack AI project is distinct. Change this only if earlier work on this exact Context Engine project existed before the cutoff. |
| Existing-project explanation | Leave blank if selecting New. If earlier TraceBack Context Engine work did exist before 27 October, disclose it and explain the Forge modules/build changes made during the submission period; do not transfer the separate TraceBack AI project's history. |
| Judge installation URL | **Not ready.** The PR #95 application candidate (`ff630a40bcf884c3e1085549ef48298191c4e9d4`) has passed CI but has **not** been deployed or installed on the DEV site. The earlier v2.4.0 DEV install is not this candidate. Candidate deployment is gated on protected merge, verification that the GitHub test-site secret exactly names `traceback-dev-2026.atlassian.net`, and a separately authorized manual non-production workflow dispatch. The official judge installation URL is also not ready; no production deployment or public sharing has been authorized or performed. |
| Testing instructions | Use the prepared judge guide only after live acceptance. Current guide: [JUDGE_INSTALLATION.md](JUDGE_INSTALLATION.md). |
| App ID | `ari:cloud:ecosystem::app/b7cbb6a8-de78-4ba8-91fb-48733c1c2157` |
| Main technology requirement | Draft below. |
| Category | **Apps for Software Teams** |
| Category rationale | Draft below. |
| Bonus prize | **Do not select yet.** The current form is a single dropdown. Select only one after live proof; candidate is Best Agents - Rovo/Assignable agents if the Rovo agent is discovered and invoked successfully. Teamwork Graph and MCP are alternatives only if independently accepted end-to-end. |
| Forge experience | Draft below; entrant should edit to reflect their own experience. |
| AI tools used | Entrant must confirm every tool used. ChatGPT was used for planning, research, coding assistance and review; add or remove other tools based on actual use. |
| Skill development rating | Entrant must choose personally. |
| Likelihood of using Forge again | Entrant must choose personally. |
| Age-of-majority declaration | **Entrant must personally verify and affirm for self and every teammate.** |
| Eligible-jurisdiction declaration | **Entrant must personally verify and affirm for self and every teammate.** |
| Employee/representative declaration | **Entrant must personally verify and affirm for self and every teammate.** |

## Draft: main technology requirement

TraceBack is built on Atlassian Forge and integrates directly with Jira through a native Jira issue-context panel. It reads the active issue as the signed-in user, retrieves related Jira work, and consumes available Atlassian Teamwork Graph context for linked goals, deployments and pull requests. Its Rovo agent and MCP modules are included in the candidate architecture; claims about their availability must remain conditional until the exact submitted build is installed and their live discovery/tool invocation are verified.

## Draft: category rationale

TraceBack is designed for software engineering and delivery teams investigating Jira incidents. It brings related work and delivery context into the Jira issue where engineers already coordinate work, preserves source links and permission boundaries, and presents evidence-backed next checks without treating correlation as causation. This is most directly aligned with Apps for Software Teams.

## Draft: Forge experience

Building TraceBack with Forge made it possible to place an investigation workflow directly inside Jira rather than asking engineers to switch to a separate dashboard. The strongest part of the platform experience was the ability to use the current user's Jira context and compose a focused issue panel with Forge modules. The hardest parts were validating the Teamwork Graph permission model, distinguishing genuinely empty results from unavailable or partial evidence, and getting a repeatable staging workflow that cannot accidentally target a production tenant. The most useful improvement would be clearer local and test-site tooling for validating Graph scopes, Rovo modules and real user-permission behavior before deployment.

**Entrant review required:** edit this answer so it accurately describes the entrant's own experience and opinions.

## Bonus-prize decision

The submission form offers one bonus-prize dropdown, not a multi-select field.

- **Best Agents - Rovo/Assignable agents:** candidate choice only after a live Rovo agent is discoverable and its action is invoked successfully in the accepted build.
- **Best apps with Teamwork Graph integration:** candidate choice only after the app's live Teamwork Graph API consumption is demonstrated with genuine records and verified source links.
- **Best app with Atlassian MCP:** candidate choice only after the Rovo MCP module is visible and tool invocation is tested end-to-end.
- **Best Marketplace published app:** not applicable unless the app is published or submitted for Marketplace review and a valid listing/review URL exists.

Do not claim multiple bonus categories in a single dropdown response. Do not select a bonus based solely on manifest presence.

## Still blocking submission

Production distribution is a separate owner-authorized gate: after staging/browser acceptance, the app owner must explicitly authorize a production Forge deployment and sharing status change. The current project has not been production-deployed or made publicly shareable.

1. PR #95's exact application candidate has passed CI but has not yet been deployed or installed on `traceback-dev-2026.atlassian.net`. After protected merge, secret verification, and explicit non-production dispatch, repeat live Jira-panel acceptance on that exact build.
2. Teamwork Graph administrator scopes and genuine linked test records must be verified on a separate non-production site.
3. Two-user permission isolation must be tested.
4. Rovo and MCP bonus claims must be verified if selected.
5. Public demo video must be recorded from the real app and kept under five minutes.
6. Judge installation URL must be generated and tested.
7. Entrant must supply the personal form answers and explicitly agree to the event rules/eligibility declarations.
8. Entrant must review the final frozen submission and personally authorize submission.

**No registration, agreement, project creation, or submission has been performed by this document.**
