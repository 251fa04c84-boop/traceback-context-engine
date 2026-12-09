# Custom UI review against Codegeist judging criteria

**Review date:** 9 December 2026  
**Reviewed candidate:** PR #65, branch `work/restore-full-ui-2026-12-09`, head `91b3a8a86cad6cf9cb759ec32627aa296151494b`  
**Scope:** Source-level review of the Custom UI implementation and its focused tests. This is not a live Jira, browser, accessibility-audit, or user study.

## Executive assessment

The current Custom UI has a credible, differentiated investigation workflow: it distinguishes live evidence from samples, shows source coverage and partial/unavailable states, preserves a prior snapshot after refresh failure, bounds timeline display, provides source links, and exports an evidence snapshot. The focused test suite exercises many important transitions and hostile-input cases.

The most important remaining product risk is not missing feature breadth. It is **live usability proof**: confirming the experience inside Jira, validating the actual Atlassian theme and browser behavior, and observing whether a first-time user can understand the evidence boundary and navigate a long investigation panel.

No release-blocking source defect was established by this review. The items below are validation gaps or improvement opportunities, not claims that the current code is broken.

## Review evidence and limits

Reviewed source:
- `src/frontend-custom/app.js`
- `src/frontend-custom/bridge.js`
- `src/frontend-custom/view-helpers.js`
- `src/frontend-custom/styles.css`
- `src/frontend-custom/index.html`
- `test/custom-ui.test.js`

Observed implementation:
- Uses the official `@forge/bridge` APIs for host context, resolver invocation, theming enablement, and router navigation.
- Uses DOM `textContent` for untrusted issue and evidence strings; source URLs pass through HTTPS/Jira-path validation.
- Renders issue summary, evidence boundary, bounded timeline, source coverage, receipt fingerprint/download, investigation leads with verification steps and falsifiers, related Jira work, related past work, and Teamwork Graph goals/deployments/pull requests.
- Has explicit loading, initial error, refresh error, no-data, partial/unavailable, and sample states.
- Sample mode is visibly labelled and does not expose the live receipt download control.
- Tests cover SDK delegation, bundle execution, URL rejection, XSS-as-text handling, sample isolation, loading/success, receipt export, permission errors, timeout, Graph unavailable, refresh failure, truncated timeline, and router fallback.

Limits:
- These tests use controlled fixtures, a DOM shim, and a simulated Forge bridge. They do not prove behavior in a real Jira iframe or tenant.
- CSS was reviewed as source, not measured with a browser-based contrast, zoom, keyboard, or screen-reader audit.
- No Android Chrome/device acceptance was performed.
- No first-time-user task study or impact measurement was performed.

## Five judging criteria

### 1. Technological implementation — strong source foundation; live integration remains unproven

**Evidence in source**
- The UI delegates through the official Forge bridge SDK rather than relying on an undocumented global bridge.
- Resolver requests are issue-key scoped in the UI; navigation is routed through the Forge router with a native anchor fallback.
- URL validation rejects dangerous schemes, protocol-relative URLs, credentials, and non-HTTPS external destinations.
- Timeline display is capped while preserving the issue-creation event when it would otherwise fall outside the visible window.
- Refresh failure preserves the previously loaded investigation snapshot and reports the failure separately.
- Receipt export is available for live data and intentionally omitted in sample mode.

**Remaining proof**
- Verify context acquisition, resolver invocation, navigation, refresh, and download in the actual Jira Custom UI host.
- Verify that the installed candidate's manifest resource and built assets resolve correctly in the tenant.
- Verify two-user permission behavior: a user with access and a user without access must see only their permitted evidence and understandable access states.
- Confirm receipt verification against the exact exported payload in the intended judge workflow.

**Assessment:** Source-level implementation is mature for a candidate, but the product must not be described as live-verified until these checks are completed.

### 2. Design — coherent information model; hierarchy and theme need real-device validation

**Strengths observed**
- The panel follows a meaningful investigation sequence: issue context, evidence boundary, timeline and coverage, receipt, next checks, related Jira work, past work, and Graph records.
- Labels distinguish evidence from hypotheses; suggested leads include both a verification step and a falsifier.
- Status colors and text labels are used together rather than relying only on color.
- The layout uses wrapping flex rows, a constrained content width, and a small-screen padding adjustment.
- Focus-visible outlines are defined for buttons and links.

**Opportunity D1 — long-panel navigation**
The app renders multiple full-width sections sequentially. On a narrow Jira side panel or phone-sized viewport, a judge may need to scroll substantially before reaching Graph evidence or the refresh control. Consider a compact in-panel section index or “jump to” links, but only after validating the actual host viewport and ensuring the added navigation does not crowd the first screen.

**Opportunity D2 — Atlassian theme parity**
The bridge attempts to enable Forge theming, while the stylesheet defines its own color variables and switches light/dark palettes using `prefers-color-scheme`. Source inspection alone does not establish that those custom variables follow the Jira user's selected Atlassian theme. Validate light, dark, and any supported theme mode in Jira; if the host theme and OS preference can diverge, align the palette with supported Forge/Atlassian theme tokens.

