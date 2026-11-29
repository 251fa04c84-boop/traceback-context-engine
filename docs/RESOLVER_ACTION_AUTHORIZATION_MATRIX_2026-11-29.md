# Resolver and Action Authorization Matrix — 2026-11-29

## Scope

This is a source-level authorization and trust-boundary inventory for the current TraceBack candidate at PR #29's base commit. It is not a Forge runtime or tenant permission certification.

## Module matrix

| Surface | Entry point | Identity/context source | Data access | Authorization mode | Mutation |
|---|---|---|---|---|---|
| Jira issue panel | `jira:issueContext` -> `resolver` -> `getIssueContext` | Forge product context supplies the active issue; UI also sends an issue key | Jira issue fields and Teamwork Graph linked goals/deployments/pull requests | Jira: `api.asUser()`; Graph service: `apiClient.asUser()` | None |
| Rovo action | `action` -> `rovo-investigation` -> `getTracebackInvestigation` | Optional action issue key plus `payload.context.jira.issueKey/url`; context cloud ID is passed to Graph | Same Jira fields and curated Graph relationships | Jira: `api.asUser()`; Graph service: `apiClient.asUser()` | None |
| Rovo MCP exposure | `rovo:mcp` -> action key `get-traceback-investigation` | Delegates to the same Rovo action | No separate data access implementation | Inherits action's current-user access path | None |

## Trust and authorization controls observed

1. The panel's issue key is resolved against active Forge product context. A supplied key that conflicts with the active issue is rejected before a request.
2. Rovo's issue key is resolved against active Jira context. A supplied key that conflicts with context is rejected before Jira or Graph access.
3. The Jira issue is fetched with `api.asUser().requestJira()`; the returned issue key is checked against the requested key before Graph enrichment.
4. Teamwork Graph access is obtained with `apiClient.asUser().requestTeamworkGraph()`, and the ARI is constructed from the Jira issue ID returned by that Jira read plus the invocation's cloud ID.
5. Graph request limits bound page count, request duration, and total duration. Partial, empty, unavailable, and truncated states remain distinguishable.
6. The frontend uses Forge bridge `invoke()`; UI state is not treated as authorization.
7. The inspected source contains no `asApp()` calls, app-owned evidence cache, storage-backed cross-user investigation history, Jira write action, or production mutation operation.
8. The manifest declares read scopes only: `read:jira-work`, `read:graph:issue:jira`, `read:graph:goal:atlassian`, `read:graph:deployment:external`, and `read:graph:pull-request:external`.

## Input validation hardening in this change

The Rovo action context may contain both an issue key and a Jira URL. Previously, if the key field was malformed but the URL contained a valid-looking key, the resolver accepted the URL-derived key. That fallback can conceal inconsistent or malformed active context.

The resolver now fails closed whenever a non-empty context key is supplied but is not a valid Jira issue key, even if a URL is also present. URL fallback remains available only when the key field is absent/empty. A valid key and valid URL must still agree.

## Residual risks and evidence gaps

- The source code shows calls to current-user APIs, but it does not prove the deployed Forge runtime's effective scopes, tenant installation state, or Graph entitlement.
- The Rovo action receives `payload.context`; this source review does not independently prove the platform's runtime guarantees for every context field. The action still fetches the issue as the invoking user and validates the returned issue identity.
- The Graph ARI uses the invocation context cloud ID. A real staging acceptance test must confirm that the runtime context cloud ID corresponds to the tenant where the current-user Jira read occurred.
- No two-user test pair or restricted issue fixture has been exercised in a live tenant. Per-viewer isolation is therefore not certified.
- No app-owned evidence is currently persisted. If a cache, shared history, or cross-user snapshot is introduced, add per-viewer visibility checks before any stored source-derived record is returned.
- No observability, code-diff, feature-flag, or service-topology provider is integrated by this matrix.

## Required staging acceptance before any permission-isolation claim

1. Install/deploy only after explicit operator approval and required scope consent.
2. Use two distinct users with intentionally different access to a real restricted Jira issue.
3. Invoke both panel and Rovo action as each user.
4. Confirm the unauthorized user receives a not-found/permission-safe result and no linked Graph records.
5. Confirm the authorized user receives only records visible to that user.
6. Record tenant, app version, user roles, issue visibility configuration, timestamps, and redacted evidence.
7. Repeat after any authorization, manifest-scope, storage, or Graph-query change.

## Non-claims

This matrix does not claim a live Forge installation, approved scopes, two-user permission isolation, or production readiness. No deployment, installation, scope approval, or production operation was performed for this review.
