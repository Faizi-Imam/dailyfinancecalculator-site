#!/usr/bin/env node
// Harmonize the navbar links across all calc pages to match the homepage.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function walk(dir) {
  const out = [];
  for (const f of readdirSync(dir)) {
    if (f.startsWith('.') || f === 'node_modules' || f === 'scripts' || f === '_shared' || f === 'assets') continue;
    const p = join(dir, f);
    const s = statSync(p);
    if (s.isDirectory()) out.push(...walk(p));
    else if (f.endsWith('.html')) out.push(p);
  }
  return out;
}

const NEW_NAV_UL = `<ul class="nav-links" id="nav-links">
        <li><a href="/#tools">Calculators</a></li>
        <li><a href="/#faq">FAQ</a></li>
        <li><a href="/about/">About</a></li>
        <li><a href="/contact/">Contact</a></li>
      </ul>`;

let touched = 0;
for (const f of walk(ROOT)) {
  let s = readFileSync(f, 'utf8');
  const before = s;
  // Match the whole <ul class="nav-links" id="nav-links">...</ul> block
  s = s.replace(/<ul class="nav-links" id="nav-links">[\s\S]*?<\/ul>/g, NEW_NAV_UL);
  if (s !== before) {
    writeFileSync(f, s);
    touched++;
    console.log('  harmonized nav:', f.replace(ROOT + '\\', '').replace(/\\/g, '/'));
  }
}
console.log(`\nDone. Harmonized nav in ${touched} files.`);
