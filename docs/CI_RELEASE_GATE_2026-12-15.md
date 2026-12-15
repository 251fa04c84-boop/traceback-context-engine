# Exact CI release-gate record — 15 December 2026

## Candidate and workflow

- Repository: `251fa04c84-boop/traceback-context-engine`
- Candidate branch: `integration/receipt-validation-and-recall-2026-12-14`
- Candidate commit checked: `00959182e79ee6f9a018f1bbf0510df0ba9c6032`
- Exact-head CI run: [49467981054](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/49467981054)
- Result: **failed**. This is not a release-ready or deployable candidate.

## Job results

The single `unit-tests` job completed with failure. The following steps passed:

1. Required committed-lockfile installation.
2. Complete locked dependency-tree inspection.
3. ProseMirror dependency-tree validation.
4. Audit report generation (reporting only; it does not satisfy the release audit gate).
5. `npm test`.
6. Labelled incident regression evaluation.
7. Syntax lint.
8. Frontend lint/build.
9. Forge manifest and source validation.

The two mandatory release gates failed:

- **Dependency contract:** root override `glob@14.0.6` is outside `@forge/manifest@13.9.1`'s declared `glob@^13.0.0` range.
- **Dependency audit:** `npm audit --audit-level=moderate` still fails on the existing moderate findings in the Cheerio / `cheerio-select` / `css-select` / `css-what` dependency chain.

## Lockfile facts checked at this candidate

- `@forge/manifest@13.9.1` declares `glob@^13.0.0`.
- The committed root override pins `glob@14.0.6`.
- `cheerio-select@2.1.0` declares `css-select@^5.1.0` and `css-what@^6.1.0`.
- The lockfile resolves `css-select@5.2.2` and `css-what@6.2.2`.

These package contracts do not justify forcing `glob@14` or `css-what@8` through the currently published consumer ranges. A prerelease Forge manifest is not an acceptable stable release fix.

## Safe disposition

- Keep the dependency-contract guard and moderate-severity audit gate fail-closed.
- Do not suppress advisories, accept unsupported cross-major overrides, force a prerelease, or weaken CI.
- Do not modify package manifests or the lockfile until a published, stable, semver-compatible upstream chain is verified and the full exact-head suite passes.
- Keep PR #84 draft and undeployed. Do not merge or deploy based on passing unit tests alone.
- Static source and automated tests do not establish live Jira panel rendering, Rovo/MCP invocation, real two-user isolation, or held-out real-incident accuracy.

## Scope and safety

This record documents validation only. No dependency was changed, no CI gate was bypassed, no PR was merged, no Forge installation/deployment/registration was performed, and no tenant data or manifest scopes were changed.

## Subsequent exact-head recheck — 15 December 2026

- Candidate head: `f06f917d026fdfcca763369eb4155796dc9711e8`.
- Exact-head workflow: [#49475492693](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/49475492693).
- Result: **failed; not release-ready**.
- Passed: committed-lockfile installation, dependency-tree inspection, ProseMirror validation, audit report generation, `npm test`, labelled incident regression evaluation, syntax lint, frontend lint/build, and Forge CLI manifest/source lint (Forge CLI reported no issues).
- Failed: the explicit dependency contract guard rejects `glob@14.0.6` because `@forge/manifest@13.9.1` declares `glob@^13.0.0`; the mandatory npm audit gate reports 6 moderate, 0 high, and 0 critical advisories.
- This run does not show a Rovo/MCP live runtime acceptance. Existing Rovo action, MCP manifest, shared-result parity, and offline permission-isolation tests are automated contract evidence only.
- No dependency, manifest, scope, tenant, deployment, or PR integration change was made during this recheck. Keep PR #84 draft and fail-closed.


## Latest exact-head recheck — 15 December 2026, 06:05 UTC

- Candidate branch: `integration/receipt-validation-and-recall-2026-12-14`.
- Exact candidate head: `e074076900e9b0d850eb30aed6ec2073a982a7a1`.
- Exact-head workflow: [#49476344632](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/49476344632).
- Result: **failed; not release-ready**.
- Passed: committed-lockfile install; complete dependency-tree inspection; ProseMirror validation; audit report generation; `npm test`; labelled incident regression evaluation; syntax lint; frontend lint/build; Forge CLI manifest/source validation.
- Failed: dependency contract check (`glob@14.0.6` violates `@forge/manifest@13.9.1`'s `^13.0.0` declaration) and mandatory npm audit gate (**6 moderate, 0 high, 0 critical**).
- The audit log names three `css-what` advisories: GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942, and GHSA-9j36-46c5-8qff. The locked dependency is `css-what@6.2.2`; patched `8.1.0` is outside the published `cheerio-select@2.1.0` / `css-select@5.2.2` dependency ranges.
- The build test confirms Cheerio/`css-what` are absent from the Custom UI bundle. This is useful runtime-boundary evidence, but it does not satisfy npm audit or justify suppressing the advisories.
- No dependency or lockfile edit, gate bypass, PR merge, Forge deployment/installation/registration, manifest/scope change, or tenant mutation occurred.
- Disposition: retain the fail-closed release gate and keep PR #84 draft/unmerged. A supported stable upstream dependency chain and a regenerated lockfile are still required before another release attempt.
