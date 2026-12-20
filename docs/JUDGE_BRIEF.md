# TraceBack Context Engine — Judge Brief

**From fragmented Jira context to evidence-backed incident investigation.**

## The problem

A Jira incident rarely contains the full investigation story. Related work, change history and delivery context are spread across records. Engineers can easily mistake temporal proximity for causation, overlook missing evidence, or spend time manually assembling context.

## What TraceBack does

TraceBack brings the context available to the signed-in user into the Jira issue view:

1. **Collects evidence:** current Jira issue, explicit linked Jira work and bounded change history.
2. **Builds a timeline:** orders available events without assuming that issue creation equals symptom onset.
3. **Finds related work:** ranks Jira candidates using explainable text, label/component and recency factors. A match is a lead, not a root-cause probability.
4. **Shows uncertainty:** distinguishes available, empty, partial and unavailable sources; makes missing evidence visible.
5. **Suggests falsifiable next checks:** gives engineers concrete verification steps rather than asserting a diagnosis.
6. **Preserves a receipt:** fingerprints a normalized evidence snapshot and supports offline consistency verification. The unkeyed SHA-256 receipt is not a signature or proof of source authenticity.

## Why it is different

- **Evidence before conclusion:** every lead is tied to observable records and caveats.
- **Correlation is not causation:** linked issues and nearby timestamps are not presented as causal proof.
- **Permission-aware reads:** Jira and Teamwork Graph reads execute as the invoking user; the app does not intentionally elevate access.
- **Explainable relevance:** related-work factors are shown instead of opaque AI confidence.
- **Graceful gaps:** missing or empty Graph context is surfaced rather than fabricated.
- **Read-only by design:** no issue edits, deployments, rollbacks or production mutation actions are part of the investigation.

## What judges can inspect now

The isolated DEV site currently displays a populated panel for synthetic issue **TBTI-1**. The observed panel showed 3 timeline events, 2 next checks, 2 related Jira items and 0 returned Teamwork Graph records. Treat the issue and related fixtures as synthetic test data.

Automated validation on the application candidate reported 4,376 passing tests and 20 synthetic benchmark scenarios (17 TP, 0 FP, 0 FN, 0 priority mismatches); the mainline snapshot later passed 4,385 tests. These are regression results on synthetic fixtures, not real-world root-cause accuracy or measured MTTR improvement.

## Acceptance boundaries

The following are **not yet verified**: real downloaded-panel-file CLI round-trip; live Rovo agent discovery/invocation; external MCP OAuth, discovery and invocation; two-user live permission isolation; genuine external Teamwork Graph deployment/PR/goal records; public judge installation URL; public demo video.

The app's Staging MCP exposure is enabled, but enabling exposure alone is not an MCP invocation. Rovo and MCP bonus eligibility must not be claimed without live runtime evidence. Primary category recommendation: **Apps for Software Teams**.

## Suggested judge walkthrough

1. Open synthetic Jira issue TBTI-1 and keep the synthetic-data disclaimer visible.
2. Review the issue summary, timeline and explicit related Jira issue.
3. Inspect related-work factor explanations; note that ranking is not causal confidence.
4. Review the empty Graph state and next-check suggestions.
5. Explain the evidence receipt and its integrity limitations.
6. Close with the principle: **TraceBack shows what is known, what is missing, and what to verify next.**

See [the timed demo script](DEMO_SCRIPT.md) for narration and recording instructions. Do not show private account identifiers or claim unverified integrations.
