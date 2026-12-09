# Custom UI migration plan — 9 December 2026

## Decision

Do not replace the diagnostic page with a large frontend rewrite until the diagnostic has been visibly confirmed on the isolated Jira test site. The current `src/frontend-custom/` directory contains only `index.html`; it is a static render check and does not load the resolver or investigation data.

If the diagnostic renders, migrate the existing investigation experience to Custom UI in small, testable slices. If it does not render, capture that result first and evaluate a supported alternate Jira surface before investing in the full port.

## Repository facts checked

- The existing investigation UI is `src/frontend/index.jsx`. It uses `@forge/react`, `ForgeReconciler`, and `useProductContext()`, and calls `invoke('getIssueContext', { issueKey })`.
- The configured resolver is defined in `src/index.js` under the name `getIssueContext`. It resolves the active issue key, then reads Jira issue details, changelog, Teamwork Graph evidence, and related past work as the invoking user.
- `package.json` declares React and `@forge/bridge`, but does not declare `react-dom`. `@forge/react` is the existing UI Kit renderer; it is not evidence that a React DOM renderer is available to a Custom UI iframe.
- The current Custom UI resource has no JavaScript entry point, stylesheet, bundler target, or browser-level interaction tests.
- Existing domain modules already build the investigation leads, evidence timeline, sample presentations, and category-state copy. Prefer reusing those pure modules rather than duplicating business logic in the browser.

## Target architecture

1. **Context adapter:** a small browser module imports `getContext` and `invoke` from the already-declared `@forge/bridge`. It obtains the active issue key from Forge context; it must not trust an issue key supplied by a query string or arbitrary user input as an authorization source.
2. **Resolver boundary:** call only `invoke('getIssueContext', { issueKey })`. Keep all Jira and Graph reads in the existing resolver, which uses `api.asUser()`. The browser must not call Jira REST, GraphQL, or external network endpoints directly.
3. **Presentation:** use semantic HTML and DOM APIs (or another renderer only if already explicitly declared and validated). Avoid introducing `react-dom` or any other runtime dependency merely to port the interface.
4. **Domain reuse:** bundle only the pure modules required for timeline construction, lead generation, sample data, and evidence-state copy. Do not bundle backend service modules or `@forge/api` into the browser.
5. **Rendering safety:** render Jira descriptions, comments, issue summaries, lead rationales, and other returned text as text nodes / `textContent`, never as interpolated `innerHTML`. Validate source URLs as HTTPS and same-site where required before creating links; use safe link attributes for new tabs.
6. **Request lifecycle:** guard against stale responses when the issue changes or refresh is clicked; expose loading, retryable error, empty, partial, unavailable, and permission-denied states without converting errors into empty evidence.
7. **Receipt export:** preserve the existing JSON export and integrity disclaimer. Do not describe SHA-256 consistency digests as signatures or proof of source authenticity.

## Incremental implementation sequence

### Stage A — bridge smoke test
- Add a browser entry module that calls Forge `getContext()`, extracts the Jira issue key defensively, and displays the key plus a clear no-context/error state.
- Add a single `invoke('getIssueContext', { issueKey })` request and render only a minimal summary.
- Add a request-sequence guard and a manual retry control.
- Bundle the entry point using the repository's existing build tooling without adding runtime packages.
- Keep the static diagnostic text available as a graceful fallback when the bridge context is absent.

### Stage B — evidence sections
Port in this order, each section preserving explicit source state and links:
1. Jira issue summary, description and related Jira work.
2. Teamwork Graph status and goals/deployments/pull requests.
3. Bounded timeline and coverage warnings.
4. Suggested checks with rationale, verification step and falsifier.
5. Related past work with partial/unavailable/not-searched distinctions.
6. Receipt fingerprints and JSON export.

### Stage C — sample and accessibility
- Add clearly labelled synthetic partial and permission-denied sample modes; never mix sample data with live data.
- Ensure keyboard access, visible focus, heading hierarchy, readable contrast, responsive narrow-panel layout, and status announcements for loading/errors.
- Keep all copy explicit that relationship/timestamp evidence does not establish causation.

## Required automated checks before a live test

- Build succeeds from a clean dependency install with no new runtime dependencies.
- Static test verifies the Custom UI entry imports only `@forge/bridge` plus approved pure domain modules; no `@forge/api`, direct Jira/Graph requests, `fetch`, XHR, or external network egress.
- Tests cover missing issue context, malformed context, bridge rejection, resolver rejection, stale response suppression, retry, and issue-key changes.
- DOM tests prove untrusted issue text is rendered as text rather than executable markup.
- URL tests reject unsafe schemes and invalid hosts.
- State tests preserve available, empty, partial, unavailable, and permission-denied distinctions.
- Sample-mode tests prove synthetic content never reaches the live resolver.
- Receipt export remains byte-for-byte compatible with the existing verifier contract.
- Existing unit tests, syntax checks, frontend build, and Forge manifest/source validation pass.

## Live acceptance gate

After explicit authorization for the exact allowlisted non-production site and a successful guarded deployment/install:
- Open a representative issue and verify the Custom UI panel renders.
- Verify the active issue key and summary match Jira.
- Verify source links open the correct records.
- Verify refresh, partial/unavailable states, export, and offline receipt verification.
- Repeat with two users who have deliberately different Jira permissions.
- Capture sanitized screenshots and observations in `docs/ACCEPTANCE_EVIDENCE.md`.

No live rendering, current-candidate installation, Graph administrator consent, Rovo invocation, MCP invocation, or two-user acceptance is claimed by this plan.
