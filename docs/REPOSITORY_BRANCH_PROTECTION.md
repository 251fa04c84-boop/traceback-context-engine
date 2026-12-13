# Repository branch protection gate

**Observed state (10 December 2026):** the GitHub API reports `main.protected = false` and the repository has zero rulesets. The workflow hardening in PR #72 is still draft/unmerged and does not protect the default branch.

This is an owner/admin configuration task. It cannot be completed by changing a workflow file, and it is not safe to claim the repository is protected until GitHub reports an active ruleset.

## Required ruleset for `main`

Create an active repository ruleset targeting the `main` branch:

- Require a pull request before merging.
- Require at least one approving review.
- Dismiss stale approvals when new commits are pushed.
- Require conversation resolution before merging.
- Require branches to be up to date before merging.
- Require these CI status checks:
  - `unit-tests`
  - `validate-workflow`
  - `validate-disabled-workflow`
- Block force pushes.
- Block branch deletion.
- Do not configure a bypass list for ordinary contributors; include administrators in enforcement.

Do **not** require `deploy-to-test-site` as a PR status check: that job is intentionally skipped during PR validation because no isolated test tenant has been authorized. Do not treat deployment as a required check for the read-only app.

## Verification after an authorized admin applies the ruleset

1. Query `GET /repos/251fa04c84-boop/traceback-context-engine/branches/main`; confirm `protected: true`.
2. Query `GET /repos/251fa04c84-boop/traceback-context-engine/rulesets`; confirm an active ruleset targeting `main`.
3. Open a test PR and confirm the required checks appear as merge requirements.
4. Record the exact ruleset ID, enforcement mode and verification timestamp in this document.

Until those checks are verified, keep this as an open repository-security blocker. PR #72's workflow validation is useful evidence, but it is not a substitute for default-branch protection.
