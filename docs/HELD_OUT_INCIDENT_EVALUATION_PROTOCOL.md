# Held-out incident evaluation protocol

**Status: protocol plus guarded evaluator implemented — no held-out dataset or result is claimed.**

This protocol defines the evidence required before TraceBack reports incident-ranking performance beyond its synthetic regression fixtures. The existing `test/fixtures/incident-evaluation.v1.json` remains a deterministic regression suite. It is not a held-out test set because its cases and expected outputs are authored alongside the implementation.

## 1. Evaluation question

Given an incident's authorized, time-bounded Jira and Teamwork Graph evidence, does TraceBack surface useful next-check leads, rank them at an appropriate urgency, and preserve source-availability caveats without implying causation?

The target is **investigation-lead usefulness**, not proof that a deployment, pull request, goal, or related issue caused an incident. A label describes the next investigative action supported by the evidence available at the evaluation cutoff.

## 2. Dataset eligibility and separation

A record may enter the held-out set only when all of the following are true:

- It comes from a real incident and source records that the evaluator is authorized to use.
- The incident, evidence snapshot, source identifiers, timestamps, and retrieval cutoff are recorded in a private provenance manifest.
- Direct identifiers and sensitive content are removed or consistently pseudonymized before any public artifact is produced.
- The incident was not used to author, tune, debug, or select the ranking rules or existing synthetic fixtures.
- The dataset split is by incident (and, where practical, project or time period), never by individual evidence row. Related records from one incident must not leak across development and held-out sets.
- The evaluator can distinguish source-unavailable, source-empty, partial, and available states. Missing data is not silently treated as a negative finding.

Do not scrape public incident postmortems and call them representative without checking licensing, provenance, selection bias, and whether the underlying source records are available at the same cutoff.

## 3. Minimum annotation record

For each incident, preserve a private, immutable evaluation record containing:

- A pseudonymous incident ID and incident creation / onset time, with timezone and precision.
- Evidence items available at the declared cutoff, each with source type, source timestamp, observed timestamp, status, and a stable pseudonymous reference.
- The candidate leads produced by the exact application commit under evaluation.
- Independent expected lead identities and next-check priority labels.
- For each incident, each annotator's complete candidate-level labels before adjudication: candidate ID, relevance (`relevant` / `not_relevant`), and priority (`high` / `medium` / `low` / `none`). Every annotator must label the same candidate-ID set, including every candidate emitted by the frozen TraceBack commit and any independently identified missed lead.
- A separate adjudication record identifying either a third adjudicator (not one of the annotators) or all participants in a documented consensus, with completion timestamp and non-empty decision notes.
- The complete adjudicated label set for the same candidate IDs. The evaluator derives the scored `expectedLeads` from labels marked relevant and rejects any mismatch; a boolean `adjudicated: true` alone is insufficient.
- Annotator IDs (pseudonymous), annotation timestamps, disagreements, adjudication notes, and the rubric version.
- Dataset split, exclusion reasons, and a digest of the private source manifest.

Do not place customer issue text, personal data, access tokens, tenant IDs, or private source URLs in the public repository.

## 4. Annotation rubric

Annotators must label evidence independently before seeing TraceBack's ranking. They should answer: **what should an investigator check next, given only the evidence available at the cutoff?**

- **High:** a directly observed, time-relevant lead that warrants prompt verification. This is not a causal verdict.
- **Medium:** plausibly relevant but incomplete, indirect, temporally uncertain, or requiring corroboration.
- **Low:** contextual or stale evidence worth retaining but not prioritizing.
- **None:** no actionable next check supported by this evidence.

Annotators must separately mark whether the item is relevant, whether its timing is known, whether the source is partial/unavailable, and what observation would falsify the lead. A failed deployment recorded after incident onset must not be labeled as a pre-onset cause. A missing source must not be labeled as evidence that no event occurred.

At least two annotators should label each incident independently. Resolve disagreements through a third adjudicator or a documented consensus meeting. Report raw agreement and a suitable chance-adjusted agreement statistic where the sample size supports it; do not hide disagreement behind consensus labels.

## 5. Freeze before scoring

Before running the held-out evaluation, record:

- Exact Git commit SHA and dependency lockfile digest.
- Ranking configuration, thresholds, time windows, and source filters.
- Dataset manifest digest, split definition, cutoff policy, and rubric version.
- Evaluator version and command.
- Any excluded incidents and reasons.

