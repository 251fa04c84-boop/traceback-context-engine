# 100K+ test reliability program

**Status:** Engineering target and execution plan. This document does not claim that 100,000 tests have already run.

## Objective

Build confidence that TraceBack Context Engine behaves correctly under large, varied, reproducible workloads. The target is at least **100,000 meaningful test-case executions** across deterministic unit tests, generated/property-style cases, contract tests, security/authorization tests, fault injection, and concurrency tests.

A raw test count is not a quality metric by itself. Repeating the same assertion 100,000 times does not establish broad coverage. Every generated case must vary a meaningful input or state transition, carry a reproducible seed/case identifier, and assert an invariant.

## Test layers and acceptance targets

| Layer | Target | What it proves |
|---|---:|---|
| Existing deterministic unit/regression suite | Preserve all current tests | Known behavior and previously fixed defects |
| Domain generated cases | 30,000+ | Evidence normalization, ranking boundaries, timestamps, malformed/missing fields |
| API/contract cases | 15,000+ | Request validation, response schemas, pagination, upstream shape variation |
| Tenant and authorization cases | 20,000+ | Tenant isolation, current-user boundaries, cross-user data denial |
| Fault-injection cases | 15,000+ | 403/404/429/5xx, timeout, malformed payload, partial data, retries and cancellation |
| Concurrency/state-machine cases | 10,000+ | Duplicate actions, idempotency, lease expiry, race conditions, retry/reconciliation |
| End-to-end scenario cases | 10,000+ | Jira-to-evidence investigation flows and user-visible status correctness |
| **Total target** | **100,000+** | Broad, varied execution set |

These are cumulative execution targets, not a claim that every layer needs 100,000 unique source test files. Generated cases count only when they explore distinct input/state combinations and assert meaningful properties.

## Non-negotiable invariants

1. **Tenant isolation:** no tenant A input, cache key, evidence record, or authorization context can disclose tenant B data.
2. **User authorization:** evidence is retrieved only under the invoking user's permissions; never silently fall back to app-level access to bypass denial.
3. **Evidence integrity:** facts, explicit links, temporal correlations, hypotheses, and unknown/unavailable/partial states remain distinguishable.
4. **No causal overclaim:** temporal proximity or a relationship edge alone never proves root cause. Ranking scores are ordering heuristics, not probabilities.
5. **Failure transparency:** permission denial, rate limiting, timeout, malformed upstream data, empty results, and partial results remain distinct.
6. **Determinism:** the same input and seed produce the same generated case and result.
7. **Idempotency:** duplicate action delivery does not create duplicate side effects or corrupt state.
8. **Data minimization:** errors and logs do not disclose secrets, tokens, or unrelated tenant/user data.

## Test generation rules

- Use seeded generators with recorded seed, case number, and minimized failing input.
- Generate boundary values: absent/null/empty, invalid timestamps, extreme lengths, Unicode, duplicate identifiers, reordered arrays, unknown enum values, and malformed nested objects.
- Generate graph shapes: cycles, disconnected nodes, duplicate edges, high fan-out, missing identifiers, truncated pages, and mixed entity types.
- Generate authorization matrices: tenant × user × permission × resource owner × operation.
- Generate event schedules for concurrency: duplicate delivery, reordered delivery, retry after timeout, lease expiry, cancellation, and process interruption.
- Use metamorphic properties where exact outputs are difficult to enumerate (e.g. adding an unrelated evidence node must not change an existing node's authorization; reordering equivalent input collections must not change normalized output).
- Every discovered bug becomes a small deterministic regression test before changing the generator.

## CI and execution strategy

### Pull request gate (fast and deterministic)
- Run the full existing regression suite.
- Run syntax and frontend bundle checks.
- Run focused generated cases for changed domains.
- Validate dependency lockfile and report audit results.
- Fail on any invariant violation, flaky test, or unexplained skip.

### Main-branch gate
- Run all deterministic tests and a larger seeded generated-case batch.
- Split independent test files into reproducible shards; publish per-shard counts and durations.
- Preserve failing seed/case data as CI artifacts or logs.
- Run static analysis and dependency checks.

### Nightly / scheduled stress lane
- Execute the full 100K+ generated workload, with fixed baseline seeds plus rotating seeds.
- Run concurrency and fault-injection suites separately from deterministic PR checks.
- Repeat selected schedules to detect nondeterminism.
- Track runtime, memory, failure rate, flaky rate, and test-case throughput.
- Keep external Atlassian calls mocked in routine CI; live integration tests must use a dedicated test tenant and explicit authorization.

Do not inflate the PR gate until CI runtime and runner capacity are measured. A 100K nightly suite is preferable to making every small PR wait excessively.

## Release acceptance thresholds

- 100,000+ meaningful case executions completed and reported for the release candidate.
- Zero invariant violations and zero unexplained test failures.
- Zero silently skipped tests in required lanes.
- Every generated failure is reproducible from its seed/case identifier.
- No known high/critical dependency advisory left without an explicit, reviewed risk decision; npm audit output is not itself proof of exploitability or safety.
- Authorization isolation has real two-user, two-tenant acceptance evidence, not mocks alone.
- Live Forge/Rovo/Teamwork Graph behavior is separately marked deployed and runtime-accepted only after the dedicated test-site checks succeed.
- Report test counts by layer, unique generated inputs, seeds, duration, flake rate, and coverage deltas. Do not report a single headline number without this breakdown.

## Current baseline and honest status

The security candidate PR #39 recorded an exact-head CI result of **4,164 passed, 0 failed, 0 skipped**. This is a useful baseline, not 100K validation. The current package test command is `node --test`; the workflow runs npm install, dependency audit reporting, tests, syntax checks, frontend compilation, and conditional Forge CLI checks.

The current CI workflow does not yet implement the full layered 100K workload described above. This document is a program definition only. No new tests, generated cases, performance measurements, or 100K run are claimed by this change.

## Implementation sequence

1. Inventory existing test files and map them to the invariants/layers above.
2. Add a seeded, dependency-free generated-case harness using Node's built-in test runner where practical.
3. Add tenant/user authorization matrix tests and cross-tenant negative assertions.
4. Add graph/evidence property tests and malformed-input/fault-injection suites.
5. Add concurrency/state-machine schedule generation for execution and idempotency paths.
6. Add CI sharding and a nightly stress workflow after measuring runner budget and duration.
7. Publish a machine-readable summary containing seed, cases executed, failures, duration, and suite identity.

## Safety boundaries

- Do not make real Atlassian API calls in mass-generated tests.
- Do not use production tenant data or production credentials.
- Do not add external test dependencies without checking maintenance, license, lockfile, and security impact.
- Do not weaken authorization or validation to make generated tests pass.
- Do not merge, deploy, install/upgrade, or approve new scopes as part of test generation.