**Opportunity D3 — motion preference**
The loading spinner animates continuously. Add a `prefers-reduced-motion` treatment if browser accessibility testing confirms it is needed; this can be a small CSS-only change and does not require a dependency.

**Assessment:** The visual system is internally consistent. Do not claim accessibility or responsive acceptance from source inspection alone.

### 3. Potential impact — useful workflow hypothesis; no measured outcome yet

**Value proposition supported by implementation**
The UI brings Jira issue context, linked records, history, coverage limitations, related past work, and follow-up checks into one read-only investigation view. The explicit evidence boundary and falsifiers are important safeguards against treating correlation as root cause.

**Evidence still required**
- Ask representative users to complete a defined investigation task using their own permitted Jira data.
- Record task completion rate, time to first useful source, number of context switches, and whether users correctly distinguish evidence from hypotheses.
- Compare the same task with the user's existing workflow where practical.
- Report sample size, task definition, and limitations; do not convert synthetic fixture results into user-impact claims.

**Assessment:** Plausible operational value, not yet quantified. Avoid MTTR reduction or productivity claims until measured.

### 4. Innovation / idea — differentiated evidence discipline; demonstrate it clearly

**Distinctive product choices**
- Explicit available, empty, partial, and unavailable evidence states.
- A timeline anchored to Jira issue creation, with bounded-history disclosure.
- Related-work signals shown as similarity factors rather than causal findings.
- Suggested next checks paired with verification steps and falsifiers.
- A portable receipt and offline consistency-verification path.
- Sample scenarios clearly separated from live tenant data.

**Presentation risk**
The differentiator can be lost if the demo becomes a tour of every card. Lead with the problem of fragmented incident context, then show how the product exposes what is known, what is missing, and what would disprove a lead. Explain that the receipt's unkeyed SHA-256 digest supports consistency checking; it does not authenticate the source or prove who created the data.

**Assessment:** Strong concept-to-implementation alignment. Keep the evidence discipline central to the demo.

### 5. Presentation — demo-ready structure; live footage and judge setup remain gates

**Current source supports a concise walkthrough**
1. Open a real Jira issue and identify the incident context.
2. Explain the evidence boundary and source coverage.
3. Show the timeline and one linked source.
4. Inspect a suggested lead, its verification step, and falsifier.
5. Show related Jira/Graph records only when genuinely returned.
6. Export and verify the receipt, explaining its integrity limitation.

**Still required**
- Record the final public demo on the actual supported Atlassian product/device, under five minutes.
- Use a real permitted issue, or clearly labelled sample data if live evidence is not yet available.
- Ensure the video does not expose private customer data, secrets, or unrelated tenant information.
- Complete judge installation/setup instructions and provide a working judge-accessible install link only after the required authorization and acceptance checks.
- Add captions and verify the final video link is publicly accessible.

**Assessment:** A strong storyboard exists, but a storyboard is not a completed demo or a judge-ready installation.

## Prioritized action register

| Priority | Action | Why it matters | Completion evidence |
|---|---|---|---|
| P0 | Non-production Jira host acceptance | Proves the actual host integration, not just mocks | Dated test log with candidate SHA, host, issue key redacted where needed, and pass/fail for context, render, resolver, links, refresh, download |
| P0 | Two-user permission test | Validates user-scoped evidence and safe empty/denied states | Same issue tested under two distinct permission profiles; record visible/hidden categories without copying sensitive data |
| P1 | Theme and narrow-viewport check | Validates design in the real Jira shell and small screens | Screenshots or recording for light/dark and narrow viewport; note device/browser/version |
| P1 | First-time-user task test | Establishes whether the evidence model is understandable | Small, clearly labelled usability test with task success and observed confusion |
| P1 | Final demo recording | Presentation is a weighted judging criterion | Public video under five minutes, captions, final URL checked |
| P1 | Judge setup/install readiness | Required for judges to evaluate the app | Verified installation URL and concise setup steps; only after authorized staging acceptance |
| P2 | Section jump links | Reduces navigation cost in the long panel | Implement only if device testing confirms the panel is difficult to navigate |
| P2 | Reduced-motion CSS | Improves accessibility for motion-sensitive users | CSS preference check plus browser validation |

## Go / no-go rules

- **Do not call the UI production-ready** based on unit tests or CI alone.
- **Do not claim Teamwork Graph integration success** until real linked records are returned in an authorized tenant and permission behavior is checked.
- **Do not claim Rovo or MCP bonus eligibility** until the corresponding integration is discovered and invoked live through the required supported path.
- **Do not claim measured impact** until user tasks are observed and results are reported with limitations.
- Keep the current PRs draft and unmerged until the separately authorized acceptance process is complete.

## Bottom line

The Custom UI already contains the core product story and a substantial set of defensive states. The highest-return next step is to validate the existing experience in a permitted non-production Jira environment, then use those observations to decide whether small design refinements are necessary. Avoid adding feature breadth before the live workflow, permissions, theme, and judge setup are proven.
