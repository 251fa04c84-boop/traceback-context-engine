'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const DEFAULT_ROOT = path.resolve(__dirname, '..');

function runEsbuild(rootDir, args) {
  const esbuildJs = path.join(rootDir, 'node_modules', 'esbuild', 'bin', 'esbuild');
  if (fs.existsSync(esbuildJs)) {
    execFileSync(process.execPath, [esbuildJs, ...args], { cwd: rootDir, stdio: 'pipe' });
    return;
  }
  const localEsbuild = path.join(rootDir, 'node_modules', '.bin', 'esbuild');
  if (process.platform !== 'win32' && fs.existsSync(localEsbuild)) {
    execFileSync(localEsbuild, args, { cwd: rootDir, stdio: 'pipe' });
    return;
  }
  if (process.platform === 'win32') {
    // Node.js >=18.20 rejects spawning .cmd directly without shell; invoke npx-cli.js via node.exe when available.
    const npxCli = path.join(path.dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npx-cli.js');
    if (fs.existsSync(npxCli)) {
      execFileSync(process.execPath, [npxCli, '--yes', 'esbuild@0.25.5', ...args], {
        cwd: rootDir,
        stdio: 'pipe'
      });
      return;
    }
    execFileSync('npx.cmd', ['--yes', 'esbuild@0.25.5', ...args], {
      cwd: rootDir,
      stdio: 'pipe',
      shell: true
    });
    return;
  }
  execFileSync('npx', ['--yes', 'esbuild@0.25.5', ...args], {
    cwd: rootDir,
    stdio: 'pipe'
  });
}

function buildCustomUi({ rootDir = DEFAULT_ROOT } = {}) {
  const srcDir = path.join(rootDir, 'src', 'frontend-custom');
  const outDir = path.join(rootDir, 'dist', 'frontend-custom');

  const entryJs = path.join(srcDir, 'app.js');
  const entryCss = path.join(srcDir, 'styles.css');
  const entryHtml = path.join(srcDir, 'index.html');

  for (const required of [entryJs, entryCss, entryHtml]) {
    if (!fs.existsSync(required)) {
      throw new Error(`Missing Custom UI source file: ${required}`);
    }
  }

  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  const outJs = path.join(outDir, 'app.bundle.js');
  const outCss = path.join(outDir, 'styles.css');
  const outHtml = path.join(outDir, 'index.html');

  runEsbuild(rootDir, [
    entryJs,
    '--bundle',
    '--platform=browser',
    '--format=iife',
    '--target=es2020',
    `--outfile=${outJs}`
  ]);

  runEsbuild(rootDir, [
    entryCss,
    '--bundle',
    `--outfile=${outCss}`
  ]);

  const htmlContent = fs.readFileSync(entryHtml, 'utf8');
  if (!htmlContent.includes('href="./styles.css"') || !htmlContent.includes('src="./app.bundle.js"')) {
    throw new Error('src/frontend-custom/index.html must reference ./styles.css and ./app.bundle.js');
  }
  fs.writeFileSync(outHtml, htmlContent, 'utf8');

  for (const produced of [outJs, outCss, outHtml]) {
    const stat = fs.statSync(produced);
    if (!stat.isFile() || stat.size === 0) {
      throw new Error(`Expected non-empty Custom UI build asset: ${produced}`);
    }
  }

  return {
    outDir,
    files: ['index.html', 'styles.css', 'app.bundle.js'],
    htmlBytes: fs.statSync(outHtml).size,
    cssBytes: fs.statSync(outCss).size,
    bundleBytes: fs.statSync(outJs).size
  };
}

if (require.main === module) {
  const result = buildCustomUi();
  console.log(
    `Built Custom UI assets in ${result.outDir}: index.html (${result.htmlBytes} B), styles.css (${result.cssBytes} B), app.bundle.js (${result.bundleBytes} B)`
  );
}

module.exports = {
  buildCustomUi
};
