'use strict';

const { verifyEvidenceReceipt } = require('../src/domain/evidence-receipt');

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

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)
    || !Object.prototype.hasOwnProperty.call(payload, 'snapshot')
    || !Object.prototype.hasOwnProperty.call(payload, 'receipt')) {
    process.stderr.write('INVALID: expected { "snapshot": ..., "receipt": ... }.\n');
    process.exitCode = 2;
    return;
  }

  if (!verifyEvidenceReceipt(payload.snapshot, payload.receipt)) {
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
