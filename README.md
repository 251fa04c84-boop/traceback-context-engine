# TraceBack Context Engine

Evidence-backed incident and delivery context inside Jira, built as an Atlassian Forge app.

## Current implementation

- A Forge `jira:issueContext` module named **TraceBack Context Engine**.
- A read-only **TraceBack Investigator** Rovo Agent and **TraceBack Tools** `rovo:mcp` module declared in the clean-mainline candidate; live Rovo discovery/invocation and MCP acceptance remain pending.
- A read-only resolver that reads the active Jira issue as the signed-in user.
- Normalized Jira issue summary, description, status, type, priority, project, and timestamps.
- Existing inward/outward Jira issue links, including relationship, status, type, priority and safe same-site issue links.
- A user-scoped Jira changelog reader that retrieves the newest bounded page (up to 50 histories), respects Jira's oldest-first pagination, preserves partial evidence on fallback, and excludes author identity/arbitrary metadata.
- A cross-source evidence timeline combining Jira issue changes, linked Jira work, Teamwork Graph goals, deployments, and pull requests. It retains the newest 400 events; the panel shows the newest 30 in chronological order and anchors offsets explicitly to Jira issue creation time, not presumed symptom onset.
- A Teamwork Graph client that retrieves linked goals, external deployments, and pull requests through Atlassian's curated GraphQL queries, following cursors for up to five pages (125 records) per category and reporting when the safety cap or bounded request-time budget is reached.
- Source-linked evidence with status, environment, provider, timestamps, and verified HTTPS links.
- Explicit graph states: available, empty, partial, and unavailable. Empty results are not treated as proof that no upstream data exists. Jira requests including response-body parsing and optional Graph requests have deadlines sized below Forge's 25-second resolver invocation ceiling; timed-out Graph pagination preserves already loaded evidence.
- Suggested next checks prioritized from observed deployment, pull-request, linked Jira-work and Jira change-history states/timestamps, with rationale, verification steps, falsifiers and source links where available. Reopening and priority-escalation leads are workflow signals, not proof of recurrence or impact.
- A schema-versioned SHA-256 evidence snapshot fingerprint covering normalized Jira change history and Graph evidence, with source states, loaded/total counts and truncation. It is a snapshot fingerprint, not a signature or immutable audit log.
- Tests for issue normalization, Jira changelog paging/sanitization/fallback/timeouts, history-derived investigation leads, timeline recency/anchor semantics, evidence fingerprint canonicalization, related Jira work links, issue ARI validation, Graph pagination, concurrency, adversarial evidence text, and unsafe source URLs.

## Why TraceBack

An engineer investigating a Jira incident needs more than an issue description. TraceBack assembles existing Jira-linked work plus delivery context already connected to that work item: goals, deployments, and pull requests. It shows where each record came from and what is still missing, so the engineer can investigate without confusing correlation with causation.

## Evidence and safety boundaries

- Jira issue content, Jira change-history values, Jira issue relationships, and linked external metadata are untrusted evidence.
- Changelog extraction uses a field allowlist and omits author identities; history may be partial and is visibly marked.
- Jira and Teamwork Graph reads execute as the current user.
- The server derives the Jira issue ARI from the fetched issue ID and Forge invocation cloud context; it does not trust a client- or model-supplied ARI.
- Teamwork Graph records are permission-filtered and may be omitted when a scope or permission is missing. An empty result therefore includes a visible warning.
- Only verified HTTPS source URLs are clickable.
- Missing telemetry, service logs, traces, and alert history remain missing; no metrics or incidents are synthesized.
- Linked changes are context, not proof of incident causation. Suggested next checks explain the observed state and link to the source record; they are not root-cause findings or probabilities.
- The app is read-only: no rollback, feature-flag change, deployment trigger, issue update, or production mutation.

## Requirements

- Node.js 24
- npm
- Atlassian Forge CLI 15.1.0 (pinned in the validation workflow)
- An Atlassian Jira Cloud site where the app can be installed

## Local validation

```bash
npm install
npm test
npm run lint:syntax
npm run lint:frontend
npx --yes @forge/cli@15.1.0 lint
```

The Forge CLI lint command requires a registered app ID in `manifest.yml`. Registration, deployment, installation, and live acceptance testing are separate gates; passing GitHub CI alone does not prove that the app is deployed or judge-installable.

Register the app only once with `forge register`. Registration generates the app ID and updates `manifest.yml`. Do not re-register an existing app because doing so can disconnect it from its previous environments and stored data.

## Required permissions

The manifest requests:

- `read:jira-work` for Jira issue context.
- `read:graph:issue:jira` for the Jira work item in Teamwork Graph.
- `read:graph:goal:atlassian` for linked Atlassian goals.
- `read:graph:deployment:external` for linked deployments.
- `read:graph:pull-request:external` for linked pull requests.

These are read-only scopes. An organization administrator must approve and grant the requested Teamwork Graph scopes, and the signed-in user must still have permission to see the underlying records. Because Teamwork Graph is a Preview API with organization-wide data implications, install it only in a test organization with test data unless an explicitly approved production path exists. A site with no connected GitHub/DevOps provider or no linked records will show an honest empty state.

See [docs/TEAMWORK_GRAPH_ADMIN_APPROVAL.md](docs/TEAMWORK_GRAPH_ADMIN_APPROVAL.md) for the administrator scope request and the current test-site/production-tenant acceptance boundary.

## Safe test-site deployment

