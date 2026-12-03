#!/usr/bin/env node
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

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

let touched = 0;
for (const f of walk(ROOT)) {
  const before = readFileSync(f, 'utf8');
  const after = before.replace(/support@dailyfinancecalculator\.com/g, 'support@faidence.com');
  if (before !== after) { writeFileSync(f, after); touched++; }
}
console.log(`Swapped email in ${touched} files.`);
