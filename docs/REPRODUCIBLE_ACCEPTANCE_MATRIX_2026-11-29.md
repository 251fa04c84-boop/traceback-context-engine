# Reproducible Acceptance Matrix — 29 November 2026

## Purpose

This document separates what the repository currently proves from what still requires an authorized Atlassian staging tenant. It is an execution record and a judge-facing verification protocol, not a claim that staging acceptance has happened.

The product contract is: **from fragmented Jira context to evidence-backed incident investigation**. A result must preserve source provenance, distinguish facts from relationships and temporal clues, expose incomplete coverage, and never promote correlation into causation.

## Evidence status at this revision

| Area | Evidence available | Status | What this does not prove |
|---|---|---|---|
| Unit and integration tests | GitHub Actions CI run [#46240060672](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46240060672), exact head `513ace04528ea2e4c1acada01146bfdb0182e838`; dependency install, `npm test`, syntax lint, frontend lint succeeded | **Automated checks passed** | Does not prove Forge runtime behavior or tenant permissions |
| Jira issue identity | Tests reject malformed issue keys and a response whose key differs from the requested key | **Source/test covered** | Does not prove effective site permissions |
| Current-user authorization | Resolver and Rovo action tests assert `asUser()` and reject `asApp()` use | **Source/test covered** | Does not prove two real users see different records correctly |
| Teamwork Graph normalization | Tests cover malformed responses, partial GraphQL errors, missing IDs, unsafe URLs, and unavailable/empty states | **Source/test covered** | Does not prove the installed app can query Graph in a tenant |
| Pagination and bounded requests | Service tests exercise current-user Graph requests, cursor handling, response failures, and bounded pagination | **Automated tests present** | Does not prove real tenant pagination volume or latency |
| Timeline semantics | Tests distinguish created and last-updated markers and reject invalid timestamps | **Source/test covered** | Does not provide a complete audit history; intermediate events are not queried |
| Heuristic priority | PR #31 removes the visible numeric `N/100` score while preserving priority ordering and explanatory evidence labels | **Automated checks passed** | Priority is not a calibrated probability, confidence score, or causal finding |
| Forge CLI validation | The CI step was skipped because the Forge app is not registered in the CI environment | **Not verified** | No manifest/CLI validation result is claimed |
| Forge deployment and install | CI deployment/install steps were skipped; no site was installed or upgraded by this work | **Not performed** | No live Forge UI or Rovo discovery claim |
| Teamwork Graph bonus proof | No authenticated Forge-runtime Graph response has been captured | **Not verified** | No Teamwork Graph bonus eligibility claim |
| Two-user authorization isolation | No authorized/restricted-user staging pair has been run | **Not verified** | No tenant-isolation acceptance claim |
| Real incident walkthrough | No approved, representative incident with linked deployment/PR evidence has been supplied for a staging walkthrough | **Not verified** | No fabricated incident or screenshot may be used |

## Automated regression coverage

The following tests are intended to be repeatable in CI. The current exact-head run above passed the repository's configured test and lint commands.

| Test family | Required behavior | Failure condition |
|---|---|---|
| Issue identity | Requested issue key must be valid; Jira response key must match | A mismatched issue is enriched or rendered |
| Jira relationship normalization | Ignore malformed links, deduplicate linked issue keys, retain direction-specific relationship labels | Duplicate or malformed link creates misleading evidence |
| Graph source normalization | Keep goals, deployments, and pull requests distinct; reject unsafe source URLs and nodes without stable IDs | Untrusted URL becomes clickable or unidentified node becomes evidence |
| Partial Graph response | Preserve usable records but label incomplete data partial | Partial data is shown as complete/available |
| Empty vs unavailable | Distinguish no records returned from request failure and from sources not integrated | Empty result is described as proof that no evidence exists |
| Pagination | Follow valid cursors; detect missing/repeated cursors; stop at safety bounds; mark affected categories truncated | A bounded or failed query appears complete |
| Time semantics | Show created timestamps and last-updated markers as different event types; reject invalid dates | Last-updated is represented as a specific deployment/merge event |
| Causal language | Status, links, and temporal proximity remain investigation leads | UI/action output asserts root cause without corroborating evidence |
| Authorization path | Jira and Graph reads use the invoking user; do not fall back to app-level authorization | A user-visible result is fetched with broader app identity |
| UI presentation | Show evidence kind, priority band, rationale, source link, and coverage boundary; do not show heuristic rank as a percentage | Heuristic is presented as probability or causal confidence |

## Authorized staging acceptance protocol

These checks are intentionally **pending**. Run them only after the project owner authorizes a dedicated non-production Atlassian site, app installation, required scope consent, and test accounts. Never use the production tenant for this protocol.

### Preconditions

1. Use a dedicated staging site and a test Jira project containing only approved synthetic test records.
2. Install the reviewed Forge version through the approved staging process.
3. Record the installed app version, manifest scopes, site identifier (redacted in public evidence), and test timestamp.
4. Create two distinct test users:
   - **User A:** can view the target issue and its linked test records.
   - **User B:** cannot view at least one target issue or linked record.
5. Create a small test incident with a Jira issue, one explicitly linked deployment, one linked pull request, and one related Jira work item. Label each test record as synthetic.

### Acceptance cases

| ID | Action | Expected result | Evidence to capture |
|---|---|---|---|
| STG-01 | User A opens the Jira issue panel | Correct issue key and summary; no unrelated issue content | Redacted screenshot and browser-visible issue key |
| STG-02 | User A invokes the Rovo investigation action | Action resolves the same issue and returns source-labelled evidence | Redacted Rovo invocation/result and source links |
| STG-03 | Inspect Teamwork Graph records for the issue | Only records returned by the invoking user's Graph request appear; source URLs are HTTPS and usable | Redacted Graph response metadata, record counts, and UI |
| STG-04 | Remove or deny access to one linked record for User B, then repeat | User B does not see the restricted record's title, URL, identifier, summary, or derived lead | Paired A/B screenshots and request outcomes |
| STG-05 | Remove access to the issue itself for User B | User B receives a denied/unavailable result; no issue fields or Graph enrichment leak | Redacted denial result |
| STG-06 | Use a test issue with no linked Graph records | UI says no linked records were returned for this user and does not claim global absence | Screenshot plus response status |
| STG-07 | Force or simulate an upstream Graph failure in staging | Jira issue remains usable where permitted; Graph is labelled unavailable or partial, not empty/healthy | Redacted response status and UI |
| STG-08 | Link enough records to exercise a second Graph page, if supported by the tenant | Pagination follows cursors; bounded/incomplete results are explicitly partial | Page count, truncated category state, and UI |
| STG-09 | Compare source creation and last-update times | Timeline labels them as separate source-record markers; no intermediate history is implied | Timeline screenshot with source timestamps |
| STG-10 | Review every lead and timeline entry against source records | Each claim is traceable; temporal association and relationship are not called root cause | Evidence review checklist signed by tester |

### Two-user isolation is a hard gate

Do not accept “the code uses `asUser()`” as a substitute for the paired-user test. The test must verify that restricted content is absent from every observable output for User B, including:

- issue summary and description;
- related issue keys and summaries;
- Graph record names, IDs, URLs, and metadata;
- investigation leads and rationale;
- timeline entries;
- error messages and partial-result warnings.

A hidden UI component is not sufficient if restricted data was already returned to the browser. If any restricted record leaks, stop acceptance and treat it as a release-blocking authorization defect.

## Judge demonstration sequence

Use only the authorized staging fixture after all relevant acceptance cases pass.

1. Open a real staging Jira test issue as User A.
2. Point to the issue identity and the current-user access boundary.
3. Show one direct source status and open its source record.
4. Show one explicit Jira relationship and explain that the relationship alone does not prove impact.
5. Show one temporal clue and explicitly state that timing does not establish causation.
6. Show evidence coverage, including not-integrated sources and any partial/unavailable states.
7. Repeat the same issue as User B and demonstrate that restricted records are not exposed.
8. End with the unresolved verification steps, not an unsupported root-cause declaration.

Keep the recording under the contest's five-minute video limit. Do not include secrets, personal data, customer identifiers, or production incident details.

## Release and submission gates

- [ ] PR stack reviewed in dependency order; no draft PR is merged merely to improve appearance.
- [ ] Exact-head CI is green for the final submission commit.
- [ ] Forge CLI validation has run against the intended manifest.
- [ ] Dedicated staging deployment and installation are explicitly authorized and completed.
- [ ] Teamwork Graph runtime request and linked record are demonstrated from Forge runtime.
- [ ] Two-user restricted-record test passes with no observable leak.
- [ ] Realistic incident walkthrough is reproducible by a judge.
- [ ] Public repository excludes secrets, tenant-specific private data, and unapproved fixtures.
- [ ] Setup instructions, app access/install path, integration explanation, category/bonus claims, and short public demo video are complete.

**No-go rule:** If a runtime or authorization gate is not proven, describe it as pending and do not claim the corresponding capability or bonus. Passing repository CI is necessary evidence, not a substitute for staging acceptance.
