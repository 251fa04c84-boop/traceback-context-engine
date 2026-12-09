# Deploy and accept TraceBack on the Atlassian test site

## Verified staging baseline

The repository has a historical, independently recorded staging deployment and installation on `brand7.atlassian.net`:

- Workflow: [#44271541973](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/44271541973)
- Source branch at that time: `codegeist/rovo-integrated`
- Forge environment: `staging`
- App version reported by the workflow: `2.0.0`
- Installation: completed on the test site
- Teamwork Graph scope approval: **not verified**; the workflow did not use `--confirm-scopes`
- Browser, live Teamwork Graph, Rovo discovery/action invocation, and MCP acceptance: **not verified**

This is historical staging evidence, not proof that the latest repository head is deployed or that the app is ready for judge distribution. The test site contains synthetic issue `KAN-1`, explicitly labelled as a demo fixture. It is not a real customer incident and must not be presented as one.

Do not target the connected production tenant `251fa04c84.atlassian.net`.

## 1. Select the correct source branch

The manual workflow is defined on the repository's `main` branch:

[GitHub Actions — Forge test-site deploy](https://github.com/251fa04c84-boop/traceback-context-engine/actions/workflows/forge-test-site-deploy.yml)

The current workflow on `main` permits these source branches:

- `codegeist/forge-foundation` — core Jira issue-context candidate
- `codegeist/rovo-integrated` — Rovo Agent and MCP candidate

Do not select the obsolete `codegeist/rovo-investigator` name from older instructions. Do not select a fix or documentation branch unless the workflow's allowed source list has been reviewed and deliberately updated.

## 2. Run deployment only with explicit authorization

Deployment/install/upgrade changes a live Atlassian test site. Do not run this workflow unless the app owner explicitly authorizes the exact operation and target site.

When authorized:

1. Open the workflow link above and choose **Run workflow**.
2. Select the reviewed candidate branch.
3. Enter the separate test-site domain.
4. Choose `install` only for a first installation, or `upgrade` only for an existing staging installation.
5. Confirm both test-site safety checkboxes.
6. Verify the workflow is not targeting `251fa04c84.atlassian.net`.
7. Review the complete run output and record the exact source commit and installed app version.

The workflow uses repository Actions secrets for Forge authentication. Never paste API tokens or passwords into chat or commit them to the repository. The workflow does not register or re-register the app and does not use `--confirm-scopes`.

## 3. Teamwork Graph administrator review

The manifest requests read-only scopes:

- `read:graph:issue:jira`
- `read:graph:goal:atlassian`
- `read:graph:deployment:external`
- `read:graph:pull-request:external`

An authorized administrator must review and approve them on the separate test organization if the Teamwork Graph functionality is to be tested. No approval is implied by successful installation. Do not grant these scopes on the connected production tenant.

## 4. Live acceptance checklist

Record each check as pass, fail, blocked, or not tested. Do not treat missing evidence as a pass.

- [ ] Confirm the installed version corresponds to the intended source commit.
- [ ] Open a Jira issue in the new issue view and open the **Investigate** panel.
- [ ] Compare displayed Jira fields and linked Jira relationships with their source issues.
- [ ] Test available, empty, partial, and unavailable Teamwork Graph states.
- [ ] Verify source links against the original records.
- [ ] Confirm investigation leads do not claim causation from links or timestamps.
- [ ] Discover **TraceBack Investigator** in Rovo and invoke its read-only action.
- [ ] Confirm the action uses the invoking user's authorization and rejects issue-context mismatch.
- [ ] Enable external MCP exposure only with explicit administrator approval; complete OAuth consent and invoke the tool from a real external MCP client.
- [ ] Perform two-user authorization checks using accounts with intentionally different access.

The synthetic issue `KAN-1` may be used only to validate clearly labelled demo plumbing. It does not substitute for genuine linked delivery evidence or authorization tests.

## 5. Judge distribution

A successful staging install is not a judge installation link. Complete browser/runtime acceptance, dependency/security review, distribution metadata, and a clean-account install test before publishing any judge link. Record the public demo URL only after a real, source-verified demonstration has been recorded.
