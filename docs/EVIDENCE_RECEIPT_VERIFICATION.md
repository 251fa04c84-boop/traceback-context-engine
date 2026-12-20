# Offline evidence receipt verification

TraceBack's Jira panel and read-only investigation action return an allowlisted normalized evidence snapshot and a SHA-256 receipt. The repository exports a local verifier so a reviewer can check that a receipt matches the snapshot without calling Jira, Teamwork Graph, or any external service.

## Input format

You can pass either a compact snapshot/receipt pair, or the full JSON result returned by the Jira issue-context resolver or read-only Rovo/MCP action (which contains the issue fields, `teamworkGraph`, `evidenceTimeline`, `relatedPastWork`, and `evidenceReceipt`). The verifier rebuilds the allowlisted snapshot from that full result. Alternatively, save an explicit snapshot/receipt pair in this shape:

```json
{
  "snapshot": { "...": "the normalized snapshot returned by the investigation" },
  "receipt": { "...": "the corresponding evidenceReceipt" }
}
```

Do not rebuild the snapshot from a summary or edit its fields. Use the full investigation result or exact normalized snapshot corresponding to the receipt.

## Run

With Node.js 24 or a compatible supported Node.js runtime:

```sh
npm ci
npm run verify:receipt < evidence-export.json
```

Exit codes:
- `0`: the receipt matches the supplied snapshot and metadata.
- `1`: the evidence snapshot or receipt does not verify.
- `2`: malformed input or verification could not be completed.

The verifier prints no issue content or evidence fields.

## Security boundary

The verifier checks internal consistency and detects accidental or unsophisticated modification when the receipt is not recomputed. It uses unkeyed SHA-256; anyone able to alter both the snapshot and receipt can calculate new digests. It does **not** authenticate the source system, creator, timestamp, or receipt origin; it is not a digital signature, immutable audit log, proof of source authenticity, or proof of causation. Preserve the original export through a trusted channel if provenance matters.


## Receipt schema compatibility and coverage

Receipt schema v4 uses normalized snapshot schema v3. In addition to the existing Jira issue, linked Jira work, changelog, Teamwork Graph and timeline, it fingerprints the separate Jira-only related-past-work search: result state, reported total, truncation state, returned matches, and the allowlisted text-overlap, shared-label, shared-component and recency ranking factors. Unknown fields are excluded. Match ordering is canonicalized so retrieval order alone does not change the digest. Ranking-factor arrays are sorted before the five-value cap is applied; this prevents input reordering among more than five values from changing which values enter the snapshot.

The verifier retains compatibility with schema-v2 snapshots and schema-v3 receipts. New exports use schema-v3 snapshots and schema-v4 receipts. For a full investigation-result export, include `relatedPastWork` exactly as returned; otherwise the reconstructed snapshot cannot match a v4 receipt. The receipt still provides only unkeyed consistency checking, not source authentication, provenance, or proof of causation. The v4 implementation passed exact-head CI run [#46928459477](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46928459477) on 2 December 2026 (commit `39dbf8fd41088804f5f50692d64d5124ad1c3478`): 4,241 tests passed, 0 failed, 0 skipped. All 18 synthetic incident regression scenarios passed; dependency installation/tree checks, patched ProseMirror validation, syntax lint, frontend bundle lint and Forge CLI 15.1.0 lint passed, with Forge reporting “No issues found.” The synthetic benchmark reported 15 true positives, 0 false positives, 0 false negatives and precision/recall/F1 of 1.0 against fixtures only. The added regression proves ranking-factor arrays are sorted before the five-value cap, preserving digest invariance under reordered inputs. Development deployment detection and deployment steps were skipped. This verifies the implementation and regression suite, not live tenant acceptance or source authenticity.
