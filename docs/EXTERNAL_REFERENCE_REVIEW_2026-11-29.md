# External Reference Review — 2026-11-29

## Purpose and review boundary

This review compares selected public Atlassian reference material and two Codegeist-era Forge projects against TraceBack Context Engine. It records transferable engineering patterns and explicit non-adoptions. It is not a full security audit of any external project, a proof of runtime compatibility, or evidence that TraceBack has integrated those projects.

Reviewed material:
- Repository metadata, license identifiers, README files, and selected source/tests listed below.
- Official Atlassian Forge Rovo example-app catalog.
- Selected Forge security-review rule material, Teamwork Graph guidance, and incident-investigation skill material.

No external source code was copied into TraceBack in this review. Patterns below are summarized and linked for attribution.

## Findings and decisions

### 1. Atlassian Forge Skills — security and review process

- Source: https://github.com/atlassian/forge-skills
- License: Apache-2.0; default branch `main`; active repository, updated 2026-11-22 at review time.
- Inspected: README and `skills/forge-security-review/SKILL.md`, including `missing-resolver-authz.mdc`.
- Useful patterns:
  - Start with `manifest.yml`, map every module to its resolver/function and trace UI -> bridge -> resolver -> API/storage.
  - Treat all browser payload and UI state as untrusted.
  - Distinguish authentication from authorization; client display conditions are not authorization.
  - Trace `asApp()` call sites and verify resource-level access before exposing app-stored data.
  - Treat static-analysis hits as leads; confirm source-to-sink reachability and exploitability before reporting a vulnerability.
  - Record tools not run as coverage gaps, not clean results.
- TraceBack decision: adopt this as the review method. TraceBack's current investigation paths use `api.asUser()` for Jira and Teamwork Graph reads; this is consistent with the rule's direct-product-read secure pattern. Continue to inspect every resolver/action path and do not treat the current-user API choice as proof of staging permissions or runtime behavior.
- Not adopted: Forge onboarding/deploy/install automation from the plugin. It is not permission to deploy or install TraceBack.

### 2. Official Atlassian Forge Rovo examples

- Source: https://developer.atlassian.com/platform/forge/example-apps-rovo/
- The catalog describes examples using `rovo:agent`, `action`, and, in one example, the Preview `rovo:skill` module. It also documents the Jira Issue Analyst and other Rovo examples.
- Related official references:
  - https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-agent/
  - https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-action/
- Useful patterns:
  - Keep agent-wide role, boundaries, and behavior in the agent prompt.
  - Keep executable API operations in actions.
  - Use a skill for a reusable, task-specific multi-step procedure when supported and appropriate.
  - An action is a bounded operation; its returned JSON is interpreted by the agent.
  - A `rovo:mcp` module can expose existing action keys as tools for customer-created agents.
- TraceBack decision: retain its current narrow, read-only investigation action and MCP exposure. The prompt's evidence boundaries are product-critical and should remain explicit. Do not add Preview modules merely for novelty or until availability and runtime support are confirmed.
- Important boundary: official examples are reference implementations, not proof that TraceBack is installed, deployable, or authorized in a tenant.

### 3. Atlassian MCP Server — evidence synthesis discipline

- Source: https://github.com/atlassian/atlassian-mcp-server
- License: Apache-2.0; active repository, updated 2026-11-28 at review time.
- Inspected: README and selected `teamwork-graph-context`, `decision-trace`, and `triage-issue` skill material.
- Useful patterns:
  - Use Teamwork Graph to discover relationships; confirm structured facts against the authoritative product record.
  - Keep records that are explicitly linked separate from search results that merely appear related.
  - Label sources and disclose gaps; never invent missing titles, owners, dates, or states.
  - Preserve read-only behavior unless a write is requested and confirmed.
  - Bound retrieval and avoid broad over-fetching.
- TraceBack decision: these principles align with its source-linked evidence model. Maintain distinct labels for direct Jira facts, explicit Jira/Graph relationships, temporal correlations, hypotheses, and missing/unavailable evidence. Never promote a Graph edge or a nearby timestamp to proof of causation.
- Not adopted: an external MCP server connection as a substitute for Forge runtime access. Connector-side access is not evidence of the app's effective scopes or viewer permissions.

### 4. Atlassian Teamwork Graph CLI

- Source: https://github.com/atlassian/twg-cli
- License: Apache-2.0; active repository, updated 2026-11-26 at review time.
- Inspected: README, skills index, and `twg-operational-health` plus its incident-investigation reference.
- Useful patterns:
  - Begin with the native incident/work-item record, then perform bounded expansion into linked changes, service/impact, observability, and resources/history.
  - Keep operational state distinct from adjacent PR, pipeline, document, or chat activity.
  - Track hypotheses with confidence, confirming checks, and rerun triggers.
  - Distinguish working theory, confirmed problem, mitigation, and root cause; root cause requires a causal mechanism.
  - Mark each missing signal family as probed, unavailable, or requiring user/tool context.
