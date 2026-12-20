import React, { useEffect, useRef, useState } from 'react';
import ForgeReconciler, {
  Badge,
  Button,
  FileCard,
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
import { SAMPLE_BANNER, buildSampleInputs } from '../domain/sample-incident-fixture';

function buildSamplePresentation(mode) {
  const inputs = buildSampleInputs(mode);
  const issue = { ...inputs.issue, changelog: inputs.changelog };
  const evidenceTimeline = buildEvidenceTimeline({
    issue,
    relatedWorkItems: issue.relatedWorkItems,
    teamworkGraph: inputs.teamworkGraph
  });
  const investigationLeads = buildInvestigationLeads({
    issue,
    relatedWorkItems: issue.relatedWorkItems,
    teamworkGraph: inputs.teamworkGraph
  });

  return {
    ...issue,
    teamworkGraph: inputs.teamworkGraph,
    evidenceTimeline,
    investigationLeads,
    evidenceReceipt: null,
    relatedPastWork: {
      source: 'Jira related past work',
      status: 'unavailable',
      items: [],
      total: 0,
      truncated: false,
      warning: 'Related past work is not included in this local sample.'
    },
    isSample: true,
    sampleCase: mode,
    sampleBanner: SAMPLE_BANNER,
    sampleNote: mode === 'permission-denied'
      ? 'Permission-denied simulation: Teamwork Graph returned an error and no records. This does not test your account permissions.'
      : 'Partial Graph simulation: synthetic goal, deployment and pull-request records are shown while an upstream category reports an error.',
    accessBoundary: 'This is a local synthetic sample. No Jira or Teamwork Graph request is made for the sample data.',
    evidenceBoundary: 'All records in this sample are synthetic. Relationships and timestamps are context only, not proof of causation.'
  };
}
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
  const [sampleCase, setSampleCase] = useState(null);
  const sampleIncident = sampleCase ? buildSamplePresentation(sampleCase) : null;
  const displayedIncident = sampleIncident || incident;
  const displayedIssueKey = sampleIncident?.key || issueKey;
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

  function selectSampleCase(mode) {
    requestSequence.current += 1;
    setSampleCase(mode);
    setError('');
    setLoading(false);
  }

  function returnToLiveIssue() {
    setSampleCase(null);
    if (contextIssueKey) {
      loadIssue(contextIssueKey);
    } else {
      setError('Open this panel from a Jira issue to investigate it.');
      setLoading(false);
    }
  }

  const sampleControls = (
    <Inline space="space.100" shouldWrap>
      {sampleCase ? (
        <>
          <Button appearance="subtle" onClick={returnToLiveIssue}>Return to live issue</Button>
          <Button appearance={sampleCase === 'partial' ? 'primary' : 'subtle'} onClick={() => selectSampleCase('partial')}>Partial Graph sample</Button>
          <Button appearance={sampleCase === 'permission-denied' ? 'primary' : 'subtle'} onClick={() => selectSampleCase('permission-denied')}>Permission-denied sample</Button>
        </>
      ) : (
        <Button appearance="subtle" onClick={() => selectSampleCase('partial')}>Try sample data</Button>
      )}
    </Inline>
  );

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

  if (loading && !sampleCase) return <Stack space="space.200">{sampleControls}<Spinner /><Text>Reading issue and linked evidence from Jira…</Text></Stack>;
  if (error && !sampleCase) return <Stack space="space.200">{sampleControls}<SectionMessage appearance="error"><Text>{error}</Text></SectionMessage><Button onClick={() => loadIssue(getRetryIssueKey(productContext, issueKey))}>Retry</Button></Stack>;
  if (!displayedIncident) return <Stack space="space.200">{sampleControls}<Text>No issue context is available.</Text></Stack>;

  const graph = displayedIncident.teamworkGraph || EMPTY_GRAPH;
  const evidenceCount = graph.goals.length + graph.deployments.length + graph.pullRequests.length;
  const evidenceTimeline = displayedIncident.evidenceTimeline || buildEvidenceTimeline({
    issue: displayedIncident,
    relatedWorkItems: displayedIncident.relatedWorkItems,
    teamworkGraph: graph
  });
  const latestTimelineEvents = evidenceTimeline.events.slice(-30);
  const incidentCreationEvent = evidenceTimeline.events.find((event) => (
    event.sourceType === 'jiraIssue'
    && event.eventType === 'created'
    && event.timestamp === evidenceTimeline.incidentTimestamp
  ));
  const visibleTimelineEvents = incidentCreationEvent
    && !latestTimelineEvents.some((event) => event.id === incidentCreationEvent.id)
    ? [...latestTimelineEvents.slice(-29), incidentCreationEvent].sort((a, b) => (
      Date.parse(a.timestamp) - Date.parse(b.timestamp)
      || String(a.id).localeCompare(String(b.id))
    ))
    : latestTimelineEvents;
  const investigationLeads = buildInvestigationLeads({
    issue: displayedIncident,
    relatedWorkItems: displayedIncident.relatedWorkItems,
    teamworkGraph: graph
  });

  return (
    <Stack space="space.300">
      {sampleControls}
      {sampleCase ? (
        <SectionMessage appearance="warning">
          <Stack space="space.100">
            <Heading size="small">Sample data</Heading>
            <Text>{displayedIncident.sampleBanner}</Text>
            <Text>{displayedIncident.sampleNote}</Text>
          </Stack>
        </SectionMessage>
      ) : null}
      <Inline space="space.100" alignBlock="center" shouldWrap>
        <Badge appearance="discovery">Jira evidence</Badge>
        <Text>{displayedIssueKey}</Text>
      </Inline>
      <Heading size="medium">{displayedIncident.summary}</Heading>
      <Inline space="space.100" shouldWrap>
        <Badge appearance="default">{displayedIncident.status}</Badge>
        <Badge appearance="default">{displayedIncident.issueType}</Badge>
        <Badge appearance="default">Priority: {displayedIncident.priority}</Badge>
      </Inline>
      <Stack space="space.100">
        <Heading size="small">Issue description</Heading>
        <Text>{displayedIncident.description || 'No description was provided.'}</Text>
      </Stack>
      <SectionMessage appearance="information">
        <Stack space="space.100">
          <Heading size="small">Evidence boundary</Heading>
          <Text>{displayedIncident.assessment}</Text>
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
          <Text>{incidentCreationEvent && !latestTimelineEvents.some((event) => event.id === incidentCreationEvent.id)
            ? `Showing incident creation and the ${Math.max(0, visibleTimelineEvents.length - 1)} most recent other events of ${evidenceTimeline.eventCount}. Earlier events are not displayed in this panel.`
            : `Showing the ${visibleTimelineEvents.length} most recent of ${evidenceTimeline.eventCount} timeline events. Earlier events are not displayed in this panel.`}</Text>
        ) : null}
        <Text>Source coverage: {Object.entries(evidenceTimeline.coverage).map(([source, value]) => `${source}: ${value.status || 'unknown'}, ${value.records} records${value.timestampsNotRequested ? `, ${value.timestampsNotRequested} timestamps not requested` : `, ${value.timestampedEvents ?? value.timestampedRecords ?? 0} timestamped`}${value.untimedRecords ? `, ${value.untimedRecords} untimed` : ''}${value.unobservedRecords ? `, ${value.unobservedRecords} unobserved` : ''}${value.malformedRecords ? `, ${value.malformedRecords} malformed` : ''}${value.truncated ? ', truncated' : ''}`).join(' · ')}</Text>
        {evidenceTimeline.coverage.jiraChangelog?.status === 'partial' && !displayedIncident.changelog?.warning ? <Text>Jira change history is partial; some records may be omitted.</Text> : null}
        {evidenceTimeline.coverage.jiraChangelog?.status === 'unavailable' && !displayedIncident.changelog?.warning ? <Text>Jira change history could not be loaded. The remaining investigation evidence is still shown.</Text> : null}
        {displayedIncident.changelog?.warning ? <Text>{displayedIncident.changelog.warning}</Text> : null}

        <Text>{evidenceTimeline.boundary}</Text>
      </Stack>

      <Stack space="space.100">
        <Heading size="medium">Evidence snapshot fingerprint</Heading>
        {displayedIncident.evidenceReceipt ? (
          <>
            <Inline space="space.100" shouldWrap alignBlock="center">
              <Badge appearance="discovery">{displayedIncident.evidenceReceipt.algorithm} · v{displayedIncident.evidenceReceipt.schemaVersion}</Badge>
              <Text>{displayedIncident.evidenceReceipt.capturedAt || 'Capture time unavailable'}</Text>
            </Inline>
            <Text>Evidence SHA-256: {displayedIncident.evidenceReceipt.evidenceDigest}</Text>
            <Text>Receipt metadata SHA-256: {displayedIncident.evidenceReceipt.metadataDigest || 'Unavailable'}</Text>
            <Text>Records: {Object.entries(displayedIncident.evidenceReceipt.recordCounts || {}).map(([source, count]) => `${source}: ${count}`).join(' · ')}</Text>
            <Text>{displayedIncident.evidenceReceipt.integrityNote}</Text>
            {!sampleCase ? (
              <>
                <Text>Download the normalized evidence snapshot and its receipt to verify the fingerprint offline. The export contains allowlisted Jira and linked-evidence fields visible to your account; store it securely.</Text>
                {displayedIncident.evidenceSnapshot ? (
                  <FileCard
                    fileName={`${displayedIssueKey}-traceback-evidence.json`}
                    fileType="application/json"
                    onDownload={() => Promise.resolve(new Blob(
                      [JSON.stringify({
                        schemaVersion: 1,
                        evidenceSnapshot: displayedIncident.evidenceSnapshot,
                        evidenceReceipt: displayedIncident.evidenceReceipt
                      }, null, 2)],
                      { type: 'application/json' }
                    ))}
                  />
                ) : <Text>Evidence snapshot unavailable; export is disabled.</Text>}
              </>
            ) : null}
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
        <Heading size="small">Related Jira work ({displayedIncident.relatedWorkItems?.length || 0})</Heading>
        <Text>Existing Jira issue links connected to this work item.</Text>
        {displayedIncident.relatedWorkItems?.length > 0 ? displayedIncident.relatedWorkItems.map((item) => (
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

      <Stack space="space.100">
        <Heading size="medium">Related past work ({displayedIncident.relatedPastWork?.items?.length || 0})</Heading>
        <Text>Jira-only text and metadata similarity. These are related past issues, not evidence of cause.</Text>
        {displayedIncident.relatedPastWork?.warning ? <Text>{displayedIncident.relatedPastWork.warning}</Text> : null}
        {displayedIncident.relatedPastWork?.items?.length ? displayedIncident.relatedPastWork.items.map((item) => (
          <Stack key={item.key} space="space.050">
            <Text>{item.summary}</Text>
            <Inline space="space.100" shouldWrap alignBlock="center">
              <Badge appearance="default">{item.key}</Badge>
              <Badge appearance="default">{item.status}</Badge>
            </Inline>
            <Text>Text overlap: {item.factors.textOverlap.count}/{item.factors.textOverlap.issueTermCount} terms ({item.factors.textOverlap.matchedTerms.join(', ') || 'none'})</Text>
            {Number.isFinite(item.factors.textOverlap.weightedScore) ? (
              <Text>IDF-weighted relative match: {item.factors.textOverlap.weightedScore.toFixed(3)} (not a confidence score)</Text>
            ) : null}
            <Text>Shared labels: {item.factors.sharedLabels.join(', ') || 'none'} · Shared components: {item.factors.sharedComponents.join(', ') || 'none'}</Text>
            <Text>Recency: {item.factors.recency.description}</Text>
            <Link href={item.url}>Open related past work</Link>
          </Stack>
        )) : displayedIncident.relatedPastWork?.status === 'unavailable' ? (
          <Text>Related past work is unavailable with the current user's Jira access. No conclusion can be drawn about whether matching issues exist.</Text>
        ) : displayedIncident.relatedPastWork?.status === 'partial' ? (
          <Text>No matches were found in the results currently available. Coverage is partial, so additional matching issues may be missing.</Text>
        ) : displayedIncident.relatedPastWork?.status === 'not_searched' ? (
          <Text>Related past work was not searched because the issue did not provide enough safe text or project context. This is not a no-match result.</Text>
        ) : (
          <Text>No related past work matched the current Jira issue text, labels or components.</Text>
        )}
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

      {!sampleCase ? <Button appearance="subtle" onClick={() => loadIssue(issueKey)}>Refresh issue and evidence</Button> : <Text>Sample mode is isolated from live issue data.</Text>}
    </Stack>
  );
}

ForgeReconciler.render(<App />);