App version 2.5.0 was deployed to Forge staging and upgraded in Jira on the separate developer site `separate developer/test site (domain withheld)` ([successful deployment/upgrade run](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46793463235)). That installed build uses earlier validated source/test/dependency snapshot `b8bb3aa5943b32e417e3a72b92e1ba3f6528bc36`. The newer clean-mainline candidate in PR #60 has additional source and test hardening and has **not** been redeployed or browser-accepted. Live Jira panel, Teamwork Graph, Rovo/MCP, and two-user acceptance remain pending. For repeatable future deployments, use [docs/DEPLOY_TO_TEST_SITE_ANDROID.md](docs/DEPLOY_TO_TEST_SITE_ANDROID.md); the current PR #60 workflow includes a release-branch source pin at `7b8aae1f1785cb026757842c74719e7bfb408dfb`, requires manual test-site/non-production confirmations, and never auto-confirms scopes. The workflow has passed safety validation but has not been dispatched for the current candidate.

See [docs/CODEGEIST_RELEASE_STATUS_2026-12-02.md](docs/CODEGEIST_RELEASE_STATUS_2026-12-02.md) for exact-head CI evidence, competition strategy and outstanding release gates.
## Deploy without Codespaces

Use [docs/DEPLOY_FROM_GITHUB_ANDROID.md](docs/DEPLOY_FROM_GITHUB_ANDROID.md) to register, lint, deploy, and install through a consent-gated GitHub Actions workflow. It uses repository secrets; never put an Atlassian API token in chat or source control. See [docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md) for the evidence-safe under-five-minute demo storyboard; it is a plan, not a recorded video. See [docs/ROVO_AGENT.md](docs/ROVO_AGENT.md) and [docs/JUDGE_INSTALLATION.md](docs/JUDGE_INSTALLATION.md) for the Rovo/MCP design and judge acceptance instructions.

## Offline evidence receipt verification

The Jira panel and read-only Rovo action return a normalized evidence snapshot fingerprint and receipt metadata. Reviewers can check an exported investigation result offline without calling Jira or Teamwork Graph:

```bash
npm ci
npm run verify:receipt < evidence-export.json
```

The verifier accepts a full Jira/Rovo investigation result or an explicit `{ "snapshot": ..., "receipt": ... }` pair. Exit code 0 means the receipt is internally consistent with the supplied snapshot; non-zero means malformed input or a mismatch. The hashes are unkeyed SHA-256 checks: they are not signatures, immutable audit records, source-authenticity proofs or proof of causation. See [docs/EVIDENCE_RECEIPT_VERIFICATION.md](docs/EVIDENCE_RECEIPT_VERIFICATION.md).

## Dependency security

The latest validated candidate CI reports **0 npm audit findings**. The prior nine high findings were removed by `prosemirror-view@1.42.9`; the two moderate glob/minimatch findings were removed by tested overrides `glob@14.0.6` and `minimatch@11.0.10`. Compatible Forge SDK minors are locked (`@forge/api@8.5.1`, `@forge/bridge@7.4.0`, `@forge/react@12.6.0`). CI fails on critical/high/moderate advisories and unreviewed peer/version mismatches. One documented upstream React peer warning remains (`react@18.3.1` vs `react-scrolllock@5.0.1`'s `^16.3.0` peer range). The glob override crosses the upstream Forge manifest's declared major range; review the compatibility evidence and caveats in [docs/DEPENDENCY_AUDIT.md](docs/DEPENDENCY_AUDIT.md).

## Jira installation and acceptance

**Safety boundary:** `connected production Jira tenant (domain withheld)` is the connected production tenant. Do not use it as a staging or development target, and do not grant new Teamwork Graph scopes there for this project. Use only a separately provisioned Atlassian developer/test site whose domain has been independently verified.

Use the guarded GitHub Actions test-site workflow and its explicit production-tenant rejection. Deploy only the validated Rovo candidate to Forge `staging`; do not register or re-register the app, auto-confirm scopes, or infer live acceptance from a successful deployment. The staging workflow does not create the developer site or approve organization scopes.

After an authorized test-site installation, Forge lint, and explicit scope approval:

1. Open a Jira issue in the **new issue view**.
2. Open the **Investigate** issue-context panel.
3. Confirm that the displayed Jira fields match the issue.
4. Confirm that linked Jira work items are shown with the correct relationship, status, type, priority, and same-site link.
5. Confirm that Teamwork Graph evidence is shown when linked goal, deployment, or pull-request records are visible to the current user.
6. Confirm suggested next checks are derived from actual evidence state/timestamps and each lead links to the supporting record.
7. Verify empty, partial, and unavailable states without hiding the Jira issue details.
8. Open each source link and confirm it points to the expected Jira or HTTPS source record.

The `jira:issueContext` module does not work in Jira's old issue view. Teamwork Graph is currently a Forge Preview feature, so its schema and availability may change under Atlassian's published preview policy.

## Validation

- GitHub Actions runs unit tests, JavaScript syntax checks, and a separate JSX compilation check.
- Forge CLI lint is conditional on the app being registered; until then CI emits a warning instead of claiming Forge validation passed.
- Live Jira installation, organization-administrator scope grants, and end-to-end Teamwork Graph retrieval still require a registered and deployed Forge app.

## Codegeist submission status

The current clean-mainline release candidate is [PR #60](https://github.com/251fa04c84-boop/traceback-context-engine/pull/60), which remains draft/unmerged. Exact-head CI is necessary but not sufficient: do not submit until the selected release candidate has passed Forge CLI validation, separate test-site deployment and installation, browser acceptance, administrator-approved Teamwork Graph scopes, real linked-evidence checks, Rovo/MCP acceptance where claimed, two-user permission testing, and a public under-five-minute demo. See [the current submission checklist](docs/SUBMISSION_CHECKLIST.md).
