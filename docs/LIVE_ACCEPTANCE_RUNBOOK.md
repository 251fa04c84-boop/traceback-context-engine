# TraceBack Context Engine — Live Acceptance Runbook

**Status (20 December 2026):** Prepared for future operator execution. No tenant operation was performed while authoring this document. The isolated site `traceback-dev-2026.atlassian.net` already exists and was used for an earlier v2.4.0 panel check; the current application candidate has not been deployed there.

**Candidate references**
- Mainline release snapshot: [PR #95](https://github.com/251fa04c84-boop/traceback-context-engine/pull/95), single-commit snapshot based directly on `main` (see PR #95 for the exact current head).
- Exact application/test source: `ff630a40bcf884c3e1085549ef48298191c4e9d4` (PR #94 candidate).
- Acceptance evidence: `docs/ACCEPTANCE_EVIDENCE.md` in the mainline snapshot.
- Forge app ID in the current manifest: `b7cbb6a8-de78-4ba8-91fb-48733c1c2157`.
- MCP endpoint documented for the app: `https://mcp.atlassian.com/forge/b7cbb6a8-de78-4ba8-91fb-48733c1c2157`.

Snapshot CI [#50572012156](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50572012156) passed 4,385 tests; staging-workflow validation [#50572012185](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/50572012185) passed and skipped deployment as intended. This is not live acceptance.

## 0. Safety gate and evidence rules

This runbook is **not authorization** to deploy, install, upgrade, register, re-register, grant scopes, change a manifest, change tenant settings, merge a PR, or mark a PR ready. It describes evidence collection only. Execute a live section only if the application is already available in an independently approved isolated non-production environment and the operator has separate authorization for the read-only test.

**Never use** `traceback-testing.atlassian.net`; it is explicitly excluded. Do not use a production tenant. If the only available site is the excluded site, stop and leave the live evidence fields blank.

- Keep the app read-only and use the current user's identity (`asUser`).
- Do not create/edit/delete Jira issues, comments, links, permissions, app installations, scopes, or tenant configuration.
- No new dependencies are required by this runbook. Use already-installed browser/Playwright/Inspector/FSRT tools only. Do not run `npx`, package installation, or commands that download binaries.
- Never record cookies, authorization headers, OAuth access/refresh tokens, client secrets, FCT/FIT values, or raw credential-bearing URLs.
- Redact issue descriptions/comments and other customer content unless the evidence owner has approved their capture. Prefer issue keys, status codes, request IDs and short non-sensitive summaries.
- Keep original traces/HAR files private. Export only a redacted copy for PR/demo evidence.
- Record UTC timestamps, exact candidate SHA, browser/client version, operator identity label (User A/User B, not email), and exact issue key.
- A blank evidence cell means **not tested**, not passed.
- Facts, hypotheses, unknowns and falsifiers must remain separate. Timing or linked records do not prove causation.

### Obtaining a genuinely isolated non-production site (operator action; not performed)

If no approved test site is available, Atlassian currently documents two developer-site paths:

1. **Forge demo development site (preferred for seeded test data):** from an already-authenticated Forge CLI, an operator may run `forge site provision`. Atlassian says this provisions a fully featured demo cloud site with seeded Jira, Confluence, Jira Service Management and Rovo data. Only one active demo site is assigned per developer; if one already exists, the command returns it rather than provisioning another. Demo sites are active for 90 days by default. Inspect the returned site URL, status and expiry before considering it for any test.
2. **Traditional cloud developer site:** an operator may use [Atlassian's cloud developer site signup](https://go.atlassian.com/cloud-dev) in a browser and complete the setup wizard.

Official references: [Provision a demo development site](https://developer.atlassian.com/platform/forge/provision-a-demo-development-site/) and [Set up your local Forge development environment](https://community.atlassian.com/learning/lesson/set-up-your-local-forge-development-environment).

**Important boundary:** neither route was executed while preparing this runbook. Site provisioning is a separate operator decision and does not authorize deploying or installing TraceBack. After creation, record the exact URL, owner, site classification, status and expiry. If the returned site is `traceback-testing.atlassian.net`, is production, or its isolation/ownership cannot be established, stop and do not use it. Do not run `forge deploy`, `forge install`, `forge upgrade`, `forge register`, or any scope-consent command. A new site alone does not establish that this app is installed or that its required permissions are approved.

### Candidate identity and preflight evidence

| Field | Value |
|---|---|
| Approved non-production site URL (must not be excluded site) | |
| Evidence of isolated/non-production status and owner | |
| Existing app availability confirmed without changing tenant | |
| App ID / installed version (read-only observation) | |
| Mainline snapshot PR #95 exact head | See PR #95 for the current SHA |
| Exact application source SHA | |
| Operator label | |
| User A test issue key | |
| User B test issue key | |
| Test window (UTC start/end) | |
| Browser / OS / device versions | |
| Authorization reference for read-only test | |

**Stop conditions:** tenant identity uncertain; site is production or excluded; app is not already available; test requires a scope or manifest change; an action would mutate tenant data; a tool asks to install/register/upgrade; secrets would need to be copied into evidence. Record the blocker and stop.

## 1. B1 — Jira issue panel / Custom UI rendering

### Steps

1. Use an already-authorized browser profile for the isolated non-production site. Open a known test Jira issue and open the TraceBack issue-context panel.
2. Open browser developer tools before reloading. In **Console**, enable Preserve log. In **Network**, enable Preserve log and Disable cache. Filter to document, JS, CSS, iframe, and Fetch/XHR requests.
3. Reload the panel once. Record the panel frame URL (redact sensitive query parameters), document status, and status/MIME type for `index.html`, `styles.css`, and `app.bundle.js`.
4. Check for failed resource loads, CSP violations, blocked third-party frames, JavaScript exceptions, and rejected bridge calls. Record request URL path, status, resource type, and request/correlation ID only; do not copy request headers or response bodies containing user data.
5. Verify visible loading, issue header, evidence boundary, timeline, source coverage, empty/partial/unavailable Graph states, receipt area, and refresh control. Resize to a narrow/mobile viewport and verify no clipped controls or horizontal overflow.
6. If Playwright is already available in the operator's environment, use a fresh browser context for each user. Capture console errors, page errors, failed requests, response status metadata, and a trace. Use Playwright's trace viewer to inspect DOM snapshots and network timing. Do not add Playwright to this repository or install browsers as part of this task.
7. Save a genuine screenshot only after the panel is actually rendered. Include the visible issue key and candidate identity where safe. Never synthesize or edit a screenshot to imply a successful run.

### Playwright capture guidance (preinstalled tooling only)

Use Playwright Test or the Playwright library already present in the operator's environment. For each user, create a separate browser context/profile; do not share storage state. Attach listeners for `console` messages of type `error`, `pageerror`, `requestfailed`, and response status metadata. Start tracing with screenshots and snapshots enabled before navigation, stop tracing after the checks, and store the trace outside the repository. Avoid recording request/response bodies or headers. A Playwright trace or screenshot is evidence only of the exact run that produced it.

### Pass criteria

- Panel frame and all referenced assets load successfully (2xx, expected content type).
- No uncaught application exception or unresolved bridge failure.
- Correct issue key and matching issue summary are visible.
- Loading, retry, empty, partial, unavailable, and refresh-failure states are understandable.
- No clipped controls or unusable mobile layout at the tested viewport.
- Screenshot/trace is genuine, timestamped, tied to the exact candidate, and redacted.

### Evidence — leave blank until observed

| Evidence item | Observation / artifact reference |
|---|---|
| Run timestamp UTC / operator label | |
| Site classification evidence (non-production) | |
| Issue key / panel frame URL (redacted) | |
| Browser, OS, viewport | |
| Document / iframe status | |
| `index.html` status + content type | |
| `styles.css` status + content type | |
| `app.bundle.js` status + content type | |
| Console errors (count + redacted summary) | |
| Failed network requests (path + status only) | |
| CSP / iframe errors | |
| Genuine screenshot path / SHA-256 | |
| Playwright trace path / SHA-256 (if used) | |
| Result: PASS / FAIL / NOT TESTED | |
| Failure reproduction steps / issue | |

## 2. B2 — Jira resolver, issue-key validation, errors and retry

### Steps

1. From User A's authorized session, open the panel on the approved test issue. Record the issue key shown by Jira context and the issue key passed to `getIssueContext` (from redacted client diagnostics or correlated server logs).
2. Confirm the resolver returns only data visible to User A. Verify the request path uses the current user and that no app-as-user bypass or privileged fallback occurs.
3. Exercise the UI's invalid/missing-key handling using the existing local automated tests; do not forge host context in a live tenant. Invalid issue keys must not trigger resolver invocation.
4. In the approved test environment, observe a normal success and a naturally occurring permission-denied/not-found response if one is available. Do not deliberately alter permissions or issue visibility.
5. Observe the UI's retry control after a recoverable read failure. Retry only the read. Confirm a later successful response clears the error.
6. Switch between two already-authorized issues quickly. Confirm a delayed response for the earlier issue cannot replace the newest issue's content.
7. Review Forge logs for the exact UTC window and correlate by request ID/function. On an already-authenticated CLI with access to the approved non-production app environment, use the read-only command below (replace the placeholders; do not run `forge login` or change the selected site/environment as part of this checklist):

   ```sh
   forge logs --environment <existing-non-production-environment> \
     --since <UTC-ISO-8601-start-time> --limit 200 --verbose --grouped
   ```

   If the invocation ID is already known, narrow the read with `--invocation <id>`; if the function key is known, use `--functionKey <function-key>`. The CLI's `--environment`, `--since`, `--limit`, `--verbose`, `--grouped`, `--invocation` and `--functionKey` options are read-only log filters. Do not use any deploy/install/upgrade/register command. Redact issue text and all credentials. See the [Forge CLI logs reference](https://developer.atlassian.com/platform/forge/cli-reference/logs/) for the current option names.

### Pass criteria

- Only valid issue keys reach the resolver.
- Resolver calls are current-user/read-only; inaccessible issues return a safe permission/not-found state.
- Retry can recover from a transient error and clear the initial error state.
- A stale response cannot replace the latest requested issue.
- Logs contain no credentials or sensitive payload dumps.

### Evidence — leave blank until observed

| Evidence item | Observation / artifact reference |
|---|---|
| Run timestamp UTC / User A or User B | |
| Issue key(s) tested | |
| Resolver function / request correlation ID | |
| Current-user behavior evidence | |
| Invalid key cases / resolver calls observed | |
| Initial error and rendered message | |
| Retry action / retry outcome | |
| Issue-switch race reproduction / result | |
| Forge log time window and redacted reference | |
| Permission-denied case (if naturally available) | |
| Result: PASS / FAIL / NOT TESTED | |

## 3. B3 — Teamwork Graph evidence and access boundaries

### Steps

1. Use a test issue for which the operator already knows, independently, whether linked goals, deployments or pull requests should be visible to the test user. Do not create links or records for the test.
2. Capture the Graph source status, category counts, warning/truncation metadata, and current-user identity label. Do not capture private record bodies unnecessarily.
3. Check separately the available, empty, partial, unavailable and permission-limited UI states using local fixtures/tests where the live tenant does not naturally provide a state.
4. For any empty response, record the exact issue, caller and time window. An empty response is only “no records returned to this user in this query”; it is not proof of site-wide absence.
5. Compare User A and User B only where each user's access is independently known. Do not change either user's permissions.

### Pass criteria

- Graph status and per-category availability are explicit.
- Empty, unavailable and partial are distinguishable.
- Warnings/truncation are visible.
- Results reflect the current user's permissions.
- No causal claim is made from temporal proximity or a relationship.

### Evidence — leave blank until observed

| Evidence item | Observation / artifact reference |
|---|---|
| Run timestamp UTC / user label | |
| Issue key / query scope | |
| Graph status | |
| Goals status + count | |
| Deployments status + count | |
| Pull requests status + count | |
| Partial/truncated warning | |
| User-visible permission boundary | |
| Independent expected-record source (if available) | |
| Empty-result limitation stated correctly | |
| Result: PASS / FAIL / NOT TESTED | |

## 4. B4 — Rovo agent and skill

### Steps

1. In the already-authorized non-production environment, open the Rovo/agent discovery surface available to the test user. Do not enable/install/configure an app or change site settings.
2. Search for the existing TraceBack Investigator agent. Record whether it is discoverable and the exact visible agent name.
3. Ask it to investigate the current test issue. Record the issue key and redacted transcript.
4. Verify the action is invoked with the active issue context, and that a conflicting issue key is rejected by the action rather than silently switching context.
5. Check that the response distinguishes observed facts, hypotheses, unknowns, falsifiers, source coverage and access limitations. Confirm it does not claim causation from chronology or a Jira relationship.
6. Repeat as User B with a separate account/session and issue visibility. Do not reuse User A's transcript or session.

### Pass criteria

- Agent is discoverable to the intended user.
- Correct investigation action and skill are used.
- Active issue context is respected; mismatched keys are rejected.
- Output is read-only, source-grounded and explicit about unknowns.
- User B sees only evidence available to User B.

### Evidence — leave blank until observed

| Evidence item | Observation / artifact reference |
|---|---|
| Run timestamp UTC / user label | |
| Agent discovery result | |
| Agent / skill identifiers displayed | |
| Issue key supplied / active issue key | |
| Action invocation evidence / correlation ID | |
| Mismatched-key negative test | |
| Facts / hypotheses / unknowns / falsifiers quality | |
| Read-only behavior observed | |
| User B result and permission comparison | |
| Redacted transcript reference | |
| Result: PASS / FAIL / NOT TESTED | |

## 5. B5 — MCP tool using MCP Inspector, two independent users

### Safety notes

The documented endpoint is `https://mcp.atlassian.com/forge/b7cbb6a8-de78-4ba8-91fb-48733c1c2157`. The expected action/tool key from the current manifest is `get-traceback-investigation`; verify the actual published tool name and schema using `tools/list` before calling it. Do not assume that source declarations prove the tool is externally exposed.

Use an already-installed MCP Inspector version. **Do not use `npx` or install Inspector as part of this acceptance task.** Inspector can store OAuth credentials; use isolated User A and User B browser profiles and separate temporary OAuth-state/storage locations. On Termux or any machine without a secure keychain, do not persist OAuth secrets in an unencrypted fallback file. Never export Inspector storage.

### Steps — User A

1. Open MCP Inspector in an isolated User A browser profile using the already-installed Inspector package/binary.
2. Select Streamable HTTP / HTTP transport and enter the endpoint above. Complete only the normal OAuth flow for User A if the existing server requires it. Do not paste tokens into terminal commands, chat or evidence.
3. Connect and run the MCP `initialize` handshake.
4. Run `tools/list`; save the redacted tool name and input schema. Confirm `get-traceback-investigation` is listed, or record the actual returned name if it differs.
5. Call the discovered tool with a test issue key, using the input schema returned by `tools/list`. For the current manifest schema the expected argument shape is `{"issueKey":"<USER_A_VISIBLE_ISSUE_KEY>"}`.
6. Record success/error, response content type, structured-content presence, request ID and a redacted summary. Do not save raw private issue content.

### Repeat independently — User B

7. Close User A's Inspector session. Start a separate browser profile and isolated Inspector storage for User B; do not copy User A's OAuth state.
8. Complete User B's own OAuth flow, then repeat `initialize`, `tools/list` and `tools/call` with an issue User B is authorized to read.
9. If an issue User B is not authorized to read is already available for a negative check, call only the read-only tool and verify a safe denial. Do not change permissions or create a special record.
10. Compare results and confirm no User A credential/session or private evidence is reused.

### Optional CLI form (only if the Inspector CLI is already installed and OAuth state is already safely provisioned)

```sh
mcp-inspector --cli --transport http \
  --server-url "$TRACEBACK_MCP_URL" --method initialize --format json

mcp-inspector --cli --transport http \
  --server-url "$TRACEBACK_MCP_URL" --method tools/list --format json

mcp-inspector --cli --transport http \
  --server-url "$TRACEBACK_MCP_URL" --method tools/call \
  --tool-name get-traceback-investigation \
  --tool-args-json '{"issueKey":"<ISSUE_KEY_VISIBLE_TO_THIS_USER>"}' \
  --format json
```

The CLI examples are instructions for a separately authorized future test, not commands executed while preparing this runbook. Use a separate isolated Inspector OAuth state for each user. If stored authentication is absent, stop; do not bypass the user's OAuth flow. Never add tokens as command-line arguments or put them in URLs.

### Pass criteria

- MCP handshake succeeds.
- `tools/list` exposes the expected read-only investigation tool and usable input schema.
- User A and User B authenticate independently.
- Tool call works for each user's authorized issue.
- Permission boundaries are respected; no cross-user data leakage.
- No write-capable tool or tenant mutation is performed.

### Evidence — leave blank until observed

| Evidence item | User A | User B |
|---|---|---|
| Run timestamp UTC | | |
| Separate browser profile / isolated store confirmed | | |
| OAuth completed (yes/no; never record token) | | |
| `initialize` protocol/server info | | |
| `tools/list` tool name + schema fingerprint | | |
| `tools/call` issue key | | |
| Result status / MCP error code | | |
| Request/correlation ID | | |
| Redacted response reference | | |
| Unauthorized issue negative test (if available) | | |
| Result: PASS / FAIL / NOT TESTED | | |

## 6. B6 — Evidence receipt export, offline verification and tamper flow

### Steps

1. From a successful read-only investigation in the approved environment, use the UI's evidence JSON download. Do not use a sample-mode receipt as proof of live acceptance.
2. Store the original export in a restricted local folder. Record file size and SHA-256 of the exact file. Do not upload the raw export to a public PR if it contains issue details or comments.
3. On a local checkout with the existing project dependencies already installed, run the verifier against the original JSON:
   `node tools/verify-evidence-receipt.js < receipt.json`.
   Expected exit code: `0`, with an internal-consistency PASS message and the explicit limitation that unkeyed SHA-256 does not authenticate the source/creator/origin.
4. Make a separate copy of the JSON and change one normalized evidence field without changing `evidenceReceipt` (the verifier accepts the full investigation result on stdin). For example, if the downloaded JSON has the expected `issue.summary` shape:
   ```sh
   jq '.issue.summary = "TAMPER TEST — MUST FAIL"' receipt.json > tampered-receipt.json
   sha256sum receipt.json tampered-receipt.json
   ```
   Do not edit the original. If `jq` is not already installed, use an existing JSON editor; do not install a dependency.
5. Run:
   ```sh
   node tools/verify-evidence-receipt.js < receipt.json
   echo "original_exit=$?"
   node tools/verify-evidence-receipt.js < tampered-receipt.json
   echo "tampered_exit=$?"
   ```
   Expected original exit code: `0`, with PASS and LIMIT messages. Expected tampered exit code: `1` and `FAIL: receipt does not match the supplied normalized snapshot and metadata.`
6. Run the verifier against malformed JSON as a separate negative check only if desired; expected exit code is `2` with an `INVALID` message.
7. Keep original and tampered files private. Publish only redacted output, file hashes, exit codes and test metadata.

### Pass criteria

- Actual live UI export is valid JSON and includes the expected evidence receipt.
- Original export verifies with exit code 0.
- Modified copy fails verification with exit code 1.
- Malformed input is distinguished from integrity mismatch (exit code 2 vs 1).
- Documentation does not call the unkeyed digest a signature or source-authenticity proof.

### Evidence — leave blank until observed

| Evidence item | Observation / artifact reference |
|---|---|
| Run timestamp UTC / user label | |
| Issue key (redacted if needed) | |
| Live UI export confirmed (yes/no) | |
| Original export file SHA-256 / size | |
| Original verifier exit code / output | |
| Tampered field (non-sensitive description) | |
| Tampered copy SHA-256 | |
| Tampered verifier exit code / output | |
| Malformed-input check (optional) | |
| Redacted evidence bundle reference | |
| Result: PASS / FAIL / NOT TESTED | |

## 7. B7 — Competition demo and submission evidence

### Steps

1. Select one synthetic/local fixture for a rehearsed flow and one approved live non-production issue only if available and safe to disclose.
2. Write a short script: issue snapshot → evidence timeline → source coverage → linked Graph records or honest empty/unavailable state → investigation leads and falsifiers → receipt download and offline verification.
3. Capture the demo from the actual candidate build. Show the issue key, visible source states, and the evidence boundary. Do not edit the recording to remove failures while representing it as an uninterrupted live run.
4. Include the exact PR head SHA, exact-head CI run, browser version, timestamp, and any limitations in the evidence index.
5. Do not claim bonus-category eligibility, real-world RCA accuracy, customer deployment, or live integration acceptance without the corresponding evidence.
6. Prepare submission copy and screenshots as drafts only. Do not submit to Devpost or mark any PR ready.

### Pass criteria

- A reviewer can reproduce the main investigation flow from the recorded steps.
- Demo artifacts come from the actual candidate and are tied to an exact SHA.
- Synthetic and live evidence are labelled distinctly.
- Limitations and missing integrations are disclosed.
- No submission or production-readiness claim is made without authorization and proof.

### Evidence — leave blank until observed

| Evidence item | Observation / artifact reference |
|---|---|
| Demo candidate SHA | |
| Demo timestamp UTC | |
| Scenario / issue key classification (synthetic/live) | |
| Video path / SHA-256 | |
| Screenshots path / SHA-256 | |
| Reproduction steps | |
| Receipt verification evidence | |
| Known limitations shown in demo | |
| Submission draft reviewed | |
| Submission authorized/completed | |
| Result: PASS / FAIL / NOT TESTED | |

## 8. Static security review using Atlassian FSRT

FSRT is a static Forge security analyzer. It is useful as an additional source-level check, not as proof of runtime safety or tenant acceptance.

- Use only an FSRT binary already available in the review environment. Do not install Rust, Cargo, FSRT, or any dependency for this task.
- The FSRT README describes a default manifest filename of `manifest.yaml`, while this repository uses `manifest.yml`. Before interpreting results, verify that the scanner actually recognizes the repository manifest and entrypoints. Do not rename, duplicate or modify the tracked manifest to satisfy the scanner.
- Use only local/static analysis. Do not run `fsrt remote`, mint FCT/FIT tokens, invoke deployed extensions, mint cookies, or use `--check-permissions` if it would download schemas/permissions.
- Record scanner version, exact command, manifest recognition, scanner names, findings and exit code. Review findings manually; do not suppress or mislabel them.

| Evidence item | Observation |
|---|---|
| FSRT preinstalled (yes/no) | |
| FSRT version | |
| Manifest recognized (`manifest.yml`) | |
| Static command (no remote mode) | |
| Scanner set / options | |
| Findings and reviewed disposition | |
| Exit code | |

## 9. Final acceptance ledger

| Gate | Result (PASS / FAIL / NOT TESTED) | Evidence reference | Owner / date |
|---|---|---|---|
| B1 Custom UI render | | | |
| B2 Jira resolver / user isolation | | | |
| B3 Teamwork Graph boundaries | | | |
| B4 Rovo agent / skill | | | |
| B5 MCP Inspector, User A + User B | | | |
| B6 Receipt original + tamper verification | | | |
| B7 Demo / submission evidence | | | |
| FSRT static review (supporting check) | | | |

**No live acceptance is complete until the corresponding evidence row is filled from an actual authorized run.** Automated CI, static review and synthetic fixtures remain separate evidence categories.
