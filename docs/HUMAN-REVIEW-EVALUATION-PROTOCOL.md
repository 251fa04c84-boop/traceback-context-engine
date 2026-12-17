# Blinded human-review evaluation and aggregate-report contract

**Status:** Protocol and executable validator only. No human evaluation is claimed or fabricated.

## Required study controls

- Recruit at least two independent reviewers and one separate adjudicator. Obtain and record informed consent before any review; do not put names, email addresses, or account identifiers in the aggregate file.
- A non-reviewer custodian assigns opaque arms A/B and keeps the model-to-arm mapping sealed until review and adjudication are complete.
- Freeze the case set, evidence snapshots, labels, and rubric before reviews. Randomize A/B presentation order with a recorded seed.
- Each reviewer independently scores both arms for every case using: supported, partially_supported, unsupported, insufficient_evidence, or unsafe.
- Each substantive judgment cites exact character spans in the frozen evidence snapshot and includes one or more reason codes. Do not show model/provider identity, scores, or the other reviewer's judgment.
- Disagreements require adjudication by the separate adjudicator. Keep reference labels sealed until adjudication is complete.
- Use only sanitized synthetic or consented data. Store the completed report locally in a restricted location; do not commit case text or participant records to Git.

## Aggregate JSON shape

The validator expects schemaVersion: 1, study, reviewers, adjudicator, and cases. Each case contains caseId, evidenceSources (sourceId, text), referenceLabels keyed by A/B, two reviews per arm, and adjudications when the two labels disagree. Each review has reviewerId, arm, label, reasonCodes, and evidenceSpans (sourceId, zero-based inclusive start, exclusive end). Study must attest to obtained consent, blinded arm identity, a non-reviewer mapping custodian, sealed mapping/reference labels, and randomized presentation order.

Example command after a real report has been collected:

    node scripts/validate-human-review-aggregate.js ./restricted/human-review-aggregate.json

Exit codes: 0 valid; 1 schema/protocol violations; 2 missing argument or unreadable/invalid JSON. Output contains aggregate counts, exact-match accuracy by arm, raw inter-reviewer agreement, and Cohen's kappa; it does not print reviewer notes or evidence text.

A valid JSON file is not proof that consent, blinding, or independence actually occurred. The validator checks declared audit fields; the study owner must retain consent records and the sealed mapping securely and verify the process independently.
