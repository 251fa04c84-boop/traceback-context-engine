# TraceBack Context Engine — verified readiness status

**Audit date:** 13 December 2026  
**Decision:** NOT READY for staging deployment, public judge installation, or final Codegeist submission.

This document records evidence-backed status. A passing test on an older commit, a synthetic fixture, a configured secret name, or a successful Forge installation does not prove the current candidate is live-accepted.

## 1. Repository and release model

- The protected default `main` branch is the workflow and governance branch. It intentionally does not contain the full deployable app tree.
- The deployable app is selected by the guarded workflow from one of two exact pinned candidate snapshots:
  - `release/codegeist-clean-mainline-2026-12-02` — `65698605a17a16ed4c450f0c84bbb4bb01317a49`
  - `work/restore-full-ui-2026-12-09` — `10b6eae52fad2e845b62bbdd2ccc8600e6991653`
- Do not move either allowlisted pin or silently substitute a branch tip. Any new app source candidate needs its own review, exact-SHA CI evidence, and guarded workflow update.

## 2. Verified completed safeguards

- PR #72, which anchors staging dispatch to the trusted main workflow, was merged to `main` as `a2670a105cfb72b1e92640d5a0046da9ba4f2c1f`.
- The main ruleset is active and requires pull requests, one approval, conversation resolution, stale approval dismissal, and the `unit-tests` status check; force pushes and branch deletion are restricted.
- Repository Actions secret names were verified present for `FORGE_API_TOKEN`, `FORGE_EMAIL`, `FORGE_TEST_SITE_DOMAIN`, and `FORGE_PRODUCTION_SITE_DOMAIN`. The production-domain secret was added on 13 December with the documented production domain. Secret values are not exposed in this record.
- The deployment workflow is manually dispatched from `main`, checks exact candidate SHAs, requires two non-production confirmations, compares test and production domains, uses Forge staging, and does not automatically approve scopes.

Secret-name presence is not proof that the secret values are correct. The test-site domain must still be independently matched to the intended disposable developer tenant before dispatch.

## 3. Dependency audit blocker and experimental remediation

The baseline strict audit reports **six moderate findings** in the inherited Forge/Cheerio selector dependency chain. The installed stable `cheerio-select@2.1.0` metadata still declares `css-select@^5.1.0` and `css-what@^6.1.0`. Forcing `css-what@8` below that published wrapper has already shown runtime compatibility risk.

The upstream repository's current development package metadata shows the newer dependency family, but the npm `latest` tag still resolves to the old published `cheerio-select@2.1.0`. Do not treat unreleased upstream source or prerelease Forge packages as a stable production fix.

**New isolated CI evidence — 13 December 2026:** PR #81 workflow runs `49088565998` and `49089915202` tested the exact upstream merged selector-family commit `7869e11896efb5af8e32b4bbb3163f10c1936119` as a temporary npm override in disposable CI workspaces. The selector dependency tree resolved, application tests passed, `npm audit --audit-level=moderate` reported zero vulnerabilities, and syntax/frontend checks passed. The earlier run also passed authenticated Forge CLI lint. The baseline job in the latest run still fails its strict audit with six moderate findings. No release-branch package manifest or lockfile was changed by these experiments.

This is a technically promising compatibility result, not release approval. The tested dependency is an upstream Git commit, not a stable published package. Do not merge a Git dependency override or deploy it based on this experiment alone.

**Required resolution:** obtain a stable, compatible published dependency set (or written maintainer compatibility guidance), then regenerate the lockfile on a dedicated candidate branch and run the complete exact-head pipeline: `npm ci`, strict `npm audit --audit-level=moderate`, dependency-tree/peer checks, unit tests, synthetic regression evaluation, syntax checks, frontend build, and Forge CLI lint. Do not weaken the audit threshold, suppress advisories, or merge diagnostic-only PR #76.

## 4. Pull request and CI status

- PR #81 adds the required `unit-tests` workflow and an isolated upstream selector experiment. Latest observed run `49089915202`: `unit-tests` passed dependency installation, all tests, incident regression evaluation, syntax checks, and frontend build, then failed only at the strict baseline audit; `upstream-selector-experiment` passed its tests, zero-vulnerability audit, syntax, and frontend checks; `validate-disabled-workflow` passed. The separate staging workflow safety validator also passed, with deployment skipped. PR #81 remains draft.
- PR #69 — UI race/recovery coverage: CI is blocked by the strict audit failure.
- PR #78 — evidence receipt validation: CI is blocked by the strict audit failure.
- PR #79 — related-work recall: remains draft; it is not an approved release candidate.
- PR #65 — full Custom UI candidate: its pinned source snapshot has prior successful automated validation, but the live Jira panel has not been accepted.
- A green result on an older SHA must never be copied forward as evidence for a newer head.

