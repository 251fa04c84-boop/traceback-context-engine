# Repository branch protection gate

**Verified state — 20 December 2026:** repository ruleset **Protect main - TraceBack** (ID `29287427`) is active and targets both the default branch and `refs/heads/main`.

## Active enforcement

- Require a pull request before merging.
- Require at least **one approving review**.
- Dismiss stale approvals when new commits are pushed.
- Require review-thread resolution.
- Require the `unit-tests` status check.
- Block branch deletion.
- Block non-fast-forward updates / force pushes.
- No bypass actors are configured; the connected repository owner cannot bypass the ruleset.
- Allowed merge methods: merge, squash, rebase.

## Explicitly not required by the current ruleset

- Strict up-to-date status checks are disabled (`strict_required_status_checks_policy: false`).
- Code-owner review is not required.
- Approval of the most recent pusher is not required.
- `validate-workflow` is not a required status check; only `unit-tests` is required.

## Verification evidence

- Ruleset listing: https://api.github.com/repos/251fa04c84-boop/traceback-context-engine/rulesets
- Ruleset details: https://api.github.com/repos/251fa04c84-boop/traceback-context-engine/rulesets/29287427
- GitHub UI: https://github.com/251fa04c84-boop/traceback-context-engine/rules/29287427

The ruleset is active, but it does not substitute for genuine independent human review. Keep the release PR in draft until the exact candidate is reviewed and all live acceptance gates are met. Do not bypass this ruleset or merge without the required approval and checks.
