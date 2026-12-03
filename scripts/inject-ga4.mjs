#!/usr/bin/env node
// Inject GA4 (gtag.js) snippet into every HTML file, right after <head>.
// Idempotent: skips files that already carry the measurement ID.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const GA_ID = 'G-869Y7XCN08';

const SNIPPET = `
  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${GA_ID}');
  </script>`;

function walk(dir) {
  const out = [];
  for (const f of readdirSync(dir)) {
    if (f.startsWith('.') || f === 'node_modules' || f === 'scripts') continue;
    const p = join(dir, f);
    const s = statSync(p);
    if (s.isDirectory()) out.push(...walk(p));
    else if (f.endsWith('.html')) out.push(p);
  }
  return out;
}

let touched = 0, skipped = 0;
for (const f of walk(ROOT)) {
  const before = readFileSync(f, 'utf8');
  if (before.includes(GA_ID)) { skipped++; continue; }
  const after = before.replace(/<head>/i, '<head>' + SNIPPET);
  if (before === after) {
    console.log(`  [warn] no <head> in ${f}`);
    continue;
  }
  writeFileSync(f, after);
  touched++;
  console.log(`  + ${f.replace(ROOT + '\\', '').replace(/\\/g, '/')}`);
}
console.log(`\nDone. ${touched} injected, ${skipped} already had GA.`);
