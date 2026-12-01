# External Repository Adoption Review — 1 December 2026

**Candidate reviewed:** `codegeist/rovo-integrated`  
**Purpose:** evaluate the additional repositories supplied for TraceBack Context Engine and identify safe, high-value adoption paths.

This is a source-inspection and architecture comparison. It does not claim that external apps were deployed, that their runtime behavior was independently reproduced, or that any code was copied.

## Executive decisions

- Keep TraceBack on `rovo:agent` with bounded, read-only actions for its current incident-investigation workflow.
- Use Atlassian Forge Skills as a review playbook and documentation methodology, not as a production dependency.
- Treat Atlassian TWG plugins as a developer-tool/skills distribution for the standalone `twg` CLI, not as a Forge runtime library. Do not require judges or the Android device to install it.
- Reuse the architecture lessons from Forge Inspired: clear action contracts, small capability surfaces, and human confirmation before writes. TraceBack remains read-only, so do not add a write action.
- Keep `rovo:agentConnector` as a possible future architecture only if TraceBack needs long-running work, durable task state, cancellation/input pauses, or streamed artifacts. It is not justified for the current bounded Jira/Graph lookup.
- Treat the Incident Response Toolbox as an external-orchestration example only. Do not add Tines or outbound webhook dependencies to the current release.
- Treat Precedent as a valuable permission/Teamwork Graph reference and a direct Codegeist competitor. Preserve TraceBack's incident-investigation differentiation; do not copy its decision-ledger product.
- No external source files, dependencies, credentials, or infrastructure have been imported.

## Repository findings

### 1. Atlassian Forge Skills
Repository: https://github.com/atlassian/forge-skills  
License: Apache-2.0 (as stated in repository README).

Inspected: repository README and `skills/forge-security-review/SKILL.md`, `skills/forge-app-review/SKILL.md`, and `skills/forge-cost-optimizer/SKILL.md`.

Adopt as a review method:
- Start with `manifest.yml`; map modules, scopes, resources, function handlers, runtime, remotes and egress.
- Trace frontend entry points through bridge/resolver boundaries to product APIs.
- Explicitly inspect `asUser()` versus `asApp()`, tenant isolation, untrusted input, secrets, public entry points and Rovo actions.
- Bound API pagination, concurrency, payload sizes, timeouts and logs.
- Treat unavailable static-analysis tooling as a coverage gap, never as a clean scan.
- Audit cost drivers before changing architecture; do not weaken authorization or freshness to save invocations.

TraceBack application:
- Apply the manifest-first review to the current candidate.
- Keep the Forge security static-analysis run as an outstanding verification item until FSRT/OpenGrep are actually executed against a checkout. Source inspection is not a substitute for that run.

### 2. Atlassian Teamwork Graph plugins
Repository: https://github.com/atlassian-labs/twg-plugins

Inspected: README and `skills/twg-setup/SKILL.md`.

Findings:
- The repository describes itself as a skills-only plugin with thin adapters for coding-agent hosts.
- The `twg` CLI owns execution and authentication; the plugin itself contains no CLI binary, runtime wrapper, or credentials.
- The documented setup flow installs/authenticates the separate CLI and can expose work context across Atlassian and connected systems.

TraceBack decision:
- Do not add this plugin or `twg` CLI as an app dependency. TraceBack's Forge service already queries the Teamwork Graph from the invoking user's Forge API context.
- Use the CLI only as an optional engineering/research tool if a future task needs broad cross-product discovery beyond the current Jira issue investigation.
- Do not install or authenticate it on the user's Android device as part of this release; it is not required for CI, Forge runtime, or judge installation.
- No root `LICENSE` file was found at the inspected repository path; do not copy or redistribute its skill text/code until licensing terms are confirmed.

### 3. Atlassian Forge Inspired
Repository: https://github.com/atlassian-labs/forge-inspired  
License: Apache-2.0 (repository README).

Inspected: collection README, `sprint-ready-agent/README.md`, and `implementation-plan-agent/README.md`.

Useful patterns:
- A single `rovo:agent` can serve Jira's issue Agents panel and Rovo Chat.
- Keep read and write actions separate, typed, and narrow.
- The sprint-ready sample proposes a rewrite and writes only after an explicit `apply`.
- The implementation-plan sample uses `asUser()` for Jira calls and restricts its write path to a single comment.

TraceBack decision:
- Retain the current `GET`-only investigation action and its read-only contract.
- Use the sample as a manifest/prompt/UX comparison when validating both Rovo Chat and the Jira issue panel.
- Do not add `write:jira-work`, an `apply` flow, or comment-writing just to imitate the demos.
- Confirm the issue panel and Rovo agent both invoke the intended read-only action in a live test site before claiming acceptance.

### 4. Incident Response Rovo Agent Toolbox
Repository: https://github.com/msraju/incident-response-rovo-agent-toolbox

Inspected: README architecture and action/configuration description.

Useful concept:
- Keep the Forge agent/action layer decoupled from specialist investigation systems behind explicit integration adapters.
- Keep endpoint configuration outside source code and make action invocations auditable.

Risks / adoption boundary:
- The README describes outbound Tines webhooks and passes an Atlassian Account ID to the external automation layer. Any such design needs a documented data-minimization, transport, authorization, retention and audit review; identifiers in URL query strings may also appear in intermediary logs.
- This is a security-intelligence workflow, not a Jira delivery-evidence implementation.
- No root `LICENSE` file was found at the inspected repository path. Do not copy source code until the license is clarified.

