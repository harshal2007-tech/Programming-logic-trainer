'use strict';
/**
 * Build the static frontend for Vercel.
 *
 * Vercel hosts the SPA only. The Express API, SQLite database and compiler
 * toolchain stay on a persistent Node host (see docs/VERCEL_DEPLOYMENT.md).
 *
 * Output layout:
 *   dist-vercel/index.html       SPA entry for every client route
 *   dist-vercel/v2/*             app.css, app.js, arena.js, game.js
 *   dist-vercel/monaco/vs/*      local Monaco editor bundle
 *   dist-vercel/assets/*         optional static assets
 *
 * Usage: node scripts/build-vercel.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'dist-vercel');
const FRONTEND = path.join(ROOT, 'frontend');
const V2 = path.join(FRONTEND, 'v2');
const MONACO = path.join(ROOT, 'node_modules', 'monaco-editor', 'min', 'vs');

function assertSafeOutput() {
  const resolvedRoot = path.resolve(ROOT);
  const resolvedOut = path.resolve(OUT);
  if (resolvedOut === resolvedRoot || !resolvedOut.startsWith(resolvedRoot + path.sep)) {
    throw new Error(`Refusing to clean unsafe output directory: ${resolvedOut}`);
  }
}

function copyDir(src, dest, label) {
  if (!fs.existsSync(src)) throw new Error(`${label} not found: ${src}`);
  fs.cpSync(src, dest, { recursive: true });
}

function copyIfExists(src, dest) {
  if (fs.existsSync(src)) fs.cpSync(src, dest, { recursive: true });
}

function countFiles(dir) {
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) total += countFiles(path.join(dir, entry.name));
    else total += 1;
  }
  return total;
}

function main() {
  assertSafeOutput();
  if (!fs.existsSync(path.join(V2, 'index.html'))) {
    throw new Error(`SPA entry not found: ${path.join(V2, 'index.html')}`);
  }

  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });

  // Keep the same /v2/* URLs the Express server exposes.
  copyDir(V2, path.join(OUT, 'v2'), 'frontend/v2');
  fs.copyFileSync(path.join(V2, 'index.html'), path.join(OUT, 'index.html'));

  // Optional legacy/static assets. They are harmless if unused by v2.
  copyIfExists(path.join(FRONTEND, 'assets'), path.join(OUT, 'assets'));
  copyIfExists(path.join(FRONTEND, 'css'), path.join(OUT, 'css'));
  copyIfExists(path.join(FRONTEND, 'js'), path.join(OUT, 'js'));

  // Monaco is loaded from /monaco/vs/loader.js by frontend/v2/index.html.
  copyDir(MONACO, path.join(OUT, 'monaco', 'vs'), 'Monaco editor bundle');

  // Make dist-vercel a self-contained Vercel project root. Deploying this
  // directory (instead of the repository root) keeps the Railway Dockerfile
  // out of Vercel's service detection. Build-time fields are stripped because
  // the output is already built.
  const rootConfig = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
  delete rootConfig.installCommand;
  delete rootConfig.buildCommand;
  delete rootConfig.outputDirectory;
  fs.writeFileSync(path.join(OUT, 'vercel.json'), `${JSON.stringify(rootConfig, null, 2)}\n`);

  const files = countFiles(OUT);
  console.log(`Vercel static build complete: ${OUT}`);
  console.log(`  entry: /index.html`);
  console.log(`  app:   /v2/*`);
  console.log(`  editor: /monaco/vs/*`);
  console.log(`  files: ${files}`);
}

try {
  main();
} catch (err) {
  console.error(`Vercel build failed: ${err.stack || err.message}`);
  process.exit(1);
}
