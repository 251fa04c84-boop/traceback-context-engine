# Offline evidence receipt verification

TraceBack's Jira panel and read-only investigation action return an allowlisted normalized evidence snapshot and a SHA-256 receipt. The repository exports a local verifier so a reviewer can check that a receipt matches the snapshot without calling Jira, Teamwork Graph, or any external service.

## Input format

You can pass either a compact snapshot/receipt pair, or the full JSON result returned by the Jira issue-context resolver or read-only Rovo action (which contains the issue fields, `teamworkGraph`, `evidenceTimeline`, and `evidenceReceipt`). The verifier rebuilds the allowlisted snapshot from that full result. Alternatively, save an explicit snapshot/receipt pair in this shape:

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


## Related past work coverage limitation

The current shared investigation result includes a separate Jira-only related-past-work search. Its matches and ranking factors are returned consistently by the panel and Rovo/MCP action, but **they are not included in evidence receipt schema v3**. The receipt fingerprints the normalized issue, linked Jira work, changelog, Teamwork Graph and timeline. Do not imply that the receipt authenticates or fingerprints the related-past-work enrichment.
