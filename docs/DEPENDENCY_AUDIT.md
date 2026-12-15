## Stable-upstream dependency recheck — 15 December 2026, 12:xx IST

A fresh upstream check does not identify a safe stable dependency update that clears both release gates:

- The current lockfile resolves `@forge/api@8.5.1` → `@forge/manifest@13.9.1` → `glob@^13.0.0`, while the project overrides the resolved package to `glob@14.0.6`. This remains a cross-major contract violation.
- Atlassian's public Forge package index lists stable `@forge/api@8.6.0` and `@forge/manifest@13.10.0`. Atlassian's public issue [ECO-2011](https://jira.atlassian.com/browse/ECO-2011) independently documents that `@forge/api@8.6.0` depends on `@forge/manifest@^13.10.0` and that this chain still includes Cheerio. The previously inspected stable `@forge/manifest@13.10.0` dependency contract remains `glob@^13.0.0`; upgrading only the Forge API package therefore does not authorize retaining glob 14.
- `@forge/manifest@13.11.0-next.5` is a prerelease with a different glob dependency contract. It is not a stable release and is not accepted as a submission fix.
- The lockfile's CSS selector chain is `cheerio@1.2.0` → `cheerio-select@2.1.0` → `css-select@5.2.2` → `css-what@6.2.2`. Published `cheerio-select@2.1.0` declares the 5.x/6.x family. The patched `css-what@8.1.0` and `css-select@7.0.0` exist, but forcing these major versions through the published consumer ranges is not a verified compatibility fix. The upstream development manifest has moved, but no compatible published `cheerio-select` release was established in this check.
- Atlassian's [ECO-2011](https://jira.atlassian.com/browse/ECO-2011) also discusses a separate Snyk-only domutils finding and states the relevant packages are not in the deployed Forge archive. That does not clear this repository's npm audit findings for css-what, and it is not an exemption from our CI policy.

**Decision:** no package or lockfile mutation is justified by the available stable upstream metadata. Keep the dependency guard and `npm audit --audit-level=moderate` fail-closed. Do not downgrade to vulnerable glob 13, force unsupported major overrides, use prerelease Forge packages, or suppress findings. Revisit when Atlassian publishes a stable Forge Manifest line supporting a secure glob version and the Cheerio selector chain publishes a compatible patched release.

Sources: [Atlassian Forge package index](https://www.npmjs.com/org/forge), [ECO-2011](https://jira.atlassian.com/browse/ECO-2011), [css-what 8.1.0](https://www.npmjs.com/package/css-what), [css-select 7.0.0](https://www.npmjs.com/package/css-select), [cheerio-select 2.1.0](https://www.npmjs.com/package/cheerio-select), and [upstream cheerio-select development manifest](https://github.com/cheeriojs/cheerio-select/blob/master/package.json).

## Current dependency-gate snapshot — 15 December 2026, 06:55 IST

**Candidate:** draft PR [#84](https://github.com/251fa04c84-boop/traceback-context-engine/pull/84), current branch head `59079aedebb56a0409b4d420c449ef22053aa157`. Latest validated application/test head `830a9a789c989db77013725f066dd12d38fc5646`, workflow [#49436030119](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/49436030119): **4,350 passed, 0 failed, 0 skipped**; labelled synthetic regression 20 scenarios (17 TP, 0 FP, 0 FN, 0 priority mismatches); lockfile/tree checks, ProseMirror validation, syntax/frontend lint and Forge CLI validation passed. Only two mandatory release gates failed:
- The committed lockfile resolves `glob@14.0.6`, while the locked `@forge/manifest@13.9.1` declares `glob@^13.0.0`. The cross-major dependency contract correctly rejects this unsupported override.
- `npm audit` reports **6 moderate, 0 high, 0 critical** vulnerabilities in the Cheerio/`css-what` dependency chain.

The latest documentation-only head `59079aedebb56a0409b4d420c449ef22053aa157` has exact-head workflow [#49436331876](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/49436331876) in progress; do not claim that head green until it completes.

### Upstream release recheck — 15 December 2026

- The stable Forge package pair is now confirmed: `@forge/api@8.6.0` declares `@forge/manifest@^13.10.0`, and published `@forge/manifest@13.10.0` still declares `glob@^13.0.0`. It therefore **does not resolve** the current `glob@14.0.6` cross-major contract failure. The published prerelease `@forge/manifest@13.11.0-next.5` changes the glob range to `^15.0.2`, but it is a prerelease and cannot be treated as a stable supported fix or pulled through `^13.10.0` automatically. Do not force that prerelease or change the dependency contract to accept it.
- A secure `glob` version inside Forge Manifest's stable `^13.0.0` range has not been identified. The latest 13.x release is `13.0.7`; it fixes the AbortSignal traversal issue (CVE-2026-118773) but remains affected by CVE-2026-137196 and CVE-2026-144291. The latter two are fixed from `14.0.6`. However, `14.0.6`/`14.0.7` are affected by GHSA-HP5P-9WVV-F553 (fixed from `14.0.8`), and `14.0.8` is affected by GHSA-C2RC-MFGR-7G6V (fixed in `14.0.9`). As of 15 December, `14.0.9` is the latest 14.x release and `15.0.5` is the latest overall stable release; both have no direct vulnerabilities reported by Snyk, but both violate Forge Manifest's `^13.0.0` contract. No stable Forge Manifest release supports either secure line yet. See [GHSA-3g3m-2fjr-6pw4 / CVE-2026-118773](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4), [GHSA-qxr8-q827-836c / CVE-2026-137196](https://github.com/advisories/GHSA-qxr8-q827-836c), [GHSA-c6wh-w8c3-cv3g / CVE-2026-144291](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g), [GHSA-HP5P-9WVV-F553](https://github.com/advisories/GHSA-HP5P-9WVV-F553), [GHSA-C2RC-MFGR-7G6V](https://github.com/advisories/GHSA-C2RC-MFGR-7G6V), and the [glob advisory overview](https://cve.now/packages/npm/glob).
- The same Atlassian issue documents a separate Snyk-only finding in `@forge/api@8.6.0 -> @forge/manifest@13.10.0 -> cheerio@1.2.0 -> domutils@3.2.2`; it says the deployed Forge archive does not contain the Cheerio/DOMUtils code, but scanners still see it in the lockfile. This is **not one of the six npm-audit findings** in this repository. Do not suppress or mislabel it as an npm advisory.
- Published `cheerio-select@2.1.0` still depends on `css-select@^5.1.0` and `css-what@^6.1.0`; the three current css-what advisories are fixed in `8.1.0`, not 6.x. Published `css-select@7.0.0` exists, but forcing it through the old published `cheerio-select` range is not a supported compatibility fix.
- The css-what advisories are fixed in `css-what@8.1.0`; versions below 8.1.0 are affected by the three moderate advisories. See [GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4), [GHSA-2xp8-p559-r942](https://github.com/advisories/GHSA-2xp8-p559-r942), and [GHSA-9j36-46c5-8qff](https://github.com/advisories/GHSA-9j36-46c5-8qff).

**Runtime boundary evidence:** the existing security-bundle test verifies the Custom UI bundle excludes build-time Cheerio/`css-what` dependencies and dangerous sinks. This supports the assessment that the css-what chain is build-time rather than shipped in the Custom UI bundle; it does not remove the repository's npm audit finding or authorize suppression. The dependency contract guard explicitly watches both `glob` and `css-what`, so a cross-major override for either is rejected.

**Safe decision:** keep the dependency contract and audit gate fail-closed. Do not force css-what 8 through published css-select 5 / cheerio-select 2 ranges, do not force glob 14 through Forge Manifest 13's glob 13 range, do not assume manifest 13.10.0 fixes the glob range, and do not suppress audit. Verify a supported stable upstream chain before changing package files. Keep PR #84 draft and undeployed until compatible stable dependencies are proven and exact-head CI passes.


---

## Exact-head release-gate update — 14 December 2026, 16:35 UTC

The active integration candidate is draft PR [#84](https://github.com/251fa04c84-boop/traceback-context-engine/pull/84), current head `8daf3799bbf64ee13e0641bc7d6295ae55f09f9f`. Exact-head workflow [#49336525401](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/49336525401) completed unit tests, synthetic incident evaluation, syntax lint, frontend build, and Forge CLI validation. It then failed the release gates:
- Dependency contract: `glob@14.0.6` is outside `@forge/manifest@13.9.1`'s declared `^13.0.0` range.
- npm audit: **6 moderate, 0 high, 0 critical** findings.

A fresh registry check confirms the published [`cheerio-select` npm package](https://www.npmjs.com/package/cheerio-select) remains at `2.1.0`; its published dependency contract is still on `css-select@^5.1.0` and `css-what@^6.1.0`. [`css-select@7.0.0`](https://www.npmjs.com/package/css-select) is published, and the upstream [cheerio-select development manifest](https://github.com/cheeriojs/cheerio-select/blob/master/package.json) has moved to the css-select 7 / css-what 8 family, but that repository manifest is not a published npm release and does not establish compatibility with the currently published consumer. No compatible published `cheerio-select` release was identified in this check.

**Decision remains fail-closed:** do not force css-what 8 through the published Cheerio ranges, do not force glob 14/15 through Forge Manifest's glob 13 contract, and do not bypass the dependency guard or audit. Wait for a compatible published upstream dependency chain or explicit vendor-supported mitigation, then regenerate the lockfile and run exact-head validation.

Sources checked 14 December 2026: npm package pages for [cheerio-select](https://www.npmjs.com/package/cheerio-select) and [css-select](https://www.npmjs.com/package/css-select), and the upstream [cheerio-select package manifest](https://github.com/cheeriojs/cheerio-select/blob/master/package.json).


## Upstream follow-up — 14 December 2026, 22:15 IST

A fresh public-source check found newer Atlassian Forge package releases, but it does **not** yet establish a supported fix for this lockfile:

- The Forge npm organization currently lists `@forge/api@8.6.0`, `@forge/manifest@13.10.0`, and `@forge/cli@16.1.0` as recently published packages: https://www.npmjs.com/org/forge
- Atlassian's public issue [ECO-2011](https://jira.atlassian.com/browse/ECO-2011) says `@forge/api@8.6.0` still depends on `@forge/manifest@^13.10.0`, which brings in `cheerio@1.2.0` and `domutils@3.2.2`; the issue is unresolved. Those are Snyk findings in the dependency chain and are distinct from the six current npm-audit css-what advisories.
- Atlassian Community discussion [“Forge dependencies reporting six moderate vulnerabilities — css-what”](https://community.developer.atlassian.com/t/forge-dependencies-reporting-six-moderate-vulnerabilities-css-what-december-2026/104678) independently reports the same six css-what advisories through Forge SDK dependencies. A partner recommends avoiding forced downgrades and only using a patched override when it is a compatible minor/patch release. `css-what@8.1.0` is a cross-major change from the locked 6.x line, so that advice does not validate the current override.

**Next safe investigation:** in an isolated dependency-only branch, inspect the published metadata for `@forge/api@8.6.0` and `@forge/manifest@13.10.0`, verify the declared `glob` range, regenerate the lockfile with npm (never hand-edit it), then run the full test suite, dependency contract check, audit, Forge CLI validation and Custom UI build. Do not merge that experiment or change the current lockfile until the exact package metadata and all gates prove it safe. Even if it resolves the glob contract, the css-what audit findings must be handled separately.

**Exact stable-versus-prerelease dependency metadata check:** npmfs' package comparison for [`@forge/manifest@13.11.0-next.5` versus stable `13.10.0`](https://npmfs.com/compare/@forge/manifest/13.11.0-next.5/13.10.0/) exposes the relevant package.json delta:
- Stable `13.10.0` still declares `glob: ^13.0.0`.
- The `13.11.0-next.5` prerelease changes that to `glob: ^15.0.2`, and its release notes describe the change as removing the deprecated glob 13 dependency.
- The same prerelease upgrades `htmlparser2` to 12 and `dom-serializer` to 3 to remove vulnerable `domutils@3`. It is a prerelease, not a stable supported release. It still retains `cheerio@^1.2.0`; this does not prove that the six current npm-audit css-what advisories are resolved.

Therefore, upgrading the project from `@forge/api@8.5.1` to stable `8.6.0` (which depends on `@forge/manifest@^13.10.0`) would **not** by itself clear the current `glob` contract: stable manifest 13.10.0 still requires `glob@^13.0.0`. Do not pin `13.11.0-next.5` or any other prerelease for the submission candidate. Monitor for a stable manifest release with a supported glob 15 range, then re-evaluate the css-what audit separately.

**Important distinction:** the community partner's report that Marketplace review passed with moderate transitive SDK findings is anecdotal, not Atlassian policy or an exemption for this repository's explicit CI gate. Do not suppress npm audit findings or relabel the current candidate release-ready.

## Latest PR validation — 11 December 2026

The documentation-only head `908119d58cd78fc0555450ed7043c5422b055a08` was checked by pull-request workflow [#48744549861](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/48744549861), which checked out the PR merge commit `b0df021075a5b5c0ebb69c387e56718d1ac27a18`.

- Lockfile installation, dependency-tree inspection and the ProseMirror tree check completed.
- The known React 18.3.1 / react-scrolllock 5.0.1 peer mismatch was emitted as a warning.
- The audit gate failed with **6 moderate, 0 high, 0 critical**; tests, incident fixtures, syntax/frontend lint and Forge CLI validation were skipped.
- The six package entries are affected dependency-chain nodes, not six distinct advisories. The `css-what` entry lists three moderate advisories: [GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4), [GHSA-2xp8-p559-r942](https://github.com/advisories/GHSA-2xp8-p559-r942), and [GHSA-9j36-46c5-8qff](https://github.com/advisories/GHSA-9j36-46c5-8qff). All three identify `css-what@8.1.0` as patched. The current lockfile still resolves `css-what@6.2.2`.
- The audit report's `@forge/bridge` and `@forge/manifest` package entries are inherited from the vulnerable dependency chain in the **locked versions**. New stable package versions have appeared in the registry, but they have not yet been installed and audited in this branch. Do not infer their affected status or safety from version numbers alone.

The upstream `css-what@8.1.0` release fixes the three selector issues, but the currently locked `css-select@5.2.2` / `cheerio-select@2.1.0` contract does not accept that major. The correct next experiment is an isolated lockfile refresh using only published, semver-compatible Atlassian package updates, followed by the exact full CI suite. No lockfile or runtime dependency was changed in this documentation update.

---


**Observed on PR #69 head** `b47c301b3c3ec67fd0d279102389eb2f92d0be16`, workflow [#48743927127](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/48743927127):

- `npm ci`, complete locked-tree inspection, and the ProseMirror dependency-tree validation completed successfully.
- The audit gate failed with **6 moderate, 0 high, 0 critical** findings. The job skipped `npm test`, incident fixtures, syntax/frontend lint, and Forge CLI validation; no test result should be inferred from this run.
- The six affected package entries are `@forge/bridge`, `@forge/manifest`, `cheerio`, `cheerio-select`, `css-select`, and `css-what`. The shared chain is `@forge/manifest@13.9.1 -> cheerio@1.2.0 -> cheerio-select@2.1.0 -> css-select@5.2.2 / css-what@6.2.2`.
- `@forge/manifest@13.9.1` declares `cheerio@^1.2.0` and `glob@^13.0.0`; `cheerio-select@2.1.0` declares `css-select@^5.1.0` and `css-what@^6.1.0`. The lockfile therefore remains on the affected css-what 6.x line.
- The separate full-tree warning remains `react@18.3.1` against `react-scrolllock@5.0.1`'s `react@^16.3.0` peer range; the workflow reports it as a warning, not an audit finding.

### Upstream compatibility research

The css-what maintainer's [v8.1.0 release](https://github.com/fb55/css-what/releases) documents fixes for deeply nested selector parsing and serialization, and GitHub's [GHSA-9j36-46c5-8qff](https://github.com/advisories/GHSA-9j36-46c5-8qff) identifies 8.1.0 as the patched version. However, the currently locked published dependency ranges do not admit css-what 8.x. The current upstream GitHub default-branch manifests for [cheerio-select](https://github.com/cheeriojs/cheerio-select/blob/master/package.json) and [css-select](https://github.com/fb55/css-select/blob/master/package.json) now declare css-what 8.1-compatible dependency lines, but that repository-head observation is **not evidence that a compatible npm release is published or that Atlassian has adopted it**.

### Fresh Atlassian package publication check — 11 December 2026

The registry now lists stable `@forge/bridge@7.5.0` and `@forge/manifest@13.10.0`. The exact-head audit still reports the bridge and manifest entries as affected: its published ranges include bridge through `7.5.1-next.3` and manifest through `13.11.0-next.3`. Therefore these newly published stable versions do not, by themselves, clear the advisories. The registry's `@forge/manifest` page and Forge organization listing show the 13.10.0 publication; the bridge package page shows 7.5.0 as latest. Do not refresh the lockfile on version-number assumptions alone; first confirm the resolved dependency graph and audit output for the candidate.

### Release-gate decision

Do not force css-what 8.x under the current css-select 5 / cheerio-select 2 published ranges, and do not lower or bypass the audit threshold. The safe path is to wait for a published compatible cheerio-select/css-select/Cheerio chain or a compatible Atlassian Forge manifest release, then regenerate the lockfile and run the full tests, incident fixtures, lint, Forge CLI validation, and audit on the exact candidate head. PR #69 remains draft/unmerged; no deployment or tenant change is authorized by this evidence.

---

## Exact-head zero-audit dependency validation — 2 December 2026

**Current candidate snapshot:** `b8bb3aa5943b32e417e3a72b92e1ba3f6528bc36` on PR #59 passed exact-head CI [#46792443951](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46792443951): **4,166 tests passed, 0 failed, 0 skipped**, complete locked-tree checks, syntax checks and frontend compilation. The exact CI npm audit summary is **0 critical, 0 high, 0 moderate, 0 low (0 total)**. This source/dependency snapshot was deployed to Forge staging and upgraded on the separate developer site as app version **2.5.0** in [run #46793463235](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46793463235); this is not live browser acceptance of Jira, Teamwork Graph, Rovo or MCP.

### Tested override set

- `prosemirror-view@1.42.9` — same-major fix for the previous high-severity ProseMirror advisory.
- `glob@14.0.6` — patched release for GHSA-qxr8-q827-836c.
- `minimatch@11.0.10` — patched release beyond the newly disclosed minimatch 11.0.0–11.0.6 regression and the minimatch 11.0.7 escape/cache advisories; see the [maintainer advisory index](https://github.com/isaacs/minimatch/security/advisories) and [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4).

The isolated compatibility experiment [#46786212861](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46786212861) regenerated and installed the lockfile, reported no npm tree problems for the overridden `glob`/`minimatch` path, passed the zero-vulnerability audit, passed **4,166 tests**, syntax checks and frontend compilation, and ran pinned Forge CLI 15.1.0 lint with **“No issues found.”** This was an isolated experiment; it did not deploy or install the app.

An earlier `minimatch@11.0.1` trial was rejected: npm audit found two high-severity findings, including [GHSA-cf2h-pxjq-68xw](https://github.com/advisories/GHSA-cf2h-pxjq-68xw), which affects minimatch 11.0.0–11.0.6. The current 11.0.10 selection avoids that affected range and the experiment returned zero findings.

### CI enforcement added — 2 December 2026

The candidate CI now fails closed when npm audit reports any critical, high, or moderate advisory, and fails on any unreviewed invalid peer/version constraint. The only current exception is the documented `react@18.3.1` / `react-scrolllock@5.0.1` peer mismatch; missing or extraneous packages always fail. Exact-head CI [#46788337477](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46788337477) passed this stricter policy with **0 npm audit findings**, **4,166/4,166 tests**, syntax checks and frontend compilation. The reviewed React peer mismatch was surfaced as a warning, not hidden.

### Compatible Forge SDK minor refresh — 2 December 2026

An isolated follow-up refreshed the lockfile to the latest versions within the existing declared Forge SDK semver ranges: `@forge/api@8.5.1`, `@forge/bridge@7.4.0`, `@forge/react@12.6.0`, `@forge/resolver@2.0.2`, and transitive `@forge/manifest@13.9.1`. The glob/minimatch overrides remained `14.0.6` / `11.0.10`.

The exact lockfile was exercised in isolated CI [#46787558693](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46787558693): `npm ci`, zero-vulnerability audit, **4,166 tests**, syntax/frontend checks, and pinned Forge CLI 15.1.0 lint all passed. Full-tree inspection still reports the one React/react-scrolllock peer mismatch described below; the refresh did not eliminate it. The same SDK lockfile is now in PR #59's candidate snapshot, which passed exact-head CI [#46788337477](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46788337477). PR-event CI skips Forge CLI lint by design.

### Remaining non-audit peer constraint

The latest full-tree inspection also reports one upstream peer/version warning: `react@18.3.1` is marked invalid against `react-scrolllock@5.0.1`'s declared `react@^16.3.0` peer range, reached through `@atlaskit/modal-dialog@17.2.5`. The lockfile has no missing or extraneous packages; the CI workflow reports this peer mismatch as a warning rather than failing the build. This is distinct from the npm security audit, which reports zero advisories on the candidate. Do not describe the entire dependency tree as warning-free. A separate Forge SDK minor refresh can be evaluated to see whether the upstream peer range is corrected, but it must pass the same full test, audit, tree, syntax, frontend and Forge lint checks before adoption.

### Compatibility caveat

The `glob@14.0.6` override is outside `@forge/manifest@13.9.0`'s declared `glob@^13.0.0` range, and `minimatch@11.0.10` is a major-line override. The exact tested tree installed cleanly, `npm ls glob minimatch --all` reported no problems for the overridden path, all app tests passed, and Forge CLI lint passed on the isolated experiment. This is materially stronger than the earlier untested override, but it remains an override across upstream dependency ranges and must stay under review until a supported upstream Forge range or maintainer confirmation is available. No forced auto-upgrade was used.

**Release evidence:** exact PR CI #46786480574 skips Forge CLI lint on pull-request events by workflow design. The separate isolated experiment #46786212861 did run Forge CLI lint successfully. Neither run deployed the app or establishes live Jira/Rovo/Teamwork Graph acceptance.

---

## Current audit and registry recheck — 1 December 2026

**Validated security candidate:** PR #59 head `d17a7e8400f6d5d34c317c88c8ebdc70f44df4b4` passed [PR CI #46683851108](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46683851108): **4,166 tests passed, 0 failed, 0 skipped**, syntax checks, frontend compilation, and `npm ls prosemirror-view --all`.

**Current npm audit:** **0 critical, 0 high, 2 moderate**. The same-major ProseMirror override below removes the prior nine high findings. The remaining two package entries are `glob` and `minimatch`; the lockfile is not audit-clean.

### ProseMirror high-severity remediation

- Candidate override: `prosemirror-view@1.42.9`, a same-major update above the advisory's patched minimum `1.42.3`.
- Lockfile resolves all `prosemirror-view` paths to `1.42.9`; the nested `prosemirror-model@1.25.13` entry is recorded in the committed lockfile.
- CI explicitly runs `npm ls prosemirror-view --all` and passed on the exact candidate.
- Advisory: [GHSA-c8x8-7fp4-3x9w](https://github.com/advisories/GHSA-c8x8-7fp4-3x9w). It describes XSS in ProseMirror paste handling. This establishes a vulnerable prior dependency version, not an app-specific exploitable paste path in TraceBack.
- The override is taken from independently tested PR #39, then revalidated on the current Rovo/security candidate. PR #39's earlier exact CI passed its own tests; PR #59 CI above validates the combined candidate.

### Remaining moderate findings

| Package | Locked version | Advisory | Affected range | Fixed version |
| --- | --- | --- | --- | --- |
| `glob` | 13.0.7 | [GHSA-qxr8-q827-836c](https://github.com/advisories/GHSA-qxr8-q827-836c) | `>=13.0.5 <=14.0.5` | 14.0.6 |
| `minimatch` | 10.2.6 | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) | `>=7.0.0 <11.0.1` | 11.0.1 |

The glob advisory was published on 1 December 2026. It concerns `ignore` patterns not receiving the `braceExpandMax` limit and is fixed in `glob@14.0.6`; see the [GitHub advisory](https://github.com/advisories/GHSA-qxr8-q827-836c) and [OSV record](https://osv.dev/vulnerability/GHSA-qxr8-q827-836c). The current `@forge/manifest@13.9.1` dependency metadata still declares `glob@^13.0.0`, so the patched glob 14 release is outside the upstream declared range. The earlier glob14.0.2 experiment is now also below the new patched version.

`glob@13.0.7` depends on the affected minimatch 10.x line; the minimatch advisory is fixed from 11.0.1. Resolving both moderate findings through the newer glob release therefore requires a cross-major override against the current Forge manifest dependency contract. That override remains unapproved and is **not** applied to this candidate.

### Current stable Forge package versions found in the registry

| Package | Current candidate lock | Latest stable found |
| --- | --- | --- |
| `@forge/api` | 8.5.0 | 8.5.1 |
| `@forge/bridge` | 7.3.0 | 7.4.0 |
| `@forge/react` | 12.5.0 | 12.6.0 |
| `@forge/manifest` | 13.9.0 | 13.9.1 |
| `prosemirror-view` | 1.42.9 | 1.44.0 |

Registry sources: [Forge npm organization](https://www.npmjs.com/org/forge), [@forge/react](https://www.npmjs.com/package/%40forge/react), [prosemirror-view](https://www.npmjs.com/package/prosemirror-view). Newer stable direct Forge versions fit the current package.json ranges, but the current lockfile has not yet been refreshed to them. Updating those SDK packages may improve the transitive tree but is not assumed to resolve the two moderate findings until npm audit confirms it.

### Release decision

- ProseMirror: prior 9 high findings remediated in this candidate; exact dependency-tree assertion and CI passed.
- Current audit: **0 critical, 0 high, 2 moderate**; do not call the tree vulnerability-free.
- Keep the glob 14 / minimatch 11 cross-major override out of the release candidate until Atlassian provides a compatible `@forge/manifest` range or an independently reviewed compatibility case is accepted.
- Next safe experiment: refresh the direct Forge packages to the current stable versions in a separate dependency branch, regenerate the lockfile, and rerun the complete audit/test/Forge validation suite.
- No forced upgrade, production deploy, scope consent, or site installation was performed.
---

## Current upstream package recheck — 18 November 2026, 14:08 IST

The exact-head Rovo candidate CI [#44261385532](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44261385532) reran the committed lockfile audit. It still reports **13 vulnerable package entries: 9 high, 4 moderate, 0 critical**. The same run passed **4,159 tests, 0 failures, 0 skipped**, syntax/frontend checks, and authenticated Forge CLI lint (No issues found).

The audit package list remains:
- High: `@atlaskit/adf-schema`, `@atlaskit/adf-schema-generator`, `@atlaskit/adf-utils`, `@atlaskit/editor-json-transformer`, `@atlaskit/editor-prosemirror`, `@atlaskit/forge-react-types`, `@forge/bridge`, `@forge/react`, and `prosemirror-view`.
- Moderate: `@forge/api`, `@forge/manifest`, `glob`, and `minimatch`.

A fresh public npm registry check on 18 November shows the latest stable Atlassian Forge releases are still `@forge/api@8.5.0`, `@forge/bridge@7.3.0`, `@forge/react@12.5.0`, and `@forge/manifest@13.9.0`. Those match the app's current declared dependency lines; the current npm audit still flags the installed tree. Sources: [@forge/api](https://www.npmjs.com/package/%40forge/api), [@forge/bridge](https://www.npmjs.com/package/%40forge/bridge), [@forge/react](https://www.npmjs.com/package/%40forge/react), [@forge/manifest](https://www.npmjs.com/package/%40forge/manifest).

The latest Forge package listings show prerelease `next`/experimental versions, but no stable patched release was identified in this check. Do not substitute prereleases in a production dependency tree without explicit Atlassian support and full compatibility testing. npm's suggested automatic fixes still propose major downgrades (including `@forge/bridge@5.5.0`, `@forge/react@11.4.0`, and `@forge/api@6.1.1`), which are not acceptable blind fixes.

**Current decision:** the core/rovo-integrated lockfile is still not audit-clean. The isolated dependency candidate's zero-vulnerability result remains a separate, cross-major override experiment, not the supported fix. Keep issue #6 open and PR #2 isolated. Next safe step is upstream Atlassian confirmation or a stable compatible Forge/Atlaskit release; then regenerate the lockfile and repeat npm audit, dependency-tree checks, tests, Forge lint, development deploy, and live test-site acceptance.
 
> **Fresh package-level audit diagnosis — 18 November 2026, 12:30 IST.** I inspected the raw npm audit JSON printed by exact code/test CI run [#44254554894](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44254554894), rather than relying only on the aggregate count. It reports 13 vulnerable package entries: 9 high, 4 moderate, 0 critical.
>
> The high findings form one Atlaskit/Forge UI dependency chain: `@atlaskit/adf-schema`, `@atlaskit/adf-schema-generator`, `@atlaskit/adf-utils`, `@atlaskit/editor-json-transformer`, `@atlaskit/editor-prosemirror`, `@atlaskit/forge-react-types`, and `prosemirror-view`. The root ProseMirror advisory is [GHSA-c8x8-7fp4-3x9w](https://github.com/advisories/GHSA-c8x8-7fp4-3x9w), fixed at `prosemirror-view@1.42.3`; the current audit's automatic fix suggestion points to `@forge/bridge@5.5.0`, a major downgrade from the app's declared `^7.3.0`. npm also suggests `@forge/react@11.4.0` for the affected UI chain, a major downgrade from declared `^12.5.0`. Neither is an acceptable blind fix.
>
> The moderate findings are `@forge/api`, `@forge/manifest`, `glob`, and `minimatch`. npm suggests `@forge/api@6.1.1`, a major downgrade from declared `^8.5.0`, as a broad automatic fix. The `glob` advisory [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) is fixed only from `glob@14.0.2`; all `glob@13.x` releases remain affected, while current `@forge/manifest@13.9.0` declares `glob@^13.0.0`. This is the precise upstream compatibility deadlock: a supported `@forge/manifest` release with an updated dependency range (or a vendor-confirmed fix) is needed to remove this finding without crossing the declared major range. The minimatch finding is fixed from `11.0.1`, but newer November 2026 advisories mean the isolated candidate's `11.0.8` must be retained or refreshed after checking the full advisory set.
>
> **Decision:** do not apply npm's suggested Forge major downgrades, do not force a `glob@14` override into the core branch, and do not merge dependency PR #2. This audit diagnosis is evidence for an upstream Atlassian dependency update request, not proof that any finding is exploitable through TraceBack's own code. Reassess when Atlassian publishes compatible Forge package releases; then run npm audit, full tests, Forge CLI lint, test-site deployment and live acceptance.
>
> **Latest release-gate snapshot — 18 November 2026, 12:25 IST.** Core test baseline `c54570504e6bc0db8ae5aea9f99ce5157a7c7d8f` passed [CI #44254554894](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44254554894): **4,137 tests, 0 failures**, syntax and frontend compilation, Node.js 24.22.2. Audit still reports **9 high, 4 moderate, 0 critical**. No new app deployment occurred.
>
> The isolated dependency PR #2 is now 57 commits ahead / 26 behind core and remains not mergeable. Its lockfile still uses `glob@14.0.2` / `minimatch@11.0.8`, whereas npm lists `glob@14.0.6` / `minimatch@11.0.9`. `@forge/manifest@13.9.0` remains current and declares `glob@^13.0.0`. The latest patches have not been integrated into a committed lockfile or validated against the real Forge PackageValidator. A newer patch version does not resolve the cross-major support issue. Keep the candidate isolated and unmerged.
>
> **Current package-version and release-gate update — 18 November 2026.** The latest core CI run [#44253146366](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44253146366) passed **4,131 tests, 0 failures** on core head `ae5555a37069b02a0fd6a8f2cdc370735741a164`; it used Node.js 24.22.2, passed syntax/frontend checks, and still reported **9 high, 4 moderate, 0 critical**. This was a documentation-only run; Forge CLI lint and deployment were skipped.
>
> A fresh npm registry check finds `@forge/manifest@13.9.0` still current, while `glob@14.0.6` and `minimatch@11.0.9` are newer than the isolated candidate's locked `glob@14.0.2` / `minimatch@11.0.8`. Sources: [@forge/manifest](https://www.npmjs.com/package/%40forge/manifest), [glob](https://www.npmjs.com/package/glob), [minimatch](https://www.npmjs.com/package/minimatch). These newer package versions have **not** been integrated into a lockfile or validated in TraceBack. The manifest package still declares the `glob@^13.0.0` compatibility range, so moving to glob 14 remains an override outside the upstream declared range. Updating the isolated experiment to newer patch releases may improve advisory coverage but does not resolve this compatibility issue. Do not merge or represent the candidate as upstream-supported until an Atlassian-compatible dependency tree is established and tested.
>
> Dependency candidate PR #2 remains draft and unmergeable; its branch is 57 commits ahead / 12 behind core. Core remains at 9 high / 4 moderate. No `npm audit fix --force`, production dependency override, or deployment has been performed.
>
## Authoritative current snapshot — 17 November 2026

> This section supersedes earlier historical statements below where they list `minimatch@11.0.1` as the current lockfile version or imply that an npm audit alone is sufficient.

The current isolated `security/glob-minimatch-experiment` branch lockfile resolves:

| Package | Locked version | Scope |
| --- | --- | --- |
| `prosemirror-view` | `1.42.9` | Root override for exact Atlaskit pins |
| `glob` | `14.0.2` | Scoped under `@forge/manifest` |
| `minimatch` | `11.0.8` | Scoped under `@forge/manifest > glob` |

**Why minimatch was refreshed:** the earlier `11.0.1` lockfile passed npm audit, but a new advisory published on 10 November 2026 affects `minimatch@11.0.0–11.0.6` and is fixed in `11.0.7` ([GHSA-cf2h-pxjq-68xw](https://github.com/isaacs/minimatch/security/advisories/GHSA-cf2h-pxjq-68xw)). A second advisory affects `11.0.3–11.0.7` and is fixed in `11.0.8` ([GHSA-hqmv-qgp3-jx75](https://github.com/isaacs/minimatch/security/advisories/GHSA-hqmv-qgp3-jx75)). The current lockfile therefore uses `11.0.8`, not the older `11.0.1`. This is a deliberate manual advisory check in addition to npm audit. A third advisory published on 11 November affects `minimatch@7.4.0–11.0.7` and is also fixed in `11.0.8` ([GHSA-c859-jr93-m5j4](https://github.com/isaacs/minimatch/security/advisories/GHSA-c859-jr93-m5j4)); it concerns `minimatch.escape()` failing to preserve literal matching for several edge cases. The current `11.0.8` lock therefore clears the published affected range for all three November 2026 minimatch advisories checked here. This does not change the separate `glob@14.0.2` versus `@forge/manifest` declared `^13.0.0` compatibility caveat.

**Latest exact-head validation:**
- PR validation [#44099917882](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44099917882) on exact documentation follow-up head `b42b792d771a134af24b2817f705f8d06700d2fe`: **4,134 tests passed, 0 failed, 0 skipped**; strict `npm audit --audit-level=low` passed with **0 vulnerabilities**; syntax and frontend checks passed.
- Authenticated push validation [#44099908018](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44099908018) on the same exact head: **4,134 tests**, `npm audit` **0 vulnerabilities**, dependency tree validation, syntax/frontend checks and Forge CLI lint (**No issues found**).
- `npm ls prosemirror-view glob minimatch --all` confirms the intended versions and no invalid tree.
- Direct integration tests against the actual `@forge/manifest@13.9.0` `PackageValidator` pass for a matching and a missing `extraFiles` glob.

**Remaining compatibility caveat:** `@forge/manifest@13.9.0` declares `glob@^13.0.0`, while the patched glob advisory is fixed in `glob@14.0.2`. The scoped override therefore crosses the declared major range. The inspected consumer call site and direct PackageValidator tests reduce risk but do not establish Atlassian support. Keep this PR draft pending independent compatibility review.

The app branch still has **9 high and 4 moderate** findings until this PR is integrated. The 0-finding audit applies only to this isolated lockfile. Version 2.21.0 was deployed earlier with the prior minimatch lock; the exact 11.0.8 tree has **not** been deployed or browser-accepted. The four Teamwork Graph scopes and fresh live acceptance remain outstanding. No production deployment, scope consent, Marketplace publication or Devpost submission has occurred.

# Dependency audit record

## Latest locked-dependency report

- Source: GitHub Actions CI run [#301](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44012419499)
- Commit inspected: `516d101cc6fb676daf3571a857e83e22278bbbaa`
- Date: 17 November 2026 (UTC)
- Lockfile: `package-lock.json` is committed; CI successfully used `npm ci`.
- Result: **13 vulnerable package entries — 9 high, 4 moderate, 0 critical**.
- Automated tests: **38 passed, 0 failed**.
- Syntax checks, frontend JSX bundle compilation, and authenticated Forge CLI lint all passed in CI run #301. Forge CLI reported **No issues found**. The PR-triggered CI run #302 also passed tests, syntax and frontend compilation; its Forge CLI step was skipped by its workflow condition.
- The audit command is report-only. No dependency upgrades or `npm audit fix --force` were applied. The latest run #301 re-confirmed the same 13 findings.

| Package | Severity | Direct dependency |
| --- | --- | --- |
| `@atlaskit/adf-schema` | High | No |
| `@atlaskit/adf-schema-generator` | High | No |
| `@atlaskit/adf-utils` | High | No |
| `@atlaskit/editor-json-transformer` | High | No |
| `@atlaskit/editor-prosemirror` | High | No |
| `@atlaskit/forge-react-types` | High | No |
| `@forge/api` | Moderate | Yes |
| `@forge/bridge` | High | Yes |
| `@forge/manifest` | Moderate | No |
| `@forge/react` | High | Yes |
| `glob` | Moderate | No |
| `minimatch` | Moderate | No |
| `prosemirror-view` | High | No |

## Root advisories and compatibility assessment

The npm report identifies upstream dependency advisories in the Atlassian Forge / Atlaskit dependency tree. The following root advisories were previously checked against the GitHub Advisory Database:

- [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4): affected `glob` versions; first patched version is 14.0.2.
- [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249): affected `minimatch` versions; first patched version is 11.0.1.
- [GHSA-c8x8-7fp4-3x9w](https://github.com/advisories/GHSA-c8x8-7fp4-3x9w): `prosemirror-view` versions below 1.42.3 are affected.

The current Forge packages are pinned by the package manifest to compatible semver ranges: `@forge/api ^8.5.0`, `@forge/bridge ^7.3.0`, and `@forge/react ^12.5.0`. npm's suggested automatic fixes have previously proposed major downgrades of these direct packages. Those changes are not safe to apply without a compatibility review and a new Forge deploy/test cycle.

The transitive constraints observed in the lockfile explain why blindly forcing overrides is unsafe: Forge manifest and Atlaskit packages constrain transitive versions, including `glob` and `prosemirror-view`. Do not force major overrides or downgrade the Forge UI Kit packages merely to silence npm audit. Re-check upstream Atlassian releases and test any override in an isolated branch before considering it for release.

## Install-script warning

The dependency install previously reported that `iframe-resizer@4.4.5` has a postinstall script not covered by npm's `allowScripts` approval. CI leaves that script blocked. Do not approve it merely to remove a warning; first inspect any future package/version change and confirm whether the script is required.

## Release decision

- **No critical advisory** was present in the latest locked-dependency report.
- **Nine high and four moderate findings remain unresolved.** Passing tests and Forge lint do not mean the dependency tree is vulnerability-free.
- The lockfile is now committed and `npm ci` is verified; the earlier reproducibility gap is closed.
- Keep the current compatible Forge package versions. Do not run `npm audit fix --force`.
- Revisit the audit after Atlassian ships patched compatible transitive dependencies, and rerun all tests, Forge lint, deployment and live acceptance before release.


## Latest revalidation — 17 November 2026

The latest locked-dependency audit was re-run by GitHub Actions push workflow [#335](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44026413060) at commit `fc76243643ccfa991613191cfa4aafb7ec88bfab).

- Result remains **13 vulnerable package entries: 9 high, 4 moderate, 0 critical**.
- `npm ci` completed successfully.
- The audit remains report-only for high/moderate findings; it fails CI only when critical findings are present.
- The same workflow passed **4,107 tests**, syntax checks, frontend compilation, Forge CLI lint, development deployment and Jira development installation upgrade.
- Passing these checks does not resolve the dependency advisories. Treat the high/moderate findings as an open release risk.

The current lockfile resolves `@forge/api 8.5.0`, `@forge/bridge 7.3.0`, `@forge/react 12.5.0`, `@forge/manifest 13.9.0`, `@atlaskit/adf-schema 56.7.3`, `@atlaskit/editor-prosemirror 8.0.3`, `prosemirror-view 1.41.5`, `glob 13.0.7`, and `minimatch 10.2.6`. In particular, the locked `prosemirror-view 1.41.5` remains below the previously identified patched version 1.42.3; this is not cleared by the passing app test suite.

No dependency upgrades were made in this documentation-only change. Do not claim the app is vulnerability-free, and do not use `npm audit fix --force`. Any remediation should be isolated, compatibility-reviewed, and followed by the complete CI, Forge deployment and live acceptance gates.


## Isolated remediation investigation — 17 November 2026

This investigation was performed on the separate `security/dependency-remediation` branch, based on the validated application commit `c1fbe07fabadcd6e03f17b993528668609e1b32e`. No production branch dependency versions were changed.

### Findings from the committed lockfile

- `@forge/bridge@7.3.0` depends on `@atlaskit/adf-schema@^56.7.0` and `@forge/manifest@13.9.0`.
- `@forge/react@12.5.0` depends on `@atlaskit/adf-schema`, `@atlaskit/adf-utils`, and `@atlaskit/forge-react-types`.
- Five installed copies of `@atlaskit/editor-prosemirror` (versions 8.0.3 and 9.0.0) declare an exact `prosemirror-view@1.41.5` dependency. The fixed version for GHSA-c8x8-7fp4-3x9w is 1.42.3.
- `@forge/manifest@13.9.0` declares `glob@^13.0.0`; the installed `glob@13.0.7` declares `minimatch@^10.2.2`. The audit's fixed versions are outside those declared major ranges (glob 14.0.2 and minimatch 11.0.1).
- The Forge UI source imports `@forge/react` and `@forge/bridge`; it does not directly import ProseMirror or an editor component. This narrows direct feature exposure but does not remove the vulnerable packages from the installed dependency tree or establish Marketplace compliance.

### Compatibility decision

No package or lockfile override was committed. Forcing `prosemirror-view@1.42.3` would override an exact upstream Atlaskit dependency declaration; forcing `glob@14.0.2` or `minimatch@11.0.1` would cross upstream major-version ranges. The npm audit's proposed direct Forge package fixes include major downgrades, which are not an acceptable blind remediation.

An Atlassian Developer Community report independently describes the same `prosemirror-view@1.41.5` pin in Forge UI Kit dependency trees and reports that an npm override leads to an `npm ls` dependency problem. This is corroborating community evidence, not an official Atlassian remediation commitment.

### Release impact and required next action

Atlassian's current Marketplace cloud-app security requirements explicitly prohibit known high- or critical-severity third-party dependencies. The current audit therefore remains a release blocker even though this app's own UI does not directly expose a ProseMirror editor and all functional tests pass.

The safe next action is to obtain an upstream patched Forge/Atlaskit dependency release or written Atlassian guidance on a supported mitigation. If Atlassian confirms that the vulnerability is not present in the shipped Forge app artifact or provides an accepted mitigation, retain that evidence and rerun the full dependency audit and Forge validation. Do not describe the issue as resolved solely because an override installs or because the affected editor is not directly used.

References:
- [GitHub advisory GHSA-c8x8-7fp4-3x9w](https://github.com/advisories/GHSA-c8x8-7fp4-3x9w) — fixed in `prosemirror-view@1.42.3`.
- [Atlassian Marketplace cloud-app security requirements](https://developer.atlassian.com/platform/marketplace/security-requirements/) — known high/critical third-party vulnerabilities are prohibited.
- [Atlassian Marketplace security enforcement policy](https://developer.atlassian.com/platform/marketplace/marketplace-security-enforcement-policy/) — explains vulnerability handling and remediation expectations.
- [Atlassian Developer Community report](https://community.developer.atlassian.com/t/forge-react-bridge-dependencies-pin-vulnerable-prosemirror-view-1-41-5-ghsa-c8x8-7fp4-3x9w/103359) — corroborates the upstream exact-version pin and override compatibility issue.


## Follow-up registry and override evidence — 17 November 2026

A fresh package-registry check changes the earlier assessment of the ProseMirror override and justifies a controlled CI experiment, but it does not yet establish a completed remediation:

- npm currently lists `prosemirror-view@1.42.9` as the latest stable release. The vulnerability is fixed from 1.42.3 onward. See [npm package versions](https://www.npmjs.com/package/prosemirror-view?activeTab=versions) and [GHSA-c8x8-7fp4-3x9w](https://github.com/advisories/GHSA-c8x8-7fp4-3x9w).
- The October 2026 Atlassian Developer Community thread linked above contains a later follow-up from a developer who tested a root npm override to `prosemirror-view@1.42.3` with Forge React/Bridge. They reported that all ProseMirror instances resolved to 1.42.3 and the corresponding high audit findings fell to zero in their clean test projects.
- The same follow-up clarifies that the `npm ls --all` `ELSPROBLEMS` result in that environment was caused by separate React peer-dependency declarations (`react-scrolllock` and `@atlaskit/analytics-next-stable-react-context` expecting React 16), and persisted both with and without the ProseMirror override. Therefore, the earlier interpretation that the override itself necessarily caused the npm tree error was too strong.
- This is community-reported compatibility evidence, not an official Atlassian support statement and not a test of this repository's exact lockfile, build output, or deployed Forge artifact.

### Updated next experiment

Test a root npm override to the latest stable patched `prosemirror-view` (currently 1.42.9) on this isolated branch only. Regenerate the lockfile using npm in a network-enabled CI runner, preserve npm's registry-provided integrity hash, then run `npm ci`, `npm ls prosemirror-view`, `npm audit --json`, the complete test suite, frontend/syntax checks, Forge CLI lint and a development deployment/live acceptance check. Inspect the built Forge bundle for ProseMirror code as additional evidence, not as a substitute for dependency-policy compliance.

Do not hand-edit or omit the lockfile integrity field, do not apply the override to the main application branch until the complete validation succeeds, and do not claim all high vulnerabilities are resolved unless the full audit confirms it. The separate `glob`/`minimatch` major-version constraints remain independently unresolved.


### Isolated ProseMirror override CI result — 17 November 2026

GitHub Actions run [44027756327](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44027756327) completed successfully on the isolated security branch at commit `8f9c2d68b99ec39ecf533188e5754ecdb2f45c53`.

Verified from the job log and retained artifact:

- `npm install --package-lock-only --ignore-scripts --no-audit --no-fund` succeeded using Node 24.22.2 / npm 11.19.1.
- `npm ci --ignore-scripts` succeeded; 403 packages installed.
- `npm ls prosemirror-view --all` succeeded, and a lockfile assertion confirmed every locked `prosemirror-view` entry is `1.42.9` (patched version).
- `npm audit --json`: 0 high, 0 critical, 6 moderate vulnerabilities (down from the previously recorded 9 high + 4 moderate). Do not describe the dependency tree as vulnerability-free.
- Tests: 4,107 passed, 0 failed, 0 skipped.
- `npm run lint:syntax` and `npm run lint:frontend` both passed.
- CI uploaded artifact `prosemirror-remediation-evidence` (artifact ID `14304290949`) containing the exact regenerated lockfile and JSON audit report. Artifact retention expires 24 November 2026.

The workflow was then extended to commit the CI-generated lockfile to this isolated branch only, after successful validation. That follow-up push and its resulting run must be checked before treating the lockfile as persisted. No changes were made to the main app branch, Forge deployment, or PR #1. The six moderate audit findings remain; the separate `glob`/`minimatch` remediation and Atlassian Marketplace policy review remain open.


## Full isolated override validation — 17 November 2026

A second, broader override experiment was completed on `security/glob-minimatch-experiment`, based on the separately validated application branch. The experiment changes only the isolated branch's npm overrides and generated lockfile; it does not change the main branch or PR #1.

**Successful validation:** [GitHub Actions run #44067874879](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44067874879), commit `a0aa2adca67b9ff7e11eb0c1a9aeb339be6cf6e7`.

- Node 24 / npm lockfile regeneration succeeded.
- `npm ci --ignore-scripts` succeeded.
- The lockfile contains exactly one installed copy of each overridden package: `prosemirror-view@1.42.9`, `glob@14.0.2`, and `minimatch@11.0.1`.
- `npm ls prosemirror-view glob minimatch --all` succeeded with no invalid dependency-tree errors.
- `npm audit --json` reported **0 vulnerabilities: 0 low, 0 moderate, 0 high, 0 critical**.
- Tests: **4,107 passed, 0 failed, 0 skipped**.
- JavaScript syntax checks and frontend JSX compilation passed.
- Authenticated Forge CLI lint completed and reported **No issues found**.
- The CI-generated lockfile was committed to this isolated branch after all checks passed. The run artifact (ID `14319879273`) preserves the lockfile and JSON audit report until 24 November 2026.

### Compatibility and release decision

This is materially stronger evidence than the earlier ProseMirror-only experiment: all three patched versions install together, npm's dependency-tree validation succeeds, the complete test suite passes, Forge CLI lint passes, and npm audit reports zero findings.

However, `glob@14.0.2` and `minimatch@11.0.1` cross the major-version ranges declared by upstream Forge/manifest dependencies. The successful `npm ls`, app tests, and Forge lint reduce the compatibility concern but do not constitute an Atlassian support statement or a deployed runtime test using this exact dependency tree. Therefore:

- Keep the overrides and lockfile isolated until the draft dependency PR is independently reviewed.
- Do not claim that the current main app branch is vulnerability-free; its existing lockfile still reports 9 high and 4 moderate findings.
- Do not deploy or merge the experiment automatically. Require a deliberate dependency review and a full Forge development deploy plus live acceptance before release.
- If Atlassian provides a supported upstream fix or written compatibility guidance, retain it with the PR.

The zero-vulnerability result is an observed npm audit result for this exact isolated lockfile and CI run, not a guarantee against undiscovered vulnerabilities or future advisories.


### Integration validation against the latest application branch — 17 November 2026

The dependency PR's merge-result CI [run #44068485217](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44068485217) tested the dependency changes together with the latest `codegeist/forge-foundation` application branch:

- `npm ci` succeeded and `npm audit` reported **0 vulnerabilities**.
- **4,110 tests passed, 0 failed, 0 skipped**, including the latest backend Teamwork Graph HTTP-response regression tests.
- JavaScript syntax checks and frontend JSX compilation passed.
- Forge CLI lint is skipped on pull-request events by design; the matching authenticated push validation [#44068478540](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44068478540) completed Forge CLI lint with **No issues found**.
- The PR remains draft and has not been deployed with the overridden dependency tree. The zero-audit result is verified, but development deployment/live acceptance of this exact combined tree remains a pre-release gate.


### Forge development deployment with the patched dependency tree — 17 November 2026

The exact dependency tree in this draft PR was deployed successfully to the Forge **development** environment by [GitHub Actions run #44072061196](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44072061196), commit `f94945ca327720bdbe12c72b3705c0a5f6d175ae`.

- `npm ci` installed the committed lockfile successfully (404 packages); npm reported **0 vulnerabilities**.
- The lockfile assertions confirmed `prosemirror-view@1.42.9`, `glob@14.0.2`, and `minimatch@11.0.1`.
- `npm audit --audit-level=low` passed with **0 findings**.
- Forge CLI 15.1.0 lint reported **No issues found**.
- Forge CLI deployed TraceBack Context Engine **version 2.16.0** to the **development** environment. Forge reported the version is eligible for the Runs on Atlassian program.
- This deployment did **not** deploy to the production Forge environment, change the manifest scopes, or run an installation upgrade. The existing development installation remains on the previously configured Jira site; that site is a production Jira tenant, so this is still a controlled development installation, not a separate test tenant.

This materially reduces the dependency compatibility risk because the patched tree passed npm installation, audit, Forge lint, packaging, manifest validation, and an actual Forge development deployment. It is not yet a live-runtime acceptance test of the deployed version: a fresh browser retest is still outstanding, and the Teamwork Graph scopes remain unapproved/disabled. Do not merge or release this draft solely on the basis of the deployment.

The one-off workflow used for this isolated deployment is removed from the final PR diff; the run record remains available at the link above.


## Scoped override hardening — 17 November 2026

A follow-up review narrowed the dependency override configuration on the isolated branch:

- `prosemirror-view@1.42.9` remains a root override because five installed Atlaskit editor packages declare the exact vulnerable `1.41.5` version.
- The `glob@14.0.2` override is now nested under `@forge/manifest` rather than applied globally. The inspected lockfile has one `glob` installation and `@forge/manifest@13.9.0` is its only direct consumer.
- The root `minimatch@11.0.1` override was removed. `glob@14.0.2` itself declares `minimatch@^11.0.0`, and the committed lockfile resolves that dependency to patched `11.0.1`.
- Added `test/dependency-overrides.test.js` to guard the intended override scope and assert that every locked ProseMirror view copy is patched.

This is a blast-radius reduction, not removal of the compatibility concern: `@forge/manifest@13.9.0` still declares `glob@^13.0.0`, while the scoped override supplies 14.0.2. The scoped change and regression test must pass a fresh `npm ci`, full test suite, audit, syntax/frontend checks and authenticated Forge CLI lint before this updated PR head can be considered validated. No app source, manifest scopes, Jira data, or production deployment were changed.


## Rebased scoped override and latest application test base — 17 November 2026

The scoped dependency experiment has been rebased onto application commit `ee32378a385666c4c86adb13a43d3f01ce610c31`, which includes the latest resolver request deadlines, Graph pagination timeout handling, stale-response protection and truthful empty-state copy. The security PR remains limited to dependency configuration, lockfile, regression assertions, CI audit gates and documentation; it does not change the Forge manifest or runtime application source.

The isolated dependency configuration remains:
- Root `prosemirror-view@1.42.9` override to satisfy exact vulnerable Atlaskit pins.
- `glob@14.0.2` scoped only under `@forge/manifest`; this still crosses `@forge/manifest@13.9.0`'s declared `glob@^13.0.0` range.
- No global `minimatch` override; glob 14 declares `minimatch@^11.0.0` and the lockfile resolves `11.0.1`.

The rebased scoped tree passed `npm ci`, `npm ls prosemirror-view glob minimatch --all`, strict `npm audit --audit-level=low` with **zero vulnerabilities**, **4,124 tests (0 failed, 0 skipped)**, syntax/frontend checks and authenticated Forge CLI lint. The PR test log confirms both exact `PackageValidator` integration tests passed. Evidence: [PR run #44080696080](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44080696080); authenticated push validation [#44080687502](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44080687502). The push workflow intentionally skips deployment on `security/**` branches. Keep the PR draft until independent compatibility review and fresh live runtime acceptance are complete.

The app-branch push workflow no longer passes `--confirm-scopes` to Forge installation. CI must not automatically consent to new scopes; any scope addition must be approved explicitly by an Atlassian organization administrator.


## Exact Forge manifest glob call-site compatibility test — 17 November 2026

The published `@forge/manifest@13.9.0` package source was inspected directly at [its `PackageValidator` implementation](https://npmfs.com/package/@forge/manifest/13.9.0/out/validators/package-validator.js). Its only observed `glob` call site is:

```js
return (await (0, glob_1.glob)(pattern)).some((file) => fs_1.default.lstatSync(file).isFile());
```

It uses the named asynchronous `glob(pattern)` API with no special options, classes, or internal exports. The upstream glob 14 package retains the named `glob()` API. To turn that source review into executable evidence, this PR adds a test that invokes the actual exported `PackageValidator` from `@forge/manifest@13.9.0` against a temporary matching file and a missing-file pattern while the lockfile resolves glob 14. This tests the exact consumer path rather than only testing `glob` in isolation.

This narrows the practical compatibility concern but does not erase the declared semver mismatch: the Atlassian package still specifies `glob@^13.0.0`. Retain the explicit override, its source review, the integration test, and the CI result for reviewer visibility. Do not call this an Atlassian-supported combination unless Atlassian confirms it.


## Controlled development deployment of the scoped tree — 17 November 2026

After the direct `@forge/manifest@13.9.0` consumer tests passed, the exact scoped dependency tree was deployed to the Forge **development** environment by [GitHub Actions run #44081294538](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44081294538), branch head `8f71a4280d5804336e2017c6843256f718af77e8`.

- `npm ci`, `npm ls prosemirror-view glob minimatch --all`, 4,124 tests, syntax/frontend checks, and authenticated Forge CLI lint passed.
- Strict npm audit on the matching PR validation remains **0 vulnerabilities** ([#44081054112](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44081054112)).
- Forge CLI deployed the scoped tree as development app version **2.21.0**; Jira reported the existing development installation was already at the latest version.
- The install command did not pass `--confirm-scopes`; no automatic scope consent was requested.
- This is a controlled development deployment on `Atlassian tenant domain withheld`, which Forge identifies as a production Jira site. It is not a production environment deployment, separate test tenant, or judge installation.
- A fresh browser retest of version 2.21.0 is still outstanding. The four Teamwork Graph scopes and representative real linked-record acceptance remain separate administrator/runtime gates.

The workflow's temporary exact-branch development-deploy condition has been reverted after this one validation run. Future security-branch pushes will not automatically deploy; the normal application branch workflow remains the only automatic development deployment path. It still does not auto-consent to scopes.


## Exact synchronized dependency-branch validation — 17 November 2026

The current scoped dependency candidate resolves `prosemirror-view@1.42.9`, `glob@14.0.2` only beneath `@forge/manifest`, and `minimatch@11.0.8` beneath that glob dependency.

GitHub Actions PR validation [#44093045715](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44093045715) on commit `8f2d5e24252f0c1969af38fbb6192825314fb133` completed successfully:
- `npm ci` and the dependency-tree assertions passed.
- Strict `npm audit --audit-level=low` reported **0 vulnerabilities**.
- **4,134 tests passed, 0 failed, 0 skipped**.
- JavaScript syntax checks and frontend JSX compilation passed.
- Forge CLI lint and development deployment were skipped on this PR event by workflow design; the exact `minimatch@11.0.8` tree has not yet been deployed or browser-accepted.

The tested commit is the latest package/lockfile revision. Subsequent workflow-only commits were used to inspect the push/deployment guard and then restore its original condition; they did not change package versions, lockfile contents, application source, or manifest scopes. The branch remains draft. Do not merge until an authenticated Forge CLI validation and controlled development deployment/live acceptance of this exact lockfile have been completed, and the `glob@14.0.2` semver override has been independently accepted.


### Advisory reachability review — 17 November 2026

The GitHub-reviewed advisory [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) / [OSV record](https://osv.dev/vulnerability/GHSA-3g3m-2fjr-6pw4) describes an availability flaw when a glob walk is cancelled through `AbortSignal` or `AbortSignal.timeout()`: traversal can continue after cancellation. The advisory identifies the patched release as `glob@14.0.2`; the current `@forge/manifest@13.9.0` metadata still declares `glob@^13.0.0` ([npm package record](https://www.npmjs.com/package/%40forge/manifest)).

The inspected `PackageValidator` call site invokes the named asynchronous `glob(pattern)` API without passing an AbortSignal or timeout option. This means the specific cancellation-bypass precondition is not apparent in that observed call path. It is useful reachability evidence, not proof that every consumer path in the Forge toolchain is unaffected. The scoped override still uses the patched release, and the exact consumer integration tests still exercise matching and missing `extraFiles` patterns.

Decision: keep the override scoped to `@forge/manifest`, preserve the cross-major caveat, and do not describe the combination as Atlassian-supported. No patched 13.x release is identified by the current advisory record. Revisit when Atlassian publishes a compatible `@forge/manifest` release or provides written compatibility guidance.


## Latest synchronized dependency candidate validation — 17 November 2026

The branch was synchronized with the latest core acceptance documentation and CI workflow in merge commit `8ceb46e065213c6747aa8fac0ac791694ab9c216`.

- Push CI [#44104766251](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44104766251): **4,134 tests passed, 0 failed, 0 skipped**; locked install, installed dependency-tree assertions, syntax/frontend checks and authenticated Forge CLI lint passed.
- Matching PR CI [#44104778434](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44104778434): **4,134 tests passed, 0 failed, 0 skipped**; strict `npm audit --audit-level=low` reported **0 vulnerabilities**.
- The current lockfile still resolves one scoped `glob@14.0.2` beneath `@forge/manifest@13.9.0`, with `minimatch@11.0.8` beneath it. No global glob or minimatch override is used.
- The direct `PackageValidator` integration tests and the inspected `glob(pattern)` consumer call provide compatibility/reachability evidence, not an Atlassian support guarantee. The declared `^13.0.0` semver range remains incompatible with the overridden major.
- The synchronized security branch intentionally skips Forge deployment. No new scope consent, production installation, or live browser acceptance occurred.

The candidate remains draft and unmerged pending independent compatibility review. The core app's 9 high and 4 moderate audit findings are not cleared by this isolated zero-finding result.


## Release-gate tracking — 18 November 2026

GitHub issue [#6: Resolve Forge transitive high-severity advisories with an upstream-supported dependency tree](https://github.com/251fa04c84-boop/traceback-context-engine/issues/6) is now the canonical open release blocker.

Atlassian's current [cloud-app security requirements](https://developer.atlassian.com/platform/marketplace/security-requirements/) prohibit known high- or critical-severity third-party dependencies. The [Marketplace Security Enforcement Policy](https://developer.atlassian.com/platform/marketplace/marketplace-security-enforcement-policy/) specifies remediation timelines and an extension process for genuine upstream/platform-owned blockers.

The core branch still reports **9 high, 4 moderate, 0 critical**. The isolated zero-finding candidate remains unmerged because its `glob@14.0.2` override crosses the declared `@forge/manifest@13.9.0` `^13.0.0` range. Passing integration tests and Forge CLI lint do not constitute Atlassian compatibility approval.

**Release decision:** do not merge the candidate or claim Marketplace security compliance until a supported upstream dependency tree or written Atlassian mitigation is available, followed by exact-head CI and controlled live acceptance. Keep the existing fail-closed audit-report guard.


## Additional Forge-managed Node.js runtime advisory — 18 November 2026

Atlassian's Marketplace Developer Community published advisory [CVE-2026-111497: Node.js dependencies](https://community.developer.atlassian.com/t/security-advisory-cve-2026-111497-node-js-dependencies/103572). It describes a Brotli decompression issue that can affect Node.js applications processing attacker-influenced Brotli-encoded responses. Atlassian states that it is updating Forge-managed runtimes and directs developers still using end-of-life Node.js 18.x or 20.x to move to Node.js 22.x or 24.x and redeploy. The advisory lists upstream fixed versions **22.23.4, 24.22.1 and 26.12.1**.

TraceBack's current `manifest.yml` declares `app.runtime.name: nodejs24.x`; it does not declare Node.js 18 or 20. This satisfies the major-version migration direction in the advisory. However, the manifest selects a Forge-managed runtime major, not an independently pinned Node.js patch release. Repository inspection cannot prove which patched Node.js 24 patch level currently executes in Atlassian's managed runtime.

**Follow-up:** retain Node.js 24.x, monitor Atlassian's Forge runtime update confirmation, and redeploy the app after the managed runtime fix is confirmed if Atlassian requires redeployment. Do not attempt to bundle or override the Forge-managed Node runtime from application dependencies. This platform-runtime advisory is tracked separately from the npm dependency audit counts above.


## CI revalidation — 18 November 2026

The Forge-managed runtime advisory note above was committed as `4b421fa7847f35fb8e0db4f72f6faef991f64d64`. Its push workflow [#44250805927](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44250805927) completed successfully. The job installed Node.js **24.22.2** on the GitHub Actions runner (the workflow requests Node.js 24), completed `npm ci`, ran the dependency audit, all **4,131 tests**, syntax checks, and frontend bundle compilation. The audit still reports **9 high, 4 moderate, 0 critical** vulnerabilities. The Forge CLI validation and deployment steps were skipped in this documentation-only run; this run does not verify the Forge-managed app runtime's patch level or constitute a new app deployment/live acceptance.

Atlassian's current Forge CLI setup documentation requires Node.js **22.23.4 or later** on the 22.x line, or **24.22.1 or later** on the 24.x line. The observed CI runner version 24.22.2 satisfies that local CLI requirement. This is distinct from the Forge-hosted app runtime selected by `manifest.yml`, whose exact patch version remains platform-managed and unverified from this repository.


## External upstream confirmation and escalation evidence — 18 November 2026

A public Atlassian Developer Community thread independently reports the same upstream dependency condition observed in this repository: Forge UI Kit applications using `@forge/react` and `@forge/bridge` receive `@atlaskit/editor-prosemirror`, whose published 9.0.0 dependency graph pins vulnerable `prosemirror-view@1.41.5` even when the application does not directly use ProseMirror editing. The thread reports that overriding `prosemirror-view` to the patched 1.42.3 line removed the high-severity audit findings in a clean test tree. A participant recommends an Atlassian Ecosystem Support Request because the vulnerable pin originates in Atlassian-owned packages. This is community reproduction and advice, not a formal Atlassian support statement.

Reference: https://community.developer.atlassian.com/t/forge-react-bridge-dependencies-pin-vulnerable-prosemirror-view-1-41-5-ghsa-c8x8-7fp4-3x9w/103359

The repository's isolated PR #11 goes further to `prosemirror-view@1.42.9`, with clean dependency-tree validation and 0 high / 6 moderate audit findings on its exact tested implementation commit. It remains a separate draft. This evidence supports keeping the narrow ProseMirror-only remediation as the preferred candidate for technical review; it does not justify merging without exact-head validation, runtime review, and an upstream compatibility decision.

**Escalation action:** request written Atlassian guidance on (1) the Marketplace treatment of this transitive high-severity finding when the dependency is pinned by Atlassian's own Forge UI packages, (2) the supported patched dependency version or release ETA, and (3) whether a temporary documented mitigation/extension is available while the upstream pin is corrected. Attach the exact `npm ls prosemirror-view --all`, `npm audit --json`, lockfile, and CI evidence from PR #11. Do not claim that the community thread grants a Marketplace exception.

**Decision unchanged:** main candidate baseline remains 9 high, 4 moderate, 0 critical; PR #11 remains draft/unmerged; the cross-major glob override experiment remains rejected for release. No dependency override is promoted to the release branch by this documentation update.

**Observed on PR #69 head** `b47c301b3c3ec67fd0d279102389eb2f92d0be16`, workflow [#48743927127](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/48743927127):

- `npm ci`, complete locked-tree inspection, and the ProseMirror dependency-tree validation completed successfully.
- The audit gate failed with **6 moderate, 0 high, 0 critical** findings. The job skipped `npm test`, incident fixtures, syntax/frontend lint, and Forge CLI validation; no test result should be inferred from this run.
- The six affected package entries are `@forge/bridge`, `@forge/manifest`, `cheerio`, `cheerio-select`, `css-select`, and `css-what`. The shared chain is `@forge/manifest@13.9.1 -> cheerio@1.2.0 -> cheerio-select@2.1.0 -> css-select@5.2.2 / css-what@6.2.2`.
- `@forge/manifest@13.9.1` declares `cheerio@^1.2.0` and `glob@^13.0.0`; `cheerio-select@2.1.0` declares `css-select@^5.1.0` and `css-what@^6.1.0`. The lockfile therefore remains on the affected css-what 6.x line.
- The separate full-tree warning remains `react@18.3.1` against `react-scrolllock@5.0.1`'s `react@^16.3.0` peer range; the workflow reports it as a warning, not an audit finding.

### Upstream compatibility research

The css-what maintainer's [v8.1.0 release](https://github.com/fb55/css-what/releases) documents fixes for deeply nested selector parsing and serialization, and GitHub's [GHSA-9j36-46c5-8qff](https://github.com/advisories/GHSA-9j36-46c5-8qff) identifies 8.1.0 as the patched version. However, the currently locked published dependency ranges do not admit css-what 8.x. The current upstream GitHub default-branch manifests for [cheerio-select](https://github.com/cheeriojs/cheerio-select/blob/master/package.json) and [css-select](https://github.com/fb55/css-select/blob/master/package.json) now declare css-what 8.1-compatible dependency lines, but that repository-head observation is **not evidence that a compatible npm release is published or that Atlassian has adopted it**.

### Fresh Atlassian package publication check — 11 December 2026

The registry now lists stable `@forge/bridge@7.5.0` and `@forge/manifest@13.10.0`. The exact-head audit still reports the bridge and manifest entries as affected: its published ranges include bridge through `7.5.1-next.3` and manifest through `13.11.0-next.3`. Therefore these newly published stable versions do not, by themselves, clear the advisories. The registry's `@forge/manifest` page and Forge organization listing show the 13.10.0 publication; the bridge package page shows 7.5.0 as latest. Do not refresh the lockfile on version-number assumptions alone; first confirm the resolved dependency graph and audit output for the candidate.

### Release-gate decision

Do not force css-what 8.x under the current css-select 5 / cheerio-select 2 published ranges, and do not lower or bypass the audit threshold. The safe path is to wait for a published compatible cheerio-select/css-select/Cheerio chain or a compatible Atlassian Forge manifest release, then regenerate the lockfile and run the full tests, incident fixtures, lint, Forge CLI validation, and audit on the exact candidate head. PR #69 remains draft/unmerged; no deployment or tenant change is authorized by this evidence.

---

## Exact-head zero-audit dependency validation — 2 December 2026

**Current candidate snapshot:** `b8bb3aa5943b32e417e3a72b92e1ba3f6528bc36` on PR #59 passed exact-head CI [#46792443951](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46792443951): **4,166 tests passed, 0 failed, 0 skipped**, complete locked-tree checks, syntax checks and frontend compilation. The exact CI npm audit summary is **0 critical, 0 high, 0 moderate, 0 low (0 total)**. This source/dependency snapshot was deployed to Forge staging and upgraded on the separate developer site as app version **2.5.0** in [run #46793463235](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46793463235); this is not live browser acceptance of Jira, Teamwork Graph, Rovo or MCP.

### Tested override set

- `prosemirror-view@1.42.9` — same-major fix for the previous high-severity ProseMirror advisory.
- `glob@14.0.6` — patched release for GHSA-qxr8-q827-836c.
- `minimatch@11.0.10` — patched release beyond the newly disclosed minimatch 11.0.0–11.0.6 regression and the minimatch 11.0.7 escape/cache advisories; see the [maintainer advisory index](https://github.com/isaacs/minimatch/security/advisories) and [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4).

The isolated compatibility experiment [#46786212861](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46786212861) regenerated and installed the lockfile, reported no npm tree problems for the overridden `glob`/`minimatch` path, passed the zero-vulnerability audit, passed **4,166 tests**, syntax checks and frontend compilation, and ran pinned Forge CLI 15.1.0 lint with **“No issues found.”** This was an isolated experiment; it did not deploy or install the app.

An earlier `minimatch@11.0.1` trial was rejected: npm audit found two high-severity findings, including [GHSA-cf2h-pxjq-68xw](https://github.com/advisories/GHSA-cf2h-pxjq-68xw), which affects minimatch 11.0.0–11.0.6. The current 11.0.10 selection avoids that affected range and the experiment returned zero findings.

### CI enforcement added — 2 December 2026

The candidate CI now fails closed when npm audit reports any critical, high, or moderate advisory, and fails on any unreviewed invalid peer/version constraint. The only current exception is the documented `react@18.3.1` / `react-scrolllock@5.0.1` peer mismatch; missing or extraneous packages always fail. Exact-head CI [#46788337477](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46788337477) passed this stricter policy with **0 npm audit findings**, **4,166/4,166 tests**, syntax checks and frontend compilation. The reviewed React peer mismatch was surfaced as a warning, not hidden.

### Compatible Forge SDK minor refresh — 2 December 2026

An isolated follow-up refreshed the lockfile to the latest versions within the existing declared Forge SDK semver ranges: `@forge/api@8.5.1`, `@forge/bridge@7.4.0`, `@forge/react@12.6.0`, `@forge/resolver@2.0.2`, and transitive `@forge/manifest@13.9.1`. The glob/minimatch overrides remained `14.0.6` / `11.0.10`.

The exact lockfile was exercised in isolated CI [#46787558693](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46787558693): `npm ci`, zero-vulnerability audit, **4,166 tests**, syntax/frontend checks, and pinned Forge CLI 15.1.0 lint all passed. Full-tree inspection still reports the one React/react-scrolllock peer mismatch described below; the refresh did not eliminate it. The same SDK lockfile is now in PR #59's candidate snapshot, which passed exact-head CI [#46788337477](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46788337477). PR-event CI skips Forge CLI lint by design.

### Remaining non-audit peer constraint

The latest full-tree inspection also reports one upstream peer/version warning: `react@18.3.1` is marked invalid against `react-scrolllock@5.0.1`'s declared `react@^16.3.0` peer range, reached through `@atlaskit/modal-dialog@17.2.5`. The lockfile has no missing or extraneous packages; the CI workflow reports this peer mismatch as a warning rather than failing the build. This is distinct from the npm security audit, which reports zero advisories on the candidate. Do not describe the entire dependency tree as warning-free. A separate Forge SDK minor refresh can be evaluated to see whether the upstream peer range is corrected, but it must pass the same full test, audit, tree, syntax, frontend and Forge lint checks before adoption.

### Compatibility caveat

The `glob@14.0.6` override is outside `@forge/manifest@13.9.0`'s declared `glob@^13.0.0` range, and `minimatch@11.0.10` is a major-line override. The exact tested tree installed cleanly, `npm ls glob minimatch --all` reported no problems for the overridden path, all app tests passed, and Forge CLI lint passed on the isolated experiment. This is materially stronger than the earlier untested override, but it remains an override across upstream dependency ranges and must stay under review until a supported upstream Forge range or maintainer confirmation is available. No forced auto-upgrade was used.

**Release evidence:** exact PR CI #46786480574 skips Forge CLI lint on pull-request events by workflow design. The separate isolated experiment #46786212861 did run Forge CLI lint successfully. Neither run deployed the app or establishes live Jira/Rovo/Teamwork Graph acceptance.

---

## Current audit and registry recheck — 1 December 2026

**Validated security candidate:** PR #59 head `d17a7e8400f6d5d34c317c88c8ebdc70f44df4b4` passed [PR CI #46683851108](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46683851108): **4,166 tests passed, 0 failed, 0 skipped**, syntax checks, frontend compilation, and `npm ls prosemirror-view --all`.

**Current npm audit:** **0 critical, 0 high, 2 moderate**. The same-major ProseMirror override below removes the prior nine high findings. The remaining two package entries are `glob` and `minimatch`; the lockfile is not audit-clean.

### ProseMirror high-severity remediation

- Candidate override: `prosemirror-view@1.42.9`, a same-major update above the advisory's patched minimum `1.42.3`.
- Lockfile resolves all `prosemirror-view` paths to `1.42.9`; the nested `prosemirror-model@1.25.13` entry is recorded in the committed lockfile.
- CI explicitly runs `npm ls prosemirror-view --all` and passed on the exact candidate.
- Advisory: [GHSA-c8x8-7fp4-3x9w](https://github.com/advisories/GHSA-c8x8-7fp4-3x9w). It describes XSS in ProseMirror paste handling. This establishes a vulnerable prior dependency version, not an app-specific exploitable paste path in TraceBack.
- The override is taken from independently tested PR #39, then revalidated on the current Rovo/security candidate. PR #39's earlier exact CI passed its own tests; PR #59 CI above validates the combined candidate.

### Remaining moderate findings

| Package | Locked version | Advisory | Affected range | Fixed version |
| --- | --- | --- | --- | --- |
| `glob` | 13.0.7 | [GHSA-qxr8-q827-836c](https://github.com/advisories/GHSA-qxr8-q827-836c) | `>=13.0.5 <=14.0.5` | 14.0.6 |
| `minimatch` | 10.2.6 | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) | `>=7.0.0 <11.0.1` | 11.0.1 |

The glob advisory was published on 1 December 2026. It concerns `ignore` patterns not receiving the `braceExpandMax` limit and is fixed in `glob@14.0.6`; see the [GitHub advisory](https://github.com/advisories/GHSA-qxr8-q827-836c) and [OSV record](https://osv.dev/vulnerability/GHSA-qxr8-q827-836c). The current `@forge/manifest@13.9.1` dependency metadata still declares `glob@^13.0.0`, so the patched glob 14 release is outside the upstream declared range. The earlier glob14.0.2 experiment is now also below the new patched version.

`glob@13.0.7` depends on the affected minimatch 10.x line; the minimatch advisory is fixed from 11.0.1. Resolving both moderate findings through the newer glob release therefore requires a cross-major override against the current Forge manifest dependency contract. That override remains unapproved and is **not** applied to this candidate.

### Current stable Forge package versions found in the registry

| Package | Current candidate lock | Latest stable found |
| --- | --- | --- |
| `@forge/api` | 8.5.0 | 8.5.1 |
| `@forge/bridge` | 7.3.0 | 7.4.0 |
| `@forge/react` | 12.5.0 | 12.6.0 |
| `@forge/manifest` | 13.9.0 | 13.9.1 |
| `prosemirror-view` | 1.42.9 | 1.44.0 |

Registry sources: [Forge npm organization](https://www.npmjs.com/org/forge), [@forge/react](https://www.npmjs.com/package/%40forge/react), [prosemirror-view](https://www.npmjs.com/package/prosemirror-view). Newer stable direct Forge versions fit the current package.json ranges, but the current lockfile has not yet been refreshed to them. Updating those SDK packages may improve the transitive tree but is not assumed to resolve the two moderate findings until npm audit confirms it.

### Release decision

- ProseMirror: prior 9 high findings remediated in this candidate; exact dependency-tree assertion and CI passed.
- Current audit: **0 critical, 0 high, 2 moderate**; do not call the tree vulnerability-free.
- Keep the glob 14 / minimatch 11 cross-major override out of the release candidate until Atlassian provides a compatible `@forge/manifest` range or an independently reviewed compatibility case is accepted.
- Next safe experiment: refresh the direct Forge packages to the current stable versions in a separate dependency branch, regenerate the lockfile, and rerun the complete audit/test/Forge validation suite.
- No forced upgrade, production deploy, scope consent, or site installation was performed.
---

## Current upstream package recheck — 18 November 2026, 14:08 IST

The exact-head Rovo candidate CI [#44261385532](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44261385532) reran the committed lockfile audit. It still reports **13 vulnerable package entries: 9 high, 4 moderate, 0 critical**. The same run passed **4,159 tests, 0 failures, 0 skipped**, syntax/frontend checks, and authenticated Forge CLI lint (No issues found).

The audit package list remains:
- High: `@atlaskit/adf-schema`, `@atlaskit/adf-schema-generator`, `@atlaskit/adf-utils`, `@atlaskit/editor-json-transformer`, `@atlaskit/editor-prosemirror`, `@atlaskit/forge-react-types`, `@forge/bridge`, `@forge/react`, and `prosemirror-view`.
- Moderate: `@forge/api`, `@forge/manifest`, `glob`, and `minimatch`.

A fresh public npm registry check on 18 November shows the latest stable Atlassian Forge releases are still `@forge/api@8.5.0`, `@forge/bridge@7.3.0`, `@forge/react@12.5.0`, and `@forge/manifest@13.9.0`. Those match the app's current declared dependency lines; the current npm audit still flags the installed tree. Sources: [@forge/api](https://www.npmjs.com/package/%40forge/api), [@forge/bridge](https://www.npmjs.com/package/%40forge/bridge), [@forge/react](https://www.npmjs.com/package/%40forge/react), [@forge/manifest](https://www.npmjs.com/package/%40forge/manifest).

The latest Forge package listings show prerelease `next`/experimental versions, but no stable patched release was identified in this check. Do not substitute prereleases in a production dependency tree without explicit Atlassian support and full compatibility testing. npm's suggested automatic fixes still propose major downgrades (including `@forge/bridge@5.5.0`, `@forge/react@11.4.0`, and `@forge/api@6.1.1`), which are not acceptable blind fixes.

**Current decision:** the core/rovo-integrated lockfile is still not audit-clean. The isolated dependency candidate's zero-vulnerability result remains a separate, cross-major override experiment, not the supported fix. Keep issue #6 open and PR #2 isolated. Next safe step is upstream Atlassian confirmation or a stable compatible Forge/Atlaskit release; then regenerate the lockfile and repeat npm audit, dependency-tree checks, tests, Forge lint, development deploy, and live test-site acceptance.
 
> **Fresh package-level audit diagnosis — 18 November 2026, 12:30 IST.** I inspected the raw npm audit JSON printed by exact code/test CI run [#44254554894](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44254554894), rather than relying only on the aggregate count. It reports 13 vulnerable package entries: 9 high, 4 moderate, 0 critical.
>
> The high findings form one Atlaskit/Forge UI dependency chain: `@atlaskit/adf-schema`, `@atlaskit/adf-schema-generator`, `@atlaskit/adf-utils`, `@atlaskit/editor-json-transformer`, `@atlaskit/editor-prosemirror`, `@atlaskit/forge-react-types`, and `prosemirror-view`. The root ProseMirror advisory is [GHSA-c8x8-7fp4-3x9w](https://github.com/advisories/GHSA-c8x8-7fp4-3x9w), fixed at `prosemirror-view@1.42.3`; the current audit's automatic fix suggestion points to `@forge/bridge@5.5.0`, a major downgrade from the app's declared `^7.3.0`. npm also suggests `@forge/react@11.4.0` for the affected UI chain, a major downgrade from declared `^12.5.0`. Neither is an acceptable blind fix.
>
> The moderate findings are `@forge/api`, `@forge/manifest`, `glob`, and `minimatch`. npm suggests `@forge/api@6.1.1`, a major downgrade from declared `^8.5.0`, as a broad automatic fix. The `glob` advisory [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) is fixed only from `glob@14.0.2`; all `glob@13.x` releases remain affected, while current `@forge/manifest@13.9.0` declares `glob@^13.0.0`. This is the precise upstream compatibility deadlock: a supported `@forge/manifest` release with an updated dependency range (or a vendor-confirmed fix) is needed to remove this finding without crossing the declared major range. The minimatch finding is fixed from `11.0.1`, but newer November 2026 advisories mean the isolated candidate's `11.0.8` must be retained or refreshed after checking the full advisory set.
>
> **Decision:** do not apply npm's suggested Forge major downgrades, do not force a `glob@14` override into the core branch, and do not merge dependency PR #2. This audit diagnosis is evidence for an upstream Atlassian dependency update request, not proof that any finding is exploitable through TraceBack's own code. Reassess when Atlassian publishes compatible Forge package releases; then run npm audit, full tests, Forge CLI lint, test-site deployment and live acceptance.
>
> **Latest release-gate snapshot — 18 November 2026, 12:25 IST.** Core test baseline `c54570504e6bc0db8ae5aea9f99ce5157a7c7d8f` passed [CI #44254554894](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44254554894): **4,137 tests, 0 failures**, syntax and frontend compilation, Node.js 24.22.2. Audit still reports **9 high, 4 moderate, 0 critical**. No new app deployment occurred.
>
> The isolated dependency PR #2 is now 57 commits ahead / 26 behind core and remains not mergeable. Its lockfile still uses `glob@14.0.2` / `minimatch@11.0.8`, whereas npm lists `glob@14.0.6` / `minimatch@11.0.9`. `@forge/manifest@13.9.0` remains current and declares `glob@^13.0.0`. The latest patches have not been integrated into a committed lockfile or validated against the real Forge PackageValidator. A newer patch version does not resolve the cross-major support issue. Keep the candidate isolated and unmerged.
>
> **Current package-version and release-gate update — 18 November 2026.** The latest core CI run [#44253146366](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44253146366) passed **4,131 tests, 0 failures** on core head `ae5555a37069b02a0fd6a8f2cdc370735741a164`; it used Node.js 24.22.2, passed syntax/frontend checks, and still reported **9 high, 4 moderate, 0 critical**. This was a documentation-only run; Forge CLI lint and deployment were skipped.
>
> A fresh npm registry check finds `@forge/manifest@13.9.0` still current, while `glob@14.0.6` and `minimatch@11.0.9` are newer than the isolated candidate's locked `glob@14.0.2` / `minimatch@11.0.8`. Sources: [@forge/manifest](https://www.npmjs.com/package/%40forge/manifest), [glob](https://www.npmjs.com/package/glob), [minimatch](https://www.npmjs.com/package/minimatch). These newer package versions have **not** been integrated into a lockfile or validated in TraceBack. The manifest package still declares the `glob@^13.0.0` compatibility range, so moving to glob 14 remains an override outside the upstream declared range. Updating the isolated experiment to newer patch releases may improve advisory coverage but does not resolve this compatibility issue. Do not merge or represent the candidate as upstream-supported until an Atlassian-compatible dependency tree is established and tested.
>
> Dependency candidate PR #2 remains draft and unmergeable; its branch is 57 commits ahead / 12 behind core. Core remains at 9 high / 4 moderate. No `npm audit fix --force`, production dependency override, or deployment has been performed.
>
## Authoritative current snapshot — 17 November 2026

> This section supersedes earlier historical statements below where they list `minimatch@11.0.1` as the current lockfile version or imply that an npm audit alone is sufficient.

The current isolated `security/glob-minimatch-experiment` branch lockfile resolves:

| Package | Locked version | Scope |
| --- | --- | --- |
| `prosemirror-view` | `1.42.9` | Root override for exact Atlaskit pins |
| `glob` | `14.0.2` | Scoped under `@forge/manifest` |
| `minimatch` | `11.0.8` | Scoped under `@forge/manifest > glob` |

**Why minimatch was refreshed:** the earlier `11.0.1` lockfile passed npm audit, but a new advisory published on 10 November 2026 affects `minimatch@11.0.0–11.0.6` and is fixed in `11.0.7` ([GHSA-cf2h-pxjq-68xw](https://github.com/isaacs/minimatch/security/advisories/GHSA-cf2h-pxjq-68xw)). A second advisory affects `11.0.3–11.0.7` and is fixed in `11.0.8` ([GHSA-hqmv-qgp3-jx75](https://github.com/isaacs/minimatch/security/advisories/GHSA-hqmv-qgp3-jx75)). The current lockfile therefore uses `11.0.8`, not the older `11.0.1`. This is a deliberate manual advisory check in addition to npm audit. A third advisory published on 11 November affects `minimatch@7.4.0–11.0.7` and is also fixed in `11.0.8` ([GHSA-c859-jr93-m5j4](https://github.com/isaacs/minimatch/security/advisories/GHSA-c859-jr93-m5j4)); it concerns `minimatch.escape()` failing to preserve literal matching for several edge cases. The current `11.0.8` lock therefore clears the published affected range for all three November 2026 minimatch advisories checked here. This does not change the separate `glob@14.0.2` versus `@forge/manifest` declared `^13.0.0` compatibility caveat.

**Latest exact-head validation:**
- PR validation [#44099917882](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44099917882) on exact documentation follow-up head `b42b792d771a134af24b2817f705f8d06700d2fe`: **4,134 tests passed, 0 failed, 0 skipped**; strict `npm audit --audit-level=low` passed with **0 vulnerabilities**; syntax and frontend checks passed.
- Authenticated push validation [#44099908018](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44099908018) on the same exact head: **4,134 tests**, `npm audit` **0 vulnerabilities**, dependency tree validation, syntax/frontend checks and Forge CLI lint (**No issues found**).
- `npm ls prosemirror-view glob minimatch --all` confirms the intended versions and no invalid tree.
- Direct integration tests against the actual `@forge/manifest@13.9.0` `PackageValidator` pass for a matching and a missing `extraFiles` glob.

**Remaining compatibility caveat:** `@forge/manifest@13.9.0` declares `glob@^13.0.0`, while the patched glob advisory is fixed in `glob@14.0.2`. The scoped override therefore crosses the declared major range. The inspected consumer call site and direct PackageValidator tests reduce risk but do not establish Atlassian support. Keep this PR draft pending independent compatibility review.

The app branch still has **9 high and 4 moderate** findings until this PR is integrated. The 0-finding audit applies only to this isolated lockfile. Version 2.21.0 was deployed earlier with the prior minimatch lock; the exact 11.0.8 tree has **not** been deployed or browser-accepted. The four Teamwork Graph scopes and fresh live acceptance remain outstanding. No production deployment, scope consent, Marketplace publication or Devpost submission has occurred.

# Dependency audit record

## Latest locked-dependency report

- Source: GitHub Actions CI run [#301](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44012419499)
- Commit inspected: `516d101cc6fb676daf3571a857e83e22278bbbaa`
- Date: 17 November 2026 (UTC)
- Lockfile: `package-lock.json` is committed; CI successfully used `npm ci`.
- Result: **13 vulnerable package entries — 9 high, 4 moderate, 0 critical**.
- Automated tests: **38 passed, 0 failed**.
- Syntax checks, frontend JSX bundle compilation, and authenticated Forge CLI lint all passed in CI run #301. Forge CLI reported **No issues found**. The PR-triggered CI run #302 also passed tests, syntax and frontend compilation; its Forge CLI step was skipped by its workflow condition.
- The audit command is report-only. No dependency upgrades or `npm audit fix --force` were applied. The latest run #301 re-confirmed the same 13 findings.

| Package | Severity | Direct dependency |
| --- | --- | --- |
| `@atlaskit/adf-schema` | High | No |
| `@atlaskit/adf-schema-generator` | High | No |
| `@atlaskit/adf-utils` | High | No |
| `@atlaskit/editor-json-transformer` | High | No |
| `@atlaskit/editor-prosemirror` | High | No |
| `@atlaskit/forge-react-types` | High | No |
| `@forge/api` | Moderate | Yes |
| `@forge/bridge` | High | Yes |
| `@forge/manifest` | Moderate | No |
| `@forge/react` | High | Yes |
| `glob` | Moderate | No |
| `minimatch` | Moderate | No |
| `prosemirror-view` | High | No |

## Root advisories and compatibility assessment

The npm report identifies upstream dependency advisories in the Atlassian Forge / Atlaskit dependency tree. The following root advisories were previously checked against the GitHub Advisory Database:

- [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4): affected `glob` versions; first patched version is 14.0.2.
- [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249): affected `minimatch` versions; first patched version is 11.0.1.
- [GHSA-c8x8-7fp4-3x9w](https://github.com/advisories/GHSA-c8x8-7fp4-3x9w): `prosemirror-view` versions below 1.42.3 are affected.

The current Forge packages are pinned by the package manifest to compatible semver ranges: `@forge/api ^8.5.0`, `@forge/bridge ^7.3.0`, and `@forge/react ^12.5.0`. npm's suggested automatic fixes have previously proposed major downgrades of these direct packages. Those changes are not safe to apply without a compatibility review and a new Forge deploy/test cycle.

The transitive constraints observed in the lockfile explain why blindly forcing overrides is unsafe: Forge manifest and Atlaskit packages constrain transitive versions, including `glob` and `prosemirror-view`. Do not force major overrides or downgrade the Forge UI Kit packages merely to silence npm audit. Re-check upstream Atlassian releases and test any override in an isolated branch before considering it for release.

## Install-script warning

The dependency install previously reported that `iframe-resizer@4.4.5` has a postinstall script not covered by npm's `allowScripts` approval. CI leaves that script blocked. Do not approve it merely to remove a warning; first inspect any future package/version change and confirm whether the script is required.

## Release decision

- **No critical advisory** was present in the latest locked-dependency report.
- **Nine high and four moderate findings remain unresolved.** Passing tests and Forge lint do not mean the dependency tree is vulnerability-free.
- The lockfile is now committed and `npm ci` is verified; the earlier reproducibility gap is closed.
- Keep the current compatible Forge package versions. Do not run `npm audit fix --force`.
- Revisit the audit after Atlassian ships patched compatible transitive dependencies, and rerun all tests, Forge lint, deployment and live acceptance before release.


## Latest revalidation — 17 November 2026

The latest locked-dependency audit was re-run by GitHub Actions push workflow [#335](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44026413060) at commit `fc76243643ccfa991613191cfa4aafb7ec88bfab).

- Result remains **13 vulnerable package entries: 9 high, 4 moderate, 0 critical**.
- `npm ci` completed successfully.
- The audit remains report-only for high/moderate findings; it fails CI only when critical findings are present.
- The same workflow passed **4,107 tests**, syntax checks, frontend compilation, Forge CLI lint, development deployment and Jira development installation upgrade.
- Passing these checks does not resolve the dependency advisories. Treat the high/moderate findings as an open release risk.

The current lockfile resolves `@forge/api 8.5.0`, `@forge/bridge 7.3.0`, `@forge/react 12.5.0`, `@forge/manifest 13.9.0`, `@atlaskit/adf-schema 56.7.3`, `@atlaskit/editor-prosemirror 8.0.3`, `prosemirror-view 1.41.5`, `glob 13.0.7`, and `minimatch 10.2.6`. In particular, the locked `prosemirror-view 1.41.5` remains below the previously identified patched version 1.42.3; this is not cleared by the passing app test suite.

No dependency upgrades were made in this documentation-only change. Do not claim the app is vulnerability-free, and do not use `npm audit fix --force`. Any remediation should be isolated, compatibility-reviewed, and followed by the complete CI, Forge deployment and live acceptance gates.


## Isolated remediation investigation — 17 November 2026

This investigation was performed on the separate `security/dependency-remediation` branch, based on the validated application commit `c1fbe07fabadcd6e03f17b993528668609e1b32e`. No production branch dependency versions were changed.

### Findings from the committed lockfile

- `@forge/bridge@7.3.0` depends on `@atlaskit/adf-schema@^56.7.0` and `@forge/manifest@13.9.0`.
- `@forge/react@12.5.0` depends on `@atlaskit/adf-schema`, `@atlaskit/adf-utils`, and `@atlaskit/forge-react-types`.
- Five installed copies of `@atlaskit/editor-prosemirror` (versions 8.0.3 and 9.0.0) declare an exact `prosemirror-view@1.41.5` dependency. The fixed version for GHSA-c8x8-7fp4-3x9w is 1.42.3.
- `@forge/manifest@13.9.0` declares `glob@^13.0.0`; the installed `glob@13.0.7` declares `minimatch@^10.2.2`. The audit's fixed versions are outside those declared major ranges (glob 14.0.2 and minimatch 11.0.1).
- The Forge UI source imports `@forge/react` and `@forge/bridge`; it does not directly import ProseMirror or an editor component. This narrows direct feature exposure but does not remove the vulnerable packages from the installed dependency tree or establish Marketplace compliance.

### Compatibility decision

No package or lockfile override was committed. Forcing `prosemirror-view@1.42.3` would override an exact upstream Atlaskit dependency declaration; forcing `glob@14.0.2` or `minimatch@11.0.1` would cross upstream major-version ranges. The npm audit's proposed direct Forge package fixes include major downgrades, which are not an acceptable blind remediation.

An Atlassian Developer Community report independently describes the same `prosemirror-view@1.41.5` pin in Forge UI Kit dependency trees and reports that an npm override leads to an `npm ls` dependency problem. This is corroborating community evidence, not an official Atlassian remediation commitment.

### Release impact and required next action

Atlassian's current Marketplace cloud-app security requirements explicitly prohibit known high- or critical-severity third-party dependencies. The current audit therefore remains a release blocker even though this app's own UI does not directly expose a ProseMirror editor and all functional tests pass.

The safe next action is to obtain an upstream patched Forge/Atlaskit dependency release or written Atlassian guidance on a supported mitigation. If Atlassian confirms that the vulnerability is not present in the shipped Forge app artifact or provides an accepted mitigation, retain that evidence and rerun the full dependency audit and Forge validation. Do not describe the issue as resolved solely because an override installs or because the affected editor is not directly used.

References:
- [GitHub advisory GHSA-c8x8-7fp4-3x9w](https://github.com/advisories/GHSA-c8x8-7fp4-3x9w) — fixed in `prosemirror-view@1.42.3`.
- [Atlassian Marketplace cloud-app security requirements](https://developer.atlassian.com/platform/marketplace/security-requirements/) — known high/critical third-party vulnerabilities are prohibited.
- [Atlassian Marketplace security enforcement policy](https://developer.atlassian.com/platform/marketplace/marketplace-security-enforcement-policy/) — explains vulnerability handling and remediation expectations.
- [Atlassian Developer Community report](https://community.developer.atlassian.com/t/forge-react-bridge-dependencies-pin-vulnerable-prosemirror-view-1-41-5-ghsa-c8x8-7fp4-3x9w/103359) — corroborates the upstream exact-version pin and override compatibility issue.


## Follow-up registry and override evidence — 17 November 2026

A fresh package-registry check changes the earlier assessment of the ProseMirror override and justifies a controlled CI experiment, but it does not yet establish a completed remediation:

- npm currently lists `prosemirror-view@1.42.9` as the latest stable release. The vulnerability is fixed from 1.42.3 onward. See [npm package versions](https://www.npmjs.com/package/prosemirror-view?activeTab=versions) and [GHSA-c8x8-7fp4-3x9w](https://github.com/advisories/GHSA-c8x8-7fp4-3x9w).
- The October 2026 Atlassian Developer Community thread linked above contains a later follow-up from a developer who tested a root npm override to `prosemirror-view@1.42.3` with Forge React/Bridge. They reported that all ProseMirror instances resolved to 1.42.3 and the corresponding high audit findings fell to zero in their clean test projects.
- The same follow-up clarifies that the `npm ls --all` `ELSPROBLEMS` result in that environment was caused by separate React peer-dependency declarations (`react-scrolllock` and `@atlaskit/analytics-next-stable-react-context` expecting React 16), and persisted both with and without the ProseMirror override. Therefore, the earlier interpretation that the override itself necessarily caused the npm tree error was too strong.
- This is community-reported compatibility evidence, not an official Atlassian support statement and not a test of this repository's exact lockfile, build output, or deployed Forge artifact.

### Updated next experiment

Test a root npm override to the latest stable patched `prosemirror-view` (currently 1.42.9) on this isolated branch only. Regenerate the lockfile using npm in a network-enabled CI runner, preserve npm's registry-provided integrity hash, then run `npm ci`, `npm ls prosemirror-view`, `npm audit --json`, the complete test suite, frontend/syntax checks, Forge CLI lint and a development deployment/live acceptance check. Inspect the built Forge bundle for ProseMirror code as additional evidence, not as a substitute for dependency-policy compliance.

Do not hand-edit or omit the lockfile integrity field, do not apply the override to the main application branch until the complete validation succeeds, and do not claim all high vulnerabilities are resolved unless the full audit confirms it. The separate `glob`/`minimatch` major-version constraints remain independently unresolved.


### Isolated ProseMirror override CI result — 17 November 2026

GitHub Actions run [44027756327](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44027756327) completed successfully on the isolated security branch at commit `8f9c2d68b99ec39ecf533188e5754ecdb2f45c53`.

Verified from the job log and retained artifact:

- `npm install --package-lock-only --ignore-scripts --no-audit --no-fund` succeeded using Node 24.22.2 / npm 11.19.1.
- `npm ci --ignore-scripts` succeeded; 403 packages installed.
- `npm ls prosemirror-view --all` succeeded, and a lockfile assertion confirmed every locked `prosemirror-view` entry is `1.42.9` (patched version).
- `npm audit --json`: 0 high, 0 critical, 6 moderate vulnerabilities (down from the previously recorded 9 high + 4 moderate). Do not describe the dependency tree as vulnerability-free.
- Tests: 4,107 passed, 0 failed, 0 skipped.
- `npm run lint:syntax` and `npm run lint:frontend` both passed.
- CI uploaded artifact `prosemirror-remediation-evidence` (artifact ID `14304290949`) containing the exact regenerated lockfile and JSON audit report. Artifact retention expires 24 November 2026.

The workflow was then extended to commit the CI-generated lockfile to this isolated branch only, after successful validation. That follow-up push and its resulting run must be checked before treating the lockfile as persisted. No changes were made to the main app branch, Forge deployment, or PR #1. The six moderate audit findings remain; the separate `glob`/`minimatch` remediation and Atlassian Marketplace policy review remain open.


## Full isolated override validation — 17 November 2026

A second, broader override experiment was completed on `security/glob-minimatch-experiment`, based on the separately validated application branch. The experiment changes only the isolated branch's npm overrides and generated lockfile; it does not change the main branch or PR #1.

**Successful validation:** [GitHub Actions run #44067874879](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44067874879), commit `a0aa2adca67b9ff7e11eb0c1a9aeb339be6cf6e7`.

- Node 24 / npm lockfile regeneration succeeded.
- `npm ci --ignore-scripts` succeeded.
- The lockfile contains exactly one installed copy of each overridden package: `prosemirror-view@1.42.9`, `glob@14.0.2`, and `minimatch@11.0.1`.
- `npm ls prosemirror-view glob minimatch --all` succeeded with no invalid dependency-tree errors.
- `npm audit --json` reported **0 vulnerabilities: 0 low, 0 moderate, 0 high, 0 critical**.
- Tests: **4,107 passed, 0 failed, 0 skipped**.
- JavaScript syntax checks and frontend JSX compilation passed.
- Authenticated Forge CLI lint completed and reported **No issues found**.
- The CI-generated lockfile was committed to this isolated branch after all checks passed. The run artifact (ID `14319879273`) preserves the lockfile and JSON audit report until 24 November 2026.

### Compatibility and release decision

This is materially stronger evidence than the earlier ProseMirror-only experiment: all three patched versions install together, npm's dependency-tree validation succeeds, the complete test suite passes, Forge CLI lint passes, and npm audit reports zero findings.

However, `glob@14.0.2` and `minimatch@11.0.1` cross the major-version ranges declared by upstream Forge/manifest dependencies. The successful `npm ls`, app tests, and Forge lint reduce the compatibility concern but do not constitute an Atlassian support statement or a deployed runtime test using this exact dependency tree. Therefore:

- Keep the overrides and lockfile isolated until the draft dependency PR is independently reviewed.
- Do not claim that the current main app branch is vulnerability-free; its existing lockfile still reports 9 high and 4 moderate findings.
- Do not deploy or merge the experiment automatically. Require a deliberate dependency review and a full Forge development deploy plus live acceptance before release.
- If Atlassian provides a supported upstream fix or written compatibility guidance, retain it with the PR.

The zero-vulnerability result is an observed npm audit result for this exact isolated lockfile and CI run, not a guarantee against undiscovered vulnerabilities or future advisories.


### Integration validation against the latest application branch — 17 November 2026

The dependency PR's merge-result CI [run #44068485217](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44068485217) tested the dependency changes together with the latest `codegeist/forge-foundation` application branch:

- `npm ci` succeeded and `npm audit` reported **0 vulnerabilities**.
- **4,110 tests passed, 0 failed, 0 skipped**, including the latest backend Teamwork Graph HTTP-response regression tests.
- JavaScript syntax checks and frontend JSX compilation passed.
- Forge CLI lint is skipped on pull-request events by design; the matching authenticated push validation [#44068478540](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44068478540) completed Forge CLI lint with **No issues found**.
- The PR remains draft and has not been deployed with the overridden dependency tree. The zero-audit result is verified, but development deployment/live acceptance of this exact combined tree remains a pre-release gate.


### Forge development deployment with the patched dependency tree — 17 November 2026

The exact dependency tree in this draft PR was deployed successfully to the Forge **development** environment by [GitHub Actions run #44072061196](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44072061196), commit `f94945ca327720bdbe12c72b3705c0a5f6d175ae`.

- `npm ci` installed the committed lockfile successfully (404 packages); npm reported **0 vulnerabilities**.
- The lockfile assertions confirmed `prosemirror-view@1.42.9`, `glob@14.0.2`, and `minimatch@11.0.1`.
- `npm audit --audit-level=low` passed with **0 findings**.
- Forge CLI 15.1.0 lint reported **No issues found**.
- Forge CLI deployed TraceBack Context Engine **version 2.16.0** to the **development** environment. Forge reported the version is eligible for the Runs on Atlassian program.
- This deployment did **not** deploy to the production Forge environment, change the manifest scopes, or run an installation upgrade. The existing development installation remains on the previously configured Jira site; that site is a production Jira tenant, so this is still a controlled development installation, not a separate test tenant.

This materially reduces the dependency compatibility risk because the patched tree passed npm installation, audit, Forge lint, packaging, manifest validation, and an actual Forge development deployment. It is not yet a live-runtime acceptance test of the deployed version: a fresh browser retest is still outstanding, and the Teamwork Graph scopes remain unapproved/disabled. Do not merge or release this draft solely on the basis of the deployment.

The one-off workflow used for this isolated deployment is removed from the final PR diff; the run record remains available at the link above.


## Scoped override hardening — 17 November 2026

A follow-up review narrowed the dependency override configuration on the isolated branch:

- `prosemirror-view@1.42.9` remains a root override because five installed Atlaskit editor packages declare the exact vulnerable `1.41.5` version.
- The `glob@14.0.2` override is now nested under `@forge/manifest` rather than applied globally. The inspected lockfile has one `glob` installation and `@forge/manifest@13.9.0` is its only direct consumer.
- The root `minimatch@11.0.1` override was removed. `glob@14.0.2` itself declares `minimatch@^11.0.0`, and the committed lockfile resolves that dependency to patched `11.0.1`.
- Added `test/dependency-overrides.test.js` to guard the intended override scope and assert that every locked ProseMirror view copy is patched.

This is a blast-radius reduction, not removal of the compatibility concern: `@forge/manifest@13.9.0` still declares `glob@^13.0.0`, while the scoped override supplies 14.0.2. The scoped change and regression test must pass a fresh `npm ci`, full test suite, audit, syntax/frontend checks and authenticated Forge CLI lint before this updated PR head can be considered validated. No app source, manifest scopes, Jira data, or production deployment were changed.


## Rebased scoped override and latest application test base — 17 November 2026

The scoped dependency experiment has been rebased onto application commit `ee32378a385666c4c86adb13a43d3f01ce610c31`, which includes the latest resolver request deadlines, Graph pagination timeout handling, stale-response protection and truthful empty-state copy. The security PR remains limited to dependency configuration, lockfile, regression assertions, CI audit gates and documentation; it does not change the Forge manifest or runtime application source.

The isolated dependency configuration remains:
- Root `prosemirror-view@1.42.9` override to satisfy exact vulnerable Atlaskit pins.
- `glob@14.0.2` scoped only under `@forge/manifest`; this still crosses `@forge/manifest@13.9.0`'s declared `glob@^13.0.0` range.
- No global `minimatch` override; glob 14 declares `minimatch@^11.0.0` and the lockfile resolves `11.0.1`.

The rebased scoped tree passed `npm ci`, `npm ls prosemirror-view glob minimatch --all`, strict `npm audit --audit-level=low` with **zero vulnerabilities**, **4,124 tests (0 failed, 0 skipped)**, syntax/frontend checks and authenticated Forge CLI lint. The PR test log confirms both exact `PackageValidator` integration tests passed. Evidence: [PR run #44080696080](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44080696080); authenticated push validation [#44080687502](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44080687502). The push workflow intentionally skips deployment on `security/**` branches. Keep the PR draft until independent compatibility review and fresh live runtime acceptance are complete.

The app-branch push workflow no longer passes `--confirm-scopes` to Forge installation. CI must not automatically consent to new scopes; any scope addition must be approved explicitly by an Atlassian organization administrator.


## Exact Forge manifest glob call-site compatibility test — 17 November 2026

The published `@forge/manifest@13.9.0` package source was inspected directly at [its `PackageValidator` implementation](https://npmfs.com/package/@forge/manifest/13.9.0/out/validators/package-validator.js). Its only observed `glob` call site is:

```js
return (await (0, glob_1.glob)(pattern)).some((file) => fs_1.default.lstatSync(file).isFile());
```

It uses the named asynchronous `glob(pattern)` API with no special options, classes, or internal exports. The upstream glob 14 package retains the named `glob()` API. To turn that source review into executable evidence, this PR adds a test that invokes the actual exported `PackageValidator` from `@forge/manifest@13.9.0` against a temporary matching file and a missing-file pattern while the lockfile resolves glob 14. This tests the exact consumer path rather than only testing `glob` in isolation.

This narrows the practical compatibility concern but does not erase the declared semver mismatch: the Atlassian package still specifies `glob@^13.0.0`. Retain the explicit override, its source review, the integration test, and the CI result for reviewer visibility. Do not call this an Atlassian-supported combination unless Atlassian confirms it.


## Controlled development deployment of the scoped tree — 17 November 2026

After the direct `@forge/manifest@13.9.0` consumer tests passed, the exact scoped dependency tree was deployed to the Forge **development** environment by [GitHub Actions run #44081294538](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44081294538), branch head `8f71a4280d5804336e2017c6843256f718af77e8`.

- `npm ci`, `npm ls prosemirror-view glob minimatch --all`, 4,124 tests, syntax/frontend checks, and authenticated Forge CLI lint passed.
- Strict npm audit on the matching PR validation remains **0 vulnerabilities** ([#44081054112](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44081054112)).
- Forge CLI deployed the scoped tree as development app version **2.21.0**; Jira reported the existing development installation was already at the latest version.
- The install command did not pass `--confirm-scopes`; no automatic scope consent was requested.
- This is a controlled development deployment on `Atlassian tenant domain withheld`, which Forge identifies as a production Jira site. It is not a production environment deployment, separate test tenant, or judge installation.
- A fresh browser retest of version 2.21.0 is still outstanding. The four Teamwork Graph scopes and representative real linked-record acceptance remain separate administrator/runtime gates.

The workflow's temporary exact-branch development-deploy condition has been reverted after this one validation run. Future security-branch pushes will not automatically deploy; the normal application branch workflow remains the only automatic development deployment path. It still does not auto-consent to scopes.


## Exact synchronized dependency-branch validation — 17 November 2026

The current scoped dependency candidate resolves `prosemirror-view@1.42.9`, `glob@14.0.2` only beneath `@forge/manifest`, and `minimatch@11.0.8` beneath that glob dependency.

GitHub Actions PR validation [#44093045715](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44093045715) on commit `8f2d5e24252f0c1969af38fbb6192825314fb133` completed successfully:
- `npm ci` and the dependency-tree assertions passed.
- Strict `npm audit --audit-level=low` reported **0 vulnerabilities**.
- **4,134 tests passed, 0 failed, 0 skipped**.
- JavaScript syntax checks and frontend JSX compilation passed.
- Forge CLI lint and development deployment were skipped on this PR event by workflow design; the exact `minimatch@11.0.8` tree has not yet been deployed or browser-accepted.

The tested commit is the latest package/lockfile revision. Subsequent workflow-only commits were used to inspect the push/deployment guard and then restore its original condition; they did not change package versions, lockfile contents, application source, or manifest scopes. The branch remains draft. Do not merge until an authenticated Forge CLI validation and controlled development deployment/live acceptance of this exact lockfile have been completed, and the `glob@14.0.2` semver override has been independently accepted.


### Advisory reachability review — 17 November 2026

The GitHub-reviewed advisory [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) / [OSV record](https://osv.dev/vulnerability/GHSA-3g3m-2fjr-6pw4) describes an availability flaw when a glob walk is cancelled through `AbortSignal` or `AbortSignal.timeout()`: traversal can continue after cancellation. The advisory identifies the patched release as `glob@14.0.2`; the current `@forge/manifest@13.9.0` metadata still declares `glob@^13.0.0` ([npm package record](https://www.npmjs.com/package/%40forge/manifest)).

The inspected `PackageValidator` call site invokes the named asynchronous `glob(pattern)` API without passing an AbortSignal or timeout option. This means the specific cancellation-bypass precondition is not apparent in that observed call path. It is useful reachability evidence, not proof that every consumer path in the Forge toolchain is unaffected. The scoped override still uses the patched release, and the exact consumer integration tests still exercise matching and missing `extraFiles` patterns.

Decision: keep the override scoped to `@forge/manifest`, preserve the cross-major caveat, and do not describe the combination as Atlassian-supported. No patched 13.x release is identified by the current advisory record. Revisit when Atlassian publishes a compatible `@forge/manifest` release or provides written compatibility guidance.


## Latest synchronized dependency candidate validation — 17 November 2026

The branch was synchronized with the latest core acceptance documentation and CI workflow in merge commit `8ceb46e065213c6747aa8fac0ac791694ab9c216`.

- Push CI [#44104766251](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44104766251): **4,134 tests passed, 0 failed, 0 skipped**; locked install, installed dependency-tree assertions, syntax/frontend checks and authenticated Forge CLI lint passed.
- Matching PR CI [#44104778434](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44104778434): **4,134 tests passed, 0 failed, 0 skipped**; strict `npm audit --audit-level=low` reported **0 vulnerabilities**.
- The current lockfile still resolves one scoped `glob@14.0.2` beneath `@forge/manifest@13.9.0`, with `minimatch@11.0.8` beneath it. No global glob or minimatch override is used.
- The direct `PackageValidator` integration tests and the inspected `glob(pattern)` consumer call provide compatibility/reachability evidence, not an Atlassian support guarantee. The declared `^13.0.0` semver range remains incompatible with the overridden major.
- The synchronized security branch intentionally skips Forge deployment. No new scope consent, production installation, or live browser acceptance occurred.

The candidate remains draft and unmerged pending independent compatibility review. The core app's 9 high and 4 moderate audit findings are not cleared by this isolated zero-finding result.


## Release-gate tracking — 18 November 2026

GitHub issue [#6: Resolve Forge transitive high-severity advisories with an upstream-supported dependency tree](https://github.com/251fa04c84-boop/traceback-context-engine/issues/6) is now the canonical open release blocker.

Atlassian's current [cloud-app security requirements](https://developer.atlassian.com/platform/marketplace/security-requirements/) prohibit known high- or critical-severity third-party dependencies. The [Marketplace Security Enforcement Policy](https://developer.atlassian.com/platform/marketplace/marketplace-security-enforcement-policy/) specifies remediation timelines and an extension process for genuine upstream/platform-owned blockers.

The core branch still reports **9 high, 4 moderate, 0 critical**. The isolated zero-finding candidate remains unmerged because its `glob@14.0.2` override crosses the declared `@forge/manifest@13.9.0` `^13.0.0` range. Passing integration tests and Forge CLI lint do not constitute Atlassian compatibility approval.

**Release decision:** do not merge the candidate or claim Marketplace security compliance until a supported upstream dependency tree or written Atlassian mitigation is available, followed by exact-head CI and controlled live acceptance. Keep the existing fail-closed audit-report guard.


## Additional Forge-managed Node.js runtime advisory — 18 November 2026

Atlassian's Marketplace Developer Community published advisory [CVE-2026-111497: Node.js dependencies](https://community.developer.atlassian.com/t/security-advisory-cve-2026-111497-node-js-dependencies/103572). It describes a Brotli decompression issue that can affect Node.js applications processing attacker-influenced Brotli-encoded responses. Atlassian states that it is updating Forge-managed runtimes and directs developers still using end-of-life Node.js 18.x or 20.x to move to Node.js 22.x or 24.x and redeploy. The advisory lists upstream fixed versions **22.23.4, 24.22.1 and 26.12.1**.

TraceBack's current `manifest.yml` declares `app.runtime.name: nodejs24.x`; it does not declare Node.js 18 or 20. This satisfies the major-version migration direction in the advisory. However, the manifest selects a Forge-managed runtime major, not an independently pinned Node.js patch release. Repository inspection cannot prove which patched Node.js 24 patch level currently executes in Atlassian's managed runtime.

**Follow-up:** retain Node.js 24.x, monitor Atlassian's Forge runtime update confirmation, and redeploy the app after the managed runtime fix is confirmed if Atlassian requires redeployment. Do not attempt to bundle or override the Forge-managed Node runtime from application dependencies. This platform-runtime advisory is tracked separately from the npm dependency audit counts above.


## CI revalidation — 18 November 2026

The Forge-managed runtime advisory note above was committed as `4b421fa7847f35fb8e0db4f72f6faef991f64d64`. Its push workflow [#44250805927](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44250805927) completed successfully. The job installed Node.js **24.22.2** on the GitHub Actions runner (the workflow requests Node.js 24), completed `npm ci`, ran the dependency audit, all **4,131 tests**, syntax checks, and frontend bundle compilation. The audit still reports **9 high, 4 moderate, 0 critical** vulnerabilities. The Forge CLI validation and deployment steps were skipped in this documentation-only run; this run does not verify the Forge-managed app runtime's patch level or constitute a new app deployment/live acceptance.

Atlassian's current Forge CLI setup documentation requires Node.js **22.23.4 or later** on the 22.x line, or **24.22.1 or later** on the 24.x line. The observed CI runner version 24.22.2 satisfies that local CLI requirement. This is distinct from the Forge-hosted app runtime selected by `manifest.yml`, whose exact patch version remains platform-managed and unverified from this repository.


## External upstream confirmation and escalation evidence — 18 November 2026

A public Atlassian Developer Community thread independently reports the same upstream dependency condition observed in this repository: Forge UI Kit applications using `@forge/react` and `@forge/bridge` receive `@atlaskit/editor-prosemirror`, whose published 9.0.0 dependency graph pins vulnerable `prosemirror-view@1.41.5` even when the application does not directly use ProseMirror editing. The thread reports that overriding `prosemirror-view` to the patched 1.42.3 line removed the high-severity audit findings in a clean test tree. A participant recommends an Atlassian Ecosystem Support Request because the vulnerable pin originates in Atlassian-owned packages. This is community reproduction and advice, not a formal Atlassian support statement.

Reference: https://community.developer.atlassian.com/t/forge-react-bridge-dependencies-pin-vulnerable-prosemirror-view-1-41-5-ghsa-c8x8-7fp4-3x9w/103359

The repository's isolated PR #11 goes further to `prosemirror-view@1.42.9`, with clean dependency-tree validation and 0 high / 6 moderate audit findings on its exact tested implementation commit. It remains a separate draft. This evidence supports keeping the narrow ProseMirror-only remediation as the preferred candidate for technical review; it does not justify merging without exact-head validation, runtime review, and an upstream compatibility decision.

**Escalation action:** request written Atlassian guidance on (1) the Marketplace treatment of this transitive high-severity finding when the dependency is pinned by Atlassian's own Forge UI packages, (2) the supported patched dependency version or release ETA, and (3) whether a temporary documented mitigation/extension is available while the upstream pin is corrected. Attach the exact `npm ls prosemirror-view --all`, `npm audit --json`, lockfile, and CI evidence from PR #11. Do not claim that the community thread grants a Marketplace exception.

**Decision unchanged:** main candidate baseline remains 9 high, 4 moderate, 0 critical; PR #11 remains draft/unmerged; the cross-major glob override experiment remains rejected for release. No dependency override is promoted to the release branch by this documentation update.


## 15 December 2026 — upstream status and scanner-scope clarification

**Current candidate:** PR #84, branch `integration/receipt-validation-and-recall-2026-12-14`. Latest code commit at the start of this check: `d2356f4e843aab0ee4e471de4ae34a1177b6f59a`. Exact-head CI [#49465860194](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/49465860194) is running; do not report it green before completion.

### Two distinct dependency reports must not be conflated

1. **The six current npm-audit moderate findings** remain the Cheerio selector chain ending in `css-what@6.2.2`, with the three GHSA advisories already listed above. The compatible published parent ranges remain on css-what 6.x. Forcing css-what 8.x through the locked `css-select@5` / `cheerio-select@2` contracts is not accepted.
2. **Atlassian issue ECO-2011** ([official Atlassian issue](https://jira.atlassian.com/browse/ECO-2011)) reports a separate Snyk-only finding in `@forge/api@8.6.0 -> @forge/manifest@13.10.0 -> cheerio@1.2.0 -> domutils@3.2.2`. The issue says these packages are present in the lockfile but not in the deployed Forge archive, and asks Atlassian to remove a manifest dependency used only for types. This is not the same as the six npm-audit css-what findings and does not clear or supersede the current npm audit gate.

The public Atlassian Developer Community thread [“Forge dependencies reporting six moderate vulnerabilities — css-what”](https://community.developer.atlassian.com/t/forge-dependencies-reporting-six-moderate-vulnerabilities-css-what-december-2026/104678) independently describes the same css-what advisory set. Its participant advice is community guidance, not an official Marketplace waiver: avoid forced downgrades and only use an override when it is semver-compatible with the parent package contract.

### Stable Forge package check

The Forge npm organization listing currently shows stable `@forge/manifest@13.10.0` and `@forge/api@8.6.0` ([Forge npm organization](https://www.npmjs.com/org/forge)). The previously inspected stable manifest 13.10.0 metadata still declares `glob@^13.0.0`; it does not validate the root `glob@14.0.6` override. The 13.11.0-next line is prerelease and must not be used as a release dependency. Do not update the lockfile by version-number assumption; verify the actual resolved graph and every CI gate first.

### Decision

Keep the dependency contract and npm audit checks fail-closed. No dependency version, override, scope or runtime packaging was changed in this update. The separate build-time bundle exclusion test remains useful reachability evidence, but it is not a substitute for dependency compatibility review or the repository's audit gate.
