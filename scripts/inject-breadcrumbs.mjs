#!/usr/bin/env node
/**
 * Inject BreadcrumbList JSON-LD on every calculator page (21 tools).
 * Visible breadcrumb HTML already exists in each page; this adds the
 * structured-data equivalent so Google can render breadcrumbs in SERPs.
 *
 * Idempotent via <!-- BREADCRUMB-SCHEMA:INJECTED --> sentinel.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://dailyfinancecalculator.com';
const MARKER = '<!-- BREADCRUMB-SCHEMA:INJECTED -->';

const TOOLS = [
  ['sip', 'SIP Calculator'],
  ['lumpsum', 'Lumpsum Calculator'],
  ['emi', 'EMI Calculator'],
  ['home-loan-emi', 'Home Loan EMI Calculator'],
  ['car-loan-emi', 'Car Loan EMI Calculator'],
  ['personal-loan-emi', 'Personal Loan EMI Calculator'],
  ['fd', 'FD Calculator'],
  ['rd', 'RD Calculator'],
  ['ppf', 'PPF Calculator'],
  ['nps', 'NPS Calculator'],
  ['sukanya-samriddhi', 'Sukanya Samriddhi Calculator'],
  ['compound-interest', 'Compound Interest Calculator'],
  ['income-tax', 'Income Tax Calculator'],
  ['hra', 'HRA Calculator'],
  ['gratuity', 'Gratuity Calculator'],
  ['tds', 'TDS Calculator'],
  ['capital-gains', 'Capital Gains Calculator'],
  ['gst', 'GST Calculator'],
  ['salary-ctc', 'Salary CTC Calculator'],
  ['retirement', 'Retirement Calculator'],
  ['currency-converter', 'Currency Converter'],
];

const build = (slug, name) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
    { '@type': 'ListItem', position: 2, name: 'Calculators', item: `${SITE}/#tools` },
    { '@type': 'ListItem', position: 3, name, item: `${SITE}/${slug}/` },
  ],
});

let patched = 0;
let skipped = 0;
for (const [slug, name] of TOOLS) {
  const file = resolve(ROOT, slug, 'index.html');
  if (!existsSync(file)) { console.warn(`  ! ${slug} missing`); continue; }
  let html = readFileSync(file, 'utf8');
  // Remove any previous injection so we can re-run idempotently.
  html = html.replace(
    new RegExp(`\\s*${MARKER}\\s*\\n\\s*<script type="application/ld\\+json">\\{"@context":"https://schema\\.org","@type":"BreadcrumbList"[^<]*</script>`, 'g'),
    '',
  );
  if (/"@type"\s*:\s*"BreadcrumbList"/.test(html)) {
    writeFileSync(file, html);
    skipped++;
    continue;
  }
  const block = `${MARKER}\n  <script type="application/ld+json">${JSON.stringify(build(slug, name))}</script>`;
  const next = html.replace('</head>', `  ${block}\n</head>`);
  writeFileSync(file, next);
  patched++;
}
console.log(`✓ breadcrumb-inject: patched ${patched}, kept ${skipped} with native schema`);