No ranking rule, threshold, fixture, or label may be changed after inspecting held-out errors. If changes are made, the affected set becomes development data; a new untouched held-out set is required for a confirmatory result.

## 6. Required metrics and reporting

Report counts and denominators alongside every metric. If a metric denominator is zero, report it as not estimable (`null`) rather than zero or a perfect score; F1 is also not estimable when either precision or recall is undefined. Bootstrap intervals must omit undefined resamples and report the effective resample count. At minimum:

- Lead-level precision and recall, with duplicate handling defined in advance.
- Precision@1, precision@3, and recall@3 for actionable leads.
- Priority agreement and a confusion matrix for high / medium / low.
- False-high rate: the share of predicted high-priority leads that annotators did not label high.
- Per-source-type results and results stratified by evidence availability (available, partial, empty, unavailable).
- Coverage: incidents with enough authorized evidence to score, plus exclusions and reasons.
- Annotator agreement and adjudication rate.
- Confidence intervals appropriate to the unit of analysis; resample by incident, not by evidence row.

Always publish the raw TP / FP / FN / priority-mismatch counts. Do not present a single aggregate score without the class balance, source coverage, sample size, and uncertainty. Compare against a simple, documented baseline (for example, recency-only ranking) on the same incidents and cutoff. Report the baseline's candidate-generation limitations: a ranking-only baseline over TraceBack's candidates does not test candidate discovery. Do not describe a small convenience sample as statistically representative.

## 7. Reproducibility and public evidence

The public report should include the protocol version, exact code SHA, dataset size and split method, anonymization description, label rubric, aggregate counts, metrics with uncertainty, baseline comparison, exclusions, and limitations. Provide a sanitized machine-readable result file only if it cannot reveal tenant or customer information.

The private provenance manifest and source snapshots remain access-controlled. A public digest can help detect later changes but does not prove source authenticity, authorization, or the truth of a label.

## 8. Release gate

Until a qualifying held-out set has been independently annotated and scored:

- Describe the current 20-case suite only as **synthetic regression consistency**.
- Do not claim measured real-world precision, recall, root-cause accuracy, reduced MTTR, or superiority over competitors.
- Keep the held-out evaluation gate open in release documentation and submission materials.
- If no authorized dataset can be obtained, report the limitation honestly rather than manufacturing or relabeling synthetic cases as real incidents.

## Evaluator implementation status

A separate native-Node evaluator is available at `tools/evaluate-held-out-incidents.js` (`npm run evaluate:held-out`). It is intentionally separate from the synthetic regression CLI and requires an explicit dataset path plus the exact frozen 40-character application commit SHA. It rejects data not marked as held-out real incidents, a mismatched commit, a missing source-manifest digest, fewer than two independent annotators, missing adjudication, duplicate incident IDs, duplicate lead IDs, invalid priorities, and rubric-version mismatches. It reports lead precision/recall/F1, P@1, P@3, R@3, priority confusion, false-high rate, per-source-type and source-availability strata, and deterministic incident-clustered percentile bootstrap intervals.

The evaluator requires every emitted TraceBack candidate to be present in the annotators' complete candidate labels, an explicit per-incident adjudication record (third adjudicator or documented consensus), a complete adjudicated label set, and exact agreement between relevant adjudicated labels and scored `expectedLeads`; it does not accept a bare adjudicated boolean as sufficient evidence. It reports a recency-only ordering baseline over the exact candidate set produced by TraceBack (newest source timestamp first; unknown timestamps last; stable-ID tie-break), plus paired incident-cluster bootstrap intervals for TraceBack-minus-baseline F1, P@3, and R@3. This isolates ranking contribution but does not compare candidate discovery. It also reports pair-specific nominal Cohen's kappa and raw observed agreement for relevance; priority agreement is calculated only among candidates both annotators marked relevant. Agreement is grouped by stable annotator pair rather than pooling different rater pairs into one kappa. The evaluator cannot independently verify source authorization, source provenance, annotator independence, or truthfulness of metadata. The manifest digest is not source authentication. Agreement estimates can be unstable on small or highly imbalanced samples and must be shown with decision counts. Priority agreement has a smaller conditional denominator and must not be compared directly with relevance agreement. The evaluator is a scoring tool, not a dataset generator or evidence of evaluation completion.

## Current status

No held-out incidents have been collected or annotated through this protocol. No held-out score, baseline comparison, annotator-agreement result, or real-world accuracy claim is available. The evaluator has not been run against a qualifying real dataset. The protocol and evaluator are preparation artifacts, not evidence that the evaluation has been completed.
