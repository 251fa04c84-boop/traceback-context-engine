# Codegeist 2026 — Devpost submission copy (evidence-bounded draft)

> **Status: DRAFT — do not submit yet.** This copy is prepared from the current source and automated evidence. It does not claim live tenant acceptance, judge installation, measured user impact, or live Rovo/MCP/Teamwork Graph operation. Replace every **[PENDING]** field only after verification against the accepted build.

## Recommended category

**Apps for Software Teams**

## Project title

**TraceBack Context Engine**

## One-line pitch

**From fragmented Jira context to evidence-backed incident investigation.**

## Short description

TraceBack is a read-only Atlassian Forge app that brings Jira issue details, linked work, bounded change history, and available Teamwork Graph delivery context into a source-linked incident investigation view. It makes evidence gaps explicit and turns observations into ranked, falsifiable next checks—without presenting a related issue or nearby deployment as proof of root cause.

## Full project description

### The problem

When a software incident is tracked in Jira, the issue rarely contains the whole investigation. Related work, change history, delivery activity, goals, and pull requests may be spread across different records and products. Some evidence is incomplete, outside the current user's permissions, or unavailable because an integration is not connected.

That creates a costly reasoning problem: engineers must assemble context while distinguishing what they actually observed from what is merely correlated, missing, or inaccessible.

### What TraceBack does

TraceBack adds an investigation panel to Jira issues. It is designed to assemble the evidence available to the signed-in user into one structured view:

- Jira issue details and linked Jira work, with source links.
- Bounded Jira change history, with an explicit disclosure when the available history may be incomplete.
- Teamwork Graph goals, external deployments, and pull requests when the relevant data is genuinely available to the user.
- A chronological evidence timeline whose offsets are anchored to Jira issue creation—not assumed symptom onset.
- Deterministic related-past-work matches with their text, label/component, and recency factors shown.
- Investigation leads that explain the observed rationale, a next verification step, and a falsifier.
- A portable evidence receipt and offline consistency verifier.

TraceBack deliberately avoids claiming that a linked issue, deployment, or timestamp caused an incident. Its priorities are deterministic ordering heuristics, not probabilities or a diagnosis. Missing telemetry, logs, traces, and alerts remain missing; the app does not invent them.

### Designed around evidence boundaries

Each source is represented with an explicit state such as available, empty, partial, or unavailable. These states are not interchangeable: an unavailable source is not an empty source, and a bounded history is not necessarily complete.

Jira and Teamwork Graph reads are designed to execute as the invoking user. The app is read-only and does not offer issue editing, deployment, rollback, or feature-flag mutation actions. Sample mode uses synthetic fixtures and keeps a persistent sample-data label so examples are not mistaken for a judge's or customer's records.

The evidence receipt uses unkeyed SHA-256 fingerprints to check consistency against a supplied snapshot. It is not a digital signature, source-authenticity proof, or immutable audit log.

### Why this is different

Many incident workflows show a list of related records. TraceBack focuses on the quality and limits of the evidence behind those records: where it came from, whether the source was available, how the timeline is anchored, why a lead was ranked, and what observation would weaken it.

The goal is not to automate a root-cause declaration. It is to help an engineer start with better-organized evidence and a more disciplined next question.

## Technology and Atlassian platform integration

TraceBack is implemented as an Atlassian Forge app with a Jira issue-context module and a bundled Custom UI using the official Forge bridge. Its backend resolver and shared domain services assemble normalized investigation results from Jira and Teamwork Graph read paths. The manifest also declares a Rovo agent/skill/action and an MCP module, but those integrations must be described as implementation candidates—not live working integrations—until discovery and invocation have been verified in an authorized site and client.

The current candidate declares these read scopes:

- `read:jira-work`
- `read:graph:issue:jira`
- `read:graph:goal:atlassian`
- `read:graph:deployment:external`
- `read:graph:pull-request:external`

The investigation pipeline adds no external runtime network client or LLM call. Related-past-work ranking is deterministic and Jira-only. The offline receipt verifier checks normalized snapshot consistency and fails closed when the supplied evidence is changed.

### Current engineering evidence

