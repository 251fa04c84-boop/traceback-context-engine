## Current candidate update — 20 December 2026

The 14 December audit findings and CI run below are historical evidence for superseded dependency candidates. The current exact application/test source `ff630a40bcf884c3e1085549ef48298191c4e9d4` passed [CI #50569020298](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50569020298): 4,376 tests passed, zero failures/skips, strict `npm audit --audit-level=moderate` reported **0 vulnerabilities**, dependency-tree checks passed, and Forge CLI lint reported no issues.

The current mainline integration is draft [PR #95](https://github.com/251fa04c84-boop/traceback-context-engine/pull/95), a single-commit snapshot based directly on `main`. The historical six-moderate finding described below is not the current candidate's audit result. This is not an Atlassian Marketplace approval, vulnerability waiver, or guarantee of future dependency safety. Continue to audit the exact lockfile on every release candidate.

---

# Marketplace dependency security triage — 14 December 2026

## Decision summary

**Status: triaged; dependency remediation remains open.** This document records the difference between (a) Atlassian's published Marketplace minimum security requirements and (b) this repository's deliberately stricter release gate. It is not an Atlassian approval, vulnerability waiver, AMS ticket disposition, or claim that the current dependency tree is safe.

## Current repository evidence

On PR #82 head `09ffd300969d4f07f229264ab2c8b1a3fe9667a4`, workflow run [49238999077](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/49238999077) reported:

- 4,318 tests passed; zero failed or skipped.
- 20 synthetic regression scenarios: 17 true positives, zero false positives, zero false negatives, zero priority mismatches. This is a regression-fixture result, not held-out or real-world accuracy.
- Forge CLI validation reported no issues.
- npm audit reported six moderate findings, all through `css-what`, associated with GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942, and GHSA-9j36-46c5-8qff.
- The dependency-contract guard rejected `glob@14.0.6` because it violates `@forge/manifest`'s declared `^13.0.0` range.

The CI failure is intentional: the current lockfile is not approved for release.

## What Atlassian's current published policy says

Reviewed 14 December 2026:

1. [Cloud app security requirements](https://developer.atlassian.com/platform/marketplace/security-requirements/) state that Marketplace cloud apps must not use third-party dependencies with known **critical or high** vulnerabilities and must remediate discovered vulnerabilities as quickly as possible. The same requirements prohibit EOL Node.js runtimes and unmaintained/deprecated libraries.
2. [Marketplace security enforcement policy](https://developer.atlassian.com/platform/marketplace/marketplace-security-enforcement-policy/) publishes cloud-app remediation timeframes of 10 days for critical, 4 weeks for high, 12 weeks for medium, and 25 weeks for low. The policy describes the AMS ticket/remediation process and an extension process for genuinely blocked remediation.
3. The published policy does **not** say that moderate npm audit results are harmless, that a project may ignore them, or that a specific npm advisory has been accepted by Atlassian. npm's severity label is not itself an Atlassian AMS severity determination.
4. Atlassian's FAQ says identified gaps are handled through its security vulnerability management process and that workarounds are evaluated case by case. This is not a pre-approval for this project.

## Project release decision

TraceBack currently uses a **zero-moderate npm audit release gate** as a project quality decision. That is stricter than the minimum critical/high wording in the Marketplace requirements. Keep the gate in place until one of the following occurs:

- a semver-compatible, supported upstream Forge dependency tree removes the findings and passes all CI gates; or
- Atlassian provides written, case-specific guidance and the project owner explicitly accepts a documented risk decision.

Do not use `npm audit fix --force`, downgrade Forge SDK majors, force cross-major overrides, suppress advisories, or weaken the dependency-contract guard to manufacture a pass.

## Reachability and mitigation evidence

The PR #82 test suite reports that the generated Custom UI bundle excludes build-time `cheerio/css-what` dependencies and dangerous sinks. This is useful evidence about that bundle, but it does not clear the installed dependency tree, prove all build/deployment artifacts are unaffected, or replace the npm audit gate. Any reachability-based exception requires a complete dependency-path and artifact review plus written approval.

## Next verification checklist

- [ ] Rebuild from a clean lockfile using only supported Forge SDK versions and semver-compatible transitive dependencies.
- [ ] Inspect every vulnerable dependency path and parent-declared range.
- [ ] Run `npm ci`, full tests, incident benchmark, syntax/frontend checks, Forge lint, dependency-contract guard, and `npm audit` on the exact candidate commit.
- [ ] If upstream ranges remain vulnerable, request written guidance through Atlassian support; do not characterize silence as approval.
- [ ] Record the exact candidate commit, audit JSON, lockfile tree, and CI run in the release decision.

## Scope and safety

This is a documentation-only triage record. It authorizes no dependency changes, scope changes, deployment, installation, production access, or release.


## Upstream Forge package re-check — 14 December 2026

A fresh registry check shows newer stable Forge SDK releases are available: `@forge/api@8.6.0`, `@forge/bridge@7.5.0`, and `@forge/manifest@13.10.0`. The newer API package still declares `@forge/manifest ^13.10.0`; Atlassian issue [ECO-2011](https://jira.atlassian.com/browse/ECO-2011), currently unresolved, independently documents that `@forge/api@8.6.0` → `@forge/manifest@13.10.0` still brings in `cheerio@1.2.0` and `domutils@3.2.2`. That issue concerns Snyk-reported domutils advisories, **not** the three npm-audit css-what advisories tracked above; do not conflate them.

The newer SDK versions therefore do not establish that the current npm-audit css-what path is fixed. The public `cheerio-select@2.1.0` package still declares `css-what ^6.1.0`, and the parent `css-select@5.2.2` does too. A forced `css-what@8.1.0` remains outside both declared ranges. No safe lockfile refresh is justified from version numbers alone.

**Decision:** Do not perform a blind SDK bump or override. A candidate must be installed from a clean checkout and its complete lock tree, semver validity, npm audit, full tests, Forge lint, and generated artifacts verified before it can replace the release blocker. The latest published SDK versions are an upgrade candidate to test, not a proven remediation.

References:
- [Atlassian Forge npm package releases](https://www.npmjs.com/org/forge)
- [Atlassian issue ECO-2011](https://jira.atlassian.com/browse/ECO-2011)
- [cheerio-select published dependency metadata](https://www.npmjs.com/package/cheerio-select)
