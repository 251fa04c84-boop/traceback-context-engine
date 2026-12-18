'use strict';

const bridgeMod = require('./bridge');
const helpers = require('./view-helpers');
const sampleMod = require('./sample-data');

  const DEFAULT_CONTEXT_TIMEOUT_MS = 10_000;
  // Leave headroom beneath Forge's resolver invocation ceiling so the UI can show a retry state.
  const DEFAULT_RESOLVER_TIMEOUT_MS = 20_000;

  const EMPTY_GRAPH = {
    source: 'Atlassian Teamwork Graph',
    status: 'unavailable',
    goals: [],
    deployments: [],
    pullRequests: [],
    warning: 'Teamwork Graph evidence was not returned.',
    truncatedCategories: []
  };

  function badgeAppearanceForStatus(status) {
    if (status === 'available' || status === 'SUCCESSFUL' || status === 'MERGED') return 'success';
    if (status === 'partial') return 'warning';
    if (status === 'FAILED' || status === 'DECLINED') return 'danger';
    return 'default';
  }

  function badgeAppearanceForPriority(priority) {
    if (priority === 'high') return 'danger';
    if (priority === 'medium') return 'warning';
    return 'default';
  }

  function badgeAppearanceForCompleteness(level) {
    if (level === 'moderate') return 'discovery';
    if (level === 'limited') return 'warning';
    return 'danger';
  }

  function createAppController({
    rootElement,
    doc = typeof document !== 'undefined' ? document : null,
    bridge = bridgeMod.createBridgeClient(),
    contextTimeoutMs = DEFAULT_CONTEXT_TIMEOUT_MS,
    resolverTimeoutMs = DEFAULT_RESOLVER_TIMEOUT_MS,
    onDownloadPayload = null
  }) {
    if (!rootElement || !doc) {
      throw new Error('A root DOM element and document are required.');
    }

    const state = {
      productContext: null,
      contextReady: false,
      contextIssueKey: null,
      siteUrl: '',
      issueKey: '',
      incident: null,
      loading: true,
      refreshing: false,
      error: '',
      refreshError: '',
      downloadNote: '',
      copyNote: '',
      timelineFilter: 'all',
      sampleCase: null,
      requestSequence: 0
    };

    function el(tag, options = {}, children = []) {
      const node = doc.createElement(tag);
      if (options.className) node.className = options.className;
      if (options.text !== undefined && options.text !== null) {
        node.textContent = String(options.text);
      }
      if (options.attrs) {
        for (const [key, value] of Object.entries(options.attrs)) {
          if (value !== undefined && value !== null) {
            node.setAttribute(key, String(value));
          }
        }
      }
      if (options.onClick) {
        node.addEventListener('click', options.onClick);
      }
      for (const child of children) {
        if (child) node.appendChild(child);
      }
      return node;
    }

    function badge(text, appearance = 'default') {
      const cls = appearance === 'default' ? 'tb-badge' : `tb-badge tb-badge-${appearance}`;
      return el('span', { className: cls, text });
    }

    function button(label, onClick, { variant = 'default', disabled = false, pressed = null } = {}) {
      const cls = variant === 'primary'
        ? 'tb-btn tb-btn-primary'
        : variant === 'subtle'
          ? 'tb-btn tb-btn-subtle'
          : 'tb-btn';
      return el('button', {
        className: cls,
        text: label,
        attrs: {
          type: 'button',
          ...(disabled ? { disabled: 'disabled' } : {}),
          ...(pressed !== null ? { 'aria-pressed': String(Boolean(pressed)) } : {})
        },
        onClick
      });
    }

    function sourceLink(rawUrl, label, { allowRelativeJiraPath = false } = {}) {
      const safeUrl = helpers.sanitizeUrl(rawUrl, {
        allowRelativeJiraPath,
        siteUrl: state.siteUrl
      });
      if (!safeUrl) {
        return el('p', { className: 'tb-muted', text: `${label} (source URL unavailable)` });
      }
      let routerNavigationFailed = false;
      return el('a', {
        className: 'tb-link',
        text: label,
        attrs: {
          href: safeUrl,
          target: '_blank',
          rel: 'noopener noreferrer'
        },
        onClick: (event) => {
          if (routerNavigationFailed) return;
          if (bridge && typeof bridge.openUrl === 'function' && bridge.isAvailable()) {
            event.preventDefault();
            Promise.resolve(bridge.openUrl(safeUrl)).catch(() => {
              // If host navigation fails, let the next click use the anchor's native behavior.
              routerNavigationFailed = true;
            });
          }
        }
      });
    }

    function renderSampleControls() {
      const children = [];
      if (state.sampleCase) {
        children.push(
          button('Return to live issue', returnToLiveIssue, { variant: 'subtle' }),
          button('Partial Graph sample', () => selectSampleCase('partial'), {
            variant: state.sampleCase === 'partial' ? 'primary' : 'subtle'
          }),
          button('Permission-denied sample', () => selectSampleCase('permission-denied'), {
            variant: state.sampleCase === 'permission-denied' ? 'primary' : 'subtle'
          })
        );
      } else {
        children.push(button('Try sample data', () => selectSampleCase('partial'), { variant: 'subtle' }));
      }
      return el('div', { className: 'tb-toolbar' }, children);
    }

    function triggerReceiptDownload(displayedIncident, displayedIssueKey) {
      const spec = helpers.buildEvidenceReceiptDownload(displayedIncident, displayedIssueKey);
      if (!spec) {
        state.downloadNote = 'Evidence receipt payload is unavailable for download.';
        render();
        return;
      }
      if (typeof onDownloadPayload === 'function') {
        onDownloadPayload(spec);
        state.downloadNote = `Prepared ${spec.fileName}.`;
        render();
        return;
      }
      try {
        if (typeof Blob === 'undefined' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
          state.downloadNote = 'Direct file download is unavailable in this browser view.';
          render();
          return;
        }
        const blob = new Blob([spec.content], { type: spec.fileType });
        const objectUrl = URL.createObjectURL(blob);
        const anchor = doc.createElement('a');
        anchor.setAttribute('href', objectUrl);
        anchor.setAttribute('download', spec.fileName);
        doc.body?.appendChild?.(anchor);
        anchor.click();
        anchor.remove?.();
        setTimeout(() => {
          try {
            URL.revokeObjectURL(objectUrl);
          } catch {
            // ignore cleanup errors
          }
        }, 1000);
        state.downloadNote = `Downloaded ${spec.fileName}. Store this export securely.`;
      } catch {
        state.downloadNote = 'Could not trigger browser download in this view.';
      }
      render();
    }

    function copyTextToClipboard(text, successNote, emptyNote) {
      if (!text) {
        state.copyNote = emptyNote;
        render();
        return;
      }
      const clipboard = typeof navigator !== 'undefined' ? navigator.clipboard : null;
      if (clipboard && typeof clipboard.writeText === 'function') {
        Promise.resolve(clipboard.writeText(text)).then(() => {
          state.copyNote = successNote;
          render();
        }).catch(() => {
          state.copyNote = 'Clipboard write was blocked in this frame; download the JSON export to verify offline.';
          render();
        });
        return;
      }
      state.copyNote = 'Clipboard API unavailable in this frame; select the SHA-256 hash above or download JSON.';
      render();
    }

    function copyReceiptDigest(digest) {
      copyTextToClipboard(digest, 'Copied SHA-256 digest to clipboard.', 'SHA-256 digest is unavailable.');
    }

    function copyIncidentBrief(displayedIncident, displayedIssueKey) {
      const brief = helpers.buildMarkdownIncidentBrief(displayedIncident, displayedIssueKey);
      copyTextToClipboard(brief, 'Copied Markdown incident brief to clipboard.', 'Incident brief is unavailable.');
    }

    function render() {
      rootElement.textContent = '';

      const controls = renderSampleControls();
      rootElement.appendChild(controls);

      if (state.loading && !state.sampleCase && !state.incident) {
        rootElement.appendChild(
          el('section', { className: 'tb-card tb-loading-card', attrs: { role: 'status' } }, [
            el('div', { className: 'tb-spinner', attrs: { 'aria-hidden': 'true' } }),
            el('div', { className: 'tb-stack-xs' }, [
              el('p', { className: 'tb-kicker', text: 'TraceBack Context Engine' }),
              el('p', { text: 'Reading issue and linked evidence from Jira…' })
            ])
          ])
        );
        return;
      }

      if (state.error && !state.sampleCase && !state.incident) {
        const retryKey = helpers.getRetryIssueKey(state.productContext, state.issueKey);
        rootElement.appendChild(
          el('section', { className: 'tb-banner tb-banner-error', attrs: { role: 'alert' } }, [
            el('p', { className: 'tb-kicker', text: 'Investigation error' }),
            el('p', { text: state.error }),
            el('div', { className: 'tb-toolbar' }, [
              button('Retry', () => {
                if (retryKey) {
                  loadIssue(retryKey);
                } else {
                  initialize();
                }
              }, { variant: 'primary' })
            ])
          ])
        );
        return;
      }

      const sampleIncident = state.sampleCase ? sampleMod.buildSamplePresentation(state.sampleCase) : null;
      const displayedIncident = sampleIncident || state.incident;
      const displayedIssueKey = sampleIncident?.key || state.issueKey || displayedIncident?.key || 'Unknown issue';

      if (!displayedIncident) {
        rootElement.appendChild(
          el('section', { className: 'tb-card tb-stack-sm' }, [
            el('p', { text: 'No issue context is available.' }),
            el('div', { className: 'tb-toolbar' }, [
              button('Retry', () => initialize())
            ])
          ])
        );
        return;
      }

      if (state.sampleCase) {
        rootElement.appendChild(
          el('section', { className: 'tb-banner tb-banner-warning', attrs: { role: 'status' } }, [
            el('h2', { className: 'tb-h3', text: 'Sample data' }),
            el('p', { text: displayedIncident.sampleBanner }),
            el('p', { text: displayedIncident.sampleNote }),
            displayedIncident.accessBoundary ? el('p', { className: 'tb-muted', text: displayedIncident.accessBoundary }) : null
          ])
        );
      }

      if (state.refreshError && !state.sampleCase) {
        rootElement.appendChild(
          el('section', { className: 'tb-banner tb-banner-error', attrs: { role: 'alert' } }, [
            el('h2', { className: 'tb-h3', text: 'Refresh failed' }),
            el('p', { text: state.refreshError }),
            el('p', { className: 'tb-muted', text: 'Showing the previously loaded investigation snapshot.' }),
            el('div', { className: 'tb-toolbar' }, [
              button('Retry refresh', () => loadIssue(helpers.getRetryIssueKey(state.productContext, state.issueKey)), {
                disabled: state.refreshing
              })
            ])
          ])
        );
      }

      // 1 & 2. Product header, Jira issue identification, summary, type, status, priority, description
      const headerChildren = [
        el('div', { className: 'tb-inline' }, [
          badge('Jira evidence', 'discovery'),
          el('span', { className: 'tb-kicker', text: displayedIssueKey })
        ]),
        el('h1', { className: 'tb-h1', text: displayedIncident.summary || 'Untitled Jira issue' }),
        el('div', { className: 'tb-inline' }, [
          badge(displayedIncident.status || 'Unknown status'),
          badge(displayedIncident.issueType || 'Issue'),
          badge(`Priority: ${displayedIncident.priority || 'Unset'}`)
        ])
      ];

      const metaItems = [];
      if (displayedIncident.created) metaItems.push(`Created: ${displayedIncident.created}`);
      if (displayedIncident.updated) metaItems.push(`Updated: ${displayedIncident.updated}`);
      if (Array.isArray(displayedIncident.labels) && displayedIncident.labels.length) {
        metaItems.push(`Labels: ${displayedIncident.labels.join(', ')}`);
      }
      if (Array.isArray(displayedIncident.components) && displayedIncident.components.length) {
        metaItems.push(`Components: ${displayedIncident.components.join(', ')}`);
      }
      if (metaItems.length) {
        headerChildren.push(el('p', { className: 'tb-muted', text: metaItems.join(' · ') }));
      }

      headerChildren.push(
        el('div', { className: 'tb-stack-xs' }, [
          el('h2', { className: 'tb-h3', text: 'Issue description' }),
          el('p', { text: displayedIncident.description || 'No description was provided.' })
        ])
      );
      rootElement.appendChild(el('section', { className: 'tb-card tb-stack-sm' }, headerChildren));

      // 3 & 4. Evidence boundary, access limitations, and assessment
      rootElement.appendChild(
        el('section', { className: 'tb-banner tb-banner-info', attrs: { 'aria-label': 'Evidence boundary' } }, [
          el('h2', { className: 'tb-h3', text: 'Evidence boundary' }),
          el('p', { text: displayedIncident.assessment || 'Jira context retrieved. Operational telemetry is not connected, so root cause cannot be verified.' }),
          displayedIncident.accessBoundary ? el('p', { className: 'tb-muted', text: displayedIncident.accessBoundary }) : null,
          el('p', {
            className: 'tb-muted',
            text: displayedIncident.evidenceBoundary || 'Jira links and external delivery records are context only; a relationship does not prove cause.'
          })
        ])
      );

      const graph = displayedIncident.teamworkGraph || EMPTY_GRAPH;
      const evidenceTimeline = displayedIncident.evidenceTimeline || {
        source: 'Jira issue fields, Jira change history and Atlassian Teamwork Graph',
        status: graph.status || 'unavailable',
        events: [],
        eventCount: 0,
        coverage: {},
        boundary: 'This timeline orders source-record timestamps. Temporal proximity, ordering, and Jira relationships do not establish causation.'
      };
      const leads = Array.isArray(displayedIncident.investigationLeads) ? displayedIncident.investigationLeads : [];
      const relatedItems = Array.isArray(displayedIncident.relatedWorkItems) ? displayedIncident.relatedWorkItems : [];
      const pastWork = displayedIncident.relatedPastWork || {};
      const pastItems = Array.isArray(pastWork.items) ? pastWork.items : [];
      const goals = Array.isArray(graph.goals) ? graph.goals : [];
      const deployments = Array.isArray(graph.deployments) ? graph.deployments : [];
      const pullRequests = Array.isArray(graph.pullRequests) ? graph.pullRequests : [];
      const synthesis = displayedIncident.investigationSynthesis || null;
      const contradictionCount = Array.isArray(synthesis?.contradictorySignals)
        ? synthesis.contradictorySignals.length
        : 0;

      const jumpToSection = (sectionId) => {
        const target = typeof doc.getElementById === 'function' ? doc.getElementById(sectionId) : null;
        if (target && typeof target.scrollIntoView === 'function') {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };
      const statCard = (value, label, sectionId) => el('button', {
        className: 'tb-stat-card',
        attrs: { type: 'button', 'aria-label': `Jump to ${label}` },
        onClick: () => jumpToSection(sectionId)
      }, [
        el('span', { className: 'tb-stat-value', text: String(value) }),
        el('span', { className: 'tb-stat-label', text: label })
      ]);

      // Quick overview & section jump navigation
      rootElement.appendChild(
        el('nav', { className: 'tb-card tb-stack-xs', attrs: { 'aria-label': 'Investigation sections' } }, [
          el('p', { className: 'tb-kicker', text: 'Investigation summary' }),
          el('div', { className: 'tb-summary-grid' }, [
            statCard(evidenceTimeline.eventCount ?? evidenceTimeline.events?.length ?? 0, 'Timeline events', 'tb-section-timeline'),
            statCard(leads.length, 'Next checks', 'tb-section-leads'),
            statCard(contradictionCount, 'Contradictions', 'tb-section-synthesis'),
            statCard(deployments.length + pullRequests.length + goals.length, 'Graph records', 'tb-section-graph'),
            statCard(relatedItems.length + pastItems.length, 'Related Jira', 'tb-section-related')
          ])
        ])
      );

      // Investigation synthesis: Facts vs Hypotheses vs Contradictions vs Alternatives vs Unknowns
      if (synthesis) {
        const evidenceCompleteness = synthesis.confidence || {};
        const completenessReasons = Array.isArray(evidenceCompleteness.reasons)
          ? evidenceCompleteness.reasons.filter((reason) => typeof reason === 'string' && reason.trim())
          : [];
        const synthChildren = [
          el('div', { className: 'tb-inline' }, [
            el('h2', { className: 'tb-h2', text: 'Investigation synthesis & evidence completeness' }),
            badge(`Evidence completeness: ${evidenceCompleteness.level || 'low'}`, badgeAppearanceForCompleteness(evidenceCompleteness.level))
          ]),
          el('p', { text: evidenceCompleteness.label || 'Bounded evidence completeness.' }),
          evidenceCompleteness.ceilingReason ? el('p', { className: 'tb-muted', text: evidenceCompleteness.ceilingReason }) : null
        ];
        if (completenessReasons.length > 0) {
          synthChildren.push(el('h3', { className: 'tb-h3', text: 'Why this evidence completeness level?' }));
          const reasonList = el('ul', { className: 'tb-list' });
          for (const reason of completenessReasons) {
            reasonList.appendChild(el('li', { text: reason }));
          }
          synthChildren.push(reasonList);
        }

        const contradictions = Array.isArray(synthesis.contradictorySignals) ? synthesis.contradictorySignals : [];
        synthChildren.push(el('h3', { className: 'tb-h3', text: `Contradictory & conflicting signals (${contradictions.length})` }));
        if (contradictions.length > 0) {
          for (const signal of contradictions) {
            synthChildren.push(
              el('article', { className: 'tb-item-card tb-stack-xs' }, [
                el('div', { className: 'tb-inline' }, [
                  el('strong', { text: signal.title || 'Conflicting signal' }),
                  badge('Tension', 'warning')
                ]),
                el('p', { className: 'tb-muted', text: signal.detail || '' })
              ])
            );
          }
        } else {
          synthChildren.push(
            el('p', {
              className: 'tb-muted',
              text: 'No cross-source contradictions detected in currently visible records. Absence of contradiction does not prove completeness.'
            })
          );
        }

        const facts = Array.isArray(synthesis.verifiedFacts) ? synthesis.verifiedFacts : [];
        synthChildren.push(el('h3', { className: 'tb-h3', text: `Verified observed facts (${facts.length})` }));
        if (facts.length > 0) {
          const factList = el('ul', { className: 'tb-list' });
          for (const fact of facts) {
            factList.appendChild(
              el('li', {
                text: `${fact.statement} [${fact.sourceSystem}${fact.relevantTimestamp ? ` · ${fact.relevantTimestamp}` : ''}]`
              })
            );
          }
          synthChildren.push(factList);
        }

        const relationships = Array.isArray(synthesis.evidenceBackedRelationships)
          ? synthesis.evidenceBackedRelationships
          : [];
        synthChildren.push(el('h3', { className: 'tb-h3', text: `Evidence-backed relationships (${relationships.length})` }));
        if (relationships.length > 0) {
          for (const rel of relationships) {
            synthChildren.push(
              el('article', { className: 'tb-item-card tb-stack-xs' }, [
                el('div', { className: 'tb-inline' }, [
                  el('strong', { text: `${rel.relationship || 'Linked record'}: ${rel.targetSummary || rel.sourceId || 'Unknown'}` }),
                  badge(rel.sourceSystem || rel.sourceType || 'Source')
                ]),
                rel.limitations ? el('p', { className: 'tb-muted', text: rel.limitations }) : null
              ])
            );
          }
        } else {
          synthChildren.push(
            el('p', { className: 'tb-muted', text: 'No cross-issue or Teamwork Graph relationships were returned to the current user.' })
          );
        }

        const alternatives = Array.isArray(synthesis.alternativeExplanations) ? synthesis.alternativeExplanations : [];
        if (alternatives.length > 0) {
          synthChildren.push(el('h3', { className: 'tb-h3', text: `Alternative explanations (${alternatives.length})` }));
          for (const alt of alternatives) {
            synthChildren.push(
              el('article', { className: 'tb-item-card tb-stack-xs' }, [
                el('p', { text: alt.explanation || '' }),
                alt.whatWouldSupport
                  ? el('p', { className: 'tb-muted', text: `What would support this: ${alt.whatWouldSupport}` })
                  : null
              ])
            );
          }
        }

        const unknowns = Array.isArray(synthesis.unknownsAndMissingEvidence) ? synthesis.unknownsAndMissingEvidence : [];
        if (unknowns.length > 0) {
          synthChildren.push(el('h3', { className: 'tb-h3', text: `Unknowns & missing evidence (${unknowns.length})` }));
          const unknownList = el('ul', { className: 'tb-list' });
          for (const item of unknowns) {
            unknownList.appendChild(el('li', { text: item }));
          }
          synthChildren.push(unknownList);
        }

        if (synthesis.provenance?.retrievedAt) {
          synthChildren.push(
            el('p', {
              className: 'tb-muted',
              text: `Provenance: ${synthesis.provenance.executionModel || 'read-only-asUser'} · Retrieved at ${synthesis.provenance.retrievedAt}`
            })
          );
        }

        rootElement.appendChild(
          el('section', {
            className: 'tb-card tb-stack-sm',
            attrs: { id: 'tb-section-synthesis', 'aria-label': 'Investigation synthesis and evidence completeness' }
          }, synthChildren)
        );
      }

      // 5 & 6. Chronological evidence timeline & source coverage
      const sourceCounts = helpers.countTimelineSources(evidenceTimeline);
      const {
        visibleTimelineEvents,
        latestTimelineEvents,
        incidentCreationEvent,
        totalCount
      } = helpers.filterTimelineEvents(evidenceTimeline, state.timelineFilter);
      const fullTotalCount = Number.isFinite(evidenceTimeline?.eventCount)
        ? evidenceTimeline.eventCount
        : (Array.isArray(evidenceTimeline.events) ? evidenceTimeline.events.length : 0);
      const coverage = evidenceTimeline.coverage && typeof evidenceTimeline.coverage === 'object'
        ? evidenceTimeline.coverage
        : {};

      const filterDefs = [
        ['all', `All (${sourceCounts.all})`],
        ['deployment', `Deployments (${sourceCounts.deployment})`],
        ['pullRequest', `Pull requests (${sourceCounts.pullRequest})`],
        ['jiraChangelog', `Jira history (${sourceCounts.jiraChangelog})`],
        ['jiraIssue', `Jira issue (${sourceCounts.jiraIssue})`],
        ['goal', `Goals (${sourceCounts.goal})`]
      ];
      const filterBar = el(
        'div',
        { className: 'tb-filter-bar', attrs: { role: 'group', 'aria-label': 'Filter timeline by source' } },
        filterDefs.map(([key, label]) => button(label, () => {
          state.timelineFilter = key;
          render();
        }, {
          variant: state.timelineFilter === key ? 'primary' : 'subtle',
          pressed: state.timelineFilter === key
        }))
      );

      const timelineChildren = [
        el('div', { className: 'tb-inline' }, [
          el('h2', { className: 'tb-h2', text: `Evidence timeline (${fullTotalCount})` }),
          badge(`Graph: ${evidenceTimeline.status || 'unavailable'}`, badgeAppearanceForStatus(evidenceTimeline.status)),
          badge(`Jira history: ${coverage.jiraChangelog?.status || 'unavailable'}`, badgeAppearanceForStatus(coverage.jiraChangelog?.status))
        ]),
        el('p', {
          className: 'tb-muted',
          text: 'Chronological source-record timestamps relative to Jira issue creation (not necessarily symptom onset). Timing is a clue, not proof of cause.'
        }),
        filterBar
      ];

      if (visibleTimelineEvents.length > 0) {
        const list = el('div', { className: 'tb-timeline' });
        for (const event of visibleTimelineEvents) {
          list.appendChild(
            el('article', { className: 'tb-item-card tb-stack-xs' }, [
              el('div', { className: 'tb-inline' }, [
                el('strong', { text: event.title || 'Timeline event' }),
                badge(event.relativeToIncident || 'relative time unknown')
              ]),
              el('p', {
                className: 'tb-muted',
                text: `${event.timestamp || 'Timestamp unavailable'}${event.timestampField ? ` (${event.timestampField})` : ''} · ${event.sourceLabel || event.sourceType || 'Source'}`
              }),
              event.detail ? el('p', { text: event.detail }) : null,
              event.url ? sourceLink(event.url, 'Open timeline source', { allowRelativeJiraPath: true }) : null
            ])
          );
        }
        timelineChildren.push(list);
      } else {
        timelineChildren.push(el('p', {
          text: state.timelineFilter === 'all'
            ? 'No usable source timestamps were returned. See coverage counts below.'
            : `No timeline events match filter "${state.timelineFilter}". Select "All" to view all events.`
        }));
      }

      if (totalCount > visibleTimelineEvents.length) {
        const omissionText = incidentCreationEvent && !latestTimelineEvents.some((event) => event.id === incidentCreationEvent.id)
          ? `Showing incident creation and the ${Math.max(0, visibleTimelineEvents.length - 1)} most recent other events of ${totalCount}. Earlier events are not displayed in this panel.`
          : `Showing the ${visibleTimelineEvents.length} most recent of ${totalCount} timeline events. Earlier events are not displayed in this panel.`;
        timelineChildren.push(el('p', { className: 'tb-muted', text: omissionText }));
      }

      timelineChildren.push(
        el('p', { className: 'tb-muted', text: `Source coverage: ${helpers.formatCoverageSummary(coverage)}` })
      );
      if (coverage.jiraChangelog?.status === 'partial' && !displayedIncident.changelog?.warning) {
        timelineChildren.push(el('p', { className: 'tb-muted', text: 'Jira change history is partial; some records may be omitted.' }));
      }
      if (coverage.jiraChangelog?.status === 'unavailable' && !displayedIncident.changelog?.warning) {
        timelineChildren.push(el('p', { className: 'tb-muted', text: 'Jira change history could not be loaded. The remaining investigation evidence is still shown.' }));
      }
      if (displayedIncident.changelog?.warning) {
        timelineChildren.push(el('p', { className: 'tb-muted', text: displayedIncident.changelog.warning }));
      }
      if (evidenceTimeline.boundary) {
        timelineChildren.push(el('p', { className: 'tb-muted', text: evidenceTimeline.boundary }));
      }
      rootElement.appendChild(el('section', {
        className: 'tb-card tb-stack-sm',
        attrs: { id: 'tb-section-timeline', 'aria-label': 'Evidence timeline' }
      }, timelineChildren));

      // 14 & 15. Evidence snapshot fingerprint and JSON download
      const receiptChildren = [el('h2', { className: 'tb-h2', text: 'Evidence snapshot fingerprint' })];
      const receipt = displayedIncident.evidenceReceipt;
      if (receipt) {
        receiptChildren.push(
          el('div', { className: 'tb-receipt-box' }, [
            el('div', { className: 'tb-inline' }, [
              badge(`${receipt.algorithm || 'SHA-256'} · v${receipt.schemaVersion ?? 1}`, 'discovery'),
              el('span', { className: 'tb-muted', text: receipt.capturedAt || 'Capture time unavailable' })
            ]),
            el('p', { className: 'tb-mono', text: `Evidence SHA-256: ${receipt.evidenceDigest || 'Unavailable'}` }),
            el('p', { className: 'tb-mono', text: `Receipt metadata SHA-256: ${receipt.metadataDigest || 'Unavailable'}` }),
            el('p', { className: 'tb-muted', text: `Records: ${helpers.formatRecordCounts(receipt.recordCounts)}` }),
            receipt.integrityNote ? el('p', { className: 'tb-muted', text: receipt.integrityNote }) : null
          ])
        );
        if (!state.sampleCase) {
          receiptChildren.push(
            el('p', {
              className: 'tb-muted',
              text: 'Download the normalized evidence snapshot and its receipt to verify the fingerprint offline. The export contains allowlisted Jira and linked-evidence fields visible to your account; store it securely.'
            }),
            el('div', { className: 'tb-toolbar' }, [
              button(`Download ${displayedIssueKey}-traceback-evidence.json`, () => {
                triggerReceiptDownload(displayedIncident, displayedIssueKey);
              }),
              button('Copy SHA-256 digest', () => {
                copyReceiptDigest(receipt.evidenceDigest);
              }, { variant: 'subtle' }),
              button('Copy incident brief (Markdown)', () => {
                copyIncidentBrief(displayedIncident, displayedIssueKey);
              }, { variant: 'subtle' })
            ]),
            state.copyNote ? el('p', { className: 'tb-muted', text: state.copyNote }) : null,
            state.downloadNote ? el('p', { className: 'tb-muted', text: state.downloadNote }) : null
          );
        }
      } else {
        receiptChildren.push(
          el('p', {
            className: 'tb-muted',
            text: state.sampleCase
              ? 'Evidence fingerprint is omitted in local sample mode; live Jira investigations generate a verifiable SHA-256 snapshot receipt.'
              : 'Evidence fingerprint unavailable for this response.'
          })
        );
      }
      rootElement.appendChild(el('section', {
        className: 'tb-card tb-stack-sm',
        attrs: { id: 'tb-section-receipt', 'aria-label': 'Evidence snapshot fingerprint' }
      }, receiptChildren));

      // 12 & 13. Suggested next checks (leads, verification steps, falsifiers)
      const leadsChildren = [
        el('h2', { className: 'tb-h2', text: `Suggested next checks (${leads.length})` }),
        el('p', {
          className: 'tb-muted',
          text: 'Prioritized follow-ups derived from linked record states and timestamps. These are investigation leads, not root-cause findings.'
        })
      ];
      if (leads.length > 0) {
        for (const lead of leads) {
          leadsChildren.push(
            el('article', { className: 'tb-item-card tb-stack-xs' }, [
              el('div', { className: 'tb-inline' }, [
                el('strong', { text: lead.title || 'Investigation lead' }),
                badge(lead.priority || 'low', badgeAppearanceForPriority(lead.priority))
              ]),
              el('p', { className: 'tb-muted', text: lead.sourceLabel || lead.sourceType || '' }),
              el('p', { text: lead.rationale || '' }),
              lead.verificationStep ? el('p', { text: `How to verify: ${lead.verificationStep}` }) : null,
              lead.falsifier ? el('p', { className: 'tb-muted', text: `What would lower relevance: ${lead.falsifier}` }) : null,
              lead.url ? sourceLink(lead.url, 'Open supporting source', { allowRelativeJiraPath: true }) : null
            ])
          );
        }
      } else {
        leadsChildren.push(el('p', { text: 'No specific follow-up checks could be derived from the records currently available.' }));
      }
      rootElement.appendChild(el('section', {
        className: 'tb-card tb-stack-sm',
        attrs: { id: 'tb-section-leads', 'aria-label': 'Suggested next checks' }
      }, leadsChildren));

      // 7. Related Jira work
      const relatedChildren = [
        el('h2', { className: 'tb-h2', text: `Related Jira work (${relatedItems.length})` }),
        el('p', { className: 'tb-muted', text: 'Existing Jira issue links connected to this work item.' })
      ];
      if (relatedItems.length > 0) {
        for (const item of relatedItems) {
          relatedChildren.push(
            el('article', { className: 'tb-item-card tb-stack-xs' }, [
              el('p', { text: item.summary || 'Untitled linked issue' }),
              el('div', { className: 'tb-inline' }, [
                badge(item.key || 'Unknown'),
                badge(item.status || 'Unknown')
              ]),
              el('p', {
                className: 'tb-muted',
                text: `${item.relationship || 'linked'} · ${item.issueType || 'Issue'} · Priority: ${item.priority || 'Unset'}`
              }),
              sourceLink(item.url || (item.key ? `/browse/${item.key}` : ''), 'Open related Jira issue', { allowRelativeJiraPath: true })
            ])
          );
        }
      } else {
        relatedChildren.push(el('p', { text: 'No linked Jira work items were returned.' }));
      }
      rootElement.appendChild(el('section', {
        className: 'tb-card tb-stack-sm',
        attrs: { id: 'tb-section-related', 'aria-label': 'Related Jira work' }
      }, relatedChildren));

      // 8. Related past work
      const pastChildren = [
        el('h2', { className: 'tb-h2', text: `Related past work (${pastItems.length})` }),
        el('p', {
          className: 'tb-muted',
          text: 'Jira-only text and metadata similarity. These are related past issues, not evidence of cause.'
        })
      ];
      if (pastWork.warning) {
        pastChildren.push(el('p', { className: 'tb-muted', text: pastWork.warning }));
      }
      if (pastItems.length > 0) {
        for (const item of pastItems) {
          const overlap = item.factors?.textOverlap || {};
          const matchedTerms = Array.isArray(overlap.matchedTerms) && overlap.matchedTerms.length
            ? overlap.matchedTerms.join(', ')
            : 'none';
          const weightedScore = Number.isFinite(overlap.weightedScore)
            ? overlap.weightedScore.toFixed(3)
            : null;
          const sharedLabels = Array.isArray(item.factors?.sharedLabels) && item.factors.sharedLabels.length
            ? item.factors.sharedLabels.join(', ')
            : 'none';
          const sharedComponents = Array.isArray(item.factors?.sharedComponents) && item.factors.sharedComponents.length
            ? item.factors.sharedComponents.join(', ')
            : 'none';
          pastChildren.push(
            el('article', { className: 'tb-item-card tb-stack-xs' }, [
              el('p', { text: item.summary || 'Untitled issue' }),
              el('div', { className: 'tb-inline' }, [
                badge(item.key || 'Unknown'),
                badge(item.status || 'Unknown')
              ]),
              el('p', {
                className: 'tb-muted',
                text: `Text overlap: ${overlap.count ?? 0}/${overlap.issueTermCount ?? 0} terms (${matchedTerms})`
              }),
              weightedScore !== null
                ? el('p', {
                  className: 'tb-muted',
                  text: `IDF-weighted relative match: ${weightedScore} (not a confidence score)`
                })
                : null,
              el('p', {
                className: 'tb-muted',
                text: `Shared labels: ${sharedLabels} · Shared components: ${sharedComponents}`
              }),
              item.factors?.recency?.description
                ? el('p', { className: 'tb-muted', text: `Recency: ${item.factors.recency.description}` })
                : null,
              sourceLink(item.url || (item.key ? `/browse/${item.key}` : ''), 'Open related past work', { allowRelativeJiraPath: true })
            ])
          );
        }
      } else if (pastWork.status === 'unavailable') {
        pastChildren.push(el('p', { text: "Related past work is unavailable with the current user's Jira access. No conclusion can be drawn about whether matching issues exist." }));
      } else if (pastWork.status === 'partial') {
        pastChildren.push(el('p', { text: 'No matches were found in the results currently available. Coverage is partial, so additional matching issues may be missing.' }));
      } else if (pastWork.status === 'not_searched') {
        pastChildren.push(el('p', { text: 'Related past work was not searched because the issue did not provide enough safe text or project context. This is not a no-match result.' }));
      } else {
        pastChildren.push(el('p', { text: 'No related past work matched the current Jira issue text, labels or components.' }));
      }
      rootElement.appendChild(el('section', { className: 'tb-card tb-stack-sm' }, pastChildren));

      // 9, 10, 11. Teamwork Graph overview + goals + deployments + pull requests
      const evidenceCount = goals.length + deployments.length + pullRequests.length;

      const graphStatusText = graph.warning
        ? graph.warning
        : graph.status === 'empty'
          ? 'The Teamwork Graph query returned no linked records visible to this user. This does not prove that no related evidence exists elsewhere.'
          : graph.status === 'unavailable'
            ? 'Teamwork Graph evidence is currently unavailable. Check app scopes, site configuration, and current-user access.'
            : 'Linked records were returned for this Jira work item.';

      const graphChildren = [
        el('div', { className: 'tb-inline' }, [
          el('h2', { className: 'tb-h2', text: 'Teamwork Graph evidence' }),
          badge(graph.status || 'unavailable', badgeAppearanceForStatus(graph.status))
        ]),
        el('p', { className: 'tb-muted', text: `${graph.source || 'Atlassian Teamwork Graph'} · ${evidenceCount} linked records` }),
        el('p', {
          className: 'tb-muted',
          text: 'The app follows Teamwork Graph cursors and attempts to load up to 125 records per category. If pagination cannot complete within that safety limit, warnings identify where more records may exist.'
        }),
        el('p', { text: graphStatusText }),
        el('hr', { className: 'tb-divider' }),
        el('h3', { className: 'tb-h3', text: `Linked Atlassian goals (${goals.length})` })
      ];

      if (goals.length > 0) {
        for (const goal of goals) {
          graphChildren.push(
            el('article', { className: 'tb-item-card tb-stack-xs' }, [
              el('p', { text: goal.key ? `${goal.key} — ${goal.name}` : (goal.name || 'Untitled goal') }),
              goal.updatedAt ? el('p', { className: 'tb-muted', text: `Updated: ${goal.updatedAt}` }) : null,
              goal.archived ? badge('Archived') : null,
              sourceLink(goal.url, 'Open goal')
            ])
          );
        }
      } else {
        graphChildren.push(el('p', { className: 'tb-muted', text: helpers.getCategoryEmptyStateMessage(graph.status, 'Goal') }));
      }

      graphChildren.push(el('h3', { className: 'tb-h3', text: `Linked deployments (${deployments.length})` }));
      if (deployments.length > 0) {
        for (const deployment of deployments) {
          graphChildren.push(
            el('article', { className: 'tb-item-card tb-stack-xs' }, [
              el('div', { className: 'tb-inline' }, [
                el('strong', { text: deployment.title || 'Deployment' }),
                badge(deployment.state || 'UNKNOWN', badgeAppearanceForStatus(deployment.state))
              ]),
              el('p', {
                className: 'tb-muted',
                text: `${deployment.environment || 'Unknown environment'} · ${deployment.provider || 'Unknown provider'}${deployment.region ? ` · ${deployment.region}` : ''}`
              }),
              deployment.createdAt ? el('p', { className: 'tb-muted', text: `Created: ${deployment.createdAt}` }) : null,
              deployment.updatedAt ? el('p', { className: 'tb-muted', text: `Updated: ${deployment.updatedAt}` }) : null,
              sourceLink(deployment.url, 'Open deployment')
            ])
          );
        }
      } else {
        graphChildren.push(el('p', { className: 'tb-muted', text: helpers.getCategoryEmptyStateMessage(graph.status, 'Deployment') }));
      }

      graphChildren.push(el('h3', { className: 'tb-h3', text: `Related pull requests (${pullRequests.length})` }));
      if (pullRequests.length > 0) {
        for (const pr of pullRequests) {
          graphChildren.push(
            el('article', { className: 'tb-item-card tb-stack-xs' }, [
              el('div', { className: 'tb-inline' }, [
                el('strong', { text: pr.displayId ? `#${pr.displayId} — ${pr.title}` : (pr.title || 'Untitled pull request') }),
                badge(pr.status || 'UNKNOWN', badgeAppearanceForStatus(pr.status))
              ]),
              el('p', {
                className: 'tb-muted',
                text: `${pr.provider || 'Unknown provider'}${pr.createdAt ? ` · Created: ${pr.createdAt}` : ''}${pr.updatedAt ? ` · Updated: ${pr.updatedAt}` : ''}`
              }),
              sourceLink(pr.url, 'Open pull request')
            ])
          );
        }
      } else {
        graphChildren.push(el('p', { className: 'tb-muted', text: helpers.getCategoryEmptyStateMessage(graph.status, 'Pull request') }));
      }

      rootElement.appendChild(el('section', {
        className: 'tb-card tb-stack-sm',
        attrs: { id: 'tb-section-graph', 'aria-label': 'Teamwork Graph evidence' }
      }, graphChildren));

      // 16. Refresh footer
      if (!state.sampleCase) {
        rootElement.appendChild(
          el('div', { className: 'tb-toolbar' }, [
            button(state.refreshing ? 'Refreshing…' : 'Refresh issue and evidence', () => {
              const target = helpers.getRetryIssueKey(state.productContext, state.issueKey);
              if (target) {
                loadIssue(target, { isRefresh: true });
              } else {
                initialize();
              }
            }, { variant: 'subtle', disabled: state.refreshing })
          ])
        );
      } else {
        rootElement.appendChild(
          el('p', { className: 'tb-muted', text: 'Sample mode is isolated from live issue data.' })
        );
      }
    }

    async function loadIssue(key, { isRefresh = false } = {}) {
      if (!key) {
        state.loading = false;
        state.refreshing = false;
        state.error = 'Open this panel from a Jira issue to investigate it.';
        render();
        return;
      }

      const requestId = ++state.requestSequence;
      state.issueKey = key;
      state.downloadNote = '';
      state.copyNote = '';
      state.timelineFilter = 'all';
      if (isRefresh && state.incident) {
        state.refreshing = true;
        state.refreshError = '';
      } else {
        state.loading = true;
        state.error = '';
        state.refreshError = '';
      }
      render();

      let invokeTimerId = null;
      try {
        const result = await Promise.race([
          bridge.invoke('getIssueContext', { issueKey: key }),
          new Promise((_, reject) => {
            invokeTimerId = setTimeout(() => {
              reject(new Error('Timed out waiting for Jira issue investigation.'));
            }, resolverTimeoutMs);
          })
        ]);
        if (requestId !== state.requestSequence) return;
        if (!result || typeof result !== 'object') {
          throw new Error('No issue investigation data was returned by the resolver.');
        }
        state.incident = result;
        state.error = '';
        state.refreshError = '';
      } catch (err) {
        if (requestId !== state.requestSequence) return;
        const message = helpers.classifyError(err, 'Unable to load Jira issue context.');
        if (isRefresh && state.incident) {
          state.refreshError = message;
        } else {
          state.error = message;
        }
      } finally {
        if (invokeTimerId !== null) clearTimeout(invokeTimerId);
        if (requestId === state.requestSequence) {
          state.loading = false;
          state.refreshing = false;
          render();
        }
      }
    }

    function selectSampleCase(mode) {
      state.requestSequence += 1;
      state.sampleCase = mode;
      state.error = '';
      state.refreshError = '';
      state.downloadNote = '';
      state.copyNote = '';
      state.timelineFilter = 'all';
      state.loading = false;
      state.refreshing = false;
      render();
    }

    function returnToLiveIssue() {
      state.sampleCase = null;
      state.downloadNote = '';
      if (state.contextIssueKey) {
        loadIssue(state.contextIssueKey);
      } else {
        state.error = 'Open this panel from a Jira issue to investigate it.';
        state.loading = false;
        render();
      }
    }

    async function initialize() {
      const initRequestId = ++state.requestSequence;
      state.loading = true;
      state.error = '';
      state.refreshError = '';
      render();

      let timerId = null;
      try {
        bridge.enableTheme?.();
        const context = await Promise.race([
          bridge.getContext(),
          new Promise((_, reject) => {
            timerId = setTimeout(() => {
              reject(new Error('Timed out waiting for Jira host context.'));
            }, contextTimeoutMs);
          })
        ]);
        if (timerId !== null) clearTimeout(timerId);
        if (initRequestId !== state.requestSequence) return;

        state.productContext = context || null;
        state.contextReady = Boolean(context);
        state.siteUrl = helpers.getSiteBaseUrl(context);
        state.contextIssueKey = helpers.getIssueKeyFromProductContext(context);

        if (!state.contextIssueKey) {
          state.loading = false;
          state.error = 'Open this panel from a Jira issue to investigate it.';
          render();
          return;
        }
        await loadIssue(state.contextIssueKey);
      } catch (err) {
        if (timerId !== null) clearTimeout(timerId);
        if (initRequestId !== state.requestSequence) return;
        state.loading = false;
        state.error = helpers.classifyError(err, 'Unable to read Jira host context.');
        render();
      }
    }

    return {
      state,
      initialize,
      loadIssue,
      selectSampleCase,
      returnToLiveIssue,
      render
    };
  }

  if (typeof document !== 'undefined' && typeof window !== 'undefined') {
    const start = () => {
      const rootElement = document.getElementById('app');
      if (!rootElement) return;
      const controller = createAppController({ rootElement });
      controller.initialize();
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', start);
    } else {
      start();
    }
  }

module.exports = {
  createAppController
};
