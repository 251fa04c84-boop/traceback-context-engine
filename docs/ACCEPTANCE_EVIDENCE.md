# Live acceptance evidence — human-run record

**Candidate:** PR #60 release candidate; exact CI-validated head `65698605a17a16ed4c450f0c84bbb4bb01317a49` (CI run [#46929160484](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/46929160484)). This PR #60 candidate carries evidence receipt schema v3. The receipt-v4 implementation is separately stacked in PR #62 at `ff4d78164066d31c77424a2cccb4f3a25507201a`, validated by CI run [#47011734493](https://github.com/251fa04c84-boop/traceback-context-engine/actions/runs/47011734493); record the actually deployed commit separately if staging is later authorized.  
**Environment:** separate authorized Atlassian developer/test site only. Never use the production tenant. No current candidate has been deployed or accepted; leave all observation fields blank until a human-run test is completed.  
**Instructions:** perform each check manually. Keep every result field blank until observed. Attach sanitized screenshots with secrets, personal data and customer details removed.

## Jira issue-context panel

| Account | Issue key | Timestamp | Expected | Observed | Screenshot link |
|---|---|---|---|---|---|
|  |  |  |  |  |  |

## Teamwork Graph source states

| Graph state | Account | Issue key | Timestamp | Expected | Observed | Screenshot link |
|---|---|---|---|---|---|---|
| Available |  |  |  |  |  |  |
| Empty |  |  |  |  |  |  |
| Partial |  |  |  |  |  |  |
| Unavailable |  |  |  |  |  |  |
| Permission denied |  |  |  |  |  |  |

## Rovo discovery and invocation

| Check | Account | Issue key | Timestamp | Expected | Observed | Screenshot link |
|---|---|---|---|---|---|---|
| Agent discovery |  |  |  |  |  |  |
| Skill discovery/selection |  |  |  |  |  |  |
| Investigation action invocation |  |  |  |  |  |  |

## Atlassian MCP visibility and invocation

| Check | Account | Issue key | Timestamp | Expected | Observed | Screenshot link |
|---|---|---|---|---|---|---|
| MCP tools visible to authorized user |  |  |  |  |  |  |
| MCP investigation tool invocation |  |  |  |  |  |  |

## Two-user permission isolation

| Account | Issue key | Timestamp | Expected | Observed | Screenshot link |
|---|---|---|---|---|---|
| User A — authorized records |  |  |  |  |  |
| User B — restricted records |  |  |  |  |  |
| Cross-user leakage check |  |  |  |  |  |

## Shared-surface parity

| Surface | Account | Issue key | Timestamp | Expected | Observed | Screenshot link |
|---|---|---|---|---|---|---|
| Jira panel |  |  |  |  |  |  |
| Rovo action |  |  |  |  |  |  |
| MCP tool |  |  |  |  |  |  |