The full Custom UI candidate is tracked in [PR #65](https://github.com/251fa04c84-boop/traceback-context-engine/pull/65), exact source commit `91b3a8a86cad6cf9cb759ec32627aa296151494b`. Its exact-head GitHub Actions run [#48277885584](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/48277885584) completed successfully, including dependency checks, automated tests, incident fixtures, syntax and frontend lint, Custom UI build, and Forge manifest/source validation.

These results establish automated source validation for that commit. They do **not** establish live Jira panel acceptance, genuine Teamwork Graph records, two-user permission isolation, live Rovo/MCP invocation, judge installation, or real-world root-cause accuracy.

## Judging criteria — proposed response text

### Technological implementation

TraceBack uses Forge's Jira issue-context surface, a bundled Custom UI and official bridge, a resolver-backed investigation pipeline, and user-scoped Jira/Teamwork Graph reads. The domain layer normalizes evidence, tracks source coverage, builds a bounded timeline, ranks related Jira work deterministically, and generates falsifiable next checks. A portable receipt can be checked offline for internal consistency. The current full Custom UI candidate passed its exact-head automated CI run; live tenant acceptance remains pending.

### Design

The interface is organized around an incident investigation rather than a raw list of API responses. It brings issue context, linked sources, chronology, coverage states, and next checks into one Jira issue workflow. Available, empty, partial, and unavailable are shown as distinct evidence states. Related-work factors and source links help reviewers inspect why an item appears. Synthetic sample data is visibly labelled and kept distinct from real tenant data. Final design claims should be accompanied by screenshots from the accepted live build, not sample fixtures.

### Potential impact

TraceBack is intended to reduce the manual context-switching involved in assembling incident evidence and to help engineers identify the next useful verification step. This is a product hypothesis, not a measured outcome. No MTTR reduction, investigation-time saving, or customer impact has yet been established. A task-based user study should compare the same investigation task with and without TraceBack and report participant count, task completion, friction, and limitations.

### Innovation and idea

TraceBack treats evidence coverage and provenance as first-class parts of incident investigation. It distinguishes unavailable evidence from empty results, makes bounded-history limitations visible, anchors chronology to Jira issue creation, exposes deterministic similarity factors, and pairs each lead with a falsifier. Its receipt supports offline consistency checking while explicitly avoiding claims of source authenticity. The central idea is evidence-grounded investigation assistance—not automated causal diagnosis.

### Presentation

The planned under-five-minute demonstration follows one real, non-confidential Jira incident from issue context through source-linked evidence, timeline, next checks, and receipt verification. The final video must be recorded from the exact accepted build, use only source records verified during acceptance, include accurate captions, and be publicly accessible on YouTube. **[PENDING: accepted-build video URL]**

## Bonus-prize recommendation

**Do not select a bonus category yet.** The manifest declares Rovo and MCP modules and the app includes Teamwork Graph read paths, but declarations and automated tests are not live integration evidence.

- Best apps with Teamwork Graph integration: consider only after admin consent, genuine linked Graph records, and permission-filtered behavior are verified.
- Best Agents (Rovo): consider only after the agent is discoverable and a real investigation action succeeds for an authorized user.
- Best app with Atlassian MCP: consider only after the tool is visible and invoked by an actual supported MCP client.

If none is verified before submission, enter only the primary Apps for Software Teams category and do not claim a bonus.

## Submission assets — fill after acceptance

- Accepted app version and source commit: **[PENDING]**
- Official Forge judge installation URL: **[PENDING — must be generated and clean-account tested]**
- Public YouTube demo (under five minutes): **[PENDING]**
- Accepted live Jira panel screenshot: **[PENDING]**
- Setup/configuration instructions: [Judge installation and setup guide draft](JUDGE_INSTALL_AND_SETUP_GUIDE_DRAFT_2026-12-09.md) — must be finalized after a clean-account install test.
- User study summary: **[PENDING — do not invent results]**
- Bonus category and proof: **[PENDING — leave blank unless live acceptance passes]**

## Final submission integrity checklist

- [ ] The submitted app is the same exact build shown in the public video and screenshots.
- [ ] The Forge judge installation URL opens and succeeds from a clean authorized account.
- [ ] The installation permission prompt matches the reviewed scope list.
- [ ] Live Jira behavior and two-user permission boundaries have been tested.
- [ ] Any Teamwork Graph/Rovo/MCP claims are backed by recorded live invocation evidence.
- [ ] Synthetic sample data is never presented as real tenant evidence.
- [ ] The video is public, captioned, and under five minutes.
- [ ] No unmeasured MTTR, accuracy, customer-impact, or causal claims appear.
- [ ] All Devpost fields and links are checked before final submission.

**Submission deadline recorded in the project plan:** 22 December 2026, 12:00 PM Pacific Time. Verify the official event page before submitting.
