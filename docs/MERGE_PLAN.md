# Draft pull-request merge plan — 2 December 2026

**No pull request is merged or closed by this plan.** This is an ordering and supersession proposal only.

## Current open draft PRs

| PR | Current base | Purpose | Plan |
|---|---|---|---|
| [#9](https://github.com/251fa04c84-boop/traceback-context-engine/pull/9) | codegeist/forge-foundation | Original Rovo/MCP integration | Superseded by #60 for release content. Protected: do not edit, retarget, merge or close under the current instruction. |
| [#12](https://github.com/251fa04c84-boop/traceback-context-engine/pull/12) | codegeist/rovo-integrated | Earlier ProseMirror security patch | Superseded by the security-reviewed dependency snapshot carried into #60. Protected: do not edit, retarget, merge or close. |
| [#55](https://github.com/251fa04c84-boop/traceback-context-engine/pull/55) | codegeist/rovo-integrated | Termux-portable frontend lint output | Superseded by #60 after the .traceback-ui.js output and ignore rule were copied into the release branch. Close only after #60 is accepted and merged. |
| [#56](https://github.com/251fa04c84-boop/traceback-context-engine/pull/56) | main | Staging candidate guide correction | Superseded by the refreshed #60 staging guide and workflow pin. Close only after #60 is accepted and merged. |
| [#57](https://github.com/251fa04c84-boop/traceback-context-engine/pull/57) | main | Isolated test-site staging workflow hardening | **Must be handled separately.** It is the workflow-only prerequisite for exposing the guarded manual staging path on main; reconcile its exact-source pin and safety checks with the final #60 candidate before any merge decision. |
| [#58](https://github.com/251fa04c84-boop/traceback-context-engine/pull/58) | codegeist/rovo-integrated | External repository adoption review | Superseded by the consolidated competitor/reference review in #60. Close only after #60 is accepted and merged. |
| [#59](https://github.com/251fa04c84-boop/traceback-context-engine/pull/59) | codegeist/rovo-integrated | Untrusted evidence text and dependency security hardening | Superseded by the security-reviewed code and dependency snapshot carried into #60. Close only after #60 is accepted and merged. |
| [#60](https://github.com/251fa04c84-boop/traceback-context-engine/pull/60) | main | Clean-mainline Codegeist release candidate | Keep open and draft until exact-head CI, live acceptance, judge install link, demo, entrant declarations and release review are complete. Never merge without explicit approval. |

## Proposed order

1. Keep #60 as the single release candidate; do not merge while any exact-head validation or live acceptance gate is open.
2. Reconcile #57 separately as the guarded staging-workflow prerequisite. Its source selector and immutable source pin must be updated to the final exact-head CI-validated #60 snapshot before any merge decision. Keep manual confirmations and secret-backed test-site allowlisting.
3. If #57 is approved and merged by the entrant, refresh #60 against the resulting main and resolve any workflow-file overlap. Re-run exact-head CI.
4. After #60 is fully accepted and explicitly approved, consider closing superseded #55, #56, #58 and #59. Do not close them automatically.
5. Keep #9 and #12 untouched and open under the current protected-PR instruction. Their release functionality is superseded, but this plan does not authorize any operation on them.
6. Merge #60 only after separate explicit approval. No merge is performed by this plan.

## Non-negotiable constraints

- No production tenant deployment, install, upgrade or mutation.
- No app registration or re-registration.
- No manifest scope changes and no Bitbucket scopes.
- No --confirm-scopes.
- No PR merge, close, ready-for-review transition or branch deletion without explicit authorization.
- No public distribution or Devpost submission without entrant confirmation.


## Validation-only PR #61

[PR #61](https://github.com/251fa04c84-boop/traceback-context-engine/pull/61) is a draft-only, documentation-only validation trigger stacked on PR #60. It is not a release PR and must not be merged. Its purpose was to request CI on the current base branch; no completed workflow run is currently evidenced. Keep it draft/unmerged and do not deploy it.
