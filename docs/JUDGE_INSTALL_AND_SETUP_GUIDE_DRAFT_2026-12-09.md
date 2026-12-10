# Judge installation and setup guide — draft (9 December 2026)

> **Status: NOT READY TO DISTRIBUTE.** This guide is a preparation draft for the TraceBack Context Engine Codegeist submission. The current candidate has not been accepted on a live Jira site, and a public judge installation URL has not been generated or verified. Do not treat this document as an installation invitation.

## 1. Candidate identity

- Product: TraceBack Context Engine
- Purpose: read-only, source-linked incident investigation inside Jira.
- Candidate source: PR [#65](https://github.com/251fa04c84-boop/traceback-context-engine/pull/65)
- Candidate commit: `91b3a8a86cad6cf9cb759ec32627aa296151494b`
- Exact-head CI: [GitHub Actions run #48277885584](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/48277885584)
- Public judge installation URL: **PENDING — insert only after Forge distribution creates the official URL and a clean-account install test succeeds.**
- Accepted app version/build: **PENDING — record the exact version and source commit after live acceptance.**
- Public demo video: **PENDING — insert only after the accepted build is recorded and published.**

A passing CI run verifies the checked source snapshot. It does not prove that the app has been distributed, installed, or accepted in a live Jira site.

## 2. What a judge needs

Before installation is offered, confirm all of the following:

1. A Jira Cloud site where the judge is authorized to install Marketplace/Forge apps, or a test site supplied for judging.
2. A site administrator who can review and approve the requested app permissions.
3. The official Forge distribution/install URL for the exact accepted candidate.
4. The matching accepted-build version and setup notes.
5. At least one Jira issue the judge is permitted to view. A disposable test issue is preferred; do not use confidential customer incidents.

Do not ask a judge to grant permissions on a production site merely to work around a missing test environment. If the install page requests scopes beyond the documented list below, stop and investigate rather than approving unexpected access.

## 3. Requested access and safety boundaries

The candidate manifest declares these five scopes:

- `read:jira-work`
- `read:graph:issue:jira`
- `read:graph:goal:atlassian`
- `read:graph:deployment:external`
- `read:graph:pull-request:external`

The app is designed to read Jira and Teamwork Graph data as the invoking user. These scopes do not mean every category will contain records: availability depends on organization configuration, administrator consent, connected providers, source records, and the user's own access.

The candidate is intended to be read-only. It does not provide Jira editing, deployment, rollback, or feature-flag mutation actions. It makes no external runtime network calls or LLM calls as part of the investigation pipeline.

**Important:** A site administrator must review the exact permission prompt shown by Forge at installation time. This guide is not a substitute for that prompt or for the administrator's own security review.

## 4. Installation steps — fill in after distribution is verified

1. Open the official judge installation URL: **[PENDING VERIFIED URL]**.
2. Confirm the app name is **TraceBack Context Engine** and the publisher/distribution details match the submitted project.
3. Review the permission screen. It must match the five scopes listed in section 3. If it does not, cancel and report the discrepancy.
4. Select only the intended Jira Cloud test site and complete the administrator approval flow.
5. Record the installed app version, site, date, and installer role in the acceptance record. Do not publish private site identifiers or user information in the public demo.
6. Open Jira and navigate to a permitted issue. The issue-context panel should expose the TraceBack investigation entry.
7. If the panel is not visible, first confirm the installation completed on the same Jira site and that the current user can view the issue. Record the exact error rather than assuming a Graph outage or empty result.

These steps remain provisional until exercised successfully from a clean judge account against the distributed candidate.

## 5. First investigation walkthrough

Use a non-confidential Jira issue with a known key, for example a disposable test issue created specifically for evaluation.

1. Open the issue in Jira's supported issue view.
2. Open the **TraceBack Context Engine** issue panel and choose **Investigate**.
3. Confirm the displayed issue key and summary match the active Jira issue.
4. Review the evidence by source:
   - Jira issue fields and linked Jira work;
   - Jira change history and its coverage disclosure;
   - Teamwork Graph goals, deployments, and pull requests, if available to this user.
5. Open one or more source links and confirm they resolve to the original Jira or Atlassian source record.
6. Review the timeline. Relative offsets are anchored to Jira issue creation, which is not necessarily the time symptoms began.
7. Review each suggested lead's rationale, next verification step, and falsifier. A related issue or nearby deployment is not proof of cause.
8. If evidence export is enabled in the accepted build, export the investigation and verify the receipt using the supplied offline instructions.

## 6. Interpreting source states

TraceBack distinguishes these outcomes; they are not interchangeable:

- **Available:** source data was returned for this request.
- **Empty:** the source query completed and returned no matching records within its documented limits.
- **Partial:** only a bounded or incomplete portion of the source data was obtained.
- **Unavailable:** the source could not be queried or access was not available.

An empty result does not prove that no relevant evidence exists elsewhere. An unavailable result must not be described as empty. Teamwork Graph records may be absent because the organization has not enabled the relevant integration or granted consent.

Sample mode, if used during development or evaluation, contains synthetic records and must remain visibly identified as sample data. It is not evidence from the judge's Jira site.

## 7. Optional Rovo and MCP capabilities

These are not prerequisites for evaluating the core Jira panel and must not be advertised as live until separately accepted.

- **Rovo:** requires Rovo to be enabled and the agent to be discoverable to the judge. Test a real invocation against the same permitted Jira issue.
- **MCP:** requires the relevant administrator enablement and client authorization flow. Test tool visibility and an actual invocation from the intended client.
- **Teamwork Graph:** requires the relevant organization-admin consent and genuine linked records. Verify source links and permission-filtered results.

If any optional integration is not enabled, continue with the core Jira panel and record the optional integration as unavailable or not tested. Do not ask judges to bypass their organization's policies.

## 8. Troubleshooting and evidence capture

For each issue, record:
- candidate version and commit;
- browser and date;
- Jira site type (test or production; do not publish its private URL);
- whether the tester is a site/org admin or standard user;
- exact UI state or error text with secrets and private data removed;
- source category and its displayed state;
- whether the original source link opened successfully.

Do not include access tokens, OAuth codes, private issue descriptions, personal data, or customer-confidential screenshots in public evidence.

## 9. Release checks required before this guide can be finalized

- [ ] Entrant confirms an isolated non-production site and explicitly authorizes the exact staging action.
- [ ] Current candidate is deployed and installed only on that authorized test site.
- [ ] Jira issue panel is browser-accepted on the current candidate.
- [ ] Two-user permission isolation is tested with separate accounts.
- [ ] Genuine Teamwork Graph behavior is tested where source records exist.
- [ ] Rovo and MCP are either live-tested or clearly omitted from judge-facing claims.
- [ ] Official Forge distribution URL is generated for the accepted candidate.
- [ ] Clean judge account completes installation and first investigation successfully.
- [ ] Permission prompt is compared with the documented five-scope list.
- [ ] Public demo shows the same accepted build and remains under five minutes.
- [ ] This guide is updated with the verified URL, version, setup screenshots, and any site-specific prerequisites.

Until these checks pass, keep this guide marked **draft** and do not submit a guessed URL or call the candidate production-ready.
