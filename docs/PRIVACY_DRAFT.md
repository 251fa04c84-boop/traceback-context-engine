# TraceBack Privacy Notice — draft for owner review

**Status:** Draft, not a published legal notice. The app owner must verify this text against the final deployed build, Atlassian's current platform terms and the entrant's legal requirements before publication.

## What the app reads

TraceBack is designed to read Jira issue data, linked Jira work items and Jira change history. When enabled and authorized, it also requests linked Atlassian Teamwork Graph goals, external deployments and pull requests. Requests are made using the current user's Forge context and permissions (`api.asUser()`); the app does not intentionally bypass the user's access.

## How the data is used

The app uses returned records to assemble an incident investigation view, show evidence completeness, build a chronological timeline, rank related past work and generate a normalized evidence receipt. The receipt fingerprint is a consistency check over the returned snapshot; it is not a digital signature, proof of source authenticity or proof of causation.

## External services and AI

The reviewed application source does not declare a remote backend, external egress endpoint or LLM integration. The app's investigation path is deterministic and does not send incident content to an external AI service. Atlassian Forge and the connected Atlassian products process requests as part of their platform operation and are subject to Atlassian's applicable privacy and service terms.

## Storage and retention

The reviewed manifest does not declare Forge app storage, and the reviewed investigation flow builds its result for the current request. Do not interpret this as a guarantee about Atlassian platform logs, operational telemetry, backups or retention; those are governed by Atlassian's policies. Re-verify the complete final source and deployed configuration before making a definitive retention statement.

## Permissions and user controls

The app requests read-only Jira and Teamwork Graph scopes listed in `manifest.yml`. An administrator may need to approve Graph scopes. Users should not install the app unless they understand and accept the requested permissions. Access to source records remains subject to the user's existing permissions.

## Contact and updates

**App owner/contact:** [OWNER TO COMPLETE]

This draft must be updated with a valid contact method, effective date, data-controller details where required, and the final distribution/support process before publication.
