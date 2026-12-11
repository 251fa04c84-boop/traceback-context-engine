# Architecture and trust boundaries

## Current request path

1. Jira renders the Forge `jira:issueContext` module using the bundled Custom UI resource (`dist/frontend-custom`, built from `src/frontend-custom/*` via `tools/build-custom-ui.js`).
2. The Custom UI uses `@forge/bridge` (`view.getContext()`, `invoke('getIssueContext', ...)`, `router.open()`) with a 10-second host context timeout, a 20-second resolver invocation timeout, and request sequence tracking so stale responses never overwrite newer loads.
3. The resolver validates the active issue-key format and fetches the Jira issue with `api.asUser().requestJira()` (8-second timeout).
4. The normalizer converts the actual issue fields and inward/outward Jira issue links into a predictable response, stripping invisible control characters via `sanitizeEvidenceText`.
5. In parallel, the resolver fetches bounded Jira changelog history (up to 50 entries, newest page preferred, deduplicated by history ID), Jira-only related past work (`JQL` scoped to the project), and Teamwork Graph evidence using the issue ARI (`ari:cloud:jira:<cloudId>:issue/<issueId>`).
6. `buildInvestigationResult` assembles `evidenceTimeline`, `evidenceReceipt` (SHA-256 v4), `investigationLeads`, and `investigationSynthesis` (verified facts, evidence-backed relationships, unverified hypotheses, contradictory cross-source signals, alternative explanations, unknowns, bounded confidence, and source provenance).
7. The Custom UI displays the issue snapshot, investigation synthesis, interactive source-filtered timeline, SHA-256 receipt export/copy, ranked leads with falsifiers, related Jira work, and Teamwork Graph evidence with explicit `available`, `empty`, `partial`, and `unavailable` states.

## Jira issue links

The resolver also requests Jira's `issuelinks` field. The backend only normalizes linked issue keys that pass the Jira issue-key validator, deduplicates links, records whether each link is inward or outward, and builds a relative `/browse/ISSUE-KEY` URL so links remain on the current Jira site. This is Jira work context, not external operational evidence.

## Teamwork Graph queries and permissions

The current graph integration uses Atlassian's published curated queries under the `traceback_issueEvidence` (`<app>_<operation>`) GraphQL operation name:
- `jiraWorkItemGoals(id: $id)`
- `jiraWorkItemLinkedExternalDeployments(id: $id)`
- `jiraWorkItemLinkedExternalPullRequests(id: $id)`

These curated queries avoid custom Cypher registration. The adapter follows Relay cursors, requesting 25 records per page and up to five pages (125 records) per category, retries HTTP/GraphQL 429 rate limits boundedly (`MAX_RATE_LIMIT_RETRIES = 2` within the 12-second total budget), skips completed categories, deduplicates nodes by immutable ID, preserves partial results after request errors, and reports when pagination cannot complete. The app requests only the granular read scopes required for the start and result object types:
- `read:graph:issue:jira`
- `read:graph:goal:atlassian`
- `read:graph:deployment:external`
- `read:graph:pull-request:external`

Teamwork Graph is a Forge Preview feature. Results are permission-filtered for the signed-in user and can be absent when an organization administrator has not granted a scope, an external connector is not configured, or the Jira issue has no relevant link. Atlassian requires organization-admin installation for Teamwork Graph scopes because they can expose organization-wide data.

## Trust model

- Jira descriptions and graph metadata are user-controlled or externally sourced input and must be treated as untrusted evidence.
- A Jira description, Jira issue link, or linked PR/deployment is not proof of a production root cause.
- Missing telemetry, logs, metrics, and traces are reported as missing; they are never synthesized.
- Graph evidence is limited to fields explicitly selected and normalized by the backend.
- Only HTTPS source URLs are rendered as clickable links.
- A Teamwork Graph error must not erase valid Jira issue context.
- The app uses current-user authorization and makes no cross-tenant data copies.

## Evidence model

Each linked item includes the graph source, immutable item ID, display title, state/status where available, provider, observed or update timestamp, environment where relevant, and a safe deep link. Evidence is grouped by type:
- Atlassian goals linked to the work item.
- External deployments linked to the work item.
- External pull requests linked to the work item.

The UI distinguishes:
- `available`: at least one valid linked item was returned without GraphQL errors.
- `empty`: the GraphQL query succeeded but returned no linked items. This does not prove that no operational evidence exists elsewhere.
- `partial`: some evidence was returned while one or more graph query branches reported errors.
- `unavailable`: the graph query could not be executed or returned no usable data.

## Suggested investigation leads

The lead builder uses only the normalized Jira issue creation time, Jira-linked work-item statuses, and Teamwork Graph deployment/PR/goal records. It can suggest checking failed production deployments (high priority), failed non-production deployments (medium priority), in-progress deployments, a production deployment recorded within 24 hours of issue creation, open/draft pull requests, recently merged pull requests, unresolved related Jira work, archived goals, or missing graph connectivity. Each suggestion includes a rationale, priority, and supporting source URL where available. Time proximity and links are treated as triage clues, never proof of causation. Invalid timestamps do not create time-proximity leads.

## Approval and execution boundary

Any future production action must be separate from analysis. It must require explicit human approval, show the exact target and change, enforce authorization server-side, use idempotency where applicable, and record actor, approval, request, result, and verification evidence. No such action is available in this implementation.


## Invocation and outbound-request budgets

Forge UI/resolver invocations have a hard 25-second runtime ceiling ([Atlassian invocation limits](https://developer.atlassian.com/platform/forge/limits-invocation/)). TraceBack caps the complete Jira request including response-body parsing at 8 seconds and Teamwork Graph work at 12 seconds total, with a 5-second per-request ceiling. This reserves time for normalization and response serialization instead of allowing a slow upstream request to leave the panel spinning until Forge terminates the invocation. If a Graph page times out or the overall budget expires, already retrieved records are retained, the affected categories are marked incomplete, and the UI reports a partial/unavailable state. A Graph timeout never discards valid Jira issue context.
