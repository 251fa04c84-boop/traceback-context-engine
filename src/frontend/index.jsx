import React, { useEffect, useRef, useState } from 'react';
import ForgeReconciler, {
  Badge,
  Button,
  Heading,
  Inline,
  Link,
  SectionMessage,
  Spinner,
  Stack,
  Text,
  useProductContext
} from '@forge/react';
import { invoke } from '@forge/bridge';
import { getIssueKeyFromProductContext, getRetryIssueKey } from '../domain/incident';
import { buildInvestigationLeads } from '../domain/investigation';
import { buildEvidenceTimeline } from '../domain/evidence-timeline';
import { getCategoryEmptyStateMessage } from '../domain/evidence-copy';

const EMPTY_GRAPH = {
  source: 'Atlassian Teamwork Graph',
  status: 'unavailable',
  goals: [],
  deployments: [],
  pullRequests: [],
  warning: 'Teamwork Graph evidence was not returned.'
};

function SourceLink({ url, label }) {
  if (!url) return <Text>{label} (source URL unavailable)</Text>;
  return <Link href={url} openNewTab>{label}</Link>;
}

function App() {
  const productContext = useProductContext();
  const contextReady = Boolean(productContext);
  const contextIssueKey = getIssueKeyFromProductContext(productContext);
  const [issueKey, setIssueKey] = useState('');
  const [incident, setIncident] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const requestSequence = useRef(0);

  async function loadIssue(key) {
    if (!key) return;
    const requestId = ++requestSequence.current;
    setIssueKey(key);
    setLoading(true);
    setError('');
    try {
      const result = await invoke('getIssueContext', { issueKey: key });
      if (requestId === requestSequence.current) setIncident(result);
    } catch (err) {
      if (requestId === requestSequence.current) {
        setError(err?.message || 'Unable to load Jira issue context.');
      }
    } finally {
      if (requestId === requestSequence.current) setLoading(false);
    }
  }

  useEffect(() => {
    if (!contextReady) return;
    if (!contextIssueKey) {
      setError('Open this panel from a Jira issue to investigate it.');
      setLoading(false);
      return;
    }
    loadIssue(contextIssueKey);
    return () => {
      requestSequence.current += 1;
    };
  }, [contextIssueKey, contextReady]);

  if (loading) return <Stack space="space.200"><Spinner /><Text>Reading issue and linked evidence from Jira…</Text></Stack>;
  if (error) return <Stack space="space.200"><SectionMessage appearance="error"><Text>{error}</Text></SectionMessage><Button onClick={() => loadIssue(getRetryIssueKey(productContext, issueKey))}>Retry</Button></Stack>;
  if (!incident) return <Text>No issue context is available.</Text>;

  const graph = incident.teamworkGraph || EMPTY_GRAPH;
  const evidenceCount = graph.goals.length + graph.deployments.length + graph.pullRequests.length;
  const evidenceTimeline = incident.evidenceTimeline || buildEvidenceTimeline({
    issue: incident,
    relatedWorkItems: incident.relatedWorkItems,
    teamworkGraph: graph
  });
  const visibleTimelineEvents = evidenceTimeline.events.slice(-30);
  const investigationLeads = buildInvestigationLeads({
    issue: incident,
    relatedWorkItems: incident.relatedWorkItems,
    teamworkGraph: graph
  });

  return (
    <Stack space="space.300">
      <Inline space="space.100" alignBlock="center" shouldWrap>
        <Badge appearance="discovery">Jira evidence</Badge>
        <Text>{issueKey}</Text>
      </Inline>
      <Heading size="medium">{incident.summary}</Heading>
      <Inline space="space.100" shouldWrap>
        <Badge appearance="default">{incident.status}</Badge>
        <Badge appearance="default">{incident.issueType}</Badge>
        <Badge appearance="default">Priority: {incident.priority}</Badge>
      </Inline>
      <Stack space="space.100">
        <Heading size="small">Issue description</Heading>
        <Text>{incident.description || 'No description was provided.'}</Text>
      </Stack>
      <SectionMessage appearance="information">
        <Stack space="space.100">
          <Heading size="small">Evidence boundary</Heading>
          <Text>{incident.assessment}</Text>
          <Text>Jira links and external delivery records are context only; a relationship does not prove cause.</Text>
        </Stack>
      </SectionMessage>

      <Stack space="space.200">
        <Inline alignBlock="center" space="space.100" shouldWrap>
          <Heading size="medium">Evidence timeline ({evidenceTimeline.eventCount ?? evidenceTimeline.events.length})</Heading>
          <Badge appearance={evidenceTimeline.status === 'available' ? 'success' : evidenceTimeline.status === 'partial' ? 'warning' : 'default'}>
            Graph: {evidenceTimeline.status}
          </Badge>
          <Badge appearance={evidenceTimeline.coverage.jiraChangelog?.status === 'available' ? 'success' : evidenceTimeline.coverage.jiraChangelog?.status === 'partial' ? 'warning' : 'default'}>
            Jira history: {evidenceTimeline.coverage.jiraChangelog?.status || 'unavailable'}
          </Badge>
        </Inline>
        <Text>Chronological source-record timestamps relative to Jira issue creation (not necessarily symptom onset). Timing is a clue, not proof of cause.</Text>
        {visibleTimelineEvents.length > 0 ? visibleTimelineEvents.map((event) => (
          <Stack key={event.id} space="space.050">
            <Inline space="space.100" shouldWrap alignBlock="center">
              <Text>{event.title}</Text>
              <Badge appearance="default">{event.relativeToIncident}</Badge>
            </Inline>
            <Text>{event.timestamp} · {event.sourceLabel}</Text>
            {event.detail ? <Text>{event.detail}</Text> : null}
            {event.url ? <SourceLink url={event.url} label="Open timeline source" /> : null}
          </Stack>
        )) : <Text>No usable source timestamps were returned. See coverage counts below.</Text>}
        {evidenceTimeline.eventCount > visibleTimelineEvents.length ? (
          <Text>Showing the {visibleTimelineEvents.length} most recent of {evidenceTimeline.eventCount} timeline events. Earlier events are not displayed in this panel.</Text>
        ) : null}
        <Text>Timestamp coverage: {Object.entries(evidenceTimeline.coverage).map(([source, value]) => `${source}: ${value.status || 'unknown'}, ${value.records} records, ${value.timestampsNotRequested ? 'timestamps not requested' : `${value.timestampedEvents ?? value.timestampedRecords ?? 0} timestamped`}${value.truncated ? ', truncated' : ''}`).join(' · ')}</Text>
        {evidenceTimeline.coverage.jiraChangelog?.status === 'partial' && !incident.changelog?.warning ? <Text>Jira change history is partial; some records may be omitted.</Text> : null}
        {evidenceTimeline.coverage.jiraChangelog?.status === 'unavailable' && !incident.changelog?.warning ? <Text>Jira change history could not be loaded. The remaining investigation evidence is still shown.</Text> : null}
        {incident.changelog?.warning ? <Text>{incident.changelog.warning}</Text> : null}

        <Text>{evidenceTimeline.boundary}</Text>
      </Stack>

      <Stack space="space.100">
        <Heading size="medium">Evidence snapshot fingerprint</Heading>
        {incident.evidenceReceipt ? (
          <>
            <Inline space="space.100" shouldWrap alignBlock="center">
              <Badge appearance="discovery">{incident.evidenceReceipt.algorithm} · v{incident.evidenceReceipt.schemaVersion}</Badge>
              <Text>{incident.evidenceReceipt.capturedAt || 'Capture time unavailable'}</Text>
            </Inline>
            <Text>Evidence SHA-256: {incident.evidenceReceipt.evidenceDigest}</Text>
            <Text>Receipt metadata SHA-256: {incident.evidenceReceipt.metadataDigest || 'Unavailable'}</Text>
            <Text>Records: {Object.entries(incident.evidenceReceipt.recordCounts || {}).map(([source, count]) => `${source}: ${count}`).join(' · ')}</Text>
            <Text>{incident.evidenceReceipt.integrityNote}</Text>
          </>
        ) : <Text>Evidence fingerprint unavailable for this response.</Text>}
      </Stack>

      <Stack space="space.100">
        <Heading size="medium">Suggested next checks ({investigationLeads.length})</Heading>
        <Text>Prioritized follow-ups derived from linked record states and timestamps. These are investigation leads, not root-cause findings.</Text>
        {investigationLeads.length > 0 ? investigationLeads.map((lead) => (
          <Stack key={lead.id} space="space.050">
            <Inline space="space.100" shouldWrap alignBlock="center">
              <Text>{lead.title}</Text>
              <Badge appearance={lead.priority === 'high' ? 'danger' : lead.priority === 'medium' ? 'warning' : 'default'}>
                {lead.priority}
              </Badge>
            </Inline>
            <Text>{lead.sourceLabel}</Text>
            <Text>{lead.rationale}</Text>
            {lead.verificationStep ? (
              <Stack space="space.050">
                <Text>How to verify: {lead.verificationStep}</Text>
                <Text>What would lower relevance: {lead.falsifier}</Text>
              </Stack>
            ) : null}
            {lead.url ? <SourceLink url={lead.url} label="Open supporting source" /> : null}
          </Stack>
        )) : <Text>No specific follow-up checks could be derived from the records currently available.</Text>}
      </Stack>

      <Stack space="space.100">
        <Heading size="small">Related Jira work ({incident.relatedWorkItems?.length || 0})</Heading>
        <Text>Existing Jira issue links connected to this work item.</Text>
        {incident.relatedWorkItems?.length > 0 ? incident.relatedWorkItems.map((item) => (
          <Stack key={item.key} space="space.050">
            <Text>{item.summary}</Text>
            <Inline space="space.100" shouldWrap alignBlock="center">
              <Badge appearance="default">{item.key}</Badge>
              <Badge appearance="default">{item.status}</Badge>
            </Inline>
            <Text>{item.relationship} · {item.issueType} · Priority: {item.priority}</Text>
            <Link href={item.url}>Open related Jira issue</Link>
          </Stack>
        )) : <Text>No linked Jira work items were returned.</Text>}
      </Stack>

      <Stack space="space.200">
        <Inline alignBlock="center" space="space.100">
          <Heading size="medium">Teamwork Graph evidence</Heading>
          <Badge appearance={graph.status === 'available' ? 'success' : graph.status === 'partial' ? 'warning' : 'default'}>
            {graph.status}
          </Badge>
        </Inline>
        <Text>{graph.source || 'Atlassian Teamwork Graph'} · {evidenceCount} linked records</Text>
        <Text>The app follows Teamwork Graph cursors and attempts to load up to 125 records per category. If pagination cannot complete within that safety limit, the warning below identifies where more records may exist.</Text>
        {graph.warning ? <Text>{graph.warning}</Text> : graph.status === 'empty'
          ? <Text>The Teamwork Graph query returned no linked records visible to this user. This does not prove that no related evidence exists elsewhere.</Text>
          : graph.status === 'unavailable'
            ? <Text>Teamwork Graph evidence is currently unavailable. Check app scopes, site configuration, and current-user access.</Text>
            : <Text>Linked records were returned for this Jira work item.</Text>}
      </Stack>

      <Stack space="space.100">
        <Heading size="small">Linked Atlassian goals ({graph.goals.length})</Heading>
        {graph.goals.length > 0 ? graph.goals.map((goal) => (
          <Stack key={goal.id} space="space.050">
            <Text>{goal.key ? `${goal.key} — ${goal.name}` : goal.name}</Text>
            <SourceLink url={goal.url} label="Open goal" />
            {goal.archived ? <Badge appearance="default">Archived</Badge> : null}
          </Stack>
        )) : <Text>{getCategoryEmptyStateMessage(graph.status, 'Goal')}</Text>}
      </Stack>

      <Stack space="space.100">
        <Heading size="small">Linked deployments ({graph.deployments.length})</Heading>
        {graph.deployments.length > 0 ? graph.deployments.map((deployment) => (
          <Stack key={deployment.id} space="space.050">
            <Inline space="space.100" shouldWrap alignBlock="center">
              <Text>{deployment.title}</Text>
              <Badge appearance={deployment.state === 'FAILED' ? 'danger' : deployment.state === 'SUCCESSFUL' ? 'success' : 'default'}>
                {deployment.state}
              </Badge>
            </Inline>
            <Text>{deployment.environment} · {deployment.provider}{deployment.region ? ` · ${deployment.region}` : ''}</Text>
            {deployment.createdAt ? <Text>Created: {deployment.createdAt}</Text> : null}
            <SourceLink url={deployment.url} label="Open deployment" />
          </Stack>
        )) : <Text>{getCategoryEmptyStateMessage(graph.status, 'Deployment')}</Text>}
      </Stack>

      <Stack space="space.100">
        <Heading size="small">Related pull requests ({graph.pullRequests.length})</Heading>
        {graph.pullRequests.length > 0 ? graph.pullRequests.map((pullRequest) => (
          <Stack key={pullRequest.id} space="space.050">
            <Inline space="space.100" shouldWrap alignBlock="center">
              <Text>{pullRequest.displayId ? `#${pullRequest.displayId} — ${pullRequest.title}` : pullRequest.title}</Text>
              <Badge appearance={pullRequest.status === 'MERGED' ? 'success' : pullRequest.status === 'DECLINED' ? 'danger' : 'default'}>
                {pullRequest.status}
              </Badge>
            </Inline>
            <Text>{pullRequest.provider}{pullRequest.createdAt ? ` · ${pullRequest.createdAt}` : ''}</Text>
            <SourceLink url={pullRequest.url} label="Open pull request" />
          </Stack>
        )) : <Text>{getCategoryEmptyStateMessage(graph.status, 'Pull request')}</Text>}
      </Stack>

      <Button appearance="subtle" onClick={() => loadIssue(issueKey)}>Refresh issue and evidence</Button>
    </Stack>
  );
}

ForgeReconciler.render(<App />);
