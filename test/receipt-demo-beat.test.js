'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.join(__dirname, '..');
const scriptPath = path.join(root, 'tools', 'demo-receipt-beat.js');
const verifierPath = path.join(root, 'tools', 'verify-evidence-receipt.js');

function verify(filePath) {
  return spawnSync(process.execPath, [verifierPath], {
    input: fs.readFileSync(filePath, 'utf8'),
    encoding: 'utf8',
    timeout: 5000
  });
}

test('demo receipt script exports, verifies, mutates one evidence field and fails closed', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'traceback-receipt-demo-'));
  const exportPath = path.join(directory, 'evidence-export.json');
  const tamperedPath = exportPath + '.tampered.json';
  try {
    const demo = spawnSync(process.execPath, [scriptPath, exportPath], {
      encoding: 'utf8',
      timeout: 10000
    });
    assert.equal(demo.status, 0, demo.stderr);
    assert.match(demo.stdout, /STEP 1 — exported synthetic investigation/);
    assert.match(demo.stdout, /PASS: receipt is internally consistent/);
    assert.match(demo.stdout, /STEP 2 — altered deployment state/);
    assert.match(demo.stdout, /FAIL: receipt does not match/);
    assert.match(demo.stdout, /failed closed after evidence mutation/);

    const original = JSON.parse(fs.readFileSync(exportPath, 'utf8'));
    const tampered = JSON.parse(fs.readFileSync(tamperedPath, 'utf8'));
    assert.equal(original.teamworkGraph.deployments[0].state, 'FAILED');
    assert.equal(tampered.teamworkGraph.deployments[0].state, 'SUCCESSFUL');
    assert.equal(verify(exportPath).status, 0);
    assert.equal(verify(tamperedPath).status, 1);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
