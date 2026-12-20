'use strict';

const { buildEvidenceSnapshot, verifyEvidenceReceipt } = require('../src/domain/evidence-receipt');

function readStdin() {
  return new Promise((resolve, reject) => {
    let input = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => { input += chunk; });
    process.stdin.on('end', () => resolve(input));
    process.stdin.on('error', reject);
  });
}

async function main() {
  let payload;
  try {
    payload = JSON.parse(await readStdin());
  } catch {
    process.stderr.write('INVALID: provide one JSON object on stdin.\n');
    process.exitCode = 2;
    return;
  }

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    process.stderr.write('INVALID: expected a JSON investigation result.\n');
    process.exitCode = 2;
    return;
  }

  let snapshot;
  let receipt;
  if (Object.prototype.hasOwnProperty.call(payload, 'snapshot')
    && Object.prototype.hasOwnProperty.call(payload, 'receipt')) {
    snapshot = payload.snapshot;
    receipt = payload.receipt;
  } else if (Object.prototype.hasOwnProperty.call(payload, 'schemaVersion')
    || (Object.prototype.hasOwnProperty.call(payload, 'evidenceSnapshot')
      && Object.prototype.hasOwnProperty.call(payload, 'evidenceReceipt')
      && !Object.prototype.hasOwnProperty.call(payload, 'teamworkGraph'))) {
    // schemaVersion is the panel-export discriminator. Full investigation results
    // may also contain evidenceSnapshot/evidenceReceipt alongside teamworkGraph.
    const allowedPanelKeys = new Set(['schemaVersion', 'evidenceSnapshot', 'evidenceReceipt']);
    if (Object.keys(payload).some((key) => !allowedPanelKeys.has(key))) {
      process.stderr.write('INVALID: unexpected field in Jira panel export envelope.\n');
      process.exitCode = 2;
      return;
    }
    if (payload.schemaVersion !== 1) {
      process.stderr.write('INVALID: unsupported Jira panel export schemaVersion.\n');
      process.exitCode = 2;
      return;
    }
    if (!payload.evidenceSnapshot || typeof payload.evidenceSnapshot !== 'object'
      || Array.isArray(payload.evidenceSnapshot)
      || !payload.evidenceReceipt || typeof payload.evidenceReceipt !== 'object'
      || Array.isArray(payload.evidenceReceipt)) {
      process.stderr.write('INVALID: Jira panel export snapshot and receipt must be JSON objects.\n');
      process.exitCode = 2;
      return;
    }
    snapshot = payload.evidenceSnapshot;
    receipt = payload.evidenceReceipt;
  } else if (Object.prototype.hasOwnProperty.call(payload, 'evidenceReceipt')) {
    snapshot = buildEvidenceSnapshot({
      issue: payload.issue || payload,
      teamworkGraph: payload.teamworkGraph,
      evidenceTimeline: payload.evidenceTimeline,
      relatedPastWork: payload.relatedPastWork,
      schemaVersion: payload.evidenceReceipt?.schemaVersion === 3 ? 2 : 3
    });
    receipt = payload.evidenceReceipt;
  } else {
    process.stderr.write('INVALID: expected { snapshot, receipt } or a full investigation result with evidenceReceipt.\n');
    process.exitCode = 2;
    return;
  }

  if (!verifyEvidenceReceipt(snapshot, receipt)) {
    process.stderr.write('FAIL: receipt does not match the supplied normalized snapshot and metadata.\n');
    process.exitCode = 1;
    return;
  }

  process.stdout.write(
    'PASS: receipt is internally consistent with the supplied normalized snapshot.\n'
    + 'LIMIT: this unkeyed SHA-256 check does not authenticate the source, creator, or receipt origin.\n'
  );
}

main().catch(() => {
  process.stderr.write('INVALID: verification could not be completed.\n');
  process.exitCode = 2;
});
