# TraceBack Context Engine

Evidence-backed incident investigation for Jira, built as an Atlassian Forge app.

TraceBack helps software teams investigate incidents by bringing together source-linked Jira work and available delivery context. It distinguishes observed facts from investigation leads, exposes missing or unavailable evidence, and avoids presenting correlation as proof of root cause.

## Repository layout and release boundaries

The default `main` branch is the protected workflow and governance branch. The deployable application source is maintained on separately reviewed, exact-SHA candidate branches and is selected by the guarded staging workflow. Do not treat the `main` branch alone as a deployable app snapshot.

## Verified project documentation

- [Project provenance](docs/CODEGEIST_PROJECT_PROVENANCE.md)
- [Staging deployment and Android operator guide](docs/DEPLOY_TO_TEST_SITE_ANDROID.md)
- [Staging deployment record](docs/STAGING_DEPLOYMENT_2026-12-02.md)
- [Current verified readiness and remaining gates](docs/CODEGEIST_READINESS_STATUS_2026-12-13.md)

## Safety

- Never target the production Atlassian tenant for staging or acceptance.
- Do not use `--confirm-scopes` or approve new scopes automatically.
- Staging deployment requires the guarded workflow, exact pinned source SHA, correctly configured domain secrets, explicit non-production confirmations, and separate authorization.
- Automated tests and synthetic fixtures do not replace live Jira, Teamwork Graph, Rovo, MCP, and two-user acceptance.
