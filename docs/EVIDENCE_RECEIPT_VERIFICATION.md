# Offline evidence receipt verification

TraceBack's Jira panel and read-only investigation action return an allowlisted normalized evidence snapshot and a SHA-256 receipt. The repository exports a local verifier so a reviewer can check that a receipt matches the snapshot without calling Jira, Teamwork Graph, or any external service.

## Input format

Save the exact normalized snapshot and its matching receipt in one JSON object:

```json
{
  "snapshot": { "...": "the normalized snapshot returned by the investigation" },
  "receipt": { "...": "the corresponding evidenceReceipt" }
}
```

Do not rebuild the snapshot from a summary or edit its fields. Use the full normalized snapshot corresponding to the receipt.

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
