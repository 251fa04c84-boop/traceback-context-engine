# Codegeist 2026 submission and release checklist

**Current feature/release candidate:** PR #62, branch `codex/receipt-related-past-work-v4-2026-12-02`, targeting the protected release candidate branch. PR #62 remains open, draft and unmerged.  
**Release decision:** NOT READY FOR LIVE ACCEPTANCE OR SUBMISSION.  
**Safety:** no production deployment, install, upgrade, registration, scope consent, PR merge, or Devpost submission is authorized by this checklist.

## 1. Automated engineering gates

| Gate | Required evidence | Current state |
|---|---|---|
| Exact-head unit tests | GitHub Actions run on the application/test candidate; distinguish later documentation-only commits | Application/test candidate `bdb96efe971dfc6d9cd699f97d14bf0856f8e0b9` passed CI run [#47783799763](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47783799763) on 7 December 2026. All 13 validation steps completed successfully: lockfile install, dependency-tree inspection, patched ProseMirror validation, dependency audit, `npm test`, synthetic incident regression evaluation, syntax/frontend lint, and Forge CLI 15.1.0 manifest/source validation. The later documentation-only commits `067adf4327e3cdc049298d542bbcb8b259bd15ce` and current PR head `77cfe1ae7b352128fafcf4ac75a54b1f6897deaf` were also validated: current-head CI run [#47784287415](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47784287415) completed successfully with the `unit-tests` job conclusion `success`. This closes the prior documentation-only head revalidation gap; do not infer test counts not exposed by the run metadata. The connector's run metadata does not expose test pass/fail/skip totals; do not copy counts from earlier heads. |
| Incident benchmark | npm run evaluate:incidents on exact head; report synthetic regression output and limitations | Passed on c953 source head: 20 synthetic scenarios, 17 TP, 0 FP, 0 FN, 0 priority mismatches; not real-world accuracy |
| Syntax and frontend | npm run lint:syntax and npm run lint:frontend on exact head | Passed on c953 source head; documentation-only head revalidation pending |
| Forge manifest/source lint | Forge CLI 15.1.0 lint on exact head | Passed on c953 source head: “No issues found”; documentation-only head revalidation pending |
| Dependency audit | Exact-head npm audit and dependency tree report | Passed on c953 source head: 0 vulnerabilities; documentation-only head revalidation pending |
| Surface contract | Panel and Rovo use shared result builder; every MCP tool maps to GET; every manifest handler export exists | Automated contract tests passed on c953 source head; live invocation remains unverified |
| Sample mode | Same normalization/result shape as live pipeline; persistent banner; isolated partial and permission-denied fixtures | Automated sample-mode tests passed on c953 source head; live permission behavior remains unverified |
| Related past work | Jira-only JQL, escaped user-derived values, deterministic factors/ranking, current-user read test | Automated service tests passed on c953 source head; two-user live isolation remains unverified |
| Receipt demo | Export → verify pass → mutate evidence → verify fail closed | Automated receipt and CLI tests passed on c953 source head; run the demo locally before recording |

Do not copy a result from an earlier commit into the current-head status. A green CI run validates only the commit it checked out. PR #62 changes automatically trigger validation CI. Do not dispatch the separate staging/deployment workflow; no deployment is authorized.

## 2. Forge staging workflow readiness (not a deployment authorization)

- [ ] Any future explicitly authorized staging workflow must pin the exact CI-validated PR #62 application/test/dependency snapshot and verify that its target is a separate non-production test site.
- [ ] FORGE_EMAIL and FORGE_API_TOKEN exist as GitHub Actions secrets.
- [ ] FORGE_PRODUCTION_SITE_DOMAIN and FORGE_TEST_SITE_DOMAIN both exist as GitHub Actions secrets.
- [ ] The configured test-site domain is independently verified as a separate non-production developer site.
- [ ] The target domain must exactly equal the test-site secret and differ from the production-site secret.
- [ ] Both manual confirmations are required: separate test site and not production.
- [ ] Workflow source selector is restricted to the approved release candidate.
- [ ] No --confirm-scopes, no app registration/re-registration, no production environment, and no automatic installation to the production tenant.
- [ ] Manual dispatch has been reviewed by the entrant and explicitly authorized.

**This project work does not dispatch the staging workflow.** No staging workflow dispatch is authorized; no deployment or installation is performed.

## 3. Human-run live acceptance evidence

Record each check in docs/ACCEPTANCE_EVIDENCE.md. Leave results blank until a human runs the check on an authorized separate test site.

- [ ] Jira issue-context panel opens in Jira's new issue view and shows the correct active issue.
- [ ] Jira linked-work links resolve to the same site and expected issue.
- [ ] Jira changelog available, empty, partial and unavailable states are represented honestly.
- [ ] Teamwork Graph available, empty, partial and unavailable states are represented honestly.
- [ ] At least one genuine linked goal, deployment and/or pull request is inspected at its source; record only categories that actually exist.
- [ ] Permission-denied behavior is observed with a test user who lacks access; do not treat the synthetic sample as a live authorization test.
- [ ] Related past work returns only Jira issues visible to the invoking user, with safe same-site links and factor explanations.
- [ ] Two users with different permissions are tested against the same issue and their visible results are compared.
- [ ] No user can retrieve another user's restricted Jira/Graph evidence.
- [ ] Rovo Investigator is discoverable to an authorized user and its action is invoked successfully.
- [ ] Rovo Skill is packaged and attached to the agent; live skill selection/discovery is separately checked where available.
- [ ] TraceBack Tools MCP is visible to an authorized admin/user and its tool is invoked successfully in the intended client.
- [ ] Panel, Rovo and MCP return the same evidence classes, source states, timestamps, links, caveats and receipt for the same input.

## 4. Receipt demonstration

- [ ] Run npm run demo:receipt -- ./artifacts/evidence-export.json.
- [ ] Confirm the unchanged export verifies with exit code 0.
- [ ] Confirm the tampered export is rejected with exit code 1.
- [ ] State that this verifies internal consistency only; the hash is unkeyed and does not authenticate the source or creator.
- [ ] Do not present the synthetic sample export as a real customer incident.

## 5. Judge-facing presentation

- [ ] Capture a screenshot of the accepted live Jira panel; do not use sample-mode content as live evidence.
- [ ] Record the same accepted build shown in the screenshot.
- [ ] Publish a public YouTube demo under five minutes with captions.
- [ ] Keep narration factual; do not claim root cause, measured MTTR reduction, or unverified Graph/Rovo/MCP behavior.
- [ ] Generate and verify the official Forge judge installation URL. A staging-site URL is not the public judge installation link.
- [ ] Confirm the app listing/install permissions and instructions are usable by judges.
- [ ] Fill in the Devpost project description and judging-criteria answers with links to actual evidence.

## 6. Bonus-category decision

Primary category: **Apps for Software Teams**.

Choose at most one bonus category only after matching live acceptance is complete:
- **Best Rovo Agents:** only after agent discovery, skill availability and successful live action invocation are recorded.
- **Best Atlassian MCP:** only after MCP visibility and an actual MCP client invocation are recorded.
- **Best Teamwork Graph integration:** only after genuine linked Graph records and permission-filtered behavior are verified.

Do not select a bonus based only on manifest declarations, mocks, fixtures or automated unit tests.

## 7. Entrant-only declarations

The entrant must personally confirm:
- legal age of majority and all competition eligibility requirements;
- project provenance and truthful project start date;
- acceptance of competition rules, privacy terms and AI-tool disclosure requirements;
- whether Atlassian Developer Terms Section 6(f) applies to this complementary app;
- the exact final Forge app installation URL, public demo URL and Devpost project details.

No registration, eligibility declaration, acceptance of terms, public distribution or submission is performed by this checklist.

## 8. Dependency and legal caveats

- glob@14.0.6 and minimatch@11.0.10 overrides cross the upstream Forge manifest's declared major range; compatibility risk remains.
- react@18.3.1 does not satisfy react-scrolllock@5.0.1's declared react@^16.3.0 peer range; this warning remains documented.
- The declared package license metadata scan is not a complete legal clearance.
- Atlassian Developer Terms Section 6(f) requires entrant review; no legal determination is made here.
