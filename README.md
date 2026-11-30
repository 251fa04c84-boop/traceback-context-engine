# TraceBack Context Engine

Evidence-backed incident investigation for Jira, built as an Atlassian Forge app.

## Current acceptance status

The Rovo/MCP candidate was deployed to Forge staging and installed on the separate Atlassian test site `brand7.atlassian.net` by [workflow #44271541973](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44271541973) on 18 November 2026. That proves the historical staging deployment and installation only. It does **not** prove current-head deployment, browser acceptance, Teamwork Graph scope approval or runtime access, Rovo discovery/invocation, MCP connection, or judge distribution.

A clearly labelled synthetic validation issue, `KAN-1`, exists in the test site's KAN project. It is a test fixture, not a customer incident and not evidence of a real production event. Do not use it to claim live linked deployment, pull-request, or goal evidence.

## Safe test-site deployment

Follow [the Android test-site deployment and acceptance guide](docs/DEPLOY_TO_TEST_SITE_ANDROID.md). The workflow is manual, requires explicit test-site confirmations, blocks the connected production tenant, and does not automatically approve Teamwork Graph scopes.

## Important release gates

- Exact-head CI and dependency audit must be reviewed; CI success does not clear known dependency advisories.
- A staging administrator must explicitly review any requested Teamwork Graph scopes.
- Browser, Rovo Agent, MCP, and current-user authorization acceptance must be recorded on the test site.
- Judge distribution and public demo are separate release gates. Do not publish an install link or claim acceptance before those checks pass.

The repository contains historical design and validation notes on candidate branches. Do not assume a document linked from an older branch or prior README revision exists on `main`; use the current branch's tracked files.
