# TraceBack Context Engine

**From fragmented Jira context to evidence-backed incident investigation.**

TraceBack is a read-only Atlassian Forge app candidate for software teams. It brings a Jira issue, related Jira work, change history and linked Teamwork Graph delivery context into one investigation view. It shows what was observed, what is missing, why a lead was suggested and what to verify next—without presenting correlation as root cause.

> **Submission status — 15 December 2026:** This branch exposes the application source and submission materials for review. It is **not yet judge-installable or live-accepted**. The current app/test head passed 4,354 automated tests, but CI remains blocked by an unsupported Forge dependency override and six moderate npm audit findings. No current candidate panel has been browser-accepted on the developer site. See [release status](docs/SUBMISSION_CHECKLIST.md).

## What TraceBack does

- **Jira issue panel:** reads the active issue and existing linked Jira work using the current user's permissions.
- **Related past work:** searches bounded same-project Jira issues and ranks matches using explainable text, shared-label/component and recency factors.
- **Teamwork Graph:** requests linked Atlassian goals, external deployments and pull requests when those records are available to the current user.
- **Evidence completeness:** distinguishes available, empty, partial and unavailable source states.
- **Chronology:** combines Jira changelog and linked source events with timestamps and explicit limits.
- **Investigation leads:** presents observed rationale, a next verification step and a falsifier. Ranking is an ordering heuristic, not a probability.
- **Evidence receipt:** produces a normalized snapshot fingerprint and capture metadata for offline consistency verification.
- **Rovo/MCP candidate:** declares a read-only Rovo agent, reusable skill/action and `rovo:mcp` tool surface in the Forge manifest. Runtime invocation is not yet verified.

## Why it is different

TraceBack is built around evidence quality rather than a generic incident score. It makes source gaps visible, explains why a related investigation was retrieved, links findings to original records and separates observed facts from hypotheses. A nearby deployment or linked Jira issue is never treated as proof of causation.

## Repository layout

| Path | Purpose |
|---|---|
| `manifest.yml` | Forge modules, runtime and read-only permissions |
| `src/index.js` | Forge resolver and Rovo action entry points |
| `src/domain/` | Investigation synthesis, timeline, receipts, related-work ranking and source-state normalization |
| `src/services/` | Jira and Teamwork Graph reads, pagination and timeouts |
| `src/frontend-custom/` | Bundled Jira issue panel |
| `src/frontend/` | UI Kit frontend candidate |
| `skills/incident-investigation-playbook/` | Reusable investigation playbook |
| `test/` | Unit, security-boundary and regression tests |
| `tools/` | Receipt verification and incident evaluation tools |
| `docs/DEVPOST_DRAFT.md` | Submission copy draft |
| `docs/DEMO_SCRIPT.md` | Under-five-minute demo storyboard |
| `docs/PRIVACY_DRAFT.md`, `docs/TERMS_DRAFT.md` | Owner-review policy drafts |

## Build and automated validation

Requirements: Node.js 24 and npm.

```sh
npm ci
npm test
npm run evaluate:incidents
npm run lint:syntax
npm run lint:frontend
npx --yes @forge/cli@15.1.0 lint
```

**Latest exact application/test head:** `f6e03d6539a85b533163563250043f1eeba6dd31`.

- 4,354 tests passed, 0 failed, 0 skipped.
- The Jira resolver handler and Rovo action passed a same-input canonical evidence snapshot and SHA-256 digest parity regression.
- Synthetic incident regression, syntax checks, frontend build/lint and Forge CLI validation passed.
- Exact-head CI [#49465988830](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/49465988830) remains **failed for release** because the resolved `glob@14.0.6` crosses Forge Manifest's declared `^13.0.0` range and npm audit reports six moderate findings. Do not treat a passing test suite as a green release gate.

## Live acceptance — still pending

The following have not been established for this candidate:

- visible Jira panel in the real Jira issue view (desktop and mobile);
- genuine linked deployment or pull-request evidence in the developer tenant;
- effective Teamwork Graph scope consent and source-link verification;
- live Rovo discovery and action invocation;
- live Atlassian MCP exposure and an external MCP client invocation;
- two real users with different permissions and verified isolation;
- qualifying independently annotated held-out incident evaluation;
- judge installation link and public YouTube demo.

The sample mode is synthetic and must remain visibly labelled as sample data. Do not show sample records as live tenant evidence.

## Deployment boundary

The default `main` branch currently contains governance and deployment workflows, not this application source. This branch exists to make the app source judge-readable without changing the protected default branch.

The guarded staging workflow on `main` accepts only exact pinned application snapshots. This submission branch is **not allowlisted** and must not be selected for staging deployment. The separately pinned full-Custom-UI snapshot is `10b6eae52fad2e845b62bbdd2ccc8600e6991653`; its earlier CI success is not current dependency clearance or live browser acceptance. Any test-site deployment must use the approved workflow and an explicitly confirmed non-production target.

## Submission materials

- [Devpost submission draft](docs/DEVPOST_DRAFT.md)
- [Submission checklist and release blockers](docs/SUBMISSION_CHECKLIST.md)
- [Judge installation status](docs/JUDGE_INSTALLATION.md)
- [Demo storyboard](docs/DEMO_SCRIPT.md)
- [Dependency audit](docs/DEPENDENCY_AUDIT.md)
- [Privacy policy draft](docs/PRIVACY_DRAFT.md)
- [Terms draft](docs/TERMS_DRAFT.md)
- [License decision required](docs/LICENSE_DECISION_REQUIRED.md)

## License and ownership

No license has been selected for this repository. See [LICENSE decision required](docs/LICENSE_DECISION_REQUIRED.md); do not assume that this project is MIT- or Apache-licensed. Before submission, the entrant must verify ownership, third-party license compliance and all applicable Codegeist eligibility requirements.