- TraceBack decision: use these as future acceptance criteria for evidence coverage and judge output. Current TraceBack integrations are Jira plus selected Teamwork Graph goal/deployment/pull-request relations; logs, metrics, traces, feature flags, code diffs, and service topology are not thereby integrated. They must remain visibly unqueried/not integrated, not reported as empty or healthy.
- Not adopted: adding the CLI as a runtime dependency. It is a separate user/agent tool and does not establish Forge's `api.asUser()` or Teamwork Graph authorization.

### 5. DRS Debug Response System

- Source: https://github.com/vero-code/drs-debug-system
- License: MIT; default branch `master`; repository last updated 2026-03-01 at review time.
- Inspected: README, `package.json`, `manifest.yml`, and `src/index.js`.
- Transferable product idea: connect incident context to repository change evidence and make the next investigation step actionable.
- Risks observed in the inspected implementation (not a complete audit):
  - It selects a candidate commit using commit-message keyword matching and calls it a culprit; this is not causal proof.
  - It performs Jira issue creation through `asApp()`, while its action flow derives project context from event/payload fields.
  - It stores project-scoped scan results and configuration, including a Bitbucket token, in Forge storage; the inspected handlers do not demonstrate per-viewer source-visibility checks for those stored results.
  - It logs raw event/result material.
  - Its manifest includes Jira write scope and unsafe-inline/unsafe-eval content allowances.
  - Its package scripts expose build/deploy but no test script; the declared Forge CLI dependency is from the 10.x range.
- TraceBack decision: do not import its “culprit detection” framing, app-user write flow, or storage model. Preserve read-only behavior, current-user reads, evidence provenance, least privilege, and explicit non-causality. A future Bitbucket integration would need its own permission, token, tenancy, and audit design.
- The README describes a Codegeist 2025 prize result; this review did not independently verify the competition claim.

### 6. Precedent — per-viewer authorization for app-owned data

- Source: https://github.com/vanichitkara/precedent
- License: MIT; active repository, updated 2026-11-13 at review time.
- Inspected: README, `src/permissions.ts`, `src/actions.ts`, `src/twg/README.md`, and `test/permissions.test.ts`.
- Useful patterns:
  - When app-owned storage contains data sourced from restricted Jira/Confluence records, re-check visibility as the invoking user before returning it.
  - Fail closed when the viewer check cannot run.
  - Apply the same filtering to panels, dashboards, Rovo actions, MCP tools, and linked records.
  - Return hidden records as not found to avoid leaking their existence.
  - Batch page checks and deduplicate identifiers.
  - Keep agent-proposed records non-binding until a human accepts them.
- TraceBack decision: preserve the current-user read boundary and apply this pattern if TraceBack adds persistent caches, stored investigation snapshots, cross-user history, or shared evidence. Do not add app-owned evidence storage without a per-viewer authorization design.
- Evidence limit: the repository README reports a two-account permission test; the inspected unit test suite verifies the filtering function, but this review did not run the app or independently reproduce a live two-account tenant test.

## TraceBack-specific review observations

1. `src/domain/issue-context-resolver.js` and `src/domain/rovo-investigation-action.js` retrieve the Jira issue with `api.asUser().requestJira(...)`.
2. `src/services/teamwork-graph.js` obtains `apiClient.asUser()` and calls `requestTeamworkGraph`; it bounds request time, page count, and reports partial/truncated evidence.
3. `src/domain/teamwork-graph.js` sanitizes outbound URLs to HTTPS and preserves empty, partial, and unavailable states.
4. The manifest agent prompt explicitly says that linked records and timing do not establish root cause and that not-integrated sources are not empty or healthy.
5. PR #28 adds a requested-key/returned-key identity check before Graph enrichment. Its exact-head CI run completed successfully for the executed tests and lint steps; Forge CLI validation and deployment steps were skipped.

These are source-level observations. They do not prove that the Forge app is deployed, installed, approved for the declared Graph scopes, or tested with two real users.

## Priority actions derived from this review

1. Complete a resolver/action authorization matrix from the current manifest and code, including every payload-controlled identifier and every `asApp()` call (if any are introduced).
2. Add a live two-user staging acceptance test before claiming cross-user permission isolation.
3. Keep evidence coverage explicit for sources not integrated (observability, code/commit diffs, feature flags, service topology, and historical incidents).
4. Add source provenance and evidence-class tests so direct facts, explicit links, temporal correlations, and hypotheses cannot collapse into a single confidence label.
5. Keep any future write operation separate from investigation; require a user confirmation boundary and least-privilege scope review.

## License and reuse note

This review summarizes public documentation and implementation patterns. It does not copy source code. If code is ever reused, re-check the exact file's license, preserve required notices/attribution, and review compatibility with TraceBack's distribution model.
