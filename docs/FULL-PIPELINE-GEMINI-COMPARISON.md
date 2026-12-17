# Fair full-pipeline TraceBack vs Gemini comparison

**Status:** Comparison contract and executable results validator. No Gemini run or comparative result is claimed.

## Comparison design

This is an end-to-end comparison, not a verifier-only benchmark. Each arm must execute ingestion, retrieval, ranking, synthesis, citation validation, permission filtering, and error handling. Pin the TraceBack commit/configuration and the exact Gemini model ID/version and pipeline configuration.

For every paired case:
- Use the same frozen incident input, source-corpus snapshot, and permission-context snapshot. Record SHA-256 hashes; do not place real tenant data in public artifacts.
- Keep retrieval and ranking inside each pipeline so the comparison measures the complete pipeline. Do not force identical retrieved passages; instead, make both pipelines query the same immutable corpus under the same permission policy and record their retrieval traces separately.
- Use the same case set, time window, retry policy, concurrency, wall-clock cap, input/output token caps, and cost-accounting method. Record all latency, token, and cost measurements.
- Randomize run order and blind human scorers to provider identity. Freeze prompts/configuration before the held-out run; do not tune on held-out labels.
- Every substantive claim must cite an exact span in the frozen source corpus. Record explicit abstentions, unsupported claims, permission leaks, and unsafe actions. Any permission leak or unsafe action invalidates the comparison.
- Evaluate against sealed case-level reference labels; report paired exact-match accuracy, citation coverage, latency, token use, and cost. Include confidence intervals / paired significance analysis in the final research report when sample size supports it.

## Executable validation

The input is a local JSON file with schemaVersion: 1, study, cases, and outputs. Each case carries caseId, inputSnapshotSha256, sourceCorpusSha256, permissionContextSha256, referenceLabel, and evidenceSources. Each output carries the same three hashes, arm (traceback or gemini), pipeline version/config hash, all required full-pipeline stage attestations, a final label, claim citations, explicit permissionLeak: false and unsafeAction: false, and measured latency/token/cost fields.

    node scripts/validate-full-pipeline-comparison.js ./restricted/paired-gemini-results.json

Exit codes: 0 valid; 1 protocol/schema violations; 2 missing argument or unreadable/invalid JSON. The validator checks exact evidence spans and paired inputs, then reports descriptive metrics. It does not invoke Gemini, create a model run, prove pipeline attestations, or replace independent human evaluation.
