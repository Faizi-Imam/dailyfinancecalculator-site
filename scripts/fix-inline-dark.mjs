#!/usr/bin/env node
// Replace dark-theme inline colors with light-theme equivalents across all HTML.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const REPLACEMENTS = [
  // Dark backgrounds → light
  ['#0d1220', '#ffffff'],
  ['#050b15', '#ffffff'],
  ['#0a0f1a', '#f8fafc'],
  ['#0f172a', '#0f172a'],    // text color — KEEP (dark text on light bg is correct)
  // Dark text → dark text (keep)
  ['#f1f5f9', '#0f172a'],    // was white-ish header on dark → now dark heading on white
  ['#e2e8f0', '#0f172a'],    // same
  // Muted text
  ['#94a3b8', '#475569'],    // light muted → dark muted
  ['#cbd5e1', '#475569'],
  // Primary blue in content — unchanged (works on both themes), but stronger variant:
  ['#3b82f6', '#2563eb'],
  ['#60a5fa', '#2563eb'],
  // Border colors (semi-transparent white) → light gray borders
  ['rgba(255, 255, 255, 0.07)', '#e2e8f0'],
  ['rgba(255,255,255,0.07)', '#e2e8f0'],
  ['rgba(255, 255, 255, 0.1)', '#e2e8f0'],
  ['rgba(255,255,255,0.1)', '#e2e8f0'],
];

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
let totalRepl = 0;
for (const f of walk(ROOT)) {
  const before = readFileSync(f, 'utf8');
  let after = before;
  let fileRepl = 0;
  for (const [from, to] of REPLACEMENTS) {
    const parts = after.split(from);
    if (parts.length > 1) {
      fileRepl += parts.length - 1;
      after = parts.join(to);
    }
  }
  if (before !== after) {
    writeFileSync(f, after);
    touched++;
    totalRepl += fileRepl;
    console.log(`  ${f.replace(ROOT + '\\', '').replace(/\\/g, '/')}: ${fileRepl} replacements`);
  }
}
console.log(`\nDone. ${touched} files touched, ${totalRepl} color replacements.`);
