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
