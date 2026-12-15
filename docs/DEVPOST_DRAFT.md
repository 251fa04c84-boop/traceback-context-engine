# TraceBack Context Engine — Devpost submission draft

> **Draft only — not submitted.** Replace every placeholder only after the final candidate has passed live acceptance. Do not claim a feature because it exists in the manifest or passes a mock test.

## Project title
TraceBack Context Engine

## Tagline
From fragmented Jira context to evidence-backed incident investigation.

## Short description
TraceBack is a read-only Atlassian Forge app that brings Jira issue context, related Jira work, change history and linked Teamwork Graph delivery evidence into one investigation view. It explains what is observed, what is missing and what to verify next—without treating a relationship or timestamp as proof of root cause.

## The problem
An incident recorded in Jira rarely contains the full investigation context. Related work, change history, deployments, pull requests and organizational goals are spread across records and tools. Engineers must reconstruct those connections manually, while missing permissions and incomplete integrations can make an empty result misleading.

## The solution
TraceBack adds an Investigate panel to the Jira issue view. It reads the active issue as the signed-in user, retrieves bounded Jira history and related work, and queries Atlassian Teamwork Graph for linked goals, external deployments and pull requests when available. It labels each source as available, empty, partial or unavailable, links observations to original records, and suggests explainable next checks with falsifiers.

The app is read-only. It does not edit Jira issues, trigger deployments, roll back services or change feature flags. It does not invent telemetry, logs, traces or delivery records. Correlation is not presented as causation.

## Main features
- Evidence-state-aware Jira issue and linked-work view.
- Bounded changelog and cross-source chronology.
- Explainable related-past-work ranking.
- Teamwork Graph evidence for goals, deployments and pull requests.
- Normalized SHA-256 evidence snapshot receipt and offline verifier.
- Deterministic investigation leads with rationale, next checks and falsifiers.
- Candidate Rovo agent, reusable investigation skill and `rovo:mcp` action surface.

## Technology
Atlassian Forge, Jira REST APIs invoked as the current user, Atlassian Teamwork Graph GraphQL, Node.js 24, React-based Forge UI, bounded pagination/timeouts, deterministic evidence normalization and offline receipt verification.

## What is verified today
- Exact application/test head: `f6e03d6539a85b533163563250043f1eeba6dd31`.
- Automated suite: **4,354 passed, 0 failed, 0 skipped**.
- Jira resolver handler and Rovo action: same-input canonical evidence snapshot and SHA-256 digest parity regression passed.
- Synthetic incident regression, syntax checks, frontend build/lint and Forge CLI validation passed.
- Exact-head CI: [run #49465988830](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/49465988830). The workflow is **not green for release**: dependency-contract guard rejects `glob@14.0.6` against Forge Manifest's declared `^13.0.0`, and npm audit reports six moderate findings.

## What is not yet verified
- Live Jira panel rendering on the developer site.
- Real Teamwork Graph deployment/pull-request evidence and administrator consent.
- Live Rovo agent discovery/action invocation.
- Live MCP exposure and external client invocation.
- Two-user permission isolation.
- Held-out real-incident evaluation.
- Judge installation link and public demo.

Do not claim bonus prize acceptance for Rovo, MCP or Teamwork Graph until the relevant runtime checks pass.

## Category
Apps for Software Teams.

## Bonus categories
Candidates only; select only those whose live acceptance evidence is complete at submission time:
- Best Agents — Rovo.
- Best app with Atlassian MCP.
- Best apps with Teamwork Graph integration.

## Links to fill before submission
- Public source branch: https://github.com/251fa04c84-boop/traceback-context-engine/tree/submission/codegeist-app-2026-12-15
- Judge installation link: **NOT AVAILABLE**
- Public YouTube demo (under five minutes): **NOT AVAILABLE**
- Live acceptance evidence: **PENDING**

## Demo plan
1. Open a real Jira incident and show the Investigate panel.
2. Show linked Jira work and bounded change history.
3. Show real Teamwork Graph records or explicitly empty/partial/unavailable states.
4. Explain evidence completeness and a falsifiable next check.
5. Verify an exported receipt offline.
6. Show Rovo and MCP only if their live invocations have passed.

## Entrant checks before submitting
- Confirm eligibility, conflict-of-interest answers and ownership/sole-rights requirements under the official rules.
- Review third-party licenses and choose a project license.
- Complete the live installation and acceptance plan.
- Publish the public YouTube video under five minutes.
- Test the official judge installation link with a clean account.
- Complete and submit the Devpost form yourself; this document is only draft copy.