## 5. Staging and live acceptance

No new staging deployment was triggered by this audit. The staging workflow remains fail-closed until the audit is resolved and all domain and owner checks pass.

Live acceptance B1–B7:
- **B1 Custom UI rendering:** not passed; the panel was not visible in the supplied test-site Jira issue view.
- **B2 Jira resolver/retry:** not tested.
- **B3 Teamwork Graph:** not tested.
- **B4 Rovo agent:** not tested.
- **B5 MCP two-user isolation:** not tested.
- **B6 Receipt/tamper verification in the live product:** not tested end-to-end.
- **B7 Final demo evidence:** not completed.

Synthetic fixtures and automated tests are useful regression checks, not substitutes for these live tests. Do not show synthetic incident metrics as real production telemetry or assert causal root cause from correlation.

## 6. Codegeist submission status and strategy

The connected Devpost account currently has no Codegeist registration or TraceBack Codegeist project draft. No submission has been made.

The official Codegeist submission deadline is 22 December 2026 at 20:00 UTC (23 December 2026 at 01:30 India Standard Time). Required submission assets include a working judge installation link, a public YouTube demo under five minutes, category and technology explanations, and complete submission fields.

Recommended primary category: **Apps for Software Teams**, because the product addresses incident investigation and engineering delivery context.

Strategic positioning:
1. Lead with the evidence-integrity problem: incident context is fragmented, and correlation is often mistaken for cause.
2. Demonstrate source links, timestamps, evidence states, hypotheses, falsifiers, unknowns, and next verification steps.
3. Show a real Jira workflow end-to-end; do not present fixtures as live external records.
4. Only claim Rovo, Teamwork Graph, or MCP bonus eligibility after the relevant Forge module and live judge-visible behavior are verified.
5. Record the public demo only after the current exact-SHA candidate passes live acceptance. Keep it under five minutes and explain the problem, working app, Forge integration, and measurable impact.

## 7. Release exit criteria

Do not mark this project complete until all of the following are evidenced:
- [ ] Stable compatible dependency fix; strict audit has zero critical/high/moderate findings.
- [ ] Exact current candidate SHA passes every required CI gate.
- [ ] Correct disposable developer site and secret values independently verified.
- [ ] Explicitly authorized guarded staging deployment and installation succeed.
- [ ] B1–B7 live acceptance completed with evidence; any unsupported integration claim is removed.
- [ ] Public judge installation link is valid and has clear testing instructions.
- [ ] Public YouTube demo is under five minutes and shows the actual working app.
- [ ] Devpost registration and complete submission are explicitly authorized and successfully published.

**Current conclusion:** significant engineering and security work exists, but the project is not yet technically release-complete or strategically submission-complete.


## 8. Verified update — 14 December 2026

This section supersedes any earlier PR-head, CI-run, and staging-pin references above where they differ.

### Current release blockers

- **PR #60** is open and unapproved at head `313c48d1d75acf2287be2852e785df1107d95a94`. Its exact-head CI run `49216858307` fails the dependency-contract gate: `glob@14.0.6` is outside `@forge/manifest@13.9.1`'s declared `^13.0.0` range, and `css-what@8.1.0` is outside the declared `^6.1.0` ranges of `cheerio-select@2.1.0` and `css-select@5.2.2`. The test-site workflow validation passed, but the deployment job was skipped.
- **PR #65** is still draft at head `3b15d93482dc864bfc774aa74d725f57f636a5b5`. Its exact-head CI run `49216882837` fails the same dependency-contract guard. Its test-site workflow validation passed and deployment was skipped.
- **PR #69** is draft at head `fc72ff2514459a9474b2f566b550925012393b5b`; exact-head CI run `49216589092` fails the unsupported cross-major dependency guard.
- **PR #82** is draft at head `09ffd300969d4f07f229264ab2c8b1a3fe9667a4`; exact-head CI run `49238999077` fails both the dependency-contract gate and strict audit gate.
- **PR #81** is open and unapproved at head `0a41f27812fdff21ddbd13a4305b6dab0ea3556c`. Its diagnostic cross-major experiment passes as a non-release artifact, but its authoritative `unit-tests` job fails the dependency-contract guard. It must not be merged while that required check fails. Its additional `unit-tests` workflow context also needs consolidation with the existing required context before integration.
- No independent approvals are recorded for PRs #60, #65, #69, #81 or #82 in the latest review check.

