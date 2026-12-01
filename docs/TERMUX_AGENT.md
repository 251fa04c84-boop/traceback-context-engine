# Termux GitHub-mediated runner

This runner is an opt-in, outbound-only task relay for the TraceBack Context Engine checkout. It polls GitHub issue [#52](https://github.com/251fa04c84-boop/traceback-context-engine/issues/52).

## Start

From the repository root in Termux:

```sh
node tools/termux-agent.mjs
```

Keep the process running. Stop with Ctrl+C.

Prerequisites: Node.js 24+, Git, GitHub CLI (`gh`) authenticated as `251fa04c84-boop`, and a clean checkout of this repository.

## Supported tasks

Post a comment to issue #52 in this exact format:

```text
/traceback-task {"id":"unique-id","action":"status"}
```

Actions: `status`, `npm-ci`, `test`, `lint`, `validate`, and `checkout` with a validated remote branch name.

Example checkout:

```text
/traceback-task {"id":"checkout-pr51","action":"checkout","branch":"quality/graph-permission-partial-evidence-2026-12-01"}
```

## Safety model

- No HTTP server or inbound port is opened.
- Reuses the local GitHub CLI login; tokens are never printed or sent in task payloads.
- Only comments authored by the configured repository owner are considered.
- Tasks use a strict JSON schema and fixed command allowlist. No arbitrary shell or script execution.
- Checkout refuses to switch branches when the working tree is dirty.
- State is stored under `~/.cache/traceback-context-engine-agent` with owner-only permissions.
- A task is marked seen before execution (at-most-once behavior); if the process crashes mid-task, submit it again with a new ID.
- This is not an unrestricted remote-control system. It does not deploy, install/upgrade Forge, grant scopes, merge PRs, or access files outside the checkout.

GitHub issue comments are visible to repository readers. Do not put secrets or private data in tasks.
