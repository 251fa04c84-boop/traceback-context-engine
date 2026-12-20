'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { buildCustomUi } = require('../tools/build-custom-ui');

const bridgeMod = require('../src/frontend-custom/bridge');
const helpers = require('../src/frontend-custom/view-helpers');
const sampleMod = require('../src/frontend-custom/sample-data');
const { createAppController } = require('../src/frontend-custom/app');

const { SAMPLE_BANNER, buildSampleInputs } = require('../src/domain/sample-incident-fixture');
const { buildEvidenceTimeline } = require('../src/domain/evidence-timeline');
const { buildInvestigationLeads } = require('../src/domain/investigation');
const { buildInvestigationResult } = require('../src/domain/investigation-result');
const { verifyEvidenceReceipt } = require('../src/domain/evidence-receipt');

const root = path.join(__dirname, '..');

function createDomShim() {
  class FakeElement {
    constructor(tagName) {
      this.tagName = String(tagName).toUpperCase();
      this.className = '';
      this.attributes = {};
      this.children = [];
      this.listeners = {};
      this._textContent = '';
    }

    get textContent() {
      if (this.children.length === 0) return this._textContent;
      return this._textContent + this.children.map((child) => child.textContent).join('');
    }

    set textContent(value) {
      this._textContent = value == null ? '' : String(value);
      if (this._textContent === '') {
        this.children = [];
      }
    }

    setAttribute(name, value) {
      this.attributes[name] = String(value);
    }

    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this.attributes, name)
        ? this.attributes[name]
        : null;
    }

    appendChild(child) {
      if (child) this.children.push(child);
      return child;
    }

    addEventListener(type, handler) {
      if (!this.listeners[type]) this.listeners[type] = [];
      this.listeners[type].push(handler);
    }

    click() {
      let defaultPrevented = false;
      const event = {
        preventDefault() {
          defaultPrevented = true;
        }
      };
      for (const handler of this.listeners.click || []) {
        handler(event);
      }
      return defaultPrevented;
    }

    remove() {}
  }

  function walk(node, predicate, out = []) {
    if (predicate(node)) out.push(node);
    for (const child of node.children || []) {
      walk(child, predicate, out);
    }
    return out;
  }

  const body = new FakeElement('body');
  const doc = {
    body,
    createElement(tag) {
      return new FakeElement(tag);
    }
  };
  const rootElement = new FakeElement('main');
  return { doc, rootElement, walk };
}

function makeIssueResult(overrides = {}) {
  const issue = {
    key: 'OPS-42',
    summary: 'Checkout latency spike',
    description: 'Elevated p99 latency on checkout service.',
    issueType: 'Incident',
    status: 'In Progress',
    priority: 'High',
    created: '2026-12-01T10:00:00.000Z',
    updated: '2026-12-01T10:30:00.000Z',
    projectKey: 'OPS',
    labels: ['checkout'],
    components: ['payments'],
    relatedWorkItems: [
      {
        key: 'OPS-40',
        summary: 'Upstream retry backlog',
        status: 'Open',
        issueType: 'Task',
        priority: 'Medium',
        relationship: 'blocks',
        url: '/browse/OPS-40'
      }
    ],
    ...(overrides.issue || {})
  };
  const teamworkGraph = overrides.teamworkGraph || {
    source: 'Atlassian Teamwork Graph',
    status: 'available',
    goals: [
      {
        id: 'goal-1',
        key: 'GOAL-1',
        name: 'Checkout availability',
        url: 'https://example.test/goals/1',
        updatedAt: '2026-12-01T08:00:00.000Z',
        archived: false
      }
    ],
    deployments: [
      {
        id: 'dep-1',
        title: 'Checkout deploy #99',
        state: 'FAILED',
        environment: 'Production',
        environmentType: 'PRODUCTION',
        provider: 'Deployer',
        url: 'https://example.test/deployments/99',
        region: 'us-east-1',
        createdAt: '2026-12-01T09:30:00.000Z',
        updatedAt: '2026-12-01T09:40:00.000Z'
      }
    ],
    pullRequests: [
      {
        id: 'pr-1',
        title: 'Tune checkout connection pool',
        displayId: '184',
        status: 'MERGED',
        provider: 'GitProvider',
        url: 'https://example.test/pull/184',
        createdAt: '2026-12-01T09:00:00.000Z',
        updatedAt: '2026-12-01T09:15:00.000Z'
      }
    ],
    warning: '',
    truncatedCategories: []
  };
  const changelog = overrides.changelog || {
    status: 'available',
    histories: [
      {
        id: 'hist-1',
        created: '2026-12-01T10:15:00.000Z',
        items: [{ field: 'status', from: 'Open', to: 'In Progress' }]
      }
    ],
    total: 1,
    truncated: false
  };
  const relatedPastWork = overrides.relatedPastWork || {
    source: 'Jira related past work',
    status: 'available',
    items: [
      {
        key: 'OPS-12',
        summary: 'Earlier checkout timeout',
        status: 'Done',
        url: '/browse/OPS-12',
        factors: {
          textOverlap: {
            count: 2,
            issueTermCount: 4,
            matchedTerms: ['checkout', 'latency'],
            weightedScore: 0.57231,
            weighting: 'inverse-document-frequency',
            scoreMeaning: 'Relative ranking signal only; not a probability or confidence estimate.'
          },
          sharedLabels: ['checkout'],
          sharedComponents: ['payments'],
          recency: { description: '14d before issue creation' }
        }
      }
    ],
    total: 1,
    truncated: false,
    warning: ''
  };
  return buildInvestigationResult({
    issue,
    teamworkGraph,
    changelog,
    relatedPastWork,
    capturedAt: '2026-12-01T11:00:00.000Z'
  });
}