### Staging source pins

The staging workflow on `main` still accepts only these exact source snapshots:
- `release/codegeist-clean-mainline-2026-12-02`: `65698605a17a16ed4c450f0c84bbb4bb01317a49`
- `work/restore-full-ui-2026-12-09`: `10b6eae52fad2e845b62bbdd2ccc8600e6991653`

The current PR #60 and PR #65 branch heads are descendants of those pins, not the exact pinned commits. The workflow intentionally rejects branch-tip substitution. The newer heads must first pass the dependency and review gates; only then can a separately reviewed workflow change pin an exact approved SHA. Do not dispatch staging against an unreviewed or unsupported candidate.

### Live acceptance and submission

- Jira issue TBTI-1, TBTI-2 and TBTI-3 are synthetic fixtures; their existence does not prove that the app panel is installed or rendered.
- Automated two-user isolation coverage exists, but real two-account live acceptance remains unverified.
- Jira panel rendering, resolver/retry, Teamwork Graph, Rovo invocation, MCP client invocation, live receipt/tamper flow and final demo evidence remain not passed or not tested.
- No staging deployment or installation was performed in the latest checks.
- The Codegeist deadline recorded above is 22 December 2026 at 20:00 UTC. The project is not ready for submission until the release and live acceptance gates are satisfied.

**14 December decision:** NOT READY. Preserve the strict dependency contract and audit gates. Do not merge, update staging pins, deploy, install, approve scopes, or claim live acceptance on the strength of diagnostic experiments or synthetic fixtures.


### Upstream package check — 14 December (published metadata)

A controlled check of the actual npm registry manifests confirms a partial upstream improvement:

- `@forge/bridge@7.5.0` depends on `@forge/manifest@13.10.0`.
- `@forge/api@8.6.0` accepts `@forge/manifest@^13.10.0`.
- `@forge/manifest@13.10.0` declares `glob@^13.0.0`. This provides a vendor-supported route to remove the project's unsupported `glob@14` / `minimatch@11` overrides, after a lockfile regeneration and full CI run.
- However, `@forge/manifest@13.10.0` still depends on `cheerio@^1.2.0`; the published `cheerio-select@2.1.0` still declares `css-what@^6.1.0` and `css-select@^5.1.0`. No published `cheerio-select` release with the newer css-what 8 / css-select 7 dependency family was found. Thus this vendor update does **not** establish a compatible fix for the css-what advisories.

The exact registry manifests inspected:
- `https://registry.npmjs.org/@forge/bridge/7.5.0`
- `https://registry.npmjs.org/@forge/api/8.6.0`
- `https://registry.npmjs.org/@forge/manifest/13.10.0`
- `https://registry.npmjs.org/cheerio-select/2.1.0`
- `https://registry.npmjs.org/css-select/5.2.2`

Atlassian's public [ECO-2011](https://jira.atlassian.com/browse/ECO-2011) independently confirms that `@forge/api@8.6.0` brings in `@forge/manifest@13.10.0` and the Cheerio dependency family, but that issue is about separate Snyk `domutils` advisories—not the npm-audit css-what advisories blocking this repository. Do not conflate the findings or treat the issue as a fix for css-what.

A December 10 community discussion reports another partner's experience with moderate findings in Forge SDK dependencies. That is anecdotal partner guidance, not an Atlassian security-policy ruling or proof that this app's dependency is unreachable. Keep the project's current strict audit gate until reachability is established or a supported patched dependency tree is published.

**Engineering decision:** the Forge 7.5 / Manifest 13.10 update is a credible route to remove the glob override, but it is not a complete release fix. Do not apply only a package.json edit: regenerate the lockfile, inspect the full dependency tree, run tests/build/Forge lint, and retain the audit failure until css-what is addressed through a compatible published chain.


### CI log clarification — exact dependency gate versus audit results

The decoded exact-head GitHub Actions logs distinguish the blockers more precisely:

