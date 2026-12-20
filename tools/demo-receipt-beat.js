'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { buildSampleIncident } = require('../src/domain/sample-incident');

const verifierPath = path.join(__dirname, 'verify-evidence-receipt.js');
const outputPath = path.resolve(process.argv[2] || path.join(process.cwd(), 'artifacts', 'evidence-export.json'));
const tamperedPath = outputPath + '.tampered.json';

function verify(filePath) {
  const payload = fs.readFileSync(filePath, 'utf8');
  return spawnSync(process.execPath, [verifierPath], {
    input: payload,
    encoding: 'utf8',
    timeout: 5000
  });
}

function main() {
  const investigation = buildSampleIncident('partial');
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(investigation, null, 2) + '\n');

  const valid = verify(outputPath);
  if (valid.error || valid.status !== 0) {
    process.stderr.write(valid.stderr || valid.error?.message || 'Valid receipt did not verify.\n');
    process.exitCode = 1;
    return;
  }
  process.stdout.write('STEP 1 — exported synthetic investigation: ' + outputPath + '\n');
  process.stdout.write(valid.stdout);

  const tampered = structuredClone(investigation);
  if (!Array.isArray(tampered.teamworkGraph?.deployments) || !tampered.teamworkGraph.deployments[0]) {
    throw new Error('Sample fixture must contain a deployment to tamper with.');
  }
  tampered.teamworkGraph.deployments[0].state = 'SUCCESSFUL';
  fs.writeFileSync(tamperedPath, JSON.stringify(tampered, null, 2) + '\n');

  const rejected = verify(tamperedPath);
  if (rejected.error || rejected.status !== 1) {
    process.stderr.write(rejected.stderr || rejected.error?.message || 'Tampered evidence was not rejected.\n');
    process.exitCode = 1;
    return;
  }
  process.stdout.write('STEP 2 — altered deployment state in: ' + tamperedPath + '\n');
  process.stdout.write(rejected.stderr);
  process.stdout.write('PASS: verifier failed closed after evidence mutation.\n');
}

try {
  main();
} catch (error) {
  process.stderr.write('ERROR: ' + (error?.message || 'Receipt demo failed.') + '\n');
  process.exitCode = 1;
}
