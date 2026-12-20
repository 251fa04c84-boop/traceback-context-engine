# Custom UI Render Failure — Diagnostic Checklist

Use this checklist when the TraceBack Jira issue-context panel is blank, black, partially rendered, or stuck loading. It is a diagnostic procedure, not authorization to deploy, install, upgrade, register, change scopes, or modify a tenant. Do not use `traceback-testing.atlassian.net`.

## 1. Identify the failure layer

| Layer | What to inspect | Evidence to record |
|---|---|---|
| Jira host / issue panel | Does the issue panel open? Is the Custom UI iframe created? | Browser, Jira surface, issue key, UTC timestamp |
| Forge resource | Does the iframe document load? | Redacted frame URL and HTTP status |
| Static assets | Do HTML, CSS and bundle load? | Asset path, status, MIME type |
| Browser runtime | Any syntax/runtime exception or CSP error? | Redacted console message and stack location |
| Forge bridge | Does `view.getContext()` return the expected issue context? | Presence/absence and issue key only |
| Resolver | Does `invoke('getIssueContext', { issueKey })` return or reject? | Function key, status/error class, correlation ID |
| Data rendering | Does the UI render an explicit empty/error state? | State name and safe visible message |
| Layout | Is content present but invisible/clipped? | Viewport dimensions and computed layout observations |

## 2. Resource and packaging checks

- [ ] The manifest's Jira issue-context module references resource key `traceback-custom-ui`.
- [ ] The resource key resolves to `dist/frontend-custom`.
- [ ] The resource output contains `index.html`, `styles.css`, and `app.bundle.js` in the same directory.
- [ ] `index.html` references exactly the relative `./styles.css` and `./app.bundle.js` assets.
- [ ] The generated bundle was built from the same candidate SHA being tested.
- [ ] Asset requests return success and the expected JavaScript/CSS content types.
- [ ] No stale browser cache is serving an older HTML/bundle combination.
- [ ] No missing asset, wrong case, incorrect path, or MIME mismatch is visible.
- [ ] Do not assume a green CI build proves the installed package contains the generated assets.

The generated `dist/frontend-custom` output is ignored by Git. A successful source build and an installed Forge resource are different facts. This checklist does not authorize a new deployment to refresh the resource.

## 3. Browser console and network checks

1. Open developer tools before reloading the issue panel.
2. Enable Preserve log in Console and Network; disable cache for the diagnostic reload.
3. Filter Network by document, iframe, JS, CSS, and Fetch/XHR.
4. Record status, resource type, MIME type, redacted path and request ID for failed requests.
5. Check for CSP, frame, module-loading, syntax, uncaught promise and bridge errors.
6. Check whether the iframe document itself is blank or whether the DOM exists but is hidden.
7. Do not copy request headers, cookies, OAuth tokens, response bodies, issue comments or private user data into a ticket.
8. Save genuine HAR/trace/screenshot artifacts privately; publish only a redacted version.

| Capture | Value |
|---|---|
| UTC timestamp / candidate SHA | |
| Browser / OS / viewport | |
| Jira surface (browser/mobile) | |
| Iframe document status | |
| HTML / CSS / JS status + MIME | |
| CSP/frame errors | |
| First console exception | |
| Failed request paths + statuses | |
| DOM root present? | |
| Genuine screenshot / trace reference | |

## 4. Forge bridge checks

- [ ] The bundled app imports the official `@forge/bridge` package; it does not depend on undocumented `__bridge` globals.
- [ ] `view.getContext()` is available in the Jira host frame.
- [ ] Context contains a valid Jira issue key.
- [ ] Site URL is HTTPS and reduced to a safe origin.
- [ ] `invoke` is called with `getIssueContext` and the current valid issue key.
- [ ] The panel does not call the resolver in local sample mode.
- [ ] A bridge rejection is rendered as a visible error with a retry path, not a silent black screen.

Do not test by injecting fake bridge globals into the installed tenant. The repository's automated VM tests may use a mock bridge, but that is not live host evidence.

## 5. Resolver and permission checks

- [ ] Confirm the resolver function name and module mapping against the unchanged manifest.
- [ ] Correlate the browser request with read-only Forge logs for the same UTC window.
- [ ] Confirm the call uses the current user's identity (`asUser`).
- [ ] Distinguish 403/404, timeout, bridge unavailable, empty response and server exception.
- [ ] Confirm errors do not expose secrets or raw stack traces to the user.
- [ ] Confirm retry repeats only the read.
- [ ] Confirm a delayed earlier issue response cannot overwrite the newest issue response.
- [ ] Never change scopes or use an `asApp` fallback to make the test pass.

Use the installed Forge CLI's help to identify supported read-only log options. Do not run deployment, installation, upgrade, registration or scope-consent commands.

## 6. Rendering and layout checks

- [ ] Root `#app` element exists.
- [ ] Loading state appears while context/evidence is pending.
- [ ] Success state shows issue key and summary.
- [ ] Error state includes a retry control.
- [ ] Empty and unavailable Graph states are visibly different.
- [ ] Text is inserted safely; untrusted issue text is not interpreted as HTML.
- [ ] Links are HTTPS or strict Jira browse paths and use safe external-link attributes.
- [ ] Content is not hidden behind a fixed overlay, clipped container, zero-height iframe, or unreadable color combination.
- [ ] Narrow viewport and mobile layout remain usable.

## 7. Static source review with FSRT

If FSRT is already installed, use only its local static-analysis mode. Do not run its `remote` commands, token-minting commands, cookie flow, or network-backed permission checks. The FSRT README describes `manifest.yaml`, whereas this project uses `manifest.yml`; confirm manifest recognition before treating an entrypoint result as complete. Do not change or duplicate the tracked manifest.

## 8. Diagnosis record

| Field | Value |
|---|---|
| Failure classification (host/resource/assets/runtime/bridge/resolver/layout) | |
| First reproducible failure | |
| Exact candidate SHA | |
| Browser / OS / Jira surface | |
| Console/network evidence reference (redacted) | |
| Forge log reference (redacted) | |
| Root cause confirmed or hypothesis | |
| Falsifying check | |
| Safe code fix required? | |
| Regression test added? | |
| CI run / result | |
| Live recheck authorized and performed? | |

**Do not mark the render issue resolved solely because local tests, bundle generation, or Forge CLI validation pass.** Resolution requires a genuine browser observation of the exact candidate in an approved non-production environment.