- **PR #60** run `49216858307` and **PR #65** run `49216882837`: dependency installation, unit tests, incident regression evaluation, syntax checks, and frontend lint/build completed successfully. The audit command reported zero vulnerabilities on these particular lockfiles, but the release gate then rejected the unsupported `glob@14.0.6` and `css-what@8.1.0` overrides. This is **not** a clean release result: a zero-advisory audit does not make an out-of-contract dependency tree acceptable.
- Those same logs also report the reviewed `react-scrolllock@5.0.1` peer-range mismatch against `react@18.3.1`; the dependency-tree inspection marks React invalid. This remains a separate peer-contract warning to resolve or document with maintainer compatibility evidence, not a reason to suppress the dependency check.
- **PR #82** run `49238999077`: tests, regression evaluation, syntax/frontend checks, and Forge CLI validation completed, but the dependency-contract gate rejected `glob@14.0.6`; the strict audit independently reported six moderate vulnerabilities, including the `css-what` advisories.

Therefore the remediation must satisfy **both** declared dependency/peer contracts and the strict audit. Do not use the zero-audit result from the cross-major override lockfiles as evidence that the release blocker is resolved.


### Published selector package re-check — 14 December 2026

A fresh npm registry/package-page check confirms a nuance important to the remediation plan:

- `css-select@7.0.0` and the `css-what@8` family are published stable packages. Their existence alone does not make them valid overrides beneath the currently published `cheerio-select@2.1.0`.
- The npm package page still lists `cheerio-select@2.1.0` as its latest release, published about five years ago. Its published dependency contract remains `css-select@^5.1.0` and `css-what@^6.1.0`.
- The upstream `cheerio-select` repository's current development `package.json` has moved to `css-select@^7.0.0`, `css-what@^8.0.0`, `domhandler@^6.0.1`, and `domutils@^4.0.2`. That source state is evidence that the maintainers are updating the package family, but it is not a published npm release and must not be treated as a stable dependency contract.
- A recent upstream CI/coverage record dated 9 December 2026 shows development activity, but it does not establish a published release or an approved compatibility guarantee.

Sources checked:
- npm `cheerio-select` versions: https://www.npmjs.com/package/cheerio-select?activeTab=versions
- npm `css-select` versions: https://www.npmjs.com/package/css-select?activeTab=versions
- upstream development manifest: https://github.com/cheeriojs/cheerio-select/blob/master/package.json
- upstream CI activity: https://coveralls.io/builds/83575073

**Decision:** do not add direct `css-select@7` or `css-what@8` overrides under the currently published Cheerio wrapper. Wait for a compatible published `cheerio-select` release and then validate the entire Forge dependency tree. The existing upstream-source experiment remains diagnostic only.


### PR #80 governance and CI readiness check — 14 December 2026

A fresh GitHub API check confirms:

- PR #80's documentation branch is **8 commits ahead and 0 commits behind** current `main`; the comparison reports only `README.md` and this readiness report as changed files.
- The PR remains open and draft, with no review submissions.
- Its latest commit has no GitHub status checks or workflow runs. This is expected from the current base-branch configuration: `main` currently contains only `forge-dev-deploy.yml` and `forge-test-site-deploy.yml`; the `unit-tests` workflow is proposed separately in PR #81 and is not yet integrated.
- The active `Protect main - TraceBack` ruleset requires one approving review, resolved review threads, and the `unit-tests` status check. No bypass actors are configured.

**Integration order:** do not merge PR #80 around the required check. First resolve and independently review the CI/dependency-gate work that establishes a trustworthy `unit-tests` context; then ensure PR #80 receives the required check and independent approval before considering merge. This documentation branch is cleanly based on current main, but that does not waive the branch ruleset.


### PR #81 exact failing job diagnosis — 14 December 2026

The failed `unit-tests` job in run `49216244423` was inspected step-by-step (job `151407249244`):

