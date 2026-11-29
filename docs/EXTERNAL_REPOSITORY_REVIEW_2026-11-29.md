# External Repository Review — 2026-11-29

## Scope and method

Read-only source review of six public repositories requested for Codegeist strategy. Repository metadata, SPDX license, latest commit date, top-level structure, READMEs, and selected source/skill/manifest files were inspected on 2026-11-29. This is not a complete security audit, a dependency compatibility review, or a runtime test of those projects.

No third-party code or dependencies are adopted by this review. Therefore no code regression test is added. Any later implementation adoption must be narrowly scoped, attributed, license-reviewed, and accompanied by a TraceBack-specific regression test.

## Repository comparison

| Repository | License | Latest commit (UTC) | Structure observed | Useful patterns | Gaps / limits relative to TraceBack | Safe reuse / attribution |
|---|---|---:|---|---|---|---|
| [atlassian/forge-skills](https://github.com/atlassian/forge-skills) | Apache-2.0 | 2026-11-22 | Multi-client plugin manifests; `skills/*/SKILL.md`; MCP configuration; Forge app-review/security/debugger skills; eval fixtures | Audit-first workflow; separate lightweight readiness review from specialist security review; manifest → dependencies → resolver → frontend → tests; evidence-linked findings; explicit do-not-modify boundary | A development/review toolkit, not an incident investigation product; its skills do not prove TraceBack's runtime permissions or Graph access | Adapt review checklist concepts and workflow. If copying any source text/code, retain Apache-2.0 notices and attribution. No source copied. |
| [atlassian-labs/forge-inspired](https://github.com/atlassian-labs/forge-inspired) (Rovo example apps) | Apache-2.0 | 2026-10-23 | Collection of self-contained Forge apps; per-app manifest, README, requirements, source; includes Rovo agents/actions | Concrete agent prompt and action input schemas; handler validation; separation of starter and solution; user-confirmation pattern for write actions in selected examples | Examples are not uniformly read-only. Forge Guru includes a Jira ticket creation action and write scope; implementation-plan example posts a comment. Sample code is instructional, not evidence of TraceBack's staging discovery or action invocation | Use as manifest/schema reference only after checking each example's scopes and handler. Preserve Apache-2.0 attribution if adapting code. No source copied. |
| [atlassian/atlassian-mcp-server](https://github.com/atlassian/atlassian-mcp-server) | Apache-2.0 | 2026-11-14 | Public plugin metadata, MCP endpoint configuration, skills, schemas/validation tooling, docs and examples; README describes hosted Atlassian MCP service | OAuth 2.1 / API-token auth options documented by project; Streamable HTTP endpoint configuration; agent skill guidance and validation of client/plugin formats | Public repository is not the full hosted server implementation; its config does not prove TraceBack's own `rovo:mcp` exposure, authentication, or tool invocation | Treat as an interoperability and client-configuration reference, not as proof or a drop-in authorization layer. Attribute Apache-2.0 material if copied. No source copied. |
| [atlassian/twg-cli](https://github.com/atlassian/twg-cli) | Apache-2.0 | 2026-11-26 | Public CLI home, release notes, docs, plugins and agent skills; actual CLI distribution is separately hosted | Exact-key identity hydration; search results treated as candidates; explicit partial/skipped connector semantics; bounded retries; source verification and evidence output guidance | Public repository is primarily docs/skills/release integration, not the complete CLI implementation. CLI access is not equivalent to Forge runtime access or the installed app's granted scopes | Adopt the search discipline conceptually: preserve issue identity, label skipped/partial coverage, verify canonical source. No dependency or code copied. |
| [vero-code/drs-debug-system](https://github.com/vero-code/drs-debug-system) | MIT | 2026-02-25 | Small Forge app with Rovo agent/actions, Jira project settings UI, Bitbucket fetch integration, storage | Shows a compact incident/commit investigation workflow and a Rovo action-to-UI flow | Inspected source uses keyword matching to select a purported culprit; fetches Bitbucket with a stored token; uses `asApp()` to create Jira issues; manifest includes Jira write and app storage scopes. These choices are not suitable for TraceBack's read-only, uncertainty-labelled evidence contract | Competitor study only. Do not copy culprit selection, app-token storage, or write behavior. MIT permits reuse with license/notice obligations, but no source copied. |
| [vanichitkara/precedent](https://github.com/vanichitkara/precedent) | MIT | 2026-11-25 | Forge app with Jira/Confluence capture, decision ledger, conflict rules, dashboard, Rovo actions, MCP tools, Teamwork Graph integration and permission module | Strong per-viewer source visibility filtering; fail-closed visibility checks; source URL and decision identity; explicit split between rule conflicts and possibly-related candidates; MCP external access disabled by default per README | This is a serious adjacent competitor. It already demonstrates provenance and permission-aware retrieval for decision records, so TraceBack must not claim those ideas are unique. Its domain is decision consistency/blast radius, not a multi-source incident evidence timeline; the inspected conflict check is rule-based and delegates ambiguous relatedness to an agent | Study the visibility-filtering and explicit-conflict-vs-related distinction. Do not transplant its storage/data model without a design and two-user tests. MIT permits reuse with attribution/license obligations; no source copied. |

## TraceBack implications

1. **Do not claim generic provenance or permission-aware retrieval as a unique differentiator.** Precedent's public README and `src/permissions.ts` describe source-backed decisions filtered per viewer; `src/conflicts/check.ts` distinguishes explicit rule conflicts from possibly-related candidates.
2. Position TraceBack around **incident-specific evidence integrity**: a Jira incident snapshot, linked deployment/PR evidence, event-time-aware timeline, evidence coverage, facts vs hypotheses vs unknowns, and concrete verification steps.
3. The defensible differentiator is not “AI finds the culprit.” It is a constrained investigation that refuses to turn a temporal association, keyword match, or Jira link into a causal conclusion without corroboration.
4. Preserve the same per-user permission discipline. Graph evidence must be retrieved as the invoking user, and every displayed source must remain inspectable by that user.
5. Treat missing/partial/filtered/permission-denied/ARI-unresolved states as distinct. A zero-result search is not proof that no related record exists.
6. Keep the core product read-only. Any optional action that changes Jira data needs a separate user-confirmed workflow, a minimal scope, and explicit auditability.

## Attribution and adoption ledger

- No third-party source code, copied prompts, manifests, or dependencies were added in this review.
- No dependency was added.
- No third-party implementation is treated as a verified runtime capability of TraceBack.
- Before any future copy/adaptation: verify the source file's applicable license, preserve copyright/license notices, record the source URL and commit, and add a focused regression test for the adopted behavior.

## Source snapshots

Latest commit SHAs inspected:

- forge-skills: `d3dfd7c428d85c4f899d5262ccec739a8e13a86e`
- forge-inspired: `6fa4de47cfa9184904a1922fd20da15007518889`
- atlassian-mcp-server: `352a02b05189e2a958a973867cc6eca365cb8fc3`
- twg-cli: `1776e13ecabe7d9e35c9e44a0cfc073abd650256`
- drs-debug-system: `e5b0e02823b8f3de280bc709651b57a2556313de`
- precedent: `9b2c9ba31e186923d1aaa26d35ca5f72b2bfca76`

These snapshots are review anchors, not claims that every file in each repository was exhaustively inspected.


## Targeted source-inspection addendum

This addendum records the concrete files inspected after the initial inventory so the reuse decisions are traceable.

### Forge Skills — concrete security-review assets

Additional paths inspected:
- `skills/forge-app-builder/references/apis-permissions-and-egress.md`
- `skills/forge-app-builder/references/validation-and-release.md`
- `skills/forge-security-review/SKILL.md`
- `skills/forge-security-review/assets/opengrep-rules/forge-security-rules.yaml`
- `skills/forge-security-review/assets/security-rules/forge-authn-authz/*`
- `skills/forge-security-review/assets/security-rules/forge-tenant-isolation/*`
- `skills/forge-security-review/assets/security-rules/forge-manifest-config/*`
- `skills/forge-security-review/evals/fixtures/*` and `expected-results.json`

The strongest reusable contribution is a repeatable review structure and test fixture design: manifest permission inventory, resolver authorization review, tenant-isolation checks, egress/CSP checks, and safe-versus-vulnerable fixtures. The rule pack is a review aid, not a substitute for actual app-specific source review or staging tests. We have not executed its OpenGrep scripts.

### Forge Inspired — concrete Rovo example boundary

The inspected `forge-guru-agent/solution/manifest.yml` declares `rovo:agent` and an action schema for `create-ticket`; `src/index.js` validates fields and calls Jira issue creation. The manifest includes `write:jira-work`. This is evidence that the sample is write-capable, not an example TraceBack should copy. Its flat Rovo action argument handling and context URL hygiene are useful implementation lessons only if covered by TraceBack's own schema and authorization tests.

The repo contains additional examples, including implementation-plan and sprint-ready agents; their individual manifests and action handlers must be reviewed before borrowing any specific pattern. The phrase “Rovo example app” is not a security classification.

### Atlassian MCP Server — actual repository boundary

The inspected root `mcp.json` declares a Streamable HTTP endpoint at `https://mcp.atlassian.com/v2/mcp`. The README documents OAuth 2.1 or API-token authentication. The tree contains public plugin metadata, `server.json`, skill content, and client/plugin validation scripts; it does not expose the hosted service implementation. Therefore this review cannot make claims about server-internal tool authorization or implementation error handling. It can only inform client setup and authentication expectations.

### Teamwork Graph CLI — actual search and context instructions

The inspected `skills/twg-agentic-search/SKILL.md` says to preserve exact identifiers, hydrate and verify returned identity, report skipped connectors and partial results, retry temporary failures at most once, and not repeat searches to work around permissions. `skills/twg-context-discovery/SKILL.md` recommends anchor-first discovery and using source relationships only when supported. These are strong fit-for-purpose rules for TraceBack's issue-to-Graph flow. The repo README says the CLI distribution is separately hosted; this source review does not inspect or execute the CLI binary.

### DRS — inspected implementation risk

The inspected `src/index.js` fetches Bitbucket commit history and selects the first commit whose message contains a keyword such as `auth`, `fix`, or `hotfix`; it then fetches a diff. This is a heuristic lead generator at best, not verified root-cause analysis. The inspected manifest declares `write:jira-work`, `storage:app`, a Bitbucket remote and permissive inline/eval CSP. The README describes token-based configuration and ticket creation. TraceBack should not copy these behaviors.

### Precedent — inspect the permission helper, not only its README

The inspected `src/permissions.ts` implements per-viewer Jira/Confluence source visibility checks and fail-closed behavior when the check throws. `test/permissions.test.ts` tests that helper with a mocked `SourceAccess`, including hidden sources, batching, malformed IDs and a thrown check. That is useful unit-test evidence, but not a live two-account tenant test.

The inspected `src/twg/client.ts` caps owner/work-item fan-out and deduplicates Graph IDs; `test/twg.test.ts` covers query caps, null fields and duplicate Graph IDs. The inspected `src/conflicts/check.ts` separates explicit rule conflicts from merely related candidates. It also includes a background `asApp()` Jira read path; do not generalize the viewer-facing helper into a claim that every Precedent execution path is current-user-only. The inspected `linksForViewer` helper re-checks document links but does not apply the same per-object check to all non-document link types; cached cross-viewer links require additional scrutiny.

## Updated competitive positioning

- DRS demonstrates the appeal of quickly connecting incident tickets to code changes, but its inspected keyword selection cannot establish causation.
- Precedent is a strong competitor with provenance and per-viewer permission checks in its decision domain; do not claim otherwise.
- TraceBack's strongest defensible pitch is **incident evidence integrity**: preserve source identity, expose inspectable Jira/PR/deployment evidence, distinguish event time from latest state, show coverage and access gaps, and label unverified causal explanations as hypotheses with concrete checks.
- The evaluation must score these claims against adversarial cases. A marketing statement is not proof.

No source code was copied and no dependency was added by this addendum.
