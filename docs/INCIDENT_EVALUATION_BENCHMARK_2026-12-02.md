# Incident investigation evaluation benchmark — v1.0.0

**Purpose:** Add a repeatable, labelled regression benchmark for investigation-lead selection and prioritization.

## Run

```sh
npm test
npm run evaluate:incidents
```

The versioned dataset is `test/fixtures/incident-evaluation.v1.json`. The test suite checks exact expected lead identities and priority labels, verifies that emitted leads include a rationale, next verification step and falsifier, and checks the non-causal boundary for deployment and pull-request leads.

## What v1 covers

18 synthetic cases: recent and stale failed production deployments; recent failed non-production deployment; recent and old successful production deployments; stale and recently updated open pull requests plus recent/stale merged pull requests; Jira issue reopening; priority escalation; empty and unavailable Teamwork Graph states; archived goals; unresolved and terminal related Jira issues; and unknown deployment timestamps.

## Current product-quality improvement

The benchmark exposed a ranking weakness: previously every failed linked deployment received medium/high priority regardless of age, and every open pull request received medium priority regardless of how stale it was. The candidate now decays stale failed-deployment leads to low priority when the source timestamp is more than 24 hours from issue creation, and stale open pull requests to low priority when their last update is more than seven days away. Unknown timestamps are never described as recent. A failed production deployment retains high priority based on its observed failed production state, but the rationale explicitly states that its timing is unknown; a failed non-production deployment with unknown timing remains medium.

These thresholds are transparent heuristics, not calibrated probabilities. They should be tuned against labelled incidents with engineers before being represented as operationally validated.

## Metric interpretation and limits

Precision, recall and F1 are computed from exact expected lead identities in this small synthetic regression set. A perfect result means the implementation matches its own explicit fixture labels; it does **not** demonstrate real-world accuracy, causal correctness, lower MTTR, customer impact, or superiority over competitors. The fixtures are hand-authored and must be expanded with independently labelled, privacy-safe incident cases before any external performance claim.

The dataset deliberately uses reserved `example.test` source URLs and synthetic issue identifiers. It contains no customer data and does not simulate Atlassian permission enforcement or live Teamwork Graph behavior.
