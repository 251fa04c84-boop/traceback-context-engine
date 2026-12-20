> **Live UI check — 20 December 2026:** The authenticated DEV Jira UI exposed no Rovo agent interface and no MCP tool listing/configuration surface. The TraceBack Jira panel itself is not an MCP client. No external MCP invocation was performed. The blocker is platform enablement/client access, not a failed invocation result. An authorized site/org administrator must verify Rovo availability and enable external MCP exposure for the app installation; a compatible client must then complete OAuth 2.1 consent and invoke the GET tool. No admin setting or scope was changed during this check.

> **Authoritative status update — 20 December 2026:** The manifest declares the read-only TraceBack Tools MCP module and its GET investigation action; automated contract tests verify the module tool is backed by a GET action and the function handler export exists. No Rovo Studio visibility or external MCP client discovery/invocation has been captured. Atlassian admin enablement and OAuth 2.1 consent remain unverified. A connected Atlassian read connector is not an MCP client and does not prove the custom Forge MCP endpoint works. Do not claim MCP bonus acceptance until an authorized client discovers and invokes the tool on the exact installed candidate. The older PR #95 candidate status below is historical; see the current submission checklist for the latest deployment and review status.

**Current status — 20 December 2026:** This guide is included in the ready-for-review mainline snapshot [PR #95](https://github.com/251fa04c84-boop/traceback-context-engine/pull/95). Application source candidate: `ff630a40bcf884c3e1085549ef48298191c4e9d4`. The snapshot's static panel/Rovo shared-result parity tests passed in CI [#50572411253](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50572411253). **Live Rovo agent discovery/invocation and external MCP client discovery/invocation remain unverified.** The connected Atlassian context does not establish organization-admin access or MCP enablement. Do not claim Rovo/MCP bonus acceptance until an authorized administrator enables the installation tools and a live invocation is recorded.

# Judge setup: Rovo Agent and Atlassian MCP

**Purpose:** give a judge or authorized staging administrator a repeatable way to verify the same read-only TraceBack investigation through the Jira issue panel, the installed Rovo agent, and an MCP client.

## Important platform behavior

The Forge `rovo:mcp` module exposes declared Forge actions as tools. External MCP access is **disabled by default** for each app installation. A site or organization administrator must explicitly enable the tools for that installation. Connecting an external client then uses OAuth 2.1 consent, and the tool executes subject to the invoking user's Atlassian permissions.

Official references:
- [Rovo MCP manifest reference](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/)
- [Build a Rovo MCP hello world app](https://developer.atlassian.com/platform/forge/build-a-hello-world-rovo-mcp/)
- [Rovo action manifest reference](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-action/)

## Before the test

1. Use a dedicated, non-production Atlassian test site.
2. Install the exact candidate build and record its version and commit SHA.
3. Have the site/org administrator review the requested read-only Jira and Teamwork Graph scopes. Do not assume deployment or installation means every scope is approved.
4. Use a genuine Jira incident with authentic linked Teamwork Graph goal, deployment, and/or pull-request records. Do not create artificial linked records to simulate a successful integration.
5. Select two test users: one who can access the linked evidence and one who cannot access at least one linked record. Use only accounts and data approved for this test.

## Verify the Jira panel

1. Open the genuine Jira incident.
2. Open **TraceBack Context Engine** and select **Investigate**.
3. Record the issue key, source records, source URLs, timeline timestamps, evidence status, and ranked next checks.
4. Confirm that unavailable, empty, partial, and not-integrated sources remain distinct.
5. Confirm the panel does not claim that temporal proximity or a Jira relationship proves causation.

## Verify the Rovo Agent

1. Open Rovo and locate **TraceBack Investigator** from the installed app.
2. Ask it to investigate the same Jira issue.
3. Compare its evidence records, timeline, ranked leads, coverage ledger, and warnings with the Jira panel.
4. Repeat as the restricted test user and confirm that inaccessible records are not exposed.

The agent should ask for a Jira issue key only when there is no valid active Jira issue context. An explicitly supplied key must match the active issue context.

## Enable and verify external MCP

1. As a site/org administrator, open Atlassian Administration.
2. Navigate to **Apps → Sites → [the test site] → Connected apps**.
3. Select the installed TraceBack app and open its app details.
4. Enable external MCP access and turn on the **TraceBack Tools** tool. External exposure is disabled by default.
5. Copy the UUID portion of `app.id` from `manifest.yml`. For the current registered app, the manifest value is `ari:cloud:ecosystem::app/b7cbb6a8-de78-4ba8-91fb-48733c1c2157`; use the UUID from the exact installed candidate if it changes.
6. Configure the MCP-compatible client with this endpoint:

   `https://mcp.atlassian.com/forge/b7cbb6a8-de78-4ba8-91fb-48733c1c2157`

7. Connect and complete the OAuth 2.1 consent flow. Select the intended test site and review the displayed app scopes and tools before approving.
8. Confirm the client discovers **get-traceback-investigation**.
9. Invoke it for the same issue and compare its returned evidence with the Jira panel and Rovo Agent.
10. Repeat with the restricted test user. Confirm the tool does not reveal records that user cannot access.

## Acceptance record

For each surface, record:

| Surface | Required evidence |
|---|---|
| Jira issue panel | Exact issue key, candidate version/SHA, returned source records, coverage states |
| Rovo Agent | Agent discovery, successful action invocation, output parity |
| External MCP | Admin enablement, OAuth consent, tool discovery, successful tool invocation |
| Permission boundary | Same issue tested as both permitted and restricted users; inaccessible records absent |
| Failure behavior | Missing scopes/connector access produces explicit partial/unavailable status without breaking Jira investigation |

A manifest declaration, successful CI run, or successful app installation alone is not proof of a working Agent or MCP invocation. Mark a surface **not verified** until its actual invocation is observed and recorded.

## Safety

- Read-only tests only.
- No Jira issue edits, comments, transitions, remote-link creation, deployments, rollbacks, or feature-flag changes.
- Do not enable scopes on a production tenant.
- Do not record private customer data, OAuth tokens, secrets, or personal information in screenshots or the public demo.
