# TraceBack — judge demo runbook

**Target runtime:** 4 minutes 35 seconds (hard stop: 4 minutes 50 seconds)  
**Audience:** Codegeist judges evaluating an Atlassian Forge app for software teams  
**Candidate:** Record the exact accepted commit SHA and build identifier before filming.  
**Status:** Production-ready script template; live recording is blocked until the candidate passes authorized non-production acceptance.

## Recording rules

- Record the actual app running inside the supported Jira issue experience. Do not substitute a mock browser, static screenshot, sample fixture, or edited UI for live-product proof.
- Use a dedicated, non-production test site and non-sensitive test issue. Obtain explicit authorization before deployment or installation.
- Keep the Jira issue key and any tenant/user identifiers out of public footage unless deliberately approved for disclosure.
- Capture the same candidate commit that is named in the Devpost submission. Record the SHA in the video description or accompanying submission notes.
- Do not show credentials, access tokens, admin screens, private customer data, or unrelated browser tabs.
- If a source is empty, partial, unavailable, or permission-filtered, leave that state visible and explain it accurately. Never replace it with sample data mid-demo.
- Do not claim root cause, causation, MTTR reduction, customer impact, or bonus integrations without separate evidence.

## Timed storyboard and narration

| Time | Screen action | Suggested narration | Proof judges should see |
|---|---|---|---|
| 0:00–0:25 | Open a real, authorized Jira test issue. Show the TraceBack issue panel. | “Incident issues rarely contain the whole investigation. TraceBack brings the evidence visible to the current Jira user into one read-only investigation view.” | Actual Jira issue context; app visibly loaded. |
| 0:25–0:55 | Show issue snapshot and evidence-source status. | “We distinguish available evidence from empty, partial, and unavailable sources. Missing access is not presented as proof that no records exist.” | Real response states and source coverage. |
| 0:55–1:35 | Open issue change history and timeline. Point to timestamps and the timeline anchor. | “The timeline makes its anchor explicit: Jira issue creation time. It also discloses bounded history, so older changes are not silently implied to be absent.” | Source timestamps, links, anchor and any history limitation. |
| 1:35–2:20 | Open one or two genuinely returned related records, if available. | “Related work is a lead, not a verdict. A nearby deployment or pull request can guide verification, but timing or a Jira relationship alone does not establish causation.” | Real source links and a visible non-causal explanation. |
| 2:20–3:05 | Show ranked lead and its rationale, then the falsifying/next verification step. | “Each lead explains why it ranked and what evidence would strengthen or weaken it. The investigator still verifies the hypothesis against the underlying source.” | Deterministic factor/rationale and a concrete falsifier. |
| 3:05–3:50 | Export or display the evidence receipt; run the offline verifier on the exact export. | “The receipt lets a reviewer check consistency of the captured normalized response. Its SHA-256 fingerprint is unkeyed: it is not a signature, immutable audit log, or proof that a source is authentic.” | Exact export and successful verifier result; limitation stated aloud. |
| 3:50–4:20 | Show read-only boundary and close on the complete investigation. | “TraceBack assembles context; it does not edit issues, trigger rollbacks, or make production changes. The output is a set of evidence-backed next checks for the responder.” | No mutation controls/actions; coherent end-to-end view. |
| 4:20–4:35 | End card with product name and concise value proposition. | “TraceBack: from fragmented Jira context to evidence-backed incident investigation.” | Product identity and closing line. |

## Conditional footage: Teamwork Graph, Rovo, and MCP

These are optional inserts, not assumed features of the core demo. Add one only after the following proof exists:

- **Teamwork Graph:** show a genuine linked goal, deployment, or pull request returned from the connected source, its source link, and the permission-filtered result for the test user. State which record types were actually available.
- **Rovo:** show the agent or skill discovered in the actual Atlassian experience and a successful live invocation returning the same evidence contract. A manifest declaration is not sufficient.
- **MCP:** show the tool exposed in a supported MCP client and a successful invocation with a real response. A manifest declaration or local unit test is not sufficient.

If these checks are not completed, omit the insert. Do not use sample fixtures as substitutes for live integration proof.

## Pre-record checklist

- [ ] Non-production site identity and isolation confirmed by the site owner.
- [ ] Explicit authorization for the exact deployment/installation action recorded.
- [ ] Administrator reviewed the existing read-only scopes; no scope expansion or confirm-scopes flag.
- [ ] Candidate commit SHA recorded and matches the accepted build.
- [ ] Jira test issue is non-sensitive and suitable for public recording.
- [ ] Actual issue panel, resolver response, and source navigation verified.
- [ ] Empty/partial/unavailable states tested and narrated truthfully.
- [ ] Timeline anchor and bounded-history disclosure visible.
- [ ] Receipt exported from this exact investigation and verifier run against that export.
- [ ] No secrets, private identifiers, or unrelated personal data visible.
- [ ] Audio, captions, screen readability, and video duration checked.
- [ ] Public YouTube visibility and final URL verified before submission.

## Evidence log to complete during acceptance

| Field | Recorded value |
|---|---|
| Candidate commit SHA | Pending |
| Build / CI run URL | Pending |
| Non-production site approval reference | Pending |
| Test issue (redacted public label) | Pending |
| Test user permission profile | Pending |
| Jira history coverage observed | Pending |
| Graph record types genuinely returned | Pending |
| Empty / partial / unavailable states observed | Pending |
| Receipt verifier result and export hash | Pending |
| Rovo live invocation evidence | Pending / not claimed |
| MCP live invocation evidence | Pending / not claimed |
| Recording URL and duration | Pending |

## Editorial and claim review

Before publishing, review every spoken claim against footage and retained evidence. Remove any claim that cannot be demonstrated. Keep a clear distinction between:
- **Observed fact:** returned by a source and linked to that source.
- **Hypothesis / lead:** a testable interpretation, not a causal conclusion.
- **Unknown:** not returned, inaccessible, outside the bounded window, or not tested.
- **Synthetic test result:** evidence about code behavior on fixtures, not proof of production accuracy.

The final video must remain below five minutes. The target runtime leaves a small buffer for pauses and transitions.
