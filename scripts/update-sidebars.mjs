#!/usr/bin/env node
/* Update sidebar + footer across Phase 1 pages to list all 21 calculators. */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const SIDEBAR = [
  { slug: 'emi',                icon: '🏠', label: 'EMI Calculator' },
  { slug: 'home-loan-emi',      icon: '🏡', label: 'Home Loan EMI' },
  { slug: 'car-loan-emi',       icon: '🚗', label: 'Car Loan EMI' },
  { slug: 'personal-loan-emi',  icon: '💳', label: 'Personal Loan EMI' },
  { slug: 'sip',                icon: '📈', label: 'SIP Calculator' },
  { slug: 'lumpsum',            icon: '💰', label: 'Lumpsum Calculator' },
  { slug: 'fd',                 icon: '🏦', label: 'FD Calculator' },
  { slug: 'rd',                 icon: '🪙', label: 'RD Calculator' },
  { slug: 'ppf',                icon: '📜', label: 'PPF Calculator' },
  { slug: 'nps',                icon: '👴', label: 'NPS Calculator' },
  { slug: 'sukanya-samriddhi',  icon: '👧', label: 'Sukanya Samriddhi' },
  { slug: 'compound-interest',  icon: '💹', label: 'Compound Interest' },
  { slug: 'gst',                icon: '🧾', label: 'GST Calculator' },
  { slug: 'income-tax',         icon: '📋', label: 'Income Tax' },
  { slug: 'hra',                icon: '🏢', label: 'HRA Calculator' },
  { slug: 'gratuity',           icon: '🎓', label: 'Gratuity Calculator' },
  { slug: 'tds',                icon: '📝', label: 'TDS Calculator' },
  { slug: 'capital-gains',      icon: '📊', label: 'Capital Gains' },
  { slug: 'salary-ctc',         icon: '💼', label: 'Salary CTC' },
  { slug: 'retirement',         icon: '🌴', label: 'Retirement Planner' },
  { slug: 'currency-converter', icon: '💱', label: 'Currency Converter' },
];

function buildSidebarLinks(activeSlug) {
  return SIDEBAR.map(s => {
    const active = s.slug === activeSlug ? ' class="active"' : '';
    return `          <a href="/${s.slug}/"${active}><span class="sidebar-icon-span">${s.icon}</span> ${s.label}</a>`;
  }).join('\n');
}

function buildFooterCalcLinks() {
  return SIDEBAR.slice(0, 12).map(s =>
    `          <li><a href="/${s.slug}/">${s.label}</a></li>`
  ).join('\n');
}

// Phase 1 pages to update (slug matches directory under ROOT)
const P1 = ['emi', 'sip', 'lumpsum', 'fd', 'ppf', 'compound-interest', 'gst', 'income-tax', 'currency-converter'];

let updated = 0;
for (const slug of P1) {
  const path = join(ROOT, slug, 'index.html');
  let html = readFileSync(path, 'utf8');
  const before = html;

  // Replace sidebar-links block
  const sidebarLinks = buildSidebarLinks(slug);
  html = html.replace(
    /<div class="sidebar-links">[\s\S]*?<\/div>\s*<\/div>\s*<div class="ad-slot-sidebar">/,
    `<div class="sidebar-links">\n${sidebarLinks}\n        </div>\n      </div>\n\n      <div class="ad-slot-sidebar">`
  );

  // Replace footer "Calculators" ul (keep header, replace list items)
  const footerLinks = buildFooterCalcLinks();
  html = html.replace(
    /<h4>Calculators<\/h4>\s*<ul>[\s\S]*?<\/ul>/,
    `<h4>Popular Calculators</h4>\n        <ul>\n${footerLinks}\n          <li><a href="/#tools">See all 21 calculators →</a></li>\n        </ul>`
  );

  if (html !== before) {
    writeFileSync(path, html);
    updated++;
    console.log(`  ~ /${slug}/`);
  } else {
    console.log(`  . /${slug}/ (no change)`);
  }
}

console.log(`\nDone. ${updated} Phase 1 pages updated.`);