- PR #81 changes only the two Forge workflow files; it does not modify application source or package files.
- Its governance-only path checks out pinned application baseline `d6dda6b09b113f3c70d396fd96a8fac5c2e43286` into `app/` and runs the dependency/test gates against that baseline.
- That baseline's committed package manifest and lockfile resolve `@forge/bridge@7.4.0`, `@forge/manifest@13.9.1`, `cheerio-select@2.1.0`, `css-what@8.1.0`, and `glob@14.0.6`; its root overrides explicitly force the latter two cross-major versions.
- In the failed job, checkout, dependency installation, and `npm ls --depth=0` succeeded. The first failure was the intended `Reject unsupported cross-major Forge dependency overrides` step. Application tests, incident regression, syntax, frontend, Forge CLI configuration, and audit were consequently skipped in that authoritative job.
- The separate diagnostic job did pass its selector runtime, tests, audit, syntax, and frontend steps, but it is explicitly non-release diagnostic evidence and does not make the authoritative `unit-tests` job pass.

**Required correction:** PR #81 must not be made green by removing the dependency-contract check, changing its failure to continue-on-error, or substituting the diagnostic artifact. The pinned governance baseline itself must first be replaced by a genuinely supported, audited application snapshot; until then the current required `unit-tests` context correctly remains red. The staging allowlist must remain unchanged.


### Separate Atlassian Forge dependency advisory — ECO-2011 — 14 December 2026

A public Atlassian issue was reviewed directly: https://jira.atlassian.com/browse/ECO-2011

- Status is **Unresolved / Waiting for Release**. The report concerns a different dependency path: `@forge/api@8.6.0 -> @forge/manifest@13.10.0 -> cheerio@1.2.0 -> domutils@3.2.2`.
- ECO-2011 states that the six domutils advisories are reported by Snyk, not npm audit or OSV; it also states the deployed Forge archive does not contain the listed `domutils`, `cheerio`, or `@forge/manifest` code, even though they appear in the lockfile.
- Atlassian's issue explicitly warns not to force `domutils@4.x` with npm overrides because that breaks Cheerio.
- This is **not the same finding** as TraceBack's current six moderate `css-what` npm audit findings. Do not conflate the two scanner results or claim ECO-2011 resolves the current CI audit failure.
- The Atlassian Community thread on the `css-what` findings records another developer's report of the same Forge SDK dependency chain and advises against `npm audit fix --force`; it is community experience, not an official Atlassian remediation or compatibility guarantee.

**Decision:** retain the current strict CI gate for the actual `css-what` npm audit findings until a supported compatible dependency tree is available. Track ECO-2011 separately as an upstream Snyk/lockfile advisory and preserve its reachability distinction in the security register. Do not add a `domutils` override, downgrade Forge Bridge, or suppress findings to manufacture a green check.

Sources:
- Atlassian ECO-2011: https://jira.atlassian.com/browse/ECO-2011
- Atlassian Developer Community discussion: https://community.developer.atlassian.com/t/forge-dependencies-reporting-six-moderate-vulnerabilities-css-what-december-2026/104678


### React peer-warning remediation candidate — 14 December 2026

A fresh inspection of the pinned application lockfile identified a narrow, non-Forge candidate for the React peer warning:

- The lockfile currently resolves `@atlaskit/forge-react-types@2.15.0`, which declares `@atlaskit/modal-dialog@^17.2.0`.
- It currently resolves `@atlaskit/modal-dialog@17.2.5`; that release depends on `react-scrolllock@^5.0.1`.
- The transitive `react-scrolllock@5.0.1` package declares peer `react@^16.3.0`, conflicting with the app's React 18.3.1.
- The current npm listing for `@atlaskit/modal-dialog@17.5.1` shows a newer dependency set and no `react-scrolllock` in its listed dependencies. Version 17.5.1 is within the existing `^17.2.0` range, so a targeted lockfile refresh of this transitive package is a plausible upstream-compatible way to remove this particular peer warning without forcing React or overriding react-scrolllock.

**Important limitations:** this is a remediation candidate, not a verified fix. No lockfile was changed. It must be generated reproducibly with npm, then verified with `npm ci`, complete tests, incident evaluation, frontend build, dependency-contract validation, and strict audit. It does not address the independent `css-what` audit findings or the `glob` override contract failure.

**Next safe experiment:** in an isolated CI workspace only, run a targeted lockfile update for `@atlaskit/modal-dialog` within the existing `^17.2.0` range, inspect the resulting tree for remaining `react-scrolllock` parents, and retain the candidate only if all existing gates pass. Do not change the release branch or staging source pins based on package metadata alone.

