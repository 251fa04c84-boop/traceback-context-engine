# Isolated Teamwork Graph smoke check — 11 December 2026

## Scope

Read-only verification against the isolated Jira Service Management test site
`traceback-dev-2026.atlassian.net`, project `TBTI`. The three Jira incidents
are synthetic fixtures created solely for testing. No production tenant was
used, and no app installation, deployment, scope grant, or permission change
was performed.

## Observed results

| Issue | Synthetic scenario | Graph result |
| --- | --- | --- |
| TBTI-1 | API latency spike after deployment | `getGraphContext` resolved the Jira work-item entity; `getGraphObject` hydrated its full available content. |
| TBTI-2 | Background job failures and queue growth | `getGraphContext` resolved ARI `ari:cloud:jira:982834c7-acc2-426b-83d6-a63309ebd19f:issue/10001`; returned created/reported/updated-by user relationships. |
| TBTI-3 | Authentication errors after configuration change | `getGraphContext` resolved ARI `ari:cloud:jira:982834c7-acc2-426b-83d6-a63309ebd19f:issue/10002`; returned created/reported/updated-by user relationships. |

For TBTI-2 and TBTI-3, the observed context response contained user
relationships only. It did not return linked deployment, pull-request, goal,
or other DevOps evidence edges for these fixtures.

## What this proves

- The connected Atlassian account can resolve Jira work-item entities through
  Teamwork Graph on the isolated developer site.
- The test-site connection and Graph entity lookup are functioning for these
  synthetic Jira records.

## What this does not prove

- It does not prove the Forge app's own GraphQL resolver/query path works.
- It does not prove all requested app scopes, admin consent, Rovo actions, or
  external DevOps connectors are available.
- Absence of a relationship in this response is not proof that the related
  deployment, pull request, or goal does not exist elsewhere.
- It does not establish a causal relationship between any synthetic signal
  and a deployment or configuration change.

## Next acceptance checks

1. Exercise the app's own resolver against a permitted Jira work item after
   installation is explicitly authorized.
2. Separately validate each required Teamwork Graph entity type and relationship
   using approved test data.
3. Record permission/consent failures as blockers; do not broaden manifest
   scopes or grant tenant permissions without explicit authorization.

## Safety status

Read-only Graph lookup only. No deployment or app installation was attempted.

## Static source-path review — 11 December 2026

Reviewed the committed source at `b677dbd6dc586d7e2147bab62f5e38fe0867ebf4`.

- `src/index.js` wires the Jira issue-context resolver to `fetchTeamworkGraphEvidence(api, issue.id, context.cloudId)`.
- The Jira issue and Teamwork Graph calls use the invoking user's `api.asUser()` context.
- `src/services/teamwork-graph.js` calls `requestTeamworkGraph` for the three curated relationships: goals, linked external deployments, and linked external pull requests.
- The service bounds page size, pagination, cursor size, request duration, total duration, and rate-limit retries. It checks HTTP failures and GraphQL errors and marks incomplete categories as truncated.
- `src/domain/teamwork-graph.js` normalizes the three evidence categories, accepts only HTTPS source URLs without embedded credentials, and distinguishes available, empty, partial, and unavailable outcomes.
- `manifest.yml` declares `read:jira-work`, `read:graph:issue:jira`, `read:graph:goal:atlassian`, `read:graph:deployment:external`, and `read:graph:pull-request:external`.

### Static review conclusion

The source wiring and declared permission categories are present in this commit. This is static source inspection only; it does not establish that the app is installed on the new developer site, that the site administrator approved the scopes, or that the app's own resolver successfully executes the query against the live tenant.

### Remaining live acceptance gate

A live app-level acceptance run requires an explicitly authorized installation on `traceback-dev-2026.atlassian.net` and administrator review/approval of the declared read-only scopes. Until then, the successful ChatGPT connector Graph lookups are separate evidence and must not be represented as app-resolver acceptance. No install, deployment, scope grant, or permission change was performed for this review.