test('Custom UI sources use official @forge/bridge, reject undocumented bridge globals, and reference bundled assets', () => {
  const html = fs.readFileSync(path.join(root, 'src/frontend-custom/index.html'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'src/frontend-custom/styles.css'), 'utf8');
  const bridgeSrc = fs.readFileSync(path.join(root, 'src/frontend-custom/bridge.js'), 'utf8');
  const helpersSrc = fs.readFileSync(path.join(root, 'src/frontend-custom/view-helpers.js'), 'utf8');
  const sampleSrc = fs.readFileSync(path.join(root, 'src/frontend-custom/sample-data.js'), 'utf8');
  const appSrc = fs.readFileSync(path.join(root, 'src/frontend-custom/app.js'), 'utf8');
  const manifest = fs.readFileSync(path.join(root, 'manifest.yml'), 'utf8');
  const gitignore = fs.readFileSync(path.join(root, '.gitignore'), 'utf8');

  assert.match(html, /href="\.\/styles\.css"/);
  assert.match(html, /src="\.\/app\.bundle\.js"/);
  assert.doesNotMatch(html, /src="\.\/bridge\.js"/);
  assert.doesNotMatch(html, /src="\.\/view-helpers\.js"/);
  assert.doesNotMatch(html, /src="\.\/sample-data\.js"/);
  assert.doesNotMatch(html, /src="\.\/app\.js"/);
  assert.doesNotMatch(html, /<style\b/i);
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/i);
  assert.ok(css.length > 500);

  assert.match(bridgeSrc, /require\(['"]@forge\/bridge['"]\)/);
  assert.match(appSrc, /bridge\.invoke\(['"]getIssueContext['"],\s*\{\s*issueKey:\s*key\s*\}\)/);
  assert.match(manifest, /- key: traceback-custom-ui\s+path: dist\/frontend-custom/);
  assert.match(gitignore, /^dist\/$/m);

  for (const fileSrc of [bridgeSrc, helpersSrc, sampleSrc, appSrc]) {
    assert.doesNotMatch(fileSrc, /__bridge|callBridge|bridgeGlobal/);
    assert.doesNotMatch(fileSrc, /\.innerHTML\b|\bouterHTML\b|\binsertAdjacentHTML\b|\bdocument\.write\b/);
    assert.doesNotMatch(fileSrc, /\blocalStorage\b|\bsessionStorage\b/);
  }
});

test('installed @forge/bridge matches the declared lockfile version and Custom UI bridge delegates strictly to official SDK APIs', async () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const lock = JSON.parse(fs.readFileSync(path.join(root, 'package-lock.json'), 'utf8'));
  const installed = JSON.parse(fs.readFileSync(path.join(root, 'node_modules/@forge/bridge/package.json'), 'utf8'));
  const declaredRange = pkg.dependencies?.['@forge/bridge'] || pkg.devDependencies?.['@forge/bridge'];
  const lockedVersion = lock.packages['node_modules/@forge/bridge'].version;
  assert.ok(declaredRange, 'package.json must declare @forge/bridge');
  assert.equal(declaredRange, `^${lockedVersion}`);
  assert.equal(installed.version, lockedVersion);
  assert.match(pkg.scripts['build:custom-ui'], /tools\/build-custom-ui\.js/);
  assert.match(pkg.scripts['lint:frontend'], /npm run build:custom-ui/);

  const calls = [];
  const fakeSdk = {
    view: {
      async getContext() {
        calls.push({ api: 'view.getContext' });
        return { extension: { issue: { key: 'OPS-42' } } };
      },
      theme: {
        async enable() {
          calls.push({ api: 'view.theme.enable' });
        }
      }
    },
    async invoke(functionKey, payload) {
      calls.push({ api: 'invoke', functionKey, payload });
      return { ok: true };
    },
    router: {
      async open(url) {
        calls.push({ api: 'router.open', url });
      }
    }
  };
  const client = bridgeMod.createBridgeClient({ forgeBridge: fakeSdk });
  assert.equal(client.isAvailable(), true);
  assert.equal(await client.enableTheme(), true);
  assert.deepEqual(await client.getContext(), { extension: { issue: { key: 'OPS-42' } } });
  assert.deepEqual(await client.invoke('getIssueContext', { issueKey: 'OPS-42' }), { ok: true });
  await client.openUrl('https://example.test/deployments/1');
  assert.deepEqual(calls, [
    { api: 'view.theme.enable' },
    { api: 'view.getContext' },
    { api: 'invoke', functionKey: 'getIssueContext', payload: { issueKey: 'OPS-42' } },
    { api: 'router.open', url: 'https://example.test/deployments/1' }
  ]);
});

test('bundled dist/frontend-custom assets execute official @forge/bridge invoke("getIssueContext") end-to-end', async () => {
  const buildInfo = buildCustomUi({ rootDir: root });
  const builtHtml = fs.readFileSync(path.join(buildInfo.outDir, 'index.html'), 'utf8');
  const builtBundle = fs.readFileSync(path.join(buildInfo.outDir, 'app.bundle.js'), 'utf8');
  const builtCss = fs.readFileSync(path.join(buildInfo.outDir, 'styles.css'), 'utf8');

  assert.ok(builtCss.length > 500);
  const refs = [
    ...[...builtHtml.matchAll(/href="\.\/([^"]+)"/g)].map((m) => m[1]),
    ...[...builtHtml.matchAll(/src="\.\/([^"]+)"/g)].map((m) => m[1])
  ];
  assert.deepEqual(refs.sort(), ['app.bundle.js', 'styles.css']);
  for (const asset of refs) {
    assert.ok(fs.existsSync(path.join(buildInfo.outDir, asset)), `built asset missing: ${asset}`);
  }
  assert.match(builtBundle, /Unable to establish a connection with the Custom UI bridge/);
  assert.match(builtBundle, /getIssueContext/);

  const hostCalls = [];
  const { doc, rootElement, walk } = createDomShim();
  const docWithReady = {
    ...doc,
    readyState: 'complete',
    getElementById(id) {
      return id === 'app' ? rootElement : null;
    },
    addEventListener() {}
  };
  const livePayload = makeIssueResult();
  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    Promise,
    URL,
    Blob,
    document: docWithReady,
    window: {},
    self: null,
    __bridge: {
      callBridge(cmd, data) {
        hostCalls.push({ cmd, data });
        if (cmd === 'enableTheming') return Promise.resolve();
        if (cmd === 'getContext') {
          return Promise.resolve({
            siteUrl: 'https://example.atlassian.net',
            extension: { issue: { key: 'OPS-42' } }
          });
        }
        if (cmd === 'invoke') {
          return Promise.resolve(livePayload);
        }
        if (cmd === 'navigate') {
          return Promise.resolve();
        }
        return Promise.resolve();
      }
    }
  };
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  sandbox.window = sandbox;

  vm.runInNewContext(builtBundle, sandbox, { filename: 'dist/frontend-custom/app.bundle.js' });
  await new Promise((resolve) => setTimeout(resolve, 25));

  assert.equal(hostCalls[0].cmd, 'enableTheming');
  assert.equal(hostCalls[1].cmd, 'getContext');
  assert.equal(hostCalls[2].cmd, 'invoke');
  assert.equal(hostCalls[2].data.functionKey, 'getIssueContext');
  assert.deepEqual(JSON.parse(JSON.stringify(hostCalls[2].data.payload)), { issueKey: 'OPS-42' });
  assert.match(rootElement.textContent, /OPS-42/);
  assert.match(rootElement.textContent, /Checkout latency spike/);
  assert.match(rootElement.textContent, /Checkout deploy #99/);

  const links = walk(rootElement, (n) => n.tagName === 'A');
  assert.ok(links.length >= 1);
  links[0].click();
  await new Promise((resolve) => setTimeout(resolve, 10));
  const navCall = hostCalls.find((c) => c.cmd === 'navigate');
  assert.ok(navCall);
  assert.equal(navCall.data.type, 'new-tab');
  assert.ok(navCall.data.url.startsWith('https://'));

  // Without an Atlassian host bridge, the bundled @forge/bridge error is caught and rendered safely
  const { doc: errDoc, rootElement: errRoot } = createDomShim();
  const offlineSandbox = {
    console,
    setTimeout,
    clearTimeout,
    Promise,
    URL,
    Blob,
    document: {
      ...errDoc,
      readyState: 'complete',
      getElementById(id) {
        return id === 'app' ? errRoot : null;
      },
      addEventListener() {}
    },
    window: {},
    self: null
  };
  offlineSandbox.globalThis = offlineSandbox;
  offlineSandbox.self = offlineSandbox;
  offlineSandbox.window = offlineSandbox;
  vm.runInNewContext(builtBundle, offlineSandbox, { filename: 'dist/frontend-custom/app.bundle.js' });
  await new Promise((resolve) => setTimeout(resolve, 25));
  assert.match(errRoot.textContent, /Forge Custom UI bridge is unavailable in this browser context/i);
});

test('escapeHtml neutralizes HTML, script tags, quotes and slashes', () => {
  const payload = '<img src=x onerror="alert(\'xss\')">&/';
  assert.equal(
    helpers.escapeHtml(payload),
    '&lt;img src=x onerror=&quot;alert(&#39;xss&#39;)&quot;&gt;&amp;&#x2F;'
  );
  assert.equal(helpers.escapeHtml(null), '');
});

test('sanitizeUrl rejects dangerous schemes, protocol-relative URLs, http, and credentials while allowing safe https and Jira browse paths', () => {
  const rejected = [
    '',
    '   ',
    null,
    'javascript:alert(1)',
    'JAVASCRIPT:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'vbscript:msgbox(1)',
    'http://example.test/insecure',
    '//evil.example/path',
    'https://user:secret@example.test/private',
    '/browse/invalid-key',
    '/browse/OPS-0',
    '/admin/settings',
    'https://example.test/\u0007control'
  ];
  for (const url of rejected) {
    assert.equal(helpers.sanitizeUrl(url, { allowRelativeJiraPath: true }), '', `must reject ${String(url)}`);
  }

  assert.equal(helpers.sanitizeUrl('https://example.test/deployments/1'), 'https://example.test/deployments/1');
  assert.equal(helpers.sanitizeUrl('/browse/OPS-42', { allowRelativeJiraPath: true }), '/browse/OPS-42');
  assert.equal(
    helpers.sanitizeUrl('/browse/OPS-42', { allowRelativeJiraPath: true, siteUrl: 'https://tenant.atlassian.net/jira' }),
    'https://tenant.atlassian.net/browse/OPS-42'
  );
  assert.equal(helpers.sanitizeUrl('/browse/OPS-42', { allowRelativeJiraPath: false }), '');
});

test('Custom UI sample-data matches domain sample fixtures, timeline and leads for every mode', () => {
  for (const mode of ['partial', 'permission-denied']) {
    const inputs = buildSampleInputs(mode);
    const issue = { ...inputs.issue, changelog: inputs.changelog };
    const expectedTimeline = buildEvidenceTimeline({
      issue,
      relatedWorkItems: issue.relatedWorkItems,
      teamworkGraph: inputs.teamworkGraph
    });
    const expectedLeads = buildInvestigationLeads({
      issue,
      relatedWorkItems: issue.relatedWorkItems,
      teamworkGraph: inputs.teamworkGraph
    });
    const actual = sampleMod.buildSamplePresentation(mode);

    assert.equal(actual.sampleBanner, SAMPLE_BANNER);
    assert.equal(actual.isSample, true);
    assert.equal(actual.sampleCase, mode);
    assert.deepEqual(actual.teamworkGraph, inputs.teamworkGraph);
    assert.deepEqual(actual.relatedWorkItems, issue.relatedWorkItems);
    assert.deepEqual(actual.changelog, inputs.changelog);
    assert.deepEqual(actual.evidenceTimeline, expectedTimeline);
    assert.deepEqual(actual.investigationLeads, expectedLeads);
  }
  assert.throws(() => sampleMod.buildSamplePresentation('invalid'), /Unknown TraceBack sample case/);
});

test('UI transitions: initial loading, live success, receipt download, and safe link rendering', async () => {
  const { doc, rootElement, walk } = createDomShim();
  const downloaded = [];
  const navigated = [];
  let resolveInvoke;
  const bridge = {
    isAvailable: () => true,
    enableTheme: async () => true,
    getContext: async () => ({ siteUrl: 'https://sample-site.atlassian.net', extension: { issue: { key: 'OPS-42' } } }),
    invoke: () => new Promise((resolve) => { resolveInvoke = resolve; }),
    openUrl: async (url) => { navigated.push(url); }
  };

  const controller = createAppController({
    rootElement,
    doc,
    bridge,
    onDownloadPayload: (spec) => downloaded.push(spec)
  });

  const initPromise = controller.initialize();
  await new Promise((r) => setTimeout(r, 0));
  assert.match(rootElement.textContent, /Reading issue and linked evidence from Jira/);

  const payload = makeIssueResult();
  resolveInvoke(payload);
  await initPromise;

  const text = rootElement.textContent;
  assert.match(text, /OPS-42/);
  assert.match(text, /Checkout latency spike/);
  assert.match(text, /Evidence boundary/);
  assert.match(text, /not proof of cause|not proof of causation/i);
  assert.match(text, /Evidence timeline/);
  assert.match(text, /Evidence snapshot fingerprint/);
  assert.match(text, new RegExp(payload.evidenceReceipt.evidenceDigest));
  assert.match(text, /Suggested next checks/);
  assert.match(text, /How to verify:/);
  assert.match(text, /What would lower relevance:/);
  assert.match(text, /Related Jira work \(1\)/);
  assert.match(text, /Related past work \(1\)/);
  assert.match(text, /IDF-weighted relative match: 0\.572 \(not a confidence score\)/);
  assert.match(text, /Linked Atlassian goals \(1\)/);
  assert.match(text, /Linked deployments \(1\)/);
  assert.match(text, /Related pull requests \(1\)/);

  const buttons = walk(rootElement, (n) => n.tagName === 'BUTTON');
  const downloadBtn = buttons.find((b) => b.textContent.includes('Download OPS-42-traceback-evidence.json'));
  assert.ok(downloadBtn);
  downloadBtn.click();
  assert.equal(downloaded.length, 1);
  assert.equal(downloaded[0].fileName, 'OPS-42-traceback-evidence.json');
  // Keep the export canonical: the issue key belongs inside the snapshot, not at the top level.
  const exported = JSON.parse(downloaded[0].content);
  assert.deepEqual(Object.keys(exported).sort(), ['evidenceReceipt', 'evidenceSnapshot', 'schemaVersion']);
  assert.equal(exported.schemaVersion, 1);
  assert.equal(exported.evidenceSnapshot.issue.key, 'OPS-42');
  assert.equal(exported.evidenceReceipt.issueKey, 'OPS-42');
  assert.equal(Object.hasOwn(exported, 'key'), false);

  const links = walk(rootElement, (n) => n.tagName === 'A');
  assert.ok(links.length >= 4);
  for (const link of links) {
    assert.ok(link.getAttribute('href').startsWith('https://'));
  }
  links[0].click();
  assert.equal(navigated.length, 1);
});

test('UI transitions: missing key, no data, Jira access denied, Teamwork Graph unavailable, bridge failure, timeout, and refresh failure', async () => {
  // 1. Missing issue key
  {
    const { doc, rootElement } = createDomShim();
    const c = createAppController({
      rootElement,
      doc,
      bridge: { isAvailable: () => true, getContext: async () => ({ extension: {} }), invoke: async () => {} }
    });
    await c.initialize();
    assert.equal(c.state.loading, false);
    assert.match(rootElement.textContent, /Open this panel from a Jira issue to investigate it/);
  }

  // 2. Resolver returns null / no data
  {
    const { doc, rootElement } = createDomShim();
    const c = createAppController({
      rootElement,
      doc,
      bridge: {
        isAvailable: () => true,
        getContext: async () => ({ extension: { issue: { key: 'OPS-42' } } }),
        invoke: async () => null
      }
    });
    await c.initialize();
    assert.equal(c.state.loading, false);
    assert.match(rootElement.textContent, /No issue investigation data was returned/);
  }

  // 3. Jira access denied (404/403)
  {
    const { doc, rootElement } = createDomShim();
    const c = createAppController({
      rootElement,
      doc,
      bridge: {
        isAvailable: () => true,
        getContext: async () => ({ extension: { issue: { key: 'OPS-42' } } }),
        invoke: async () => { throw new Error('Issue not found or you do not have permission to view it.'); }
      }
    });
    await c.initialize();
    assert.equal(c.state.loading, false);
    assert.match(rootElement.textContent, /could not be accessed with your current permissions/i);
  }

  // 4. Bridge invocation failure & context timeout
  {
    const { doc, rootElement } = createDomShim();
    const c = createAppController({
      rootElement,
      doc,
      contextTimeoutMs: 25,
      bridge: {
        isAvailable: () => false,
        getContext: () => new Promise(() => {}),
        invoke: async () => {}
      }
    });
    await c.initialize();
    assert.equal(c.state.loading, false);
    assert.match(rootElement.textContent, /timed out/i);
  }

  // 5. Teamwork Graph unavailable + partial evidence + refresh failure preserving loaded snapshot
  {
    const { doc, rootElement, walk } = createDomShim();
    let callCount = 0;
    const partialResult = makeIssueResult({
      teamworkGraph: {
        source: 'Atlassian Teamwork Graph',
        status: 'unavailable',
        goals: [],
        deployments: [],
        pullRequests: [],
        warning: 'Teamwork Graph scopes or access are unavailable.',
        truncatedCategories: []
      },
      changelog: {
        status: 'partial',
        histories: [],
        total: 4,
        truncated: true,
        warning: 'Older Jira history was omitted.'
      },
      relatedPastWork: {
        source: 'Jira related past work',
        status: 'unavailable',
        items: [],
        total: 0,
        truncated: false
      }
    });

    const c = createAppController({
      rootElement,
      doc,
      bridge: {
        isAvailable: () => true,
        getContext: async () => ({ extension: { issue: { key: 'OPS-42' } } }),
        invoke: async () => {
          callCount += 1;
          if (callCount === 1) return partialResult;
          throw new Error('Jira request timed out');
        }
      }
    });

    await c.initialize();
    assert.match(rootElement.textContent, /Teamwork Graph scopes or access are unavailable/);
    assert.match(rootElement.textContent, /Older Jira history was omitted/);
    assert.match(rootElement.textContent, /Related past work is unavailable with the current user's Jira access/);

    const refreshBtn = walk(rootElement, (n) => n.tagName === 'BUTTON').find((b) => b.textContent === 'Refresh issue and evidence');
    assert.ok(refreshBtn);
    refreshBtn.click();
    await new Promise((r) => setTimeout(r, 10));

    assert.equal(c.state.loading, false);
    assert.equal(c.state.refreshing, false);
    assert.match(rootElement.textContent, /Refresh failed/);
    assert.match(rootElement.textContent, /Showing the previously loaded investigation snapshot/);
    assert.match(rootElement.textContent, /Checkout latency spike/);
  }
});

test('UI renders empty timeline, missing timestamps, truncated timeline (>30), no related work, no leads, and neutralizes XSS', async () => {
  const { doc, rootElement, walk } = createDomShim();
  const events = Array.from({ length: 35 }, (_, idx) => ({
    id: `evt-${idx}`,
    sourceType: idx === 0 ? 'jiraIssue' : 'jiraChangelog',
    sourceId: idx === 0 ? 'OPS-99' : `h-${idx}`,
    sourceLabel: 'OPS-99',
    eventType: idx === 0 ? 'created' : 'changed',
    title: idx === 0 ? 'Incident issue created' : `Change ${idx}`,
    detail: 'status changed',
    timestamp: new Date(Date.UTC(2026, 11, 1, 10, idx, 0)).toISOString(),
    timestampField: 'created',
    relativeToIncident: idx === 0 ? 'at issue creation' : `${idx}m after issue creation`,
    url: idx === 0 ? 'https://example.test/evidence/1' : 'javascript:alert(1)'
  }));

  const customResult = {
    key: 'OPS-99',
    summary: '<script>alert("xss")</script> Outage',
    description: '<img src=x onerror=alert(1)>',
    issueType: 'Incident',
    status: 'Open',
    priority: 'High',
    assessment: 'Assessment',
    accessBoundary: 'Access boundary',
    evidenceBoundary: 'Evidence boundary: not proof of causation.',
    relatedWorkItems: [],
    relatedPastWork: { status: 'not_searched', items: [] },
    teamworkGraph: { status: 'empty', goals: [], deployments: [], pullRequests: [] },
    evidenceTimeline: {
      status: 'empty',
      incidentTimestamp: events[0].timestamp,
      eventCount: 35,
      events,
      coverage: {
        jiraIssue: { status: 'available', records: 1, timestampedEvents: 1, untimedRecords: 0 },
        deployments: { status: 'empty', records: 2, timestampedRecords: 0, untimedRecords: 2, truncated: false }
      },
      boundary: 'Timing does not establish causation.'
    },
    investigationLeads: [],
    evidenceReceipt: null
  };

  let invokeCalled = false;
  const c = createAppController({
    rootElement,
    doc,
    bridge: {
      isAvailable: () => true,
      getContext: async () => ({ extension: { issue: { key: 'OPS-99' } } }),
      invoke: async () => {
        invokeCalled = true;
        return customResult;
      },
      openUrl: async () => { throw new Error('Forge router unavailable'); }
    }
  });
  await c.initialize();

  const text = rootElement.textContent;
  assert.match(text, /Showing incident creation and the 29 most recent other events of 35/);
  assert.match(text, /2 untimed/);
  assert.match(text, /No linked Jira work items were returned/);
  assert.match(text, /Related past work was not searched/);
  assert.match(text, /No specific follow-up checks could be derived/);
  assert.match(text, /\(source URL unavailable\)/);

  // Untrusted script/img tags must remain text, never parsed into child SCRIPT/IMG nodes or javascript: links
  assert.equal(walk(rootElement, (n) => n.tagName === 'SCRIPT' || n.tagName === 'IMG').length, 0);
  const links = walk(rootElement, (n) => n.tagName === 'A');
  for (const link of links) {
    assert.doesNotMatch(link.getAttribute('href'), /^javascript:/i);
  }
  const externalLink = links.find((link) => link.getAttribute('href') === 'https://example.test/evidence/1');
  assert.ok(externalLink);
  assert.equal(externalLink.getAttribute('target'), '_blank');
  assert.equal(externalLink.getAttribute('rel'), 'noopener noreferrer');
  assert.equal(externalLink.click(), true, 'first click is handled by Forge router');
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(externalLink.click(), false, 'after router failure, later clicks retain native anchor behavior');

  // Switching to sample mode never calls invoke and hides receipt download.
  // Reset after initial live issue load so this assertion covers only the sample-mode transition.
  invokeCalled = false;
  c.state.incident = null;
  const sampleBtn = walk(rootElement, (n) => n.tagName === 'BUTTON').find((b) => b.textContent === 'Try sample data');
  assert.ok(sampleBtn);
  sampleBtn.click();
  assert.equal(invokeCalled, false);
  assert.match(rootElement.textContent, /SAMPLE, not your site’s data/);
  assert.doesNotMatch(rootElement.textContent, /Download .*traceback-evidence\.json/);
});


test('resolver timeout exits loading state and allows retry to recover', async () => {
  const { doc, rootElement, walk } = createDomShim();
  let invokeCount = 0;
  const c = createAppController({
    rootElement,
    doc,
    resolverTimeoutMs: 5,
    bridge: {
      isAvailable: () => true,
      getContext: async () => ({ extension: { issue: { key: 'OPS-42' } } }),
      invoke: async () => {
        invokeCount += 1;
        if (invokeCount === 1) return new Promise(() => {});
        return makeIssueResult();
      }
    }
  });

  await c.initialize();
  assert.equal(invokeCount, 1);
  assert.equal(c.state.loading, false);
  assert.match(rootElement.textContent, /investigation request timed out/i);

  const retryButton = walk(rootElement, (node) => node.tagName === 'BUTTON')
    .find((node) => /retry/i.test(node.textContent));
  assert.ok(retryButton, 'a retry action is available after the timeout');
  retryButton.click();
  await new Promise((resolve) => setTimeout(resolve, 15));

  assert.equal(invokeCount, 2);
  assert.equal(c.state.loading, false);
  assert.match(rootElement.textContent, /Checkout latency spike/);
});
function deferredResult() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

test('UI request sequencing: delayed resolver responses never overwrite the newest issue result', async () => {
  const { doc, rootElement } = createDomShim();
  const pending = new Map();
  const bridge = {
    isAvailable: () => true,
    enableTheme: async () => true,
    getContext: async () => ({ extension: { issue: { key: 'OPS-42' } } }),
    invoke: (_functionKey, { issueKey }) => {
      const request = deferredResult();
      pending.set(issueKey, request);
      return request.promise;
    }
  };
  const controller = createAppController({ rootElement, doc, bridge });

  const initialLoad = controller.initialize();
  await Promise.resolve();
  await Promise.resolve();
  assert.ok(pending.has('OPS-42'), 'initial issue resolver request should be pending');

  const newestLoad = controller.loadIssue('OPS-43');
  assert.ok(pending.has('OPS-43'), 'newer issue resolver request should be pending');

  pending.get('OPS-43').resolve(makeIssueResult({
    issue: { key: 'OPS-43', summary: 'Newest issue response' }
  }));
  await newestLoad;

  assert.equal(controller.state.issueKey, 'OPS-43');
  assert.equal(controller.state.incident.key, 'OPS-43');
  assert.match(rootElement.textContent, /Newest issue response/);

  pending.get('OPS-42').resolve(makeIssueResult({
    issue: { key: 'OPS-42', summary: 'Stale issue response' }
  }));
  await initialLoad;

  assert.equal(controller.state.issueKey, 'OPS-43');
  assert.equal(controller.state.incident.key, 'OPS-43');
  assert.match(rootElement.textContent, /Newest issue response/);
  assert.doesNotMatch(rootElement.textContent, /Stale issue response/);
});

test('UI rejects malformed issue keys from host context without invoking the resolver', async () => {
  const invalidKeys = ['ops-42', 'OPS-0', 'OPS-42/../OPS-43', 'OPS-\n42', '-OPS-42'];
  for (const issueKey of invalidKeys) {
    const { doc, rootElement } = createDomShim();
    let invokeCount = 0;
    const controller = createAppController({
      rootElement,
      doc,
      bridge: {
        isAvailable: () => true,
        getContext: async () => ({ extension: { issue: { key: issueKey } } }),
        invoke: async () => {
          invokeCount += 1;
          return makeIssueResult();
        }
      }
    });

    await controller.initialize();
    assert.equal(invokeCount, 0, `resolver must not be called for invalid key ${JSON.stringify(issueKey)}`);
    assert.equal(controller.state.loading, false);
    assert.match(rootElement.textContent, /Open this panel from a Jira issue to investigate it/);
  }
});

test('UI initial error exposes retry and a successful retry replaces the error state', async () => {
  const { doc, rootElement, walk } = createDomShim();
  let invokeCount = 0;
  const controller = createAppController({
    rootElement,
    doc,
    bridge: {
      isAvailable: () => true,
      getContext: async () => ({ extension: { issue: { key: 'OPS-42' } } }),
      invoke: async () => {
        invokeCount += 1;
        if (invokeCount === 1) throw new Error('Temporary resolver failure');
        return makeIssueResult({ issue: { key: 'OPS-42', summary: 'Recovered after retry' } });
      }
    }
  });

  await controller.initialize();
  assert.equal(controller.state.loading, false);
  assert.match(rootElement.textContent, /Temporary resolver failure/);

  const retry = walk(rootElement, (node) => node.tagName === 'BUTTON')
    .find((node) => node.textContent === 'Retry');
  assert.ok(retry, 'initial error state should expose a Retry button');
  retry.click();
  await new Promise((resolve) => setTimeout(resolve, 0));

  assert.equal(invokeCount, 2);
  assert.equal(controller.state.loading, false);
  assert.equal(controller.state.incident.key, 'OPS-42');
  assert.match(rootElement.textContent, /Recovered after retry/);
  assert.doesNotMatch(rootElement.textContent, /Investigation error/);
});

test('UI empty Teamwork Graph state explains caller-visible absence without claiming site-wide absence', async () => {
  const { doc, rootElement } = createDomShim();
  const emptyResult = makeIssueResult({
    teamworkGraph: {
      source: 'Atlassian Teamwork Graph',
      status: 'empty',
      goals: [],
      deployments: [],
      pullRequests: [],
      warning: '',
      truncatedCategories: []
    }
  });
  const controller = createAppController({
    rootElement,
    doc,
    bridge: {
      isAvailable: () => true,
      getContext: async () => ({ extension: { issue: { key: 'OPS-42' } } }),
      invoke: async () => emptyResult
    }
  });

  await controller.initialize();
  assert.match(rootElement.textContent, /No linked goal records were returned for this issue to the current user/);
  assert.match(rootElement.textContent, /No linked deployment records were returned for this issue to the current user/);
  assert.match(rootElement.textContent, /No linked pull-request records were returned for this issue to the current user/);
  assert.match(rootElement.textContent, /does not prove no related evidence exists elsewhere/);
});

test('UI renders investigation synthesis, handles client-side timeline filtering without extra invokes, and handles copy digest fallback', async () => {
  const { doc, rootElement, walk } = createDomShim();
  let invokeCount = 0;
  const payload = makeIssueResult();
  const controller = createAppController({
    rootElement,
    doc,
    bridge: {
      isAvailable: () => true,
      getContext: async () => ({ extension: { issue: { key: 'OPS-42' } } }),
      invoke: async () => {
        invokeCount += 1;
        return payload;
      }
    }
  });

  await controller.initialize();
  assert.equal(invokeCount, 1);

  const text = rootElement.textContent;
  assert.match(text, /Investigation synthesis & evidence completeness/);
  assert.match(text, /Evidence completeness: (low|limited|moderate)/);
  assert.match(text, /Why this evidence completeness level\?/);
  assert.match(text, /Operational telemetry \(logs, metrics, traces\) is not connected/);
  assert.match(text, /Verified observed facts/);
  assert.match(text, /Alternative explanations/);
  assert.match(text, /Unknowns & missing evidence/);
  assert.match(text, /cannot verify root cause/i);

  const deployFilterBtn = walk(rootElement, (n) => n.tagName === 'BUTTON')
    .find((b) => b.textContent.startsWith('Deployments ('));
  assert.ok(deployFilterBtn, 'Deployments filter button should render');
  deployFilterBtn.click();
  assert.equal(invokeCount, 1, 'timeline filter must not re-invoke resolver');
  assert.equal(controller.state.timelineFilter, 'deployment');
  assert.match(rootElement.textContent, /Deployment recorded|Deployment record updated/);

  const copyBtn = walk(rootElement, (n) => n.tagName === 'BUTTON')
    .find((b) => b.textContent === 'Copy SHA-256 digest');
  assert.ok(copyBtn, 'Copy SHA-256 digest button should render');
  copyBtn.click();
  assert.match(rootElement.textContent, /SHA-256|Clipboard/i);
});


test('evidence receipt export contains the exact normalized snapshot and verifies offline', () => {
  const incident = buildInvestigationResult({
    issue: {
      key: 'OPS-42',
      summary: 'Checkout latency spike',
      description: 'Latency increased after a release.',
      created: '2026-12-01T10:00:00Z',
      relatedWorkItems: [],
      changelog: { status: 'empty', histories: [], total: 0, truncated: false }
    },
    teamworkGraph: {
      source: 'Atlassian Teamwork Graph',
      status: 'empty',
      warning: '',
      truncatedCategories: [],
      goals: [],
      deployments: [],
      pullRequests: []
    },
    relatedPastWork: {
      source: 'Jira related past work',
      status: 'empty',
      items: [],
      total: 0,
      truncated: false,
      warning: ''
    },
    capturedAt: '2026-12-11T08:00:00.000Z'
  });

  const spec = helpers.buildEvidenceReceiptDownload(incident, 'OPS-42');
  assert.ok(spec);
  assert.equal(spec.fileName, 'OPS-42-traceback-evidence.json');
  const exported = JSON.parse(spec.content);
  assert.equal(exported.schemaVersion, 1);
  assert.deepEqual(exported.evidenceSnapshot, incident.evidenceSnapshot);
  assert.deepEqual(exported.evidenceReceipt, incident.evidenceReceipt);
  assert.equal(verifyEvidenceReceipt(exported.evidenceSnapshot, exported.evidenceReceipt), true);

  exported.evidenceSnapshot.issue.summary = 'Tampered evidence';
  assert.equal(verifyEvidenceReceipt(exported.evidenceSnapshot, exported.evidenceReceipt), false);
});

test('evidence receipt export refuses incomplete legacy payloads', () => {
  assert.equal(helpers.buildEvidenceReceiptDownload({ key: 'OPS-42' }, 'OPS-42'), null);
});

test('UI renders evidence-backed relationships and generates non-causal Markdown incident brief', async () => {
  const { doc, rootElement, walk } = createDomShim();
  const payload = makeIssueResult();
  const controller = createAppController({
    rootElement,
    doc,
    bridge: {
      isAvailable: () => true,
      getContext: async () => ({ extension: { issue: { key: 'OPS-42' } } }),
      invoke: async () => payload
    }
  });

  await controller.initialize();
  assert.match(rootElement.textContent, /Evidence-backed relationships \(5\)/);
  assert.match(rootElement.textContent, /operational causality is not established/i);

  const briefBtn = walk(rootElement, (n) => n.tagName === 'BUTTON')
    .find((b) => b.textContent === 'Copy incident brief (Markdown)');
  assert.ok(briefBtn, 'Copy incident brief button should render');
  briefBtn.click();
  assert.match(rootElement.textContent, /Clipboard|JSON/i);

  const md = helpers.buildMarkdownIncidentBrief(payload, 'OPS-42');
  assert.match(md, /# TraceBack Investigation Brief — OPS-42/);
  assert.match(md, /## Verified Observed Facts/);
  assert.match(md, /## Evidence-Backed Relationships/);
  assert.match(md, /## Suggested Next Checks \(Unverified Hypotheses\)/);
  assert.match(md, /Falsifier:/);
  assert.match(md, /Evidence SHA-256:/);
  assert.doesNotMatch(md, /\broot cause is\b|\bcaused the incident\b/i);
});