Sources:
- npm `@atlaskit/modal-dialog` latest dependency listing: https://www.npmjs.com/package/@atlaskit/modal-dialog?activeTab=dependencies
- npm `react-scrolllock` version history and peer dependency context: https://www.npmjs.com/package/react-scrolllock?activeTab=versions
- Atlassian RFC discussion documenting React 18 peer warnings in the Atlaskit dependency ecosystem: https://community.developer.atlassian.com/t/rfc-78-dropping-support-for-react-16-and-rendering-in-a-react-18-concurrent-root-in-jira-and-confluence/87026


### Correction — Atlaskit React peer-warning candidate retracted — 14 December 2026

A re-check of the current npm package page corrected the earlier candidate analysis above:

- `@atlaskit/modal-dialog@17.5.1` **still lists `react-scrolllock` as a production dependency**. The prior statement that this version removed it was incorrect.
- Therefore updating `@atlaskit/modal-dialog` from 17.2.5 to 17.5.1 is **not established as a fix** for the React 18 peer mismatch. Do not perform or rely on that targeted update for this purpose.
- No package or lockfile changes were made for this candidate. Keep the peer warning as an open dependency-tree issue until a published compatible release or supported upstream fix is verified from its actual package manifest.

Source checked: https://www.npmjs.com/package/@atlaskit/modal-dialog?activeTab=dependencies (current version 17.5.1 lists `react-scrolllock`).


### Upstream Cheerio selector compatibility update — 14 December 2026

A fresh check of the upstream `cheeriojs/cheerio-select` repository found real progress, but **not yet a consumable published release**:

- The current upstream repository `package.json` now declares `css-select@^7.0.0`, `css-what@^8.1.0`, `domhandler@^6.0.1`, and `domutils@^4.1.2`. This is the dependency family needed to align with the patched selector/parser packages.
- Upstream PR #1287, which updated `css-what` to 8.1.0 and `domutils` to 4.1.2, was merged on 9 December 2026.
- However, the npm registry still lists `cheerio-select@2.1.0` as latest, published five years ago. Its published manifest still declares the older `css-select@^5` / `css-what@^6` compatibility family.
- Upstream PR #1208 describes the broader dependency transition as a **breaking ESM-only major change** and remains open. That means the repository's current source manifest is not proof that a compatible CommonJS release exists for TraceBack's current Forge dependency chain.

**Decision:** do not install from an untagged Git branch, use a Git URL dependency, or force the new selector packages underneath published `cheerio-select@2.1.0`. Wait for a tagged/published compatible release and then test it against Forge's actual Node/runtime and bundling constraints. The existing strict dependency gate remains correct.

Sources:
- Upstream current manifest: https://github.com/cheeriojs/cheerio-select/blob/master/package.json
- Upstream merged dependency update PR #1287: https://github.com/cheeriojs/cheerio-select/pull/1287
- Upstream ESM-only breaking PR #1208: https://github.com/cheeriojs/cheerio-select/pull/1208
- Published npm version history: https://www.npmjs.com/package/cheerio-select?activeTab=versions
- Patched parser release: https://www.npmjs.com/package/css-what?activeTab=versions


### Clarification — correct upstream Cheerio migration PR — 14 December 2026

The upstream migration history needs a precise distinction:

- **PR #1210** is the relevant merged dual-build migration. It merged on 10 October 2026 and moves the coordinated selector stack to `css-select@7`, `css-what@8`, `domhandler@6`, and `domutils@4`, while retaining both CommonJS and ESM exports. It changes the selector integration to `_compileUnsafe` and `isTag` from `domhandler`. Upstream explicitly says this requires a **major release** because extension-table exports were removed and Node >=20.19.0 is required.
- **PR #1208** is a separate, still-open proposal to make the package ESM-only. It is not the dual-build migration and should not be described as the only upstream migration path.
- The current published npm release remains `cheerio-select@2.1.0`; no published major release containing PR #1210's compatible dependency family has been verified.

**Decision unchanged:** PR #1210 proves the upstream compatibility work exists in source, but it does not make the new major available to the current Forge/Cheerio dependency chain. Do not consume the unreleased source branch or apply cross-major overrides. Wait for the compatible major to be published and then verify its Node/CJS compatibility against Forge's supported runtime before changing the lockfile.

Sources:
- Merged dual-build migration PR #1210: https://github.com/cheeriojs/cheerio-select/pull/1210
- Separate ESM-only proposal PR #1208: https://github.com/cheeriojs/cheerio-select/pull/1208
- Published npm versions: https://www.npmjs.com/package/cheerio-select?activeTab=versions
