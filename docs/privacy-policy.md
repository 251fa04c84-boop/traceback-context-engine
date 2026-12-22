# TraceBack Context Engine — Privacy Policy

**Effective date:** 22 December 2026  
**Developer:** Independent developer  
**Contact:** https://github.com/251fa04c84-boop/traceback-context-engine/issues

## Overview

TraceBack Context Engine is a read-only Atlassian Forge app for investigating Jira issues. It displays issue context and, when available and authorized, related Atlassian Teamwork Graph information. It uses the permissions of the Atlassian user who invokes it.

## Information accessed

When you use TraceBack, the app may request:
- Jira issue details and related Jira work that the current user is permitted to view.
- Related goals, deployments, and pull requests exposed through Atlassian Teamwork Graph and permitted by the current user's access.
- The Jira site and issue context needed to scope those requests.

The information returned is used to assemble the investigation view and its downloadable evidence snapshot. Results may be incomplete when a source is unavailable, access is denied, or the source returns partial data.

## Storage and disclosure

TraceBack is designed to read information from Atlassian services and display it to the invoking user. The app does not intentionally maintain its own database of Jira content, user profiles, or investigation history, and does not intentionally retain personal data or cache it for more than 24 hours.

The app does not make Jira edits or perform production changes. The user may choose to download an evidence JSON file; that file is then under the user's control and may contain Jira or related-work information. Handle and share exported files according to your organization's policies.

Atlassian operates the Forge platform and the underlying Jira and Teamwork Graph services. Their processing of information is also subject to the applicable Atlassian terms and privacy documentation. TraceBack does not control Atlassian's independent processing.

## Security

The app requests read-only Jira and Teamwork Graph scopes. It uses the invoking user's permissions for data access and validates issue context and external links before presenting evidence. No software can guarantee absolute security; report suspected vulnerabilities through the contact link above.

## Your choices

Use TraceBack only if you are authorized to access the Jira issues and related information shown. You can stop using the app at any time. Site administrators control app installation and access on their Jira site. You can contact the developer with privacy questions or requests using the GitHub Issues link above. Do not include confidential incident data or personal information in a public issue.

## Changes

This policy may be updated if the app's functionality or data handling changes. The effective date above will be updated when a material change is made.
