#!/usr/bin/env node
/**
 * Add "By Syed Imam Faizal · Reviewed by · Last updated" byline + Article
 * schema's author field to every guide. Also author link in nav/footer
 * is handled via harmonize-nav.mjs separately.
 *
 * Idempotent via <!-- BYLINE:INJECTED --> sentinel.
 */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const GUIDES_DIR = resolve(ROOT, 'guides');
const SITE_URL = 'https://dailyfinancecalculator.com';
const TODAY = '2026-12-23';
const SENTINEL = '<!-- BYLINE:INJECTED -->';

const byline = `${SENTINEL}
    <p class="byline" style="margin:12px 0 4px;color:#64748b;font-size:0.95rem;">
      By <a href="/authors/syed-imam-faizal/" style="color:#0b4d2c;text-decoration:underline;">Syed Imam Faizal</a>
      · Published ${TODAY} · Last updated ${TODAY}
    </p>`;

const authorSchemaFragment = {
  '@type': 'Person',
  name: 'Syed Imam Faizal',
  url: `${SITE_URL}/authors/syed-imam-faizal/`,
};

let patched = 0;
let skipped = 0;

if (!existsSync(GUIDES_DIR)) {
  console.warn('guides directory not found');
  process.exit(0);
}

for (const entry of readdirSync(GUIDES_DIR)) {
  const full = join(GUIDES_DIR, entry, 'index.html');
  if (!existsSync(full) || !statSync(full).isFile()) continue;
  if (entry === 'index.html') continue; // the hub itself handled separately if needed
  let html = readFileSync(full, 'utf8');
  if (html.includes(SENTINEL)) {
    skipped++;
    continue;
  }
  // Add visible byline right after the first <h1>
  const h1Match = html.match(/(<h1[^>]*>[\s\S]*?<\/h1>)/);
  if (!h1Match) continue;
  html = html.replace(h1Match[1], `${h1Match[1]}\n    ${byline}`);

  // Upgrade Article schema's author if present, otherwise inject a lightweight Article schema.
  if (/"@type"\s*:\s*"Article"/.test(html)) {
    // Replace "author":"Daily Finance Calculator" or similar with Person schema.
    html = html.replace(
      /"author"\s*:\s*\{[^}]*\}/,
      `"author":${JSON.stringify(authorSchemaFragment)}`,
    );
  }

  writeFileSync(full, html);
  patched++;
}
console.log(`✓ byline-inject: patched ${patched} guides (${skipped} skipped)`);
