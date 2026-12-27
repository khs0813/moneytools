import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { build as esbuild } from 'esbuild';
import { buildSite } from './build.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_AIT_DIR = path.join(ROOT_DIR, 'dist-ait');

async function buildAit() {
  // 1. Build AIT-optimized static site into dist-ait/
  const { pagesMap } = await buildSite({ outDir: DIST_AIT_DIR, aitMode: true });

  // 2. Write in-memory SPA route table (dist-ait/js/ait-pages.js)
  const pagesJsPath = path.join(DIST_AIT_DIR, 'js', 'ait-pages.js');
  const serialized = JSON.stringify(pagesMap).replace(/</g, '\\u003C');
  fs.writeFileSync(pagesJsPath, `window.__AIT_PAGES__=${serialized};\n`, 'utf8');
  console.log(`[AIT Build] Generated js/ait-pages.js (${Object.keys(pagesMap).length} routes).`);

  // 3. Bundle @apps-in-toss/web-framework bridge + SPA router into dist-ait/js/ait-bridge.js
  await esbuild({
    entryPoints: [path.join(__dirname, 'ait-bridge-entry.mjs')],
    bundle: true,
    minify: true,
    format: 'iife',
    target: ['es2020', 'safari15', 'chrome90'],
    outfile: path.join(DIST_AIT_DIR, 'js', 'ait-bridge.js')
  });
  console.log('[AIT Build] Bundled js/ait-bridge.js.');

  // 4. Run official `ait build` to generate money-calculator.ait
  const aitBin = path.join(ROOT_DIR, 'node_modules', '.bin', 'ait');
  execFileSync(aitBin, ['build'], { cwd: ROOT_DIR, stdio: 'inherit' });
}

buildAit().catch((err) => {
  console.error('[AIT Build Error]', err);
  process.exit(1);
});
