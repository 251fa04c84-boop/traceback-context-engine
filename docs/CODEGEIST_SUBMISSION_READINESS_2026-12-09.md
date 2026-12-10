# TraceBack — Codegeist submission readiness plan (9 December 2026)

## Decision summary

**Primary category:** Apps for Software Teams.  
**Positioning:** From fragmented Jira context to evidence-backed incident investigation.  
**Submission status:** Not ready to submit until the accepted candidate has a judge-usable installation path, a real under-five-minute public demo, and verified setup instructions.  
**Safety status:** No production deployment, tenant installation, scope grant, registration, upgrade, or merge is authorized by this plan.

This is a planning and evidence-control document. It does not claim live Jira, Teamwork Graph, Rovo, MCP, two-user permission isolation, customer impact, or real-world root-cause accuracy.

## Official competition requirements

The official Codegeist 2026 rules set the submission deadline at **22 December 2026, 12:00 PM Pacific Time**. The required submission includes:
- A working Forge project that reasonably fits the selected category and integrates at least one Atlassian product/capability.
- A public YouTube demonstration video under five minutes, showing the project functioning on the device for which it was built.
- A judge-accessible installation link and complete configuration/testing instructions.
- A project description, technology explanation, category selection, and any bonus-prize write-up.

The five equally weighted judging criteria are technological implementation, design, potential impact, innovation/idea, and presentation. See the [official rules](https://codegeist2026.devpost.com/rules) and [official event page](https://codegeist2026.devpost.com/).

## Product thesis and differentiation

**Target user:** software engineers and incident responders working in Jira who need to assemble context before they can test an incident hypothesis.

**Problem:** an incident issue is not the whole investigation. Related Jira work, change history, delivery records, and goals can be fragmented, permission-filtered, incomplete, or unavailable.

**Core promise:** TraceBack assembles the evidence visible to the signed-in user into one source-linked investigation view, makes coverage gaps explicit, and proposes falsifiable next checks without declaring causation from proximity or timestamps.

**Differentiators to demonstrate, not merely claim:**
1. User-scoped, read-only evidence retrieval.
2. Explicit available / empty / partial / unavailable states.
3. Timeline anchored to Jira issue creation, with bounded-history disclosures.
4. Deterministic related-work factors and non-causal investigation leads.
5. A portable evidence receipt with an offline consistency verifier and a clear unkeyed-hash limitation.
6. Sample mode visibly separated from real tenant data.

## Evidence status at this planning revision

| Area | Current evidence | Submission claim allowed now |
|---|---|---|
| Custom UI source and bundling | Implemented on PR #65; exact-head CI run #1531 passed | Built and automated checks passed |
| Jira issue, changelog, related work | Unit/mocked tests and code wiring; live tenant not accepted | Implemented; live behavior pending |
| Teamwork Graph goals, deployments, pull requests | Code wiring and synthetic fixtures; org-admin consent and genuine linked records unverified | Integration implemented; live access pending |
| Rovo agent and skill | Manifest/source and automated checks are not runtime proof | Do not claim live Rovo operation or select bonus yet |
| Atlassian MCP | Declaration/source is not a real client invocation | Do not claim live MCP operation or select bonus yet |
| Two-user authorization isolation | Automated tests only; no live two-account comparison | Do not claim independently verified isolation |
| Evidence receipt | Offline consistency and tamper-rejection tests | State exactly that it is an unkeyed consistency check, not a signature |
| User impact | No measured investigation-time or MTTR study | Do not claim time savings or measured impact |
| Live app UI | No accepted current-candidate browser evidence | Do not use a sample screenshot as live-product evidence |

## Judge-oriented work plan

### Gate 1 — Candidate integrity and technical quality

- Keep the exact source commit and exact successful CI run associated with every candidate build.
- Preserve the current read-only/asUser model and existing manifest scopes.
- Review the documented dependency override compatibility risk and React peer warning; do not hide them or make blind version changes.
- Keep CI validation-only. Never dispatch deployment workflows as a shortcut to a green status.
- Re-run tests only after a source/dependency change or when validating the exact candidate snapshot.

**Evidence:** commit SHA, exact-head CI link, test summary, manifest/source validation, dependency audit and known-risk note.

### Gate 2 — Authorized non-production acceptance

Before any deployment or install:
- The entrant must identify a separate isolated non-production developer/test site.
- The entrant must explicitly authorize the specific staging action.
- The site administrator must review the requested read-only scopes; no `--confirm-scopes`.
- Never use a site flagged as production. A received invitation or account-access notification alone is not proof that a site is isolated or safe.

Acceptance checks:
- Open the panel from a real Jira issue in Jira's supported issue view.
- Verify issue fields, issue links, changelog coverage and related-work links against Jira.
- Verify Teamwork Graph categories only when genuine source records exist; report empty, partial and unavailable states accurately.
- Test the same issue with two users who have intentionally different permissions.
- Test Rovo discovery/action and MCP client visibility/invocation separately before making claims or selecting those bonus categories.
- Verify evidence export against the exact live investigation export.
- Capture desktop browser evidence; include Android only if it is part of the demonstrated target experience and can be tested reliably.

### Gate 3 — User value evidence

Run a small, honest task-based test with incident responders or software engineers if participants are available:
- Give participants a Jira incident and ask them to assemble linked context and propose next checks with and without TraceBack.
- Record task completion, observed friction, missing evidence, and participant feedback.
- Do not infer MTTR reduction from a small usability test. Report sample size and method; use no invented testimonials or customer metrics.

### Gate 4 — Demo and Devpost package

Produce the final video only from the exact accepted build:
- Keep the video between approximately 4:20 and 4:45, under the strict five-minute limit.
- Show the actual Jira issue panel, source links, real history, evidence coverage, next-check falsifier, and receipt verification.
- Narrate one concrete incident investigation from issue to evidence to next verification step.
- If Graph, Rovo, or MCP is not live-verified, disclose or omit it rather than showing fixtures as live.
- Publish publicly on YouTube, add accurate captions, and avoid third-party trademarks or unlicensed material.
- Generate and test the official Forge judge installation link and write setup instructions from a clean judge account/environment.
- Complete every Devpost field before the deadline; do not treat a draft or saved form as submitted.

## Bonus-prize strategy

Primary category remains **Apps for Software Teams**.

Do not select a bonus prize based on source code or manifest declarations alone:
- **Best apps with Teamwork Graph integration:** strongest strategic fit, but only after genuine linked Graph records, admin consent, and permission-filtered behavior are demonstrated.
- **Best Agents (Rovo):** only after agent discovery, skill availability, and a successful live action invocation are recorded.
- **Best app with Atlassian MCP:** only after the MCP tool is visible and invoked from an actual supported client.

If only one bonus can be evidenced well, prefer the one with the clearest end-to-end proof rather than spreading the demo across three unverified claims.

## Risks and mitigations

| Risk | Why it matters | Mitigation |
|---|---|---|
| No authorized staging site | Prevents real-product acceptance and judge-ready install | Obtain explicit non-production confirmation and authorization; otherwise do not deploy |
| Graph consent/provider/data unavailable | Graph bonus and delivery evidence cannot be honestly demonstrated | Treat Graph as unavailable/partial; do not fabricate records |
| Judge install/configuration friction | Rules require judges to install and test the project | Test the share link and setup instructions from a clean authorized account |
| Dependency override compatibility | Passing tests do not prove compatibility with all Forge runtime paths | Keep risk documented; run a focused compatibility review before dependency changes |
| React peer-range warning | Could hide runtime incompatibility | Keep visible and test actual supported Forge UI behavior |
| Demo overclaims | Damages credibility and can mislead judges | Narrate only evidence visible in the accepted build; separate facts, hypotheses, and unknowns |
| Deadline compression | Video, install link, and Devpost are required deliverables | Prioritize acceptance and judge access before optional feature work |

## Immediate priority order

1. Obtain explicit confirmation of a safe isolated non-production site and staging authorization.
2. Complete exact-candidate staging acceptance and record source-linked evidence.
3. Complete two-user permission checks and genuine Teamwork Graph verification.
4. Verify judge installation link and clean setup instructions.
5. Record, caption, and publish the under-five-minute demo.
6. Complete Devpost description, category, technical explanation, and any bonus write-up supported by evidence.
7. Final submission review against the official rules before 22 December 2026, 12:00 PM Pacific Time.

## Current repository relationship

This plan is maintained on a separate documentation branch based on PR #65 head `91b3a8a86cad6cf9cb759ec32627aa296151494b`. It does not alter runtime code, manifest scopes, dependencies, or any Atlassian tenant. Keep it draft until the submission plan is reviewed.

## Dependency compatibility review (9 December 2026)

A lockfile-level review was completed against PR #65's candidate branch; this is static metadata analysis, not a Forge runtime compatibility certification.

- **Node engine alignment:** the app declares Node `>=24`; the locked top-level `glob@14.0.6` declares Node `18 || 20 || >=22`, and `minimatch@11.0.10` declares Node `20 || >=22`. Those engine ranges include Node 24, so the specific Node-engine concern is not a blocker for the declared Node 24 runtime.
- **Override blast radius:** the lockfile contains one resolved `glob@14.0.6`, one `minimatch@11.0.10`, and one `prosemirror-view@1.42.9` entry; no nested alternate versions of these packages were found. This confirms the overrides are taking effect in the current lockfile, but does not prove every transitive consumer is behaviorally compatible with the forced major versions. Keep this as a targeted regression risk, not a confirmed defect.
- **React peer metadata:** the lockfile resolves React `18.3.1`. Of 203 packages declaring a React peer range, two legacy packages advertise React-16-only ranges: `@atlaskit/analytics-next-stable-react-context@1.0.1` (`^16.8.0`) and nested `react-scrolllock@5.0.1` (`^16.3.0`). Several others use broad ranges that include React 18. This explains why a peer warning may appear, but lockfile metadata alone does not establish that either legacy package is loaded by the app or causes a runtime failure. Do not suppress the warning or force-upgrade React on this evidence alone.
- **Current evidence:** the exact PR #65 head's automated CI passed, including dependency checks, tests, Custom UI build, and Forge manifest/source validation. That is useful regression evidence, not a substitute for testing the UI in an authorized Forge site.

**Decision:** no dependency or lockfile change is justified by this review. Retain the existing versions and overrides for now. If staging becomes authorized, specifically exercise the Custom UI render path and the Forge resolver path, then revisit only a reproducible failure or a confirmed Forge compatibility requirement.