TraceBack decision:
- No Tines dependency, external webhook, or extra egress permission for the current release.
- If a future integration is needed, define a narrow provider interface and threat model first; keep secrets in Forge environment configuration and avoid sending personal identifiers unless necessary.

### 5. Jira Agent Assignment / Remote Agent Connector
Repository: https://github.com/ibuchanan/explore-jira-agent-assignment  
License: Apache-2.0 (LICENSE inspected).

Inspected: README, `docs/explanation/rovo-agent-vs-agent-connector.md`, and `docs/explanation/polling-vs-streaming.md`.

Findings:
- This is a reference implementation of Forge `rovo:agentConnector` and A2A 1.0 JSON-RPC, with remote service FIT validation.
- It demonstrates task completion, streaming progress, input/authentication pauses, artifacts and cancellation.
- The README explicitly labels it a reference implementation, not a production agent platform; the sample uses a Cloudflare Quick Tunnel and in-memory task store, so task continuity across restarts/tunnel loss/redeployments is not provided.
- The architecture guide distinguishes Rovo-owned reasoning with synchronous actions from a separately operated remote agent with a task lifecycle.

TraceBack decision:
- Current TraceBack work is a bounded issue + linked-evidence lookup, so `rovo:agent` with a single read-only action is the simpler and safer fit.
- Reconsider `rovo:agentConnector` only if a measured product requirement emerges for long-running investigations, durable task state, cancellation, user-input pauses, or streamed artifacts.
- If adopted later, require durable storage, FIT verification, tenant/site binding, replay/idempotency controls, rate limiting, observability, and reconnect/resubscription tests. Do not use the sample's in-memory store or Quick Tunnel as production infrastructure.

### 6. Precedent
Repository: https://github.com/vanichitkara/precedent  
License: MIT (as stated in its README).

Inspected: README and architecture / permission descriptions. Earlier review records include source inspection of its permission and Teamwork Graph helpers.

Useful lessons:
- Re-check source visibility for the current viewer before returning stored/captured records.
- Fail closed when authorization checks cannot be completed.
- Deduplicate and bound Teamwork Graph lookups.
- Make agent-recorded decisions proposals until a human accepts them.
- Distinguish mocked permission tests from actual multi-account staging evidence.

TraceBack decision:
- Preserve per-invocation `asUser()` access and explicit partial/unavailable evidence status.
- Use its permission test ideas as adversarial test cases, but independently prove each source type's access behavior.
- Do not adopt its decision ledger or its Codegeist product narrative; TraceBack remains focused on incident investigation.

## Comparison with the current TraceBack candidate

The inspected candidate manifest declares:
- `jira:issueContext` and `rovo:agent` / `rovo:mcp` modules.
- One investigation action with `actionVerb: GET`.
- `read:jira-work` plus read-only Teamwork Graph scopes.
- Node.js 24 runtime.

The inspected action path reads Jira through `api.asUser().requestJira(...)`, then requests Teamwork Graph evidence and builds ranked investigation leads. The Teamwork Graph service uses bounded request/total durations and bounded pagination. The domain normalizer distinguishes available, partial, empty and unavailable evidence, including truncated pagination.

These are code observations only. They do not prove current Forge CLI lint, current deployment, live Rovo invocation, real Teamwork Graph scope grants, or cross-account behavior on a staging tenant.

## Prioritized adoption plan

| Priority | Action | Decision | Proof required |
|---|---|---|---|
| P0 | Consolidate the current Rovo release candidate and exact-head CI | Do now | One canonical candidate SHA and passing required CI |
| P0 | Run manifest-first Forge security review | Do now | Actual FSRT/OpenGrep outputs plus manual source-to-sink review |
| P0 | Validate Jira panel and Rovo Chat action | Do in isolated staging after authorization | Real user invocation and source-linked response |
| P1 | Add adversarial viewer-permission cases inspired by Precedent | Review existing coverage first | Tests for denied, partial, unavailable and mixed-source access |
| P1 | Compare Jira Agents panel UX with Forge Inspired | Use as checklist | Live acceptance checklist and screenshots/recording |
| P2 | Evaluate remote agent connector architecture | Defer | A concrete long-running-task requirement and operational design |
| P2 | Evaluate external automation/webhook adapters | Defer | Data-flow threat model, license clarity, egress review and business need |
| Optional | TWG CLI for developer-side cross-product research | Not a release dependency | Separate opt-in setup and authentication |

## License and provenance ledger

| Repository | Observed license status | Reuse decision |
|---|---|---|
| `atlassian/forge-skills` | Apache-2.0 stated in README | Methodology/reference; no copied assets |
| `atlassian-labs/twg-plugins` | No root LICENSE found in inspected path | No code/skill redistribution until clarified |
| `atlassian-labs/forge-inspired` | Apache-2.0 stated in README | Reference patterns; no copied source |
| `msraju/incident-response-rovo-agent-toolbox` | No root LICENSE found in inspected path | No source reuse until clarified |
| `ibuchanan/explore-jira-agent-assignment` | Apache-2.0 LICENSE inspected | Architecture reference; no copied source |
| `vanichitkara/precedent` | MIT stated in README | Independent test-pattern reference; no copied source |

A missing root license file is not a legal conclusion about the repository; it is a reason not to copy or redistribute its source until permissions are clarified.

## Safety and scope

- External repositories were inspected read-only.
- No external source files or dependencies were copied.
- No tokens, webhook URLs, user identifiers, or credentials were added.
- No Forge registration, deployment, installation, upgrade, scope approval, Jira/Confluence mutation, PR merge, or background Termux process was performed.
