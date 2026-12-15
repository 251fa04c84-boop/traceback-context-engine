# Upstream compatibility recheck — 15 December 2026

This is a registry/public-source recheck for the PR #84 dependency blockers. It is evidence for a decision, not a dependency change.

## Forge manifest / glob

- Atlassian's npm organization lists stable `@forge/api@8.6.0`, `@forge/bridge@7.5.0`, and `@forge/manifest@13.10.0` as published packages: https://www.npmjs.com/org/forge
- The previously inspected published manifest metadata for stable `@forge/manifest@13.10.0` declares `glob@^13.0.0`. The candidate's `glob@14.0.6` override therefore remains outside the supported range.
- Current package security indexes show newer clean stable glob releases, including `14.0.9` and `15.0.5`; that does not make them semver-compatible with the manifest's `^13.0.0` declaration. Do not force a major override.

## Cheerio selector chain

- npm still lists `cheerio-select@2.1.0` as latest, with no newer published release shown: https://www.npmjs.com/package/cheerio-select?activeTab=versions
- Its published dependency contract remains the older `css-select@^5` / `css-what@^6` family (the lockfile resolves `css-select@5.2.2` and `css-what@6.2.2`).
- The upstream GitHub default-branch package manifest currently describes a newer `cheerio-select` dependency family (`css-select@^7`, `css-what@^8`, `domutils@^4`), but the manifest still says version `2.1.0`; this is repository-head state, not proof that a compatible npm release has been published. Do not treat it as a released dependency fix.
- npm lists `css-what@8.1.0` and npm lists `css-select@7.0.0`, but forcing those majors through the currently published `cheerio-select@2.1.0` dependency contract is unsupported.

## Decision

No complete stable, published, semver-compatible dependency chain has been demonstrated that simultaneously resolves the current `glob` contract failure and the `css-what` npm audit findings.

Keep `package.json`, `package-lock.json`, the dependency-contract guard, and the moderate-severity audit gate unchanged. Keep PR #84 draft and undeployed. Recheck when Atlassian publishes a stable Forge manifest that supports a secure glob line and the Cheerio selector chain publishes a compatible release. Then regenerate the lockfile with npm and run exact-head CI.

## Sources checked

- Atlassian Forge npm organization: https://www.npmjs.com/org/forge
- Published cheerio-select versions: https://www.npmjs.com/package/cheerio-select?activeTab=versions
- Upstream cheerio-select package manifest: https://github.com/cheeriojs/cheerio-select/blob/master/package.json
- css-what npm package: https://www.npmjs.com/package/css-what
- css-select npm package: https://www.npmjs.com/package/css-select
- glob security/version index: https://security.snyk.io/package/npm/glob

No dependency files were changed, no advisory was suppressed, no workflow was bypassed, and no tenant operation occurred.

## Additional registry/security cross-check — 15 December 2026

- The Forge npm organization currently lists stable @forge/api@8.6.0 and @forge/manifest@13.10.0. The newer API release still depends on the 13.x manifest line; the reviewed manifest contract remains glob@^13.0.0. Upgrading only @forge/api therefore does not establish a supported route to patched glob@14.0.9 or 15.0.5.
- The latest published glob 13.x is 13.0.7; the current security index identifies it as affected by two moderate advisories fixed only in the 14.x line. glob@14.0.9 and 15.0.5 show no known advisories in the checked index, but both are outside the Forge manifest's declared 13.x range.
- The current npm registry still identifies cheerio-select@2.1.0 as latest published. Its published package dependency contract is still css-select@^5.1.0 / css-what@^6.1.0; the upstream GitHub default-branch manifest's css-select@^7 / css-what@^8 dependencies are not a published release.
- Distinguish the six npm-audit moderate findings in the locked Cheerio/css-what chain from the separate six Snyk-only domutils findings discussed in Atlassian issue ECO-2011. The latter issue says the Forge dependency chain is not present in the deployed runtime archive and cautions against forcing domutils@4 into Cheerio's older contract. Do not present ECO-2011 as proof that the npm-audit findings are false positives or resolved.

**Updated decision:** no stable supported Forge dependency contract or published selector-chain release has been identified that resolves both current npm-audit blockers. Keep the lockfile, override policy and fail-closed gates unchanged; do not upgrade packages speculatively.


## Exact CI audit and upstream release-path recheck — 15 December 2026

Exact-head workflow [#49470443822](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/49470443822) confirms the current release blockers:

- The npm audit gate reports **six moderate findings, zero high, zero critical** across `@forge/bridge`, `@forge/manifest`, `cheerio`, `cheerio-select`, `css-select`, and `css-what`. The common root is the three newly disclosed `css-what` advisories (GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942, GHSA-9j36-46c5-8qff) propagated through the Forge/Cheerio dependency chain. The current lock resolves `@forge/bridge@7.4.0`, `@forge/api@8.5.1`, `@forge/manifest@13.9.1`, `cheerio@1.2.0`, `cheerio-select@2.1.0`, `css-select@5.2.2`, and `css-what@6.2.2`. npm's suggested automatic remediation is a major downgrade to `@forge/bridge@5.5.0`, which is not acceptable.
- The current `glob@14.0.6` override is still rejected because `@forge/manifest` declares `glob@^13.0.0`. `glob@14.0.9` is listed as clean by the checked advisory index, but remains outside that contract. Do not simply change 14.0.6 to 14.0.9; it would fail the same contract check.
- Upstream `cheerio-select` PR [#1210](https://github.com/cheeriojs/cheerio-select/pull/1210) has already merged a coordinated upgrade to `css-select@7`, `css-what@8`, `domutils@4` and related DOM packages. It is explicitly a **breaking major change**: it removes exported aliases/filters/pseudos tables and raises the minimum Node version to 20.19.0. The npm registry still lists `cheerio-select@2.1.0` as latest; the merged source change is not yet a published package release. TraceBack runs Node >=24, but must wait for the compatible published package and then validate the Cheerio API surface.
- The six npm-audit findings above are distinct from the six Snyk-only `domutils@3.2.2` findings described in Atlassian [ECO-2011](https://jira.atlassian.com/browse/ECO-2011). ECO-2011 reports that chain as build-time/not included in the deployed Forge archive; it does **not** clear the npm-audit `css-what` findings or justify suppressing them.

**Decision:** no dependency or workflow change is safe on this candidate today. The `css-what` blocker needs the published coordinated `cheerio-select` major release (or a stable compatible upstream path); the `glob` blocker needs a stable Forge manifest contract that permits a patched glob line, or an upstream compatible backport. Keep the current fail-closed gates and draft PR state. Re-run clean install, `npm ls`, full tests, Forge validation and audit only after those upstream releases are available.
