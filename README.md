# TraceBack Context Engine

Evidence-backed incident investigation for Jira, built as an Atlassian Forge app.

## Verified project status — 17 December 2026

- Integrated application candidate: `8a59b6b9e4b9ecd7624a840d7f76b24253ccdd29` (PR #89).
- Candidate CI run [#50076267183](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50076267183) passed: 4,355 tests, dependency checks, frontend validation, and Forge CLI lint.
- The candidate is not merged. Its branch ancestry and UI-resource changes require a safe mainline integration plan.
- PR #90 now permits only the exact integrated candidate SHA, validates the full dependency tree and full test/build/audit suite, and blocks deployment on pull-request events. Its exact-head `unit-tests` and `validate-workflow` checks passed in [run #50078710547](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50078710547). Deployment was skipped for the pull-request event as intended.
- PR #90 remains open and unmerged pending the repository's required approving review. No deployment, installation, upgrade, or production action has occurred.
- The accessible Jira test project TBTI contains synthetic fixtures only. Live Jira panel, Teamwork Graph evidence, Rovo invocation, MCP invocation, and genuine two-user isolation remain unverified.

## Safe test-site deployment

Read [the Android test-site deployment and acceptance guide](docs/DEPLOY_TO_TEST_SITE_ANDROID.md) before any staging workflow dispatch. The workflow must be merged to `main`, the exact candidate must remain pinned, and the target must be a verified isolated developer site. Never use the excluded production tenants or bypass scope approval.

## Release and acceptance tracking

- [Live acceptance gate and evidence checklist](https://github.com/251fa04c84-boop/traceback-context-engine/issues/77)
- [Supported Forge dependency remediation gate](https://github.com/251fa04c84-boop/traceback-context-engine/issues/6)
- [PR #89 — integrated application candidate](https://github.com/251fa04c84-boop/traceback-context-engine/pull/89)
- [PR #90 — exact-SHA staging workflow gate](https://github.com/251fa04c84-boop/traceback-context-engine/pull/90)

Only report live runtime capabilities after they have been exercised on the isolated test site and recorded against an exact accepted commit.
