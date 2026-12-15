#!/usr/bin/env node
/*
 * Inject a "Related guides" block into every calculator page that has a
 * relevant editorial guide. Boosts internal-link graph density and gives
 * Google a reason to see each calculator as part of a topical cluster
 * (rather than an isolated utility page).
 *
 * Idempotent via <!-- GUIDELINK:START --> <!-- GUIDELINK:END --> markers.
 * Injected immediately AFTER the DEPTH:END marker.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const START = '<!-- GUIDELINK:START -->';
const END = '<!-- GUIDELINK:END -->';

// Tool slug → list of related guide slugs (ordered by relevance).
// Every calculator gets at least one guide link. Most get two.
const LINKS = {
  sip: ['sip-vs-lumpsum-investing', 'understanding-mutual-fund-expense-ratios'],
  lumpsum: ['sip-vs-lumpsum-investing', 'understanding-mutual-fund-expense-ratios'],
  emi: ['home-loan-prepayment-strategy', 'emergency-fund-size-india'],
  'home-loan-emi': ['home-loan-prepayment-strategy'],
  'car-loan-emi': ['home-loan-prepayment-strategy', 'emergency-fund-size-india'],
  'personal-loan-emi': ['emergency-fund-size-india', 'home-loan-prepayment-strategy'],
  fd: ['emergency-fund-size-india', 'ppf-vs-elss-vs-nps-tax-saving'],
  rd: ['emergency-fund-size-india', 'ppf-vs-elss-vs-nps-tax-saving'],
  ppf: ['ppf-vs-elss-vs-nps-tax-saving', 'old-vs-new-tax-regime-2026'],
  nps: ['ppf-vs-elss-vs-nps-tax-saving', 'old-vs-new-tax-regime-2026'],
  'sukanya-samriddhi': ['ppf-vs-elss-vs-nps-tax-saving'],
  'compound-interest': ['sip-vs-lumpsum-investing', 'understanding-mutual-fund-expense-ratios'],
  'income-tax': ['old-vs-new-tax-regime-2026', 'ppf-vs-elss-vs-nps-tax-saving'],
  hra: ['old-vs-new-tax-regime-2026'],
  gratuity: ['old-vs-new-tax-regime-2026', 'emergency-fund-size-india'],
  tds: ['old-vs-new-tax-regime-2026'],
  'capital-gains': ['old-vs-new-tax-regime-2026', 'sip-vs-lumpsum-investing'],
  gst: ['old-vs-new-tax-regime-2026'],
  'salary-ctc': ['old-vs-new-tax-regime-2026', 'emergency-fund-size-india'],
  retirement: ['sip-vs-lumpsum-investing', 'ppf-vs-elss-vs-nps-tax-saving'],
  'currency-converter': ['emergency-fund-size-india'],
};

const GUIDE_META = {
  'old-vs-new-tax-regime-2026': {
    title: 'Old vs New Tax Regime — Which One Actually Saves You More in 2026',
    desc: 'Honest comparison of India\'s two tax regimes for FY 2025-26 with breakeven income levels.',
    category: 'Taxation',
  },
  'sip-vs-lumpsum-investing': {
    title: 'SIP vs Lumpsum — Which Wins Historically, and Why',
    desc: 'Real evidence on SIP vs lumpsum in Indian mutual funds and the practical framework for each.',
    category: 'Investing',
  },
  'ppf-vs-elss-vs-nps-tax-saving': {
    title: 'PPF vs ELSS vs NPS — The Right Tax-Saving Mix Under 80C',
    desc: 'Compare India\'s three major 80C instruments on return, lock-in, risk and tax treatment.',
    category: 'Tax Saving',
  },
  'home-loan-prepayment-strategy': {
    title: 'Home Loan Prepayment — When and How Much to Prepay',
    desc: 'The real maths of home loan prepayment: when it saves most and the tenure-reduction trap.',
    category: 'Home Loans',
  },
  'understanding-mutual-fund-expense-ratios': {
    title: 'Mutual Fund Expense Ratios — Why a 1% Difference Costs You ₹15 Lakh',
    desc: 'How mutual fund expense ratios work in India and how to choose direct vs regular plans.',
    category: 'Investing',
  },
  'emergency-fund-size-india': {
    title: 'How Big Should Your Emergency Fund Be in India (And Where to Keep It)',
    desc: 'Right emergency fund size by household profile, where to keep it, common mistakes.',
    category: 'Personal Finance',
  },
};

const esc = s => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const renderBlock = (guideSlugs) => {
  const items = guideSlugs.map(s => ({ slug: s, ...GUIDE_META[s] })).filter(g => g.title);
  if (!items.length) return '';
  return `${START}
      <section style="margin-top:28px;padding:24px;background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;">
        <h2 style="font-size:1.2rem;font-weight:700;color:#0f172a;margin-bottom:8px;">Related guides worth reading</h2>
        <p style="color:#475569;font-size:0.95rem;margin-bottom:16px;">Deeper editorial on the strategy and trade-offs behind this calculator:</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;">
          ${items.map(g => `
          <a href="/guides/${g.slug}/" style="display:block;padding:16px;background:#fff;border:1px solid #e2e8f0;border-radius:10px;text-decoration:none;color:inherit;">
            <div style="font-size:0.7rem;font-weight:700;color:#2563eb;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:6px;">${esc(g.category)}</div>
            <div style="font-weight:600;color:#0f172a;font-size:0.95rem;line-height:1.35;margin-bottom:6px;">${esc(g.title)}</div>
            <div style="font-size:0.85rem;color:#64748b;line-height:1.5;">${esc(g.desc)}</div>
          </a>`).join('')}
        </div>
      </section>
      ${END}`;
};

let changed = 0;
for (const [slug, guideSlugs] of Object.entries(LINKS)) {
  const file = join(ROOT, slug, 'index.html');
  let html;
  try { html = readFileSync(file, 'utf8'); } catch { console.log(`  ⚠ ${slug} — no file`); continue; }

  const block = renderBlock(guideSlugs);
  const re = new RegExp(`${START}[\\s\\S]*?${END}`, 'g');

  if (re.test(html)) {
    html = html.replace(re, block);
  } else {
    // Inject after the DEPTH:END marker
    if (!html.includes('<!-- DEPTH:END -->')) {
      console.log(`  ⚠ ${slug} — no DEPTH:END marker, skipped`);
      continue;
    }
    html = html.replace('<!-- DEPTH:END -->', `<!-- DEPTH:END -->\n\n      ${block}`);
  }

  writeFileSync(file, html, 'utf8');
  changed++;
  console.log(`  ✓ ${slug.padEnd(22)} → ${guideSlugs.length} guide link(s)`);
}

console.log(`\n✓ Guide links injected into ${changed} calculators`);
