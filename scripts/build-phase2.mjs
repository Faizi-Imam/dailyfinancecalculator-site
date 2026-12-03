#!/usr/bin/env node
/*
 * Phase 2 calculator page generator.
 * Reads one config per tool (inputs, outputs, content, FAQs) and writes 12 index.html pages.
 * Shared shell: GA4 head snippet, AdSense, SEO meta, WebApplication + FAQPage schema,
 * nav, breadcrumb, calc grid, ad slots, longform article, FAQ section, sidebar with
 * all 21 calcs, related tools, footer.
 */

import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const GA_ID = 'G-869Y7XCN08';
const ADS_CLIENT = 'ca-pub-2401176048519015';

/* ─── Sidebar: all 21 calculators ─── */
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

/* Helpers */
const _ = (obj, key, fallback = '') => (obj && key in obj ? obj[key] : fallback);

function buildInput(inp) {
  // inp: { id, label, type: 'number'|'range'|'select'|'radio', min, max, step, default, options, hint, prefix }
  if (inp.type === 'select') {
    const opts = inp.options.map(o => `<option value="${o.value}"${o.value === inp.default ? ' selected' : ''}>${o.label}</option>`).join('\n              ');
    return `            <div class="input-group">
              <label for="${inp.id}">${inp.label}</label>
              <select id="${inp.id}" class="input-select">
              ${opts}
              </select>${inp.hint ? `\n              <p class="input-hint">${inp.hint}</p>` : ''}
            </div>`;
  }
  if (inp.type === 'radio') {
    const opts = inp.options.map((o, i) => `
                <label class="radio-opt">
                  <input type="radio" name="${inp.id}" value="${o.value}"${i === 0 ? ' checked' : ''} />
                  <span>${o.label}</span>
                </label>`).join('');
    return `            <div class="input-group">
              <label>${inp.label}</label>
              <div class="radio-group">${opts}
              </div>
            </div>`;
  }
  // number + slider
  const sliderId = inp.id + '-r';
  const rangeLabels = inp.rangeLabels || [inp.rangeMin || inp.min, inp.rangeMax || inp.max];
  return `            <div class="input-group">
              <label for="${inp.id}">${inp.label}</label>
              <input type="number" id="${inp.id}" value="${inp.default}" min="${inp.min}" max="${inp.max}" step="${inp.step}" />
              <input type="range" id="${sliderId}" min="${inp.rangeMin || inp.min}" max="${inp.rangeMax || inp.max}" step="${inp.rangeStep || inp.step}" value="${inp.default}" class="slider" />
              <div class="range-labels"><span>${rangeLabels[0]}</span><span>${rangeLabels[1]}</span></div>${inp.hint ? `\n              <p class="input-hint">${inp.hint}</p>` : ''}
            </div>`;
}

function buildResultCard(tool) {
  // tool.result = { mainId, mainLabel, items: [{ dotClass, label, valueId }], chart? }
  const items = tool.result.items.map(it => `                <div class="rb-item${it.total ? ' total-row' : ''}"><span class="rb-dot ${it.dotClass || 'dot-neutral'}"></span><span class="rb-label">${it.label}</span><span class="rb-val" id="${it.valueId}">₹0</span></div>`).join('\n');
  const chartBlock = tool.result.chart ? `
              <div class="donut-wrap">
                <canvas id="${tool.result.chart.id}" width="180" height="180"></canvas>
                <div class="donut-legend">
                  <span class="leg-item"><span class="leg-dot dot-principal"></span>${tool.result.chart.legend[0]}</span>
                  <span class="leg-item"><span class="leg-dot dot-interest"></span>${tool.result.chart.legend[1]}</span>
                </div>
              </div>` : '';
  return `            <div class="result-card">
              <div class="result-main"><span class="result-label">${tool.result.mainLabel}</span><span class="result-value" id="${tool.result.mainId}">₹0</span></div>
              <div class="result-breakdown">
${items}
              </div>${chartBlock}
            </div>`;
}

function buildFaqSchema(faqs) {
  const mainEntity = faqs.map(f => `      {
        "@type": "Question",
        "name": ${JSON.stringify(f.q)},
        "acceptedAnswer": { "@type": "Answer", "text": ${JSON.stringify(f.a)} }
      }`).join(',\n');
  return `  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
${mainEntity}
    ]
  }
  </script>`;
}

function buildFaqSection(faqs) {
  const items = faqs.map(f => `          <div class="faq-item">
            <h3>${f.q}</h3>
            <p>${f.a}</p>
          </div>`).join('\n');
  return `      <section class="faq-section" style="padding: 0; margin: 0;">
        <h2 style="font-size: 1.5rem; font-weight: 800; color: #0f172a; margin-bottom: 24px;">Frequently Asked Questions</h2>
        <div class="faq-grid" style="grid-template-columns: 1fr; gap: 16px;">
${items}
        </div>
      </section>`;
}

function buildSidebar(activeSlug) {
  const links = SIDEBAR.map(s => {
    const active = s.slug === activeSlug ? ' class="active"' : '';
    return `          <a href="/${s.slug}/"${active}><span class="sidebar-icon-span">${s.icon}</span> ${s.label}</a>`;
  }).join('\n');
  return `      <div class="sidebar-widget">
        <h4>All Financial Calculators</h4>
        <div class="sidebar-links">
${links}
        </div>
      </div>`;
}

function buildRelatedTools(related) {
  const cards = related.map(r => `      <div class="related-card">
        <span class="related-card-icon">${r.icon}</span>
        <h4 class="related-card-title">${r.title}</h4>
        <p class="related-card-desc">${r.desc}</p>
        <a href="/${r.slug}/" class="related-card-link">Calculate →</a>
      </div>`).join('\n');
  return `  <section class="related-tools-section">
    <h3>Related Calculators</h3>
    <div class="related-grid">
${cards}
    </div>
  </section>`;
}

function buildFooter() {
  const calcLinks = SIDEBAR.slice(0, 12).map(s =>
    `          <li><a href="/${s.slug}/">${s.label}</a></li>`
  ).join('\n');
  return `  <footer class="footer">
    <div class="footer-inner">
      <div class="footer-brand">
        <a href="/" class="logo"><span class="logo-icon">₹</span>Daily Finance <span class="logo-fin">Calculator</span></a>
        <p>Free financial calculators for India.<br>No signup. No data stored. Always free.<br>Updated for FY 2025-26.</p>
      </div>
      <div class="footer-links-group">
        <h4>Popular Calculators</h4>
        <ul>
${calcLinks}
          <li><a href="/#tools">See all 21 calculators →</a></li>
        </ul>
      </div>
      <div class="footer-links-group">
        <h4>Company</h4>
        <ul>
          <li><a href="/about/">About Us</a></li>
          <li><a href="/contact/">Contact Us</a></li>
          <li><a href="/privacy/">Privacy Policy</a></li>
          <li><a href="/terms/">Terms &amp; Conditions</a></li>
          <li><a href="/disclaimer/">Financial Disclaimer</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <p>&copy; 2026 Daily Finance Calculator. All rights reserved. | <a href="/privacy/">Privacy</a> | <a href="/terms/">Terms</a> | Not financial advice.</p>
    </div>
  </footer>`;
}

function buildPage(tool) {
  const canonical = `https://dailyfinancecalculator.com/${tool.slug}/`;
  const inputsHtml = tool.inputs.map(buildInput).join('\n');
  const resultHtml = buildResultCard(tool);
  const faqSchema = buildFaqSchema(tool.faqs);
  const faqSection = buildFaqSection(tool.faqs);
  const sidebar = buildSidebar(tool.slug);
  const related = buildRelatedTools(tool.related);
  const footer = buildFooter();

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${GA_ID}');
  </script>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS_CLIENT}" crossorigin="anonymous"></script>

  <title>${tool.title}</title>
  <meta name="description" content="${tool.metaDesc}" />
  <meta name="keywords" content="${tool.keywords}" />
  <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />
  <link rel="canonical" href="${canonical}" />

  <meta property="og:type" content="website" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:title" content="${tool.ogTitle}" />
  <meta property="og:description" content="${tool.ogDesc}" />
  <meta property="og:site_name" content="Daily Finance Calculator" />
  <meta property="og:locale" content="en_IN" />

  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "${tool.schemaName}",
    "url": "${canonical}",
    "description": "${tool.schemaDesc}",
    "applicationCategory": "FinanceApplication",
    "operatingSystem": "Web",
    "offers": { "@type": "Offer", "price": "0", "priceCurrency": "INR" },
    "author": { "@type": "Organization", "name": "Daily Finance Calculator" }
  }
  </script>
${faqSchema}

  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="../_shared/style.css" />
</head>
<body>

  <nav class="navbar" id="navbar">
    <div class="nav-inner">
      <a href="/" class="logo" aria-label="Home"><span class="logo-icon">₹</span>Daily Finance <span class="logo-fin">Calculator</span></a>
      <ul class="nav-links" id="nav-links">
        <li><a href="/#tools">Calculators</a></li>
        <li><a href="/#faq">FAQ</a></li>
        <li><a href="/about/">About</a></li>
        <li><a href="/contact/">Contact</a></li>
      </ul>
      <button class="hamburger" id="hamburger" aria-label="Menu">☰</button>
    </div>
  </nav>

  <header class="calc-page-header">
    <div class="breadcrumb">
      <a href="/">Home</a>
      <span class="breadcrumb-sep">&gt;</span>
      <a href="/#tools">Calculators</a>
      <span class="breadcrumb-sep">&gt;</span>
      <span>${tool.breadcrumb}</span>
    </div>
    <h1>${tool.h1}</h1>
    <p>${tool.heroDesc}</p>
  </header>

  <div class="calc-layout-container">
    <div class="calc-main-col">

      <div class="ad-slot-above-fold">
        <span class="ad-tag-label">Advertisement</span>
        <ins class="adsbygoogle" style="display:block"
             data-ad-client="${ADS_CLIENT}"
             data-ad-slot="XXXXXXXXXX"
             data-ad-format="horizontal"
             data-full-width-responsive="true"></ins>
        <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
      </div>

      <div class="calc-panel active" style="padding: 0; background: transparent; border: none;">
        <div class="calc-grid">
          <div class="calc-inputs">
            <h3 class="calc-title">${tool.inputsTitle || 'Enter Details'}</h3>
            <p class="calc-desc">${tool.inputsDesc || ''}</p>
${inputsHtml}
          </div>
          <div class="calc-results">
${resultHtml}
          </div>
        </div>
      </div>

      <div class="ad-slot-results-adjacent">
        <span class="ad-tag-label">Advertisement</span>
        <ins class="adsbygoogle" style="display:block; text-align:center;"
             data-ad-layout="in-article"
             data-ad-format="fluid"
             data-ad-client="${ADS_CLIENT}"
             data-ad-slot="XXXXXXXXXX"></ins>
        <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
      </div>

      <article class="calc-guide-content">
${tool.article}
      </article>

${faqSection}

    </div>

    <aside class="calc-sidebar-col">
${sidebar}

      <div class="ad-slot-sidebar">
        <span class="ad-tag-label">Advertisement</span>
        <ins class="adsbygoogle" style="display:block"
             data-ad-client="${ADS_CLIENT}"
             data-ad-slot="XXXXXXXXXX"
             data-ad-format="rectangle, vertical"
             data-full-width-responsive="true"></ins>
        <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
      </div>
    </aside>
  </div>

${related}

${footer}

  <script src="../_shared/app.js"></script>
  <script src="../_shared/phase2.js"></script>
</body>
</html>
`;
}

/* ═══════════════════════════════════
   TOOL CONFIGS — 12 Phase 2 calculators
═══════════════════════════════════ */
const TOOLS = [];

/* ── 10. Home Loan EMI ───────────────────── */
TOOLS.push({
  slug: 'home-loan-emi',
  title: 'Home Loan EMI Calculator — Monthly Installment, Interest & Amortization | Daily Finance Calculator',
  metaDesc: 'Free online Home Loan EMI Calculator for India. Instantly calculate monthly EMI, total interest, and total payment for home loans from ₹1 lakh to ₹5 crore. Updated for 2025 bank rates.',
  keywords: 'home loan emi calculator, home loan calculator india, home loan monthly emi, housing loan emi, home loan interest calculator, SBI home loan emi, HDFC home loan emi, prepayment calculator',
  ogTitle: 'Home Loan EMI Calculator India — Monthly EMI & Interest',
  ogDesc: 'Instantly calculate home loan EMI, total interest, and total payment. Compare tenures and rates.',
  schemaName: 'Home Loan EMI Calculator India - Daily Finance Calculator',
  schemaDesc: 'Calculate home loan monthly EMI, total interest paid, and total payment across loan tenure.',
  breadcrumb: 'Home Loan EMI Calculator',
  h1: 'Home Loan EMI Calculator',
  heroDesc: 'Calculate your home loan monthly EMI, total interest payable, and complete payment schedule. Compare different loan amounts, interest rates, and tenures to find the best fit for your budget.',
  inputsTitle: 'Home Loan Details',
  inputsDesc: 'Enter your loan amount, bank interest rate, and preferred tenure.',
  inputs: [
    { id: 'hl-principal', label: 'Loan Amount (₹)', type: 'number', min: 100000, max: 50000000, step: 50000, default: 3000000, rangeMin: 100000, rangeMax: 50000000, rangeStep: 50000, rangeLabels: ['₹1L', '₹5Cr'] },
    { id: 'hl-rate', label: 'Interest Rate (% p.a.)', type: 'number', min: 5, max: 15, step: 0.05, default: 8.5, rangeLabels: ['5%', '15%'] },
    { id: 'hl-tenure', label: 'Loan Tenure (Years)', type: 'number', min: 5, max: 30, step: 1, default: 20, rangeLabels: ['5 yr', '30 yr'] },
  ],
  result: {
    mainLabel: 'Monthly EMI',
    mainId: 'hl-result',
    items: [
      { dotClass: 'dot-principal', label: 'Principal Amount', valueId: 'hl-principal-out' },
      { dotClass: 'dot-interest', label: 'Total Interest', valueId: 'hl-interest-out' },
      { dotClass: 'dot-total', label: 'Total Payment', valueId: 'hl-total-out', total: true },
    ],
    chart: { id: 'hl-chart', legend: ['Principal', 'Interest'] },
  },
  article: `        <h2>How is Home Loan EMI Calculated?</h2>
        <p>Your home loan <strong>EMI (Equated Monthly Installment)</strong> is a fixed monthly payment that includes both principal and interest. It is calculated using the standard loan amortization formula:</p>
        <blockquote>
          <p><strong>EMI = P × r × (1 + r)<sup>n</sup> / [(1 + r)<sup>n</sup> − 1]</strong></p>
        </blockquote>
        <ul>
          <li><strong>P</strong> = Principal loan amount (e.g. ₹30,00,000)</li>
          <li><strong>r</strong> = Monthly interest rate = (annual rate) / 12 / 100</li>
          <li><strong>n</strong> = Total months (tenure in years × 12)</li>
        </ul>
        <h3>Worked Example — ₹30 lakh home loan at 8.5% for 20 years</h3>
        <p>For a ₹30,00,000 home loan at 8.5% annual interest for 20 years: monthly rate r = 8.5/12/100 = 0.007083, n = 240 months. EMI ≈ <strong>₹26,035</strong>. Total paid over 20 years = ₹62,48,400. Total interest = ₹32,48,400 — more than the original loan.</p>
        <h3>Should you choose a longer or shorter tenure?</h3>
        <p>A longer tenure lowers your EMI but increases total interest sharply. For the same ₹30L loan at 8.5%: 15-year EMI is ₹29,542 (total interest ₹23.17L), 20-year is ₹26,035 (₹32.48L interest), 30-year is ₹23,068 (₹53.04L interest). Pick the shortest tenure your monthly budget comfortably allows.</p>
        <h3>Prepayment benefits</h3>
        <p>Any prepayment on a home loan goes entirely toward principal, which reduces future interest. Even one extra EMI per year can shave 4-5 years off a 20-year loan. There is no prepayment penalty on floating-rate home loans in India (RBI mandate). Our Home Loan EMI Calculator shows the base schedule; use Excel to model prepayments for your specific case.</p>
        <h3>Tax benefits (Old Regime)</h3>
        <p>Under Section 80C, you can claim up to ₹1.5 lakh deduction on principal repayment. Under Section 24(b), interest on a home loan for a self-occupied property is deductible up to ₹2 lakh per financial year. For a let-out property, the full interest is deductible against rental income. The New Regime does not allow these deductions — factor this into your Old vs New Regime decision.</p>`,
  faqs: [
    { q: 'What is a home loan EMI?', a: 'A home loan EMI is a fixed monthly payment combining principal repayment and interest. The amount stays constant through the tenure (for fixed-rate loans) or adjusts periodically (for floating-rate loans). Early EMIs are mostly interest; later EMIs are mostly principal.' },
    { q: 'How is home loan EMI calculated?', a: 'Using EMI = P × r × (1+r)^n / ((1+r)^n − 1), where P is the principal, r is the monthly interest rate, and n is the total months. For ₹30 lakh at 8.5% for 20 years, EMI ≈ ₹26,035.' },
    { q: 'What is a good home loan interest rate in India (2025)?', a: 'Most major banks (SBI, HDFC, ICICI, Axis, Kotak) offer home loan rates between 8.25% and 9.50% as of 2025. Rates depend on your credit score (750+ gets best), loan amount, and whether the loan is fixed or floating. Compare at least 3 banks before signing.' },
    { q: 'Should I prepay my home loan or invest the surplus?', a: 'If your home loan is at 8.5% and you can invest to earn above 8.5% after tax reliably (e.g. equity mutual funds over 10+ years), investing may beat prepaying. If markets are uncertain or you value guaranteed outcomes, prepaying is a guaranteed 8.5% risk-free return. Many families split the surplus.' },
    { q: 'Does this calculator account for processing fees and insurance?', a: 'No — it shows the pure EMI based on loan amount, rate, and tenure. Add processing fees (0.25-1% of loan), stamp duty, legal fees, and optional home loan insurance separately when planning your total outflow.' },
    { q: 'Can I use this for a top-up loan or balance transfer?', a: 'Yes. Enter the top-up amount or transferred loan balance, the new rate, and remaining tenure. Just be aware that balance transfers often reset your tenure clock and may have small fees.' },
  ],
  related: [
    { slug: 'emi', icon: '🏠', title: 'EMI Calculator', desc: 'General EMI for any loan type.' },
    { slug: 'salary-ctc', icon: '💼', title: 'Salary CTC Calculator', desc: 'Check your in-hand to plan maximum affordable EMI.' },
    { slug: 'income-tax', icon: '📋', title: 'Income Tax Calculator', desc: 'See Old vs New Regime impact on home loan deductions.' },
  ],
});

/* ── 11. Car Loan EMI ───────────────────── */
TOOLS.push({
  slug: 'car-loan-emi',
  title: 'Car Loan EMI Calculator — Monthly Installment, Interest | Daily Finance Calculator',
  metaDesc: 'Free Car Loan EMI Calculator. Calculate monthly installment for new and used car loans from ₹50,000 to ₹1 crore. Compare tenures and rates across banks.',
  keywords: 'car loan emi calculator, new car loan emi, used car loan calculator, car loan interest, auto loan emi india, SBI car loan emi, HDFC car loan emi',
  ogTitle: 'Car Loan EMI Calculator India',
  ogDesc: 'Calculate car loan monthly EMI, total interest, and total payment instantly.',
  schemaName: 'Car Loan EMI Calculator - Daily Finance Calculator',
  schemaDesc: 'Calculate car loan EMI with interest and total payment breakdown.',
  breadcrumb: 'Car Loan EMI Calculator',
  h1: 'Car Loan EMI Calculator',
  heroDesc: 'Quickly calculate your car loan EMI for new or used cars. Compare 3, 5, and 7-year tenures to balance monthly affordability against total interest paid.',
  inputsTitle: 'Car Loan Details',
  inputsDesc: 'Enter loan amount, interest rate, and tenure.',
  inputs: [
    { id: 'car-principal', label: 'Loan Amount (₹)', type: 'number', min: 50000, max: 10000000, step: 10000, default: 800000, rangeLabels: ['₹50K', '₹1Cr'] },
    { id: 'car-rate', label: 'Interest Rate (% p.a.)', type: 'number', min: 6, max: 18, step: 0.1, default: 10, rangeLabels: ['6%', '18%'] },
    { id: 'car-tenure', label: 'Tenure (Years)', type: 'number', min: 1, max: 8, step: 1, default: 5, rangeLabels: ['1 yr', '8 yr'] },
  ],
  result: {
    mainLabel: 'Monthly EMI',
    mainId: 'car-result',
    items: [
      { dotClass: 'dot-principal', label: 'Principal', valueId: 'car-principal-out' },
      { dotClass: 'dot-interest', label: 'Total Interest', valueId: 'car-interest-out' },
      { dotClass: 'dot-total', label: 'Total Payment', valueId: 'car-total-out', total: true },
    ],
    chart: { id: 'car-chart', legend: ['Principal', 'Interest'] },
  },
  article: `        <h2>Car Loan EMI — How it Works</h2>
        <p>A car loan is a secured loan where the vehicle itself is the collateral. Banks typically finance up to 85-100% of the on-road price for new cars, and 70-80% of the valuation for used cars. Tenures range from 1 to 7 years; longer tenures reduce EMI but increase total interest.</p>
        <h3>New vs Used Car Loan Rates (2025)</h3>
        <p>New car loan rates in India run from 8.5% to 11% p.a. at major banks (SBI, HDFC, ICICI, Kotak). Used car loans are 11% to 15% because the asset depreciates faster. Credit score ≥750 unlocks the best rates; ≤650 may add 2-3% to the rate.</p>
        <h3>Worked Example — ₹8 lakh car loan at 10% for 5 years</h3>
        <p>For ₹8,00,000 at 10% p.a. over 5 years: monthly EMI ≈ <strong>₹16,998</strong>. Total paid = ₹10.20L. Interest = ₹2.20L (27.5% of loan).</p>
        <h3>Processing fees and hidden costs</h3>
        <p>Car loans usually carry a processing fee of 0.5-1% of the loan amount (often capped at ₹10,000). Dealer financing may bundle in insurance, extended warranty, or RSA charges — always ask for an itemised breakdown and compare against your bank's direct loan.</p>
        <h3>Should you take the full tenure?</h3>
        <p>A car depreciates 15-20% in year one and 50% by year five. A 7-year loan often means you still owe more than the car is worth in years 3-4 (negative equity). A 3-5 year tenure keeps you aligned with the asset's value.</p>`,
  faqs: [
    { q: 'How much car loan EMI can I afford?', a: 'A common rule: total EMIs (all loans) should not exceed 40% of take-home pay, and car EMI alone should stay under 15%. If take-home is ₹80,000/month, keep car EMI below ₹12,000.' },
    { q: 'Can I prepay a car loan?', a: 'Yes. Most banks allow part-prepayment after 6-12 months, with a 2-5% prepayment fee on the prepaid amount (not the full loan). Foreclosure (closing the loan early) attracts similar fees. Fixed-rate car loans always carry prepayment charges.' },
    { q: 'What is the cheapest car loan tenure?', a: 'Shortest tenure you can afford — total interest grows roughly linearly with tenure. For ₹8L at 10%: 3-year total interest is ₹1.28L, 5-year is ₹2.20L, 7-year is ₹3.19L.' },
    { q: 'Do I need insurance for a car loan?', a: 'Yes, comprehensive motor insurance is mandatory for the full loan tenure. Banks often insist on their partner insurer — you are legally free to buy from any insurer as long as the policy is hypothecated to the bank. Compare 2-3 options before accepting the dealer\'s quote.' },
    { q: 'Can I get a used car loan?', a: 'Yes. Most major banks and NBFCs offer used car loans up to 70-80% of the valuation for cars less than 5 years old. Rates are 2-3% higher than new car loans. The car must pass bank-mandated inspection.' },
    { q: 'What is on-road price vs ex-showroom price?', a: 'Ex-showroom = base invoice. On-road = ex-showroom + road tax + insurance + registration + handling. Your loan should be calculated on on-road price for an accurate EMI.' },
  ],
  related: [
    { slug: 'emi', icon: '🏠', title: 'EMI Calculator', desc: 'General EMI for any loan.' },
    { slug: 'personal-loan-emi', icon: '💳', title: 'Personal Loan EMI', desc: 'Alternative to a car loan for small vehicles.' },
    { slug: 'home-loan-emi', icon: '🏡', title: 'Home Loan EMI', desc: 'Compare with your home loan EMI.' },
  ],
});

/* ── 12. Personal Loan EMI ───────────────────── */
TOOLS.push({
  slug: 'personal-loan-emi',
  title: 'Personal Loan EMI Calculator — Instant Monthly Installment | Daily Finance Calculator',
  metaDesc: 'Free Personal Loan EMI Calculator. Calculate monthly EMI, interest, and total payment for unsecured personal loans from ₹10,000 to ₹50 lakh.',
  keywords: 'personal loan emi calculator, personal loan interest, personal loan india, unsecured loan emi, Bajaj Finserv personal loan, HDFC personal loan emi, instant personal loan',
  ogTitle: 'Personal Loan EMI Calculator India',
  ogDesc: 'Instantly calculate personal loan EMI, interest, and total payment.',
  schemaName: 'Personal Loan EMI Calculator - Daily Finance Calculator',
  schemaDesc: 'Calculate personal loan monthly EMI with interest and total payment.',
  breadcrumb: 'Personal Loan EMI Calculator',
  h1: 'Personal Loan EMI Calculator',
  heroDesc: 'Calculate your personal loan EMI for any amount and tenure. Personal loans are unsecured — rates are higher (10-24%), so check the total cost carefully before borrowing.',
  inputsTitle: 'Loan Details',
  inputsDesc: 'Enter the loan amount, interest rate, and tenure.',
  inputs: [
    { id: 'pl-principal', label: 'Loan Amount (₹)', type: 'number', min: 10000, max: 5000000, step: 10000, default: 500000, rangeLabels: ['₹10K', '₹50L'] },
    { id: 'pl-rate', label: 'Interest Rate (% p.a.)', type: 'number', min: 8, max: 30, step: 0.1, default: 14, rangeLabels: ['8%', '30%'] },
    { id: 'pl-tenure', label: 'Tenure (Years)', type: 'number', min: 1, max: 7, step: 1, default: 3, rangeLabels: ['1 yr', '7 yr'] },
  ],
  result: {
    mainLabel: 'Monthly EMI',
    mainId: 'pl-result',
    items: [
      { dotClass: 'dot-principal', label: 'Principal', valueId: 'pl-principal-out' },
      { dotClass: 'dot-interest', label: 'Total Interest', valueId: 'pl-interest-out' },
      { dotClass: 'dot-total', label: 'Total Payment', valueId: 'pl-total-out', total: true },
    ],
    chart: { id: 'pl-chart', legend: ['Principal', 'Interest'] },
  },
  article: `        <h2>What is a Personal Loan?</h2>
        <p>A <strong>personal loan</strong> is an unsecured consumer loan with no collateral requirement — the bank lends based on your credit score, income, and employment stability. Typical uses: medical emergency, wedding, home renovation, debt consolidation, or short-term cash gap. Amounts range from ₹10,000 to ₹50 lakh; tenures from 1 to 7 years.</p>
        <h3>Why personal loans are expensive</h3>
        <p>Because there is no collateral, the bank takes on all the credit risk. Rates are 10% to 24% p.a. — far higher than home loan (~8.5%) or car loan (~10%). A borrower with a 750+ CIBIL score and stable corporate salary can secure 10.5-13%; a thinner credit profile pays 18-24%.</p>
        <h3>Worked Example — ₹5 lakh at 14% for 3 years</h3>
        <p>For ₹5,00,000 at 14% p.a. over 3 years: EMI ≈ <strong>₹17,090</strong>. Total paid = ₹6.15L. Interest = ₹1.15L (23% of loan in 3 years). Stretch to 5 years and EMI drops to ₹11,634 but total interest climbs to ₹1.98L.</p>
        <h3>Should you take a personal loan?</h3>
        <p>Use personal loans for genuine one-off needs that cannot wait, not for discretionary spending or stock market investing. Compare the total cost (EMI × months − principal) against the alternative — a credit card at 36-42% is almost always worse; a top-up home loan at 9% is almost always better if you own a home.</p>
        <h3>Watch out for processing fees</h3>
        <p>Personal loan processing fees are 1-3% of the loan amount, non-refundable, and deducted from the disbursed amount — meaning a ₹5L loan with 2% fee disburses ₹4.9L but you repay ₹5L × EMI. Factor this into your real effective rate.</p>`,
  faqs: [
    { q: 'What is a good personal loan interest rate?', a: 'In India 2025: 10.5-13% with a CIBIL score of 750+ and a stable corporate job. 14-18% for 700-749 score or self-employed. 18-24% below 700 or thin credit file. Shop at least 3 banks + Bajaj Finserv/HDB/Tata Capital.' },
    { q: 'How much personal loan can I get?', a: 'Banks typically approve 10-24x monthly income. If you take home ₹60,000/month, approved amount ranges from ₹6L to ₹14L. Existing EMIs reduce this — total EMIs across all loans typically capped at 50% of income.' },
    { q: 'Should I prepay a personal loan?', a: 'Almost always yes, especially if the rate is above 14%. There is no better guaranteed "investment" than clearing a 14% debt. Most banks allow prepayment after 6-12 months; foreclosure fee is 2-5% of outstanding (or zero in some fintech offerings — ask).' },
    { q: 'Can I get a personal loan with low CIBIL?', a: 'Below 650, most major banks will decline. NBFCs and some fintechs may approve at 22-26% rates with higher processing fees. It is almost always better to delay and rebuild your score (6-12 months of clean repayment adds 50-100 points).' },
    { q: 'What happens if I miss an EMI?', a: 'A single bounce triggers late payment fees (₹500-1000) and a credit score hit (30-80 points). Three consecutive misses puts the account into collection and lowers your CIBIL by 100+ points, affecting future loan eligibility for 2-3 years.' },
    { q: 'Personal loan vs credit card loan — which is cheaper?', a: 'Personal loan is almost always cheaper. Credit card APR in India is 36-42%. Converting a credit card outstanding to a bank personal loan at 14% can halve your interest cost. Do the math on remaining tenure before switching.' },
  ],
  related: [
    { slug: 'emi', icon: '🏠', title: 'EMI Calculator', desc: 'General EMI for any loan.' },
    { slug: 'car-loan-emi', icon: '🚗', title: 'Car Loan EMI', desc: 'Secured loan — typically cheaper.' },
    { slug: 'home-loan-emi', icon: '🏡', title: 'Home Loan EMI', desc: 'Lowest-rate loan — can top up for most needs.' },
  ],
});

/* ── 13. HRA ───────────────────── */
TOOLS.push({
  slug: 'hra',
  title: 'HRA Calculator India — House Rent Allowance Exemption Under Section 10(13A) | Daily Finance Calculator',
  metaDesc: 'Free HRA Calculator for India. Instantly compute your HRA exemption under Section 10(13A), identify the lowest of the three conditions, and see your taxable HRA.',
  keywords: 'HRA calculator, HRA exemption, section 10(13A), house rent allowance india, HRA tax benefit, metro HRA calculation, non-metro HRA',
  ogTitle: 'HRA Calculator India — Section 10(13A) Exemption',
  ogDesc: 'Calculate HRA exemption and taxable HRA. Metro vs non-metro rules applied automatically.',
  schemaName: 'HRA Calculator India - Daily Finance Calculator',
  schemaDesc: 'Calculate House Rent Allowance tax exemption under Section 10(13A) of the Income Tax Act.',
  breadcrumb: 'HRA Calculator',
  h1: 'HRA Calculator',
  heroDesc: 'Calculate your House Rent Allowance tax exemption under Section 10(13A). The exempt amount is the MINIMUM of three conditions — we compute all three automatically and show which one applies.',
  inputsTitle: 'Enter HRA Details',
  inputsDesc: 'All amounts should be annual figures. Metro = Delhi, Mumbai, Chennai, Kolkata.',
  inputs: [
    { id: 'hra-basic', label: 'Basic Salary (Annual) ₹', type: 'number', min: 100000, max: 5000000, step: 10000, default: 600000, rangeLabels: ['₹1L', '₹50L'] },
    { id: 'hra-received', label: 'HRA Received (Annual) ₹', type: 'number', min: 50000, max: 2500000, step: 5000, default: 240000, rangeLabels: ['₹50K', '₹25L'] },
    { id: 'hra-rent', label: 'Actual Rent Paid (Annual) ₹', type: 'number', min: 50000, max: 2500000, step: 5000, default: 300000, rangeLabels: ['₹50K', '₹25L'] },
    { id: 'hra-city', label: 'City Type', type: 'select', default: 'metro', options: [{ value: 'metro', label: 'Metro (Delhi/Mumbai/Chennai/Kolkata)' }, { value: 'non-metro', label: 'Non-Metro (all other cities)' }] },
  ],
  result: {
    mainLabel: 'HRA Exemption',
    mainId: 'hra-exemption',
    items: [
      { dotClass: 'dot-principal', label: 'Condition 1: Actual HRA received', valueId: 'hra-cond1' },
      { dotClass: 'dot-principal', label: 'Condition 2: Rent − 10% of Basic', valueId: 'hra-cond2' },
      { dotClass: 'dot-principal', label: 'Condition 3: 50%/40% of Basic', valueId: 'hra-cond3' },
      { dotClass: 'dot-interest', label: 'Taxable HRA', valueId: 'hra-taxable', total: true },
    ],
    chart: { id: 'hra-chart', legend: ['Exempt', 'Taxable'] },
  },
  article: `        <h2>What is HRA and how is it exempted?</h2>
        <p><strong>House Rent Allowance (HRA)</strong> is a salary component paid by employers to employees living in rented accommodation. Under <strong>Section 10(13A)</strong> of the Income Tax Act (Old Regime only), part of HRA is exempt from tax. The exempt amount is the <strong>MINIMUM</strong> of these three:</p>
        <ol>
          <li><strong>Actual HRA received</strong> from the employer (annual)</li>
          <li><strong>Actual rent paid</strong> minus <strong>10% of Basic Salary</strong> (annual)</li>
          <li><strong>50% of Basic Salary</strong> if living in a metro (Delhi, Mumbai, Chennai, Kolkata), <strong>40% of Basic Salary</strong> otherwise (annual)</li>
        </ol>
        <p>Whichever is smallest = your exemption. The difference between HRA received and the exemption is taxable salary.</p>
        <h3>Example — Metro employee</h3>
        <p>Rohan works in Mumbai with Basic salary ₹6,00,000/year, HRA received ₹2,40,000/year, actual rent paid ₹3,00,000/year.</p>
        <ul>
          <li>Condition 1: ₹2,40,000</li>
          <li>Condition 2: ₹3,00,000 − (10% × ₹6,00,000) = ₹3,00,000 − ₹60,000 = ₹2,40,000</li>
          <li>Condition 3: 50% × ₹6,00,000 = ₹3,00,000</li>
        </ul>
        <p>Minimum = ₹2,40,000 → Rohan's full HRA is exempt. Taxable HRA = ₹0.</p>
        <h3>HRA exemption under New Regime — not available</h3>
        <p>The New Tax Regime (default from FY 2024-25) <strong>does not allow HRA exemption</strong>. If your HRA exemption is significant (₹1L+), compare total tax under both regimes before opting — use our <a href="/income-tax/">Income Tax Calculator</a>.</p>
        <h3>Living with parents?</h3>
        <p>You can claim HRA even if you pay rent to your parents, as long as (a) you actually pay rent (bank transfer monthly, keep records), (b) your parents own the property, (c) your parents declare the rent as income on their own return. Casual oral arrangements fail scrutiny — get a signed rent agreement.</p>
        <h3>HRA without staying in rented accommodation</h3>
        <p>If you live in your own house or rent-free employer-provided accommodation, the full HRA is taxable. Likewise if you cannot provide rent receipts for rent above ₹1 lakh/year, you need the landlord's PAN.</p>`,
  faqs: [
    { q: 'What are the metro cities for HRA calculation?', a: 'Only Delhi, Mumbai, Chennai, and Kolkata are classified as metros under Section 10(13A). Even large cities like Bengaluru, Hyderabad, Pune, Ahmedabad, and Gurgaon are treated as non-metro for HRA — they get the 40% cap, not 50%.' },
    { q: 'Is HRA exemption available under the New Regime?', a: 'No. The New Tax Regime (default from FY 2024-25) does not allow HRA exemption or most 80C/80D deductions. If your HRA exemption is significant, run the numbers in both regimes before opting.' },
    { q: 'Can I claim HRA if I pay rent to my parents?', a: 'Yes, legally. Three conditions: (1) you actually transfer rent monthly (bank transfer, not cash), (2) your parents own the property (not jointly with you), (3) your parents declare the rent as income on their ITR. Have a written rent agreement.' },
    { q: 'Do I need rent receipts to claim HRA?', a: 'For rent up to ₹1 lakh/year (₹8,333/month): rent receipts suffice. Above ₹1 lakh/year: you must also provide the landlord\'s PAN. Without PAN, employer may disallow the exemption at TDS stage.' },
    { q: 'What if I have no HRA component in my salary?', a: 'You cannot claim HRA exemption under Section 10(13A). But if you pay rent and have no HRA, you can claim up to ₹60,000/year under Section 80GG (Old Regime only) — far lower limit.' },
    { q: 'Can I claim HRA and home loan interest both?', a: 'Yes, under the Old Regime. HRA exemption applies to rent paid; Section 24(b) interest deduction (up to ₹2L) applies to your owned home loan. You just need to genuinely rent and live somewhere other than your owned home (e.g. different city for work).' },
  ],
  related: [
    { slug: 'income-tax', icon: '📋', title: 'Income Tax Calculator', desc: 'See full tax under Old vs New Regime.' },
    { slug: 'salary-ctc', icon: '💼', title: 'Salary CTC Calculator', desc: 'See how HRA fits into your in-hand salary.' },
    { slug: 'home-loan-emi', icon: '🏡', title: 'Home Loan EMI', desc: 'Section 24(b) interest + HRA both allowed.' },
  ],
});

/* ── 14. Gratuity ───────────────────── */
TOOLS.push({
  slug: 'gratuity',
  title: 'Gratuity Calculator India — Payment of Gratuity Act Formula, ₹20 Lakh Cap | Daily Finance Calculator',
  metaDesc: 'Free Gratuity Calculator for India. Instantly calculate gratuity under the Payment of Gratuity Act using (Basic+DA) × 15/26 × years of service. Includes ₹20 lakh cap.',
  keywords: 'gratuity calculator, gratuity formula, payment of gratuity act, gratuity exemption, gratuity eligibility, gratuity amount india, 5 years gratuity',
  ogTitle: 'Gratuity Calculator India',
  ogDesc: 'Calculate gratuity under the Payment of Gratuity Act with the official formula.',
  schemaName: 'Gratuity Calculator - Daily Finance Calculator',
  schemaDesc: 'Calculate gratuity amount under the Payment of Gratuity Act, 1972.',
  breadcrumb: 'Gratuity Calculator',
  h1: 'Gratuity Calculator',
  heroDesc: 'Calculate your gratuity under the Payment of Gratuity Act, 1972. Eligibility starts at 5 years of continuous service. The maximum tax-free gratuity is capped at ₹20 lakh.',
  inputsTitle: 'Gratuity Details',
  inputsDesc: 'Enter your LAST drawn monthly Basic + Dearness Allowance.',
  inputs: [
    { id: 'grat-salary', label: 'Last Drawn Basic + DA (Monthly) ₹', type: 'number', min: 10000, max: 500000, step: 1000, default: 50000, rangeLabels: ['₹10K', '₹5L'] },
    { id: 'grat-years', label: 'Years of Service', type: 'number', min: 5, max: 40, step: 1, default: 10, rangeLabels: ['5 yr', '40 yr'] },
  ],
  result: {
    mainLabel: 'Gratuity Amount (Capped)',
    mainId: 'grat-result',
    items: [
      { dotClass: 'dot-principal', label: 'Effective Years of Service', valueId: 'grat-effective-years' },
      { dotClass: 'dot-principal', label: 'Formula Value (uncapped)', valueId: 'grat-formula' },
      { dotClass: 'dot-interest', label: '₹20 lakh cap exceeded?', valueId: 'grat-exceeded' },
    ],
  },
  article: `        <h2>Gratuity Formula under the Payment of Gratuity Act</h2>
        <p>The Payment of Gratuity Act, 1972 covers employees in establishments with 10+ employees. The official formula is:</p>
        <blockquote>
          <p><strong>Gratuity = (Last Basic + DA) × 15 / 26 × Years of Service</strong></p>
        </blockquote>
        <ul>
          <li><strong>Last Basic + DA</strong>: Your LAST drawn monthly Basic salary + Dearness Allowance (monthly figure).</li>
          <li><strong>15/26</strong>: 15 days of wages for every year of service, calculated on a 26-day working month.</li>
          <li><strong>Years of Service</strong>: Rounded up if 6 months or more completed in the last year. Example: 10 years 7 months = 11 years. 10 years 4 months = 10 years.</li>
        </ul>
        <h3>Worked Example — 10 years of service at ₹50,000 monthly</h3>
        <p>Gratuity = ₹50,000 × (15/26) × 10 = ₹50,000 × 0.5769 × 10 = <strong>₹2,88,462</strong>.</p>
        <p>If service was 10 years 7 months (rounds to 11): ₹50,000 × 0.5769 × 11 = ₹3,17,308.</p>
        <h3>₹20 lakh tax-free cap</h3>
        <p>The Payment of Gratuity Act caps the exempt amount at <strong>₹20 lakh</strong> in your lifetime (across all employers). Any excess is taxable in the year of receipt. For someone with high basic (₹2L+) and 25+ years of service, the formula often exceeds ₹20L and the excess attracts tax at slab rate.</p>
        <h3>Who is eligible?</h3>
        <ul>
          <li><strong>5+ years of continuous service</strong> in the same organisation (reduced to 4 years 240 days per some court judgments).</li>
          <li>Reduced service required if employee dies, is disabled, or company shuts down.</li>
          <li>Payable on resignation, retirement, superannuation, or termination (not dismissal for gross misconduct).</li>
        </ul>
        <h3>Not covered by the Act?</h3>
        <p>For employees in smaller firms not covered by the Act, gratuity is still often paid as per the employment contract. The formula typically used: Gratuity = (Basic + DA) × 15 / 30 × Years (30-day month, not 26). This yields a slightly lower amount. The ₹20L tax cap applies to half of the actual gratuity received here, under Section 10(10)(iii).</p>`,
  faqs: [
    { q: 'When am I eligible for gratuity?', a: 'After 5 years of continuous service in the same organisation. Some Supreme Court rulings reduce this to 4 years 240 days. Eligibility is waived if the employee dies or becomes disabled on the job.' },
    { q: 'How is "years of service" calculated?', a: 'Service beyond 6 months in the final year rounds UP. Example: 7 years 7 months = 8 years. 7 years 4 months = 7 years. 7 years exactly = 7 years.' },
    { q: 'Is gratuity tax-free?', a: 'Up to ₹20 lakh in your lifetime (across all employers combined) is tax-free under Section 10(10)(ii) for government/private employees covered by the Gratuity Act. Amounts above ₹20 lakh are taxable at slab rates in the year of receipt.' },
    { q: 'What if I leave before 5 years?', a: 'You are not entitled to gratuity under the Act. If your employment contract promises gratuity before 5 years, that is a contractual benefit — check with HR; amounts received are fully taxable with no ₹20L exemption.' },
    { q: 'What is included in "Basic + DA" for the formula?', a: 'Only Basic Salary and Dearness Allowance (DA). HRA, special allowance, bonus, overtime, employer PF contribution, and perks are excluded. Check your last salary slip or Form 16 for the exact figure.' },
    { q: 'Can my employer refuse to pay gratuity?', a: 'No, provided you are eligible and have not been terminated for gross misconduct. Employer must pay within 30 days of becoming due. Delay attracts interest at prevailing rates. If refused, file a complaint with the Controlling Authority (Labour Commissioner) under the Act.' },
  ],
  related: [
    { slug: 'nps', icon: '👴', title: 'NPS Calculator', desc: 'Plan your retirement corpus beyond gratuity.' },
    { slug: 'retirement', icon: '🌴', title: 'Retirement Planner', desc: 'Build the full retirement picture.' },
    { slug: 'ppf', icon: '📜', title: 'PPF Calculator', desc: 'Tax-free 15-year retirement savings.' },
  ],
});

/* ── 15. NPS ───────────────────── */
TOOLS.push({
  slug: 'nps',
  title: 'NPS Calculator — National Pension System Corpus & Monthly Pension | Daily Finance Calculator',
  metaDesc: 'Free NPS Calculator for India. Calculate your retirement corpus, lumpsum withdrawal, and monthly pension from the National Pension System (NPS Tier 1).',
  keywords: 'NPS calculator, national pension system, NPS retirement calculator, NPS annuity, NPS pension, NPS tier 1, NPS corpus',
  ogTitle: 'NPS Calculator India',
  ogDesc: 'Calculate NPS retirement corpus, lumpsum and monthly pension from annuity.',
  schemaName: 'NPS Calculator - Daily Finance Calculator',
  schemaDesc: 'Project National Pension System corpus and monthly pension at retirement.',
  breadcrumb: 'NPS Calculator',
  h1: 'NPS Calculator',
  heroDesc: 'Project your National Pension System (NPS Tier 1) corpus at retirement, the lumpsum withdrawal (up to 60%), and the monthly pension from the remaining annuity portion.',
  inputsTitle: 'NPS Details',
  inputsDesc: 'Enter your monthly contribution, current age, and expected returns.',
  inputs: [
    { id: 'nps-monthly', label: 'Monthly Contribution ₹', type: 'number', min: 500, max: 50000, step: 500, default: 5000, rangeLabels: ['₹500', '₹50K'] },
    { id: 'nps-cur-age', label: 'Current Age (Years)', type: 'number', min: 18, max: 60, step: 1, default: 30, rangeLabels: ['18', '60'] },
    { id: 'nps-ret-age', label: 'Retirement Age (Years)', type: 'number', min: 50, max: 70, step: 1, default: 60, rangeLabels: ['50', '70'] },
    { id: 'nps-return', label: 'Expected Return (% p.a.)', type: 'number', min: 6, max: 15, step: 0.5, default: 10, rangeLabels: ['6%', '15%'] },
    { id: 'nps-annuity-pct', label: 'Annuity Portion (% of Corpus)', type: 'number', min: 40, max: 100, step: 5, default: 40, rangeLabels: ['40%', '100%'] },
    { id: 'nps-annuity-rate', label: 'Annuity Rate (% p.a.)', type: 'number', min: 4, max: 10, step: 0.25, default: 6, rangeLabels: ['4%', '10%'] },
  ],
  result: {
    mainLabel: 'Monthly Pension',
    mainId: 'nps-pension',
    items: [
      { dotClass: 'dot-principal', label: 'Total Invested', valueId: 'nps-invested' },
      { dotClass: 'dot-interest', label: 'Corpus at Retirement', valueId: 'nps-corpus' },
      { dotClass: 'dot-principal', label: 'Lumpsum Withdrawal', valueId: 'nps-lumpsum' },
      { dotClass: 'dot-interest', label: 'Annuity Portion', valueId: 'nps-annuity-corpus' },
    ],
    chart: { id: 'nps-chart', legend: ['Invested', 'Returns'] },
  },
  article: `        <h2>How does NPS work?</h2>
        <p>The <strong>National Pension System (NPS)</strong> is a market-linked, voluntary retirement savings scheme regulated by PFRDA. During your working years you contribute to a <strong>Tier 1</strong> account; at age 60 (or earlier retirement), you must use <strong>at least 40% of the corpus to buy an annuity</strong> (which pays monthly pension), with up to 60% available as tax-free lumpsum.</p>
        <h3>NPS tax benefits</h3>
        <ul>
          <li><strong>Section 80C</strong>: Contributions up to ₹1.5 lakh (shared with PPF/EPF/ELSS/insurance).</li>
          <li><strong>Section 80CCD(1B)</strong>: Additional ₹50,000 exclusive to NPS — unique to this scheme.</li>
          <li><strong>Section 80CCD(2)</strong>: Employer contribution up to 10% of Basic+DA (14% for central government) — fully deductible, over and above 80C limit.</li>
          <li><strong>Lumpsum withdrawal (60%) is fully tax-free</strong> under Section 10(12A).</li>
          <li><strong>Annuity pension is taxable</strong> at your slab rate in the year of receipt.</li>
        </ul>
        <h3>Worked Example — ₹5,000/month from age 30 to 60</h3>
        <p>Monthly contribution ₹5,000 at 10% return for 30 years: FV ≈ <strong>₹1.14 crore</strong>. If you use 40% for annuity at 6%: annuity portion = ₹45.5L, generating ₹22,750/month pension; lumpsum = ₹68.3L (tax-free).</p>
        <h3>Should you use more than 40% for annuity?</h3>
        <p>The minimum is 40%. Using more (up to 100%) increases monthly pension but reduces tax-free lumpsum. A common strategy: take the 60% lumpsum, invest in a mix of SCSS + PMVVY + mutual funds for a self-managed income, which often beats annuity rates (6%) over a 20+ year retirement.</p>
        <h3>Risks and limitations</h3>
        <ul>
          <li>Returns are market-linked — equity exposure (up to 75% in "Active Choice") can drop in bad years.</li>
          <li>Partial withdrawal before 60 is restricted (max 25% of own contribution for specific purposes like education, marriage, home, medical).</li>
          <li>Annuity rates (6-7%) have historically lagged inflation — real purchasing power falls over a 25-year retirement.</li>
        </ul>`,
  faqs: [
    { q: 'What is the difference between NPS Tier 1 and Tier 2?', a: 'Tier 1 is the compulsory retirement account with tax benefits and a 60-year lock-in. Tier 2 is a voluntary savings account with no lock-in and no tax benefits — just an NPS-managed mutual fund for flexibility.' },
    { q: 'What returns can I expect from NPS?', a: 'Historical average: 9-11% p.a. depending on asset allocation. An Active Choice portfolio with 75% equity (allowed up to age 50) can deliver 11-13% over long horizons; a conservative all-bond portfolio delivers 7-8%.' },
    { q: 'Can I withdraw NPS before retirement?', a: 'Full exit before age 60 requires using 80% of corpus for annuity (only 20% as lumpsum). Partial withdrawals up to 25% of own contribution allowed after 3 years for specific purposes (child education/marriage, home, medical).' },
    { q: 'Why is 40% annuity mandatory?', a: 'It ensures a lifelong monthly pension so retirees do not exhaust their corpus. Downside: annuity rates are fixed by insurers and typically track long-term government bond yields (currently 6-7%), which may not keep pace with inflation.' },
    { q: 'Can I switch NPS fund managers?', a: 'Yes, once a year (free). You can also change asset allocation under Active Choice or Auto Choice. Choose between 8 PFMs (fund managers) — compare 5-year returns before switching.' },
    { q: 'Is NPS better than EPF?', a: 'NPS has higher potential returns (equity exposure) but no guarantee; EPF offers guaranteed 8.15-8.25% and principal protection. Many professionals do both — EPF for safety, NPS for growth + 80CCD(1B) extra deduction.' },
  ],
  related: [
    { slug: 'ppf', icon: '📜', title: 'PPF Calculator', desc: 'Guaranteed 7.1% tax-free savings.' },
    { slug: 'retirement', icon: '🌴', title: 'Retirement Planner', desc: 'Full retirement corpus planning.' },
    { slug: 'sip', icon: '📈', title: 'SIP Calculator', desc: 'Compare equity mutual fund SIP returns.' },
  ],
});

/* ── 16. RD ───────────────────── */
TOOLS.push({
  slug: 'rd',
  title: 'RD Calculator India — Recurring Deposit Maturity Amount | Daily Finance Calculator',
  metaDesc: 'Free RD Calculator for India. Calculate maturity value of a Recurring Deposit with quarterly compounding (SBI, HDFC, ICICI, Post Office RD). Updated 2025 rates.',
  keywords: 'RD calculator, recurring deposit calculator, RD maturity, post office RD, SBI RD calculator, HDFC RD, RD interest calculator india, monthly RD',
  ogTitle: 'RD Calculator India',
  ogDesc: 'Calculate RD maturity amount and interest earned with quarterly compounding.',
  schemaName: 'RD Calculator India - Daily Finance Calculator',
  schemaDesc: 'Calculate Recurring Deposit maturity amount with monthly contributions and quarterly compounding.',
  breadcrumb: 'RD Calculator',
  h1: 'RD Calculator (Recurring Deposit)',
  heroDesc: 'Calculate the maturity value of a Recurring Deposit (RD) with monthly contributions. Uses the standard quarterly compounding formula followed by SBI, HDFC, ICICI, Post Office, and most Indian banks.',
  inputsTitle: 'RD Details',
  inputsDesc: 'Enter your monthly deposit, interest rate, and tenure in months.',
  inputs: [
    { id: 'rd-monthly', label: 'Monthly Deposit ₹', type: 'number', min: 500, max: 100000, step: 500, default: 5000, rangeLabels: ['₹500', '₹1L'] },
    { id: 'rd-rate', label: 'Interest Rate (% p.a.)', type: 'number', min: 3, max: 10, step: 0.1, default: 6.5, rangeLabels: ['3%', '10%'] },
    { id: 'rd-tenure', label: 'Tenure (Months)', type: 'number', min: 6, max: 120, step: 3, default: 36, rangeLabels: ['6 mo', '120 mo'] },
  ],
  result: {
    mainLabel: 'Maturity Amount',
    mainId: 'rd-result',
    items: [
      { dotClass: 'dot-principal', label: 'Total Deposited', valueId: 'rd-invested' },
      { dotClass: 'dot-interest', label: 'Interest Earned', valueId: 'rd-interest' },
      { dotClass: 'dot-total', label: 'Total Value', valueId: 'rd-total', total: true },
    ],
    chart: { id: 'rd-chart', legend: ['Deposited', 'Interest'] },
  },
  article: `        <h2>What is a Recurring Deposit (RD)?</h2>
        <p>A <strong>Recurring Deposit (RD)</strong> is a savings instrument offered by banks and the Post Office where you deposit a fixed amount every month for a chosen tenure (6 months to 10 years). Interest is calculated on a quarterly compounding basis, and the entire maturity amount is paid at the end. RDs suit salaried individuals who want to build a corpus through disciplined monthly savings without taking market risk.</p>
        <h3>The Standard RD Formula</h3>
        <blockquote>
          <p><strong>M = R × [(1 + i)<sup>n</sup> − 1] / [1 − (1 + i)<sup>−1/3</sup>]</strong></p>
        </blockquote>
        <ul>
          <li><strong>M</strong> = Maturity amount</li>
          <li><strong>R</strong> = Monthly deposit</li>
          <li><strong>i</strong> = Quarterly interest rate (annual ÷ 400)</li>
          <li><strong>n</strong> = Number of quarters (months ÷ 3)</li>
        </ul>
        <p>This is the formula used by SBI, HDFC, ICICI, and most PSU banks. Post Office RD uses the same.</p>
        <h3>Worked Example — ₹5,000/month for 3 years at 6.5%</h3>
        <p>Depositing ₹5,000/month for 36 months at 6.5% p.a.: Total deposited = ₹1,80,000. Maturity ≈ <strong>₹1,98,490</strong>. Interest earned ≈ ₹18,490.</p>
        <h3>RD vs FD — which is better?</h3>
        <p>For the same total amount, an FD earns slightly more because the full principal compounds from day one. A ₹1,80,000 lumpsum FD at 6.5% for 3 years would mature to ~₹2,18,000 — about ₹20,000 more than the RD. But RD suits a monthly salary saver who cannot invest the whole amount upfront. For a windfall or existing cash, pick FD.</p>
        <h3>Tax on RD interest</h3>
        <p>RD interest is fully taxable at your slab rate — added to "Income from Other Sources" on your ITR. TDS at 10% is deducted if annual interest exceeds ₹40,000 (₹50,000 for senior citizens). Submit Form 15G/15H if your total income is below taxable limit to avoid TDS.</p>
        <h3>Can I break an RD?</h3>
        <p>Yes — premature withdrawal is allowed any time, but interest is paid at a lower rate (usually 1% less than the applicable rate, or the rate for the period actually held, whichever is lower). Missed monthly instalments typically attract a small penalty (~₹1-2 per ₹100 per month).</p>`,
  faqs: [
    { q: 'What is the minimum RD amount?', a: 'Most banks accept RDs from ₹100/month (Post Office from ₹10/month). HDFC, ICICI, Axis start from ₹500. SBI from ₹100.' },
    { q: 'What is the current RD interest rate in India (2025)?', a: 'General rates: SBI 5.75-7.0%, HDFC 4.50-7.10%, ICICI 4.50-7.0%, Post Office RD 6.70%, Senior Citizens get 0.50% extra at most banks.' },
    { q: 'Is RD interest tax-free?', a: 'No. RD interest is fully taxable at your income tax slab rate (added as "Income from Other Sources"). TDS at 10% is deducted if annual interest crosses ₹40,000 (₹50,000 for seniors).' },
    { q: 'Can I withdraw RD before maturity?', a: 'Yes, any time. But you lose part of the interest — most banks pay 1% below the applicable rate OR the rate for the completed tenure, whichever is lower. Breaking in the first 6 months often means zero interest.' },
    { q: 'What happens if I miss a monthly RD installment?', a: 'Banks levy a small penalty (around ₹1.50 per ₹100 per month of delay). Repeated defaults can lead to account closure with final interest at savings-bank rate.' },
    { q: 'Can senior citizens get a higher RD rate?', a: 'Yes, most banks offer 0.25-0.75% extra for senior citizens (above 60). Some special "super-senior" schemes (above 80) add another 0.10-0.15%.' },
  ],
  related: [
    { slug: 'fd', icon: '🏦', title: 'FD Calculator', desc: 'Lumpsum fixed deposit maturity.' },
    { slug: 'sip', icon: '📈', title: 'SIP Calculator', desc: 'Equity SIP for higher potential returns.' },
    { slug: 'ppf', icon: '📜', title: 'PPF Calculator', desc: 'Tax-free monthly savings with 15-year lock-in.' },
  ],
});

/* ── 17. Sukanya Samriddhi ───────────────────── */
TOOLS.push({
  slug: 'sukanya-samriddhi',
  title: 'Sukanya Samriddhi Yojana Calculator — SSY Maturity at Girl\'s Age 21 | Daily Finance Calculator',
  metaDesc: 'Free Sukanya Samriddhi Yojana (SSY) Calculator. Calculate maturity amount for a girl child account with current 8.2% rate. 15-year deposit, maturity at age 21.',
  keywords: 'sukanya samriddhi calculator, SSY calculator, sukanya samriddhi yojana, girl child scheme, SSY interest rate, SSY maturity, sukanya samriddhi account',
  ogTitle: 'Sukanya Samriddhi Yojana Calculator',
  ogDesc: 'Calculate SSY maturity amount with current 8.2% rate at girl\'s age 21.',
  schemaName: 'Sukanya Samriddhi Yojana Calculator - Daily Finance Calculator',
  schemaDesc: 'Calculate Sukanya Samriddhi Yojana maturity for a girl child with annual deposits.',
  breadcrumb: 'Sukanya Samriddhi (SSY)',
  h1: 'Sukanya Samriddhi Yojana Calculator',
  heroDesc: 'Project the maturity of a Sukanya Samriddhi Yojana (SSY) account — the government\'s tax-free girl child savings scheme. Deposits for 15 years; maturity at age 21. Current rate: 8.2% p.a. (Q3 FY2025-26).',
  inputsTitle: 'SSY Details',
  inputsDesc: 'Annual deposit between ₹250 and ₹1.5 lakh. Deposits made for 15 years.',
  inputs: [
    { id: 'ssy-annual', label: 'Annual Deposit ₹', type: 'number', min: 250, max: 150000, step: 500, default: 50000, rangeLabels: ['₹250', '₹1.5L'] },
    { id: 'ssy-rate', label: 'Interest Rate (% p.a.)', type: 'number', min: 6, max: 12, step: 0.1, default: 8.2, rangeLabels: ['6%', '12%'], hint: 'Current Q3 FY2025-26 rate: 8.2%. Set by govt quarterly.' },
    { id: 'ssy-age', label: 'Girl\'s Current Age (Years)', type: 'number', min: 0, max: 10, step: 1, default: 5, rangeLabels: ['0', '10'] },
  ],
  result: {
    mainLabel: 'Maturity Amount',
    mainId: 'ssy-result',
    items: [
      { dotClass: 'dot-principal', label: 'Total Deposited (15 years)', valueId: 'ssy-invested' },
      { dotClass: 'dot-interest', label: 'Interest Earned', valueId: 'ssy-interest' },
      { dotClass: 'dot-total', label: 'Maturity at', valueId: 'ssy-maturity-age', total: true },
    ],
    chart: { id: 'ssy-chart', legend: ['Invested', 'Interest'] },
  },
  article: `        <h2>What is Sukanya Samriddhi Yojana?</h2>
        <p><strong>Sukanya Samriddhi Yojana (SSY)</strong> is a Government of India savings scheme exclusively for girl children, launched under the <em>Beti Bachao, Beti Padhao</em> initiative. The account can be opened for a girl aged <strong>under 10</strong>; deposits continue for <strong>15 years</strong>; the account matures when the girl turns <strong>21</strong>. Current interest rate: <strong>8.2% p.a.</strong> (Q3 FY2025-26), compounded annually. The rate is reviewed and revised each quarter by the Ministry of Finance.</p>
        <h3>Key Rules</h3>
        <ul>
          <li><strong>Minimum deposit:</strong> ₹250/year. <strong>Maximum:</strong> ₹1.5 lakh/year.</li>
          <li><strong>Deposit tenure:</strong> 15 years from account opening.</li>
          <li><strong>Maturity:</strong> 21 years from account opening (last 6 years compound without further deposits).</li>
          <li><strong>Tax status:</strong> EEE (Exempt-Exempt-Exempt). Deposits qualify under 80C up to ₹1.5L. Interest is tax-free. Maturity is tax-free.</li>
          <li><strong>Max 2 accounts per family</strong> (one per girl; twins/triplets allowed as exception).</li>
        </ul>
        <h3>Worked Example — ₹50,000/year from girl's age 5</h3>
        <p>Deposit ₹50,000 each year for 15 years at 8.2% compounded annually. The first 15 years build up the balance through annual compounding; the next 6 years (age 20-26, since maturity is at 21 meaning 16 total years from account opening when girl is 5) compound without further deposits. Approximate maturity ≈ <strong>₹23.7 lakh</strong>. Total deposited: ₹7.5 lakh. Interest earned: ₹16.2 lakh.</p>
        <h3>Withdrawal rules</h3>
        <ul>
          <li><strong>Partial withdrawal</strong> (up to 50% of balance) allowed after girl turns 18, specifically for higher education.</li>
          <li><strong>Early closure</strong> permitted for girl's marriage after age 18.</li>
          <li><strong>Transfer</strong> of account between banks/post office is allowed once.</li>
        </ul>
        <h3>Where to open an SSY account</h3>
        <p>Any Post Office or designated bank: SBI, PNB, Canara Bank, Bank of Baroda, HDFC, ICICI, Axis, and more. Documents required: Girl's birth certificate, parent's ID proof, address proof, PAN.</p>
        <h3>SSY vs PPF vs Mutual Funds</h3>
        <p>SSY offers higher tax-free interest (8.2%) than PPF (7.1%) but is purpose-restricted to the girl child and locks until age 21. For a child with 15+ years to go, an equity mutual fund SIP can potentially deliver 11-13% CAGR — higher but with market risk. A balanced approach: maximise SSY (₹1.5L/year), add an equity SIP for incremental growth, and use PPF for the remaining 80C.</p>`,
  faqs: [
    { q: 'Who can open a Sukanya Samriddhi account?', a: 'Natural parent or legal guardian of a girl child under 10 years of age. The account is opened in the girl\'s name. Maximum two SSY accounts per family (one per girl child). Twins/triplets permitted as exception.' },
    { q: 'What is the current SSY interest rate?', a: 'Q3 FY2025-26: 8.2% p.a., compounded annually. The rate is revised quarterly by the Ministry of Finance. Over the scheme\'s history (since 2015) it has ranged from 7.6% to 9.2%.' },
    { q: 'Is SSY tax-free?', a: 'Yes, it is EEE (Exempt-Exempt-Exempt): deposits qualify for 80C deduction (up to ₹1.5L/year), interest is tax-free, and maturity proceeds are tax-free.' },
    { q: 'Can I withdraw before age 21?', a: 'Partial withdrawal up to 50% of the previous year\'s balance is allowed after the girl turns 18, specifically for higher education. Account can also be closed early for the girl\'s marriage (after age 18).' },
    { q: 'What happens if I miss a deposit in a year?', a: 'The account becomes "defaulted". You can revive it by depositing the minimum ₹250 plus a ₹50 penalty for each defaulted year. Interest accrues normally on the balance even during a defaulted period.' },
    { q: 'Can NRIs open an SSY account?', a: 'Only Resident Indians can open an SSY account. If the girl child becomes an NRI during the scheme, the account continues until maturity but no fresh deposits are permitted after the change in status.' },
  ],
  related: [
    { slug: 'ppf', icon: '📜', title: 'PPF Calculator', desc: 'The other classic EEE tax-free scheme.' },
    { slug: 'sip', icon: '📈', title: 'SIP Calculator', desc: 'Equity SIP for potentially higher returns.' },
    { slug: 'compound-interest', icon: '💹', title: 'Compound Interest', desc: 'Explore compounding with different rates.' },
  ],
});

/* ── 18. Capital Gains ───────────────────── */
TOOLS.push({
  slug: 'capital-gains',
  title: 'Capital Gains Tax Calculator India — LTCG & STCG | Daily Finance Calculator',
  metaDesc: 'Free Capital Gains Tax Calculator for India. Computes LTCG and STCG on equity, mutual funds, and property per post-Jul 2024 rules. 12.5% LTCG above ₹1.25L on equity.',
  keywords: 'capital gains calculator, LTCG calculator, STCG calculator, LTCG tax equity, debt fund tax, property capital gains, 12.5% LTCG, section 112A',
  ogTitle: 'Capital Gains Tax Calculator India',
  ogDesc: 'Calculate LTCG and STCG on equity, debt, and property under post-Jul 2024 rules.',
  schemaName: 'Capital Gains Tax Calculator - Daily Finance Calculator',
  schemaDesc: 'Calculate long-term and short-term capital gains tax in India post Jul-2024 rules.',
  breadcrumb: 'Capital Gains',
  h1: 'Capital Gains Tax Calculator',
  heroDesc: 'Calculate your LTCG or STCG tax under post-Jul 2024 Indian rules. Covers equity shares, equity mutual funds, debt funds (post-Apr 2023 rules), and property. Applies the ₹1.25 lakh LTCG exemption on equity automatically.',
  inputsTitle: 'Asset Details',
  inputsDesc: 'Pick the asset type, enter purchase & sale prices, and holding period.',
  inputs: [
    { id: 'cg-asset', label: 'Asset Type', type: 'select', default: 'equity_mf', options: [
      { value: 'equity_mf', label: 'Equity Mutual Fund' },
      { value: 'equity_share', label: 'Equity Share (listed)' },
      { value: 'debt_fund', label: 'Debt Mutual Fund (post Apr-2023)' },
      { value: 'property', label: 'Property / Real Estate' },
    ]},
    { id: 'cg-buy-price', label: 'Purchase Price ₹', type: 'number', min: 0, max: 100000000, step: 1000, default: 500000 },
    { id: 'cg-sell-price', label: 'Sale Price ₹', type: 'number', min: 0, max: 100000000, step: 1000, default: 800000 },
    { id: 'cg-holding', label: 'Holding Period (Months)', type: 'number', min: 0, max: 600, step: 1, default: 24 },
    { id: 'cg-slab', label: 'Your Income Tax Slab (%)', type: 'select', default: '30', options: [
      { value: '5', label: '5%' },
      { value: '10', label: '10%' },
      { value: '15', label: '15%' },
      { value: '20', label: '20%' },
      { value: '25', label: '25%' },
      { value: '30', label: '30%' },
    ], hint: 'Used for debt funds and short-term property only.' },
  ],
  result: {
    mainLabel: 'Tax Payable',
    mainId: 'cg-tax',
    items: [
      { dotClass: 'dot-principal', label: 'Gross Gain', valueId: 'cg-gain' },
      { dotClass: 'dot-principal', label: 'Classification', valueId: 'cg-classification' },
      { dotClass: 'dot-principal', label: 'LTCG Exemption (₹1.25L cap, equity only)', valueId: 'cg-exemption' },
      { dotClass: 'dot-principal', label: 'Taxable Gain', valueId: 'cg-taxable' },
      { dotClass: 'dot-interest', label: 'Tax Rate', valueId: 'cg-rate' },
      { dotClass: 'dot-interest', label: 'Net Gain After Tax', valueId: 'cg-net', total: true },
    ],
  },
  article: `        <h2>Capital Gains Tax in India (Post Jul-2024 Rules)</h2>
        <p>The Budget 2024 (effective 23 July 2024) rationalised capital gains tax across asset classes. The simplified rules:</p>
        <h3>Equity shares & equity mutual funds</h3>
        <ul>
          <li><strong>Holding period > 12 months</strong> → Long Term Capital Gains (LTCG) at <strong>12.5%</strong> on gains ABOVE <strong>₹1,25,000</strong> per financial year.</li>
          <li><strong>Holding period ≤ 12 months</strong> → Short Term Capital Gains (STCG) at <strong>20%</strong> on the full gain.</li>
        </ul>
        <h3>Debt mutual funds (post Apr-2023)</h3>
        <ul>
          <li>All gains taxed at your <strong>income tax slab rate</strong> regardless of holding period. The former 20% with indexation benefit was removed by the Finance Act 2023 for funds investing less than 35% in equity.</li>
        </ul>
        <h3>Property (Land/Building)</h3>
        <ul>
          <li><strong>Holding period > 24 months</strong> → LTCG at <strong>12.5%</strong> <strong>without indexation</strong> (new regime). Alternatively, 20% with indexation for property acquired before 23 Jul 2024 (grandfathering).</li>
          <li><strong>Holding period ≤ 24 months</strong> → STCG at your income tax slab rate.</li>
        </ul>
        <h3>Worked Example — ₹8 lakh sale of equity mutual fund held 2 years</h3>
        <p>You buy an equity MF at ₹5,00,000 and sell at ₹8,00,000 after 2 years (> 12 months → LTCG).</p>
        <ul>
          <li>Gross gain = ₹3,00,000</li>
          <li>LTCG exemption = ₹1,25,000</li>
          <li>Taxable LTCG = ₹1,75,000</li>
          <li>Tax at 12.5% = <strong>₹21,875</strong></li>
          <li>Net gain in hand = ₹3,00,000 − ₹21,875 = ₹2,78,125</li>
        </ul>
        <h3>Set-off and carry-forward of losses</h3>
        <p>LTCG losses can only be set off against LTCG gains (not STCG or other income). STCG losses can be set off against both LTCG and STCG gains. Unused losses carry forward for <strong>8 assessment years</strong>. File your ITR on time — late returns lose the carry-forward right.</p>
        <h3>Section 54 and 54F exemptions (property)</h3>
        <p>LTCG from sale of property can be exempted under Section 54 if reinvested in another residential property within 1 year (purchase) or 3 years (construction). Section 54F covers LTCG from non-property assets if reinvested in a residential property. Section 54EC allows up to ₹50 lakh exemption by investing in specified bonds (NHAI, REC) within 6 months.</p>`,
  faqs: [
    { q: 'What is the new LTCG rate on equity (Budget 2024)?', a: 'From 23 July 2024: 12.5% (previously 10%). The exemption limit has been RAISED from ₹1 lakh to ₹1.25 lakh. Short-term equity CG rate went up from 15% to 20%.' },
    { q: 'How is "holding period" calculated?', a: 'Count from the date of purchase to the date of sale. For equity mutual funds and shares, 12 months divides LTCG vs STCG. For property, the threshold is 24 months. One day short of the threshold = STCG.' },
    { q: 'Is the ₹1.25 lakh LTCG exemption per asset or per year?', a: 'Per financial year, aggregated across all your equity and equity MF LTCG. If you have ₹2L LTCG from stocks and ₹1L LTCG from an equity MF (total ₹3L), the exemption is ₹1.25L — taxable LTCG is ₹1.75L.' },
    { q: 'Is debt fund LTCG at 12.5% too?', a: 'No. Post Apr-2023, ALL gains from a debt fund (holding < 35% equity) are taxed at your slab rate — no LTCG classification, no indexation, no 12.5% rate. The 12.5% rate applies only to equity/property.' },
    { q: 'Can I avoid LTCG by reinvesting in another MF?', a: 'No. "Switching" or "redemption + repurchase" of mutual funds is a taxable event. The exemption under Section 54F exists only if proceeds are reinvested in a residential house, not another MF.' },
    { q: 'What is grandfathering?', a: 'For equity shares/MFs held before 31 Jan 2018, your purchase price is deemed to be the higher of (a) original cost, or (b) the fair market value on 31 Jan 2018. This insulates gains accumulated before LTCG was introduced on equity. For property, Budget 2024 grandfathers the choice of 20% with indexation or 12.5% without, for assets held before 23 Jul 2024.' },
  ],
  related: [
    { slug: 'sip', icon: '📈', title: 'SIP Calculator', desc: 'See pre-tax returns on your equity SIP.' },
    { slug: 'lumpsum', icon: '💰', title: 'Lumpsum Calculator', desc: 'Project your lumpsum investment\'s pre-tax value.' },
    { slug: 'income-tax', icon: '📋', title: 'Income Tax Calculator', desc: 'See how CG tax fits into your overall liability.' },
  ],
});

/* ── 19. TDS ───────────────────── */
TOOLS.push({
  slug: 'tds',
  title: 'TDS Calculator India — Section-wise TDS on Rent, Professional, Contractor, FD | Daily Finance Calculator',
  metaDesc: 'Free TDS Calculator for India. Computes TDS under common sections — 194J, 194I, 194C, 194A, 194K. Includes threshold limits and no-PAN handling.',
  keywords: 'TDS calculator, section 194J TDS, section 194I rent TDS, section 194A FD TDS, TDS on professional, TDS on contractor, TDS without PAN, TDS rate india',
  ogTitle: 'TDS Calculator India',
  ogDesc: 'Calculate TDS under common sections with threshold handling.',
  schemaName: 'TDS Calculator - Daily Finance Calculator',
  schemaDesc: 'Calculate Tax Deducted at Source under common sections of the Income Tax Act.',
  breadcrumb: 'TDS Calculator',
  h1: 'TDS Calculator',
  heroDesc: 'Calculate TDS under common Indian Income Tax sections — professional fees, rent, contractor payments, FD interest, dividends, commission, and more. Automatically applies threshold limits and no-PAN uplift.',
  inputsTitle: 'TDS Details',
  inputsDesc: 'Pick the section, enter the payment amount, confirm PAN status.',
  inputs: [
    { id: 'tds-section', label: 'Section', type: 'select', default: '194J', options: [
      { value: '194J', label: 'Sec 194J — Professional/Technical Services (10%)' },
      { value: '194I_building', label: 'Sec 194I — Rent on Building/Land (10%)' },
      { value: '194I_plant', label: 'Sec 194I — Rent on Plant/Machinery (2%)' },
      { value: '194C_ind', label: 'Sec 194C — Contractor (Individual/HUF) (1%)' },
      { value: '194C_other', label: 'Sec 194C — Contractor (Company/Others) (2%)' },
      { value: '194A', label: 'Sec 194A — Interest (Bank FD/RD) (10%)' },
      { value: '194K', label: 'Sec 194K — Dividend / MF Income (10%)' },
      { value: '194H', label: 'Sec 194H — Commission/Brokerage (2%)' },
      { value: '194DA', label: 'Sec 194DA — Life Insurance Maturity (2%)' },
    ]},
    { id: 'tds-amount', label: 'Payment Amount ₹', type: 'number', min: 1000, max: 10000000, step: 1000, default: 50000, rangeLabels: ['₹1K', '₹1Cr'] },
    { id: 'tds-pan', label: 'PAN Available?', type: 'select', default: 'yes', options: [{ value: 'yes', label: 'Yes (PAN provided)' }, { value: 'no', label: 'No (TDS at 20% minimum)' }] },
    { id: 'tds-senior', label: 'Senior Citizen? (for 194A FD only)', type: 'select', default: 'no', options: [{ value: 'no', label: 'No (threshold ₹40,000)' }, { value: 'yes', label: 'Yes (threshold ₹50,000)' }] },
  ],
  result: {
    mainLabel: 'TDS Amount',
    mainId: 'tds-tds-amount',
    items: [
      { dotClass: 'dot-principal', label: 'Section', valueId: 'tds-section-name' },
      { dotClass: 'dot-principal', label: 'Applicable Rate', valueId: 'tds-rate' },
      { dotClass: 'dot-principal', label: 'Threshold Limit', valueId: 'tds-threshold' },
      { dotClass: 'dot-interest', label: 'Status', valueId: 'tds-status' },
      { dotClass: 'dot-total', label: 'Net Payment to Payee', valueId: 'tds-net', total: true },
    ],
  },
  article: `        <h2>What is TDS?</h2>
        <p><strong>Tax Deducted at Source (TDS)</strong> is a mechanism where the <em>payer</em> deducts income tax before making certain payments and deposits it with the government. The payee claims credit for TDS when filing their income tax return. TDS applies to a wide range of transactions: salary, rent, professional fees, contractor payments, interest, dividends, and more. Different sections of the Income Tax Act specify different rates and thresholds.</p>
        <h3>Common TDS Sections (2024-25)</h3>
        <ul>
          <li><strong>194J — Professional/Technical services (10%)</strong>: Lawyer fees, CA fees, consulting, royalty. Threshold: ₹30,000/year per payee.</li>
          <li><strong>194I — Rent (10% for land/building, 2% for plant/machinery)</strong>: Threshold: ₹2.4 lakh/year.</li>
          <li><strong>194C — Contractor payment (1% to individual/HUF, 2% to company)</strong>: Threshold: ₹30,000 single payment or ₹1 lakh aggregate.</li>
          <li><strong>194A — Interest other than on securities (10%)</strong>: Bank FD/RD interest. Threshold: ₹40,000/year (₹50,000 for seniors).</li>
          <li><strong>194K — Dividend / Mutual fund income (10%)</strong>: Threshold: ₹5,000.</li>
          <li><strong>194H — Commission or brokerage (2%)</strong>: Threshold: ₹15,000/year.</li>
        </ul>
        <h3>TDS without PAN</h3>
        <p>If the payee does not provide their PAN, Section 206AA requires TDS at the HIGHER of (a) the applicable rate or (b) <strong>20%</strong>. For a 10% section like 194J, no-PAN pushes it to 20%. For a 2% section like 194C (company), no-PAN pushes to 20%.</p>
        <h3>Worked Example — Professional fees of ₹50,000</h3>
        <p>You pay a consultant ₹50,000 for services. Section 194J @ 10% applies. Threshold is ₹30,000 — exceeded. TDS = 10% × ₹50,000 = ₹5,000. Net payment to consultant = ₹45,000. Deposit ₹5,000 TDS with government by the 7th of next month; issue Form 16A to the consultant quarterly.</p>
        <h3>How to deposit TDS</h3>
        <p>File <strong>Challan ITNS 281</strong> on the Income Tax e-filing portal or any authorised bank. Due date: 7th of the next month (30th April for March deductions). File quarterly TDS returns (Form 26Q for non-salary) by the 31st of the month following quarter-end.</p>
        <h3>Avoiding TDS (legal ways)</h3>
        <ul>
          <li><strong>Form 15G/15H</strong>: Submit to bank if your total income is below the taxable limit — avoids FD TDS.</li>
          <li><strong>Lower TDS certificate (Section 197)</strong>: Apply to Income Tax Officer for a reduced/NIL TDS rate if your tax liability is clearly lower.</li>
          <li>Below-threshold amounts: Simply staying below the threshold for a section avoids TDS entirely for that payment.</li>
        </ul>`,
  faqs: [
    { q: 'What is the difference between TDS and income tax?', a: 'Income tax is your actual tax liability for the year. TDS is an advance deduction of part of that tax by the payer. When you file your ITR, TDS deducted is credited against your total tax — if TDS > tax, you get a refund.' },
    { q: 'What is the TDS rate on FD interest?', a: 'Section 194A: 10% TDS if annual interest from one bank exceeds ₹40,000 (₹50,000 for senior citizens). No PAN = 20%. Submit Form 15G (below 60) or 15H (senior citizen) if your total income is below taxable limit.' },
    { q: 'Do I need to deduct TDS as an individual?', a: 'Normally no, individuals/HUF are exempt from TDS obligations unless they are subject to tax audit (business turnover > ₹1 crore / professional receipts > ₹50 lakh). Section 194M requires individuals to deduct 5% on contractor/professional payments > ₹50 lakh/year.' },
    { q: 'What happens if TDS is not deducted?', a: 'The payer is liable to pay the tax plus interest (1% per month from the date TDS was due). Additionally, Section 40(a)(ia) disallows 30% of the expense for the payer\'s business income — significant penalty.' },
    { q: 'When should TDS be deposited?', a: 'By the 7th of the month following deduction. Exception: March TDS must be deposited by 30 April. Quarterly TDS returns (26Q/24Q/27Q) due on the 31st of the month following each quarter-end.' },
    { q: 'How do I claim credit for TDS deducted?', a: 'TDS reflects in your Form 26AS (annual tax statement). Check it before filing ITR and make sure the amounts match the Form 16/16A given by deductors. Any mismatch should be rectified with the deductor; unmatched TDS cannot be claimed as credit.' },
  ],
  related: [
    { slug: 'income-tax', icon: '📋', title: 'Income Tax Calculator', desc: 'Full tax computation under Old/New Regime.' },
    { slug: 'hra', icon: '🏢', title: 'HRA Calculator', desc: 'Calculate HRA exemption.' },
    { slug: 'capital-gains', icon: '📊', title: 'Capital Gains', desc: 'LTCG/STCG tax calculation.' },
  ],
});

/* ── 20. Retirement ───────────────────── */
TOOLS.push({
  slug: 'retirement',
  title: 'Retirement Planning Calculator India — Corpus & Monthly SIP Needed | Daily Finance Calculator',
  metaDesc: 'Free Retirement Planning Calculator for India. Instantly estimate the corpus needed for retirement at your current lifestyle and the monthly SIP required to get there.',
  keywords: 'retirement calculator india, retirement planning, retirement corpus calculator, monthly SIP for retirement, inflation adjusted retirement, early retirement calculator',
  ogTitle: 'Retirement Planning Calculator India',
  ogDesc: 'Calculate the retirement corpus you need and the monthly SIP to build it.',
  schemaName: 'Retirement Planning Calculator - Daily Finance Calculator',
  schemaDesc: 'Project inflation-adjusted retirement corpus needed and monthly SIP required.',
  breadcrumb: 'Retirement Planner',
  h1: 'Retirement Planning Calculator',
  heroDesc: 'Estimate the retirement corpus you need to maintain your lifestyle, and the monthly SIP required from today to build it. Factors in inflation, pre-retirement equity returns, and a conservative post-retirement return.',
  inputsTitle: 'Retirement Details',
  inputsDesc: 'Enter your age, retirement goal, current monthly expense, and return assumptions.',
  inputs: [
    { id: 'ret-cur-age', label: 'Current Age', type: 'number', min: 18, max: 60, step: 1, default: 30, rangeLabels: ['18', '60'] },
    { id: 'ret-ret-age', label: 'Retirement Age', type: 'number', min: 45, max: 75, step: 1, default: 60, rangeLabels: ['45', '75'] },
    { id: 'ret-life-exp', label: 'Life Expectancy', type: 'number', min: 65, max: 100, step: 1, default: 85, rangeLabels: ['65', '100'] },
    { id: 'ret-expense', label: 'Current Monthly Expense ₹', type: 'number', min: 10000, max: 500000, step: 5000, default: 50000, rangeLabels: ['₹10K', '₹5L'] },
    { id: 'ret-inflation', label: 'Inflation Rate (% p.a.)', type: 'number', min: 3, max: 12, step: 0.5, default: 6, rangeLabels: ['3%', '12%'] },
    { id: 'ret-pre-return', label: 'Pre-Retirement Return (% p.a.)', type: 'number', min: 6, max: 20, step: 0.5, default: 12, rangeLabels: ['6%', '20%'] },
    { id: 'ret-post-return', label: 'Post-Retirement Return (% p.a.)', type: 'number', min: 4, max: 12, step: 0.25, default: 7, rangeLabels: ['4%', '12%'] },
  ],
  result: {
    mainLabel: 'Monthly SIP Required',
    mainId: 'ret-sip',
    items: [
      { dotClass: 'dot-principal', label: 'Years to Retirement', valueId: 'ret-years-left' },
      { dotClass: 'dot-principal', label: 'Monthly Expense at Retirement', valueId: 'ret-future-expense' },
      { dotClass: 'dot-interest', label: 'Corpus Required at Retirement', valueId: 'ret-corpus', total: true },
    ],
  },
  article: `        <h2>How much do you need to retire in India?</h2>
        <p>Retirement planning has three variables: <strong>how much you spend now</strong>, <strong>inflation</strong> between now and retirement, and <strong>how long retirement will last</strong>. This calculator uses the <em>real rate of return</em> approach (post-retirement return adjusted for inflation) to determine the corpus needed, then back-solves the monthly SIP required at your current age to reach that corpus.</p>
        <h3>The core logic</h3>
        <ol>
          <li><strong>Future monthly expense</strong> = Current expense × (1 + inflation)<sup>years to retire</sup>. A ₹50K expense today at 6% inflation becomes ₹2.87L/month in 30 years.</li>
          <li><strong>Real rate of return</strong> = (1 + post-ret return) / (1 + inflation) − 1. If post-retirement portfolio earns 7% and inflation is 6%, the real rate is 0.94% — because your purchasing power grows only slightly.</li>
          <li><strong>Corpus at retirement</strong> = Present value of an annuity paying your future monthly expense over the retirement years at the real rate.</li>
          <li><strong>Monthly SIP</strong> required today = corpus × r / [((1+r)<sup>n</sup> − 1) × (1+r)], where r is monthly pre-retirement return and n is months to retirement.</li>
        </ol>
        <h3>Worked Example — 30-year-old planning for retirement at 60</h3>
        <p>Current monthly expense ₹50,000. Inflation 6%, pre-ret 12%, post-ret 7%. Retirement from 60 to 85 (25 years).</p>
        <ul>
          <li>Expense at age 60 = ₹50,000 × (1.06)<sup>30</sup> = <strong>₹2,87,174/month</strong></li>
          <li>Real rate = (1.07 / 1.06) − 1 = 0.943% p.a. ≈ 0.078%/month</li>
          <li>Corpus needed = PV of ₹2.87L/month for 300 months at 0.078%/month ≈ <strong>₹8.0 crore</strong></li>
          <li>Monthly SIP (30 years at 12%) ≈ <strong>₹22,900/month</strong></li>
        </ul>
        <h3>Why the number looks huge</h3>
        <p>₹8 crore seems scary, but factor in: (1) it's the <em>nominal</em> rupee amount 30 years from now — in today's purchasing power it's roughly ₹1.4 crore. (2) The monthly SIP need is only ₹22,900 — about 15% of a ₹1.5L monthly salary. Starting at 30 vs 40 halves the required SIP, because compounding over 30 years is vastly more powerful than over 20.</p>
        <h3>Where to invest the SIP?</h3>
        <ul>
          <li><strong>Pre-retirement (growth phase):</strong> 70-80% equity (large-cap/flexi-cap/index), 20-30% debt. Long horizon absorbs volatility.</li>
          <li><strong>Transition (5-10 years before retirement):</strong> Gradually shift to 50/50 equity/debt.</li>
          <li><strong>Post-retirement:</strong> 30% equity + 70% debt/fixed income (SCSS, PMVVY, FDs, debt MFs) for stability. 7% is a reasonable blended return.</li>
        </ul>
        <h3>Common planning errors</h3>
        <ul>
          <li><strong>Underestimating lifespan.</strong> Planning for 80 when life expectancy for middle-class Indians retiring today is approaching 85 means outliving your money.</li>
          <li><strong>Forgetting healthcare.</strong> Add a dedicated health corpus or a ₹25L+ senior citizen health insurance plan separately — a single serious illness can wipe out 1-2 years of retirement income.</li>
          <li><strong>Using only FDs to project.</strong> FD rates (6-7%) don't beat inflation. Historically, equity has been the only asset class that reliably exceeds inflation over 20+ year horizons.</li>
        </ul>`,
  faqs: [
    { q: 'What is a reasonable inflation rate to use?', a: 'India\'s long-term average inflation is 5.5-6.5%. For retirement planning, use 6% as the mainstream assumption. If you expect premium lifestyle inflation (private school, premium healthcare), use 7%.' },
    { q: 'What return should I assume pre-retirement?', a: 'For a growth-oriented SIP portfolio (70-80% equity, 30 years horizon), 11-13% is the historical range for Indian equity + modest debt. We default to 12%. Use 9-10% if you prefer a more conservative plan.' },
    { q: 'What return should I assume post-retirement?', a: 'Post-retirement portfolios are conservative (20-30% equity, rest in debt/FDs/SCSS). Realistic return is 6-8%. We default to 7%. Remember: 7% nominal with 6% inflation leaves only 1% real purchasing power growth — your corpus must be big enough to last.' },
    { q: 'Should I target "25x annual expense" as retirement corpus?', a: 'The "25x rule" (US-origin) implies a 4% safe withdrawal rate. For India with 6% inflation and 7% post-ret return, the real rate is only 0.9%, so you actually need closer to 30-35x annual expense. Our calculator does this correctly via present-value of annuity math.' },
    { q: 'How much more do I need if I retire 5 years earlier?', a: 'Retiring at 55 instead of 60 means (a) 5 fewer years of contribution and compounding, and (b) 5 more years of retirement consumption. This typically requires 60-80% more corpus. Rerun the calculator with different retirement ages to see.' },
    { q: 'Should I count my EPF / NPS / employer PF?', a: 'Yes. Reduce the monthly SIP shown by what EPF and NPS will contribute. If your EPF accumulates ₹2 crore by retirement, you need ₹6 crore from SIP (for a ₹8 crore target). The calculator assumes zero existing retirement savings.' },
  ],
  related: [
    { slug: 'sip', icon: '📈', title: 'SIP Calculator', desc: 'Project how a monthly SIP grows over time.' },
    { slug: 'nps', icon: '👴', title: 'NPS Calculator', desc: 'Dedicated retirement scheme with 80CCD(1B).' },
    { slug: 'ppf', icon: '📜', title: 'PPF Calculator', desc: 'Tax-free 15-year compounded savings.' },
  ],
});

/* ── 21. Salary CTC ───────────────────── */
TOOLS.push({
  slug: 'salary-ctc',
  title: 'Salary Calculator — CTC to Take-Home | New vs Old Regime | Daily Finance Calculator',
  metaDesc: 'Free Salary Calculator for India. Convert annual CTC to monthly in-hand salary. Full breakdown of Basic, HRA, PF, Gratuity, Professional Tax, and Income Tax (New vs Old Regime).',
  keywords: 'salary calculator india, CTC to in-hand, take home salary calculator, monthly in hand salary, CTC breakdown, new regime salary, old regime salary, CTC calculator',
  ogTitle: 'Salary Calculator — CTC to Take-Home (India)',
  ogDesc: 'Convert CTC to in-hand salary with full breakdown. New vs Old Regime support.',
  schemaName: 'Salary CTC to Take-Home Calculator - Daily Finance Calculator',
  schemaDesc: 'Convert annual CTC to monthly in-hand salary with component breakdown under New and Old Tax Regimes.',
  breadcrumb: 'Salary CTC',
  h1: 'Salary Calculator (CTC → Take-Home)',
  heroDesc: 'Convert your annual CTC to monthly in-hand salary. Shows the full breakdown — Basic, HRA, Special Allowance, Employer PF, Gratuity, then deductions (Employee PF, Professional Tax, Income Tax). Supports both New and Old Tax Regimes.',
  inputsTitle: 'Salary Details',
  inputsDesc: 'Enter your annual CTC and pick your regime.',
  inputs: [
    { id: 'sal-ctc', label: 'Annual CTC ₹', type: 'number', min: 300000, max: 10000000, step: 10000, default: 1200000, rangeLabels: ['₹3L', '₹1Cr'] },
    { id: 'sal-regime', label: 'Tax Regime', type: 'select', default: 'new', options: [
      { value: 'new', label: 'New Regime (default FY 2024-25)' },
      { value: 'old', label: 'Old Regime (with 80C + HRA)' },
    ]},
    { id: 'sal-city', label: 'City Type', type: 'select', default: 'metro', options: [{ value: 'metro', label: 'Metro' }, { value: 'non-metro', label: 'Non-Metro' }] },
    { id: 'sal-basic-pct', label: 'Basic as % of CTC', type: 'select', default: '50', options: [
      { value: '40', label: '40% (common)' },
      { value: '45', label: '45%' },
      { value: '50', label: '50% (common)' },
      { value: '60', label: '60% (high-base)' },
    ]},
  ],
  result: {
    mainLabel: 'Monthly In-Hand Salary',
    mainId: 'sal-inhand-monthly',
    items: [
      { dotClass: 'dot-principal', label: 'Annual CTC', valueId: 'sal-ctc-out' },
      { dotClass: 'dot-principal', label: 'Basic Salary (annual)', valueId: 'sal-basic' },
      { dotClass: 'dot-principal', label: 'HRA (annual)', valueId: 'sal-hra' },
      { dotClass: 'dot-principal', label: 'Special Allowance', valueId: 'sal-special' },
      { dotClass: 'dot-principal', label: 'Employer PF', valueId: 'sal-employer-pf' },
      { dotClass: 'dot-principal', label: 'Gratuity Provision', valueId: 'sal-gratuity' },
      { dotClass: 'dot-interest', label: 'Gross Salary (annual)', valueId: 'sal-gross' },
      { dotClass: 'dot-interest', label: 'Employee PF', valueId: 'sal-employee-pf' },
      { dotClass: 'dot-interest', label: 'Professional Tax', valueId: 'sal-prof-tax' },
      { dotClass: 'dot-interest', label: 'Income Tax + Cess', valueId: 'sal-income-tax' },
      { dotClass: 'dot-total', label: 'Annual In-Hand', valueId: 'sal-inhand-annual', total: true },
    ],
    chart: { id: 'sal-chart', legend: ['In-Hand', 'Deductions'] },
  },
  article: `        <h2>What is CTC vs In-Hand?</h2>
        <p><strong>Cost To Company (CTC)</strong> is the total cost your employer incurs in employing you — it includes your salary, employer PF, gratuity provision, group insurance, and perks. <strong>In-hand</strong> is what actually reaches your bank account each month after PF, Professional Tax, and Income Tax deductions. The gap between CTC and in-hand is typically <strong>25-35%</strong> depending on regime and city.</p>
        <h3>Typical CTC Breakdown</h3>
        <ul>
          <li><strong>Basic Salary</strong>: 40-50% of CTC. Used to calculate HRA, PF, and gratuity.</li>
          <li><strong>HRA</strong>: 40% (non-metro) or 50% (metro) of Basic.</li>
          <li><strong>Special Allowance / Flexi</strong>: The residual — fully taxable.</li>
          <li><strong>Employer PF</strong>: 12% of Basic (capped at ₹1,800/month statutory in many firms). Part of CTC but credited to your EPFO account, not your salary.</li>
          <li><strong>Gratuity Provision</strong>: ~4.81% of Basic. Payable only at separation after 5 years.</li>
        </ul>
        <h3>Deductions from Gross</h3>
        <ul>
          <li><strong>Employee PF</strong>: 12% of Basic. Matches employer's share. Fully tax-exempt (80C).</li>
          <li><strong>Professional Tax</strong>: State-specific, max ₹2,500/year (₹200/month).</li>
          <li><strong>Income Tax + 4% Cess</strong>: Per the chosen regime's slabs.</li>
        </ul>
        <h3>Worked Example — ₹12 lakh CTC in Mumbai (Metro, New Regime)</h3>
        <p>CTC: ₹12,00,000. Basic (50%): ₹6,00,000. HRA (50% of Basic): ₹3,00,000. Employer PF: ₹72,000 (capped). Gratuity: ₹28,860. Special Allowance: ₹1,99,140.</p>
        <p>Gross (CTC − Employer PF − Gratuity) = ₹10,99,140. Employee PF: ₹72,000. Professional Tax: ₹2,400. New Regime taxable income (after ₹75K std deduction): ₹10,24,140. New Regime tax: ~₹58,728 + 4% cess ₹2,349 = ₹61,077.</p>
        <p>Annual in-hand: ₹10,99,140 − ₹72,000 − ₹2,400 − ₹61,077 = ₹9,63,663. Monthly ≈ <strong>₹80,305</strong>.</p>
        <h3>New Regime vs Old Regime — which is better?</h3>
        <p>The New Regime has lower slabs and a larger ₹75K standard deduction, but no 80C/80D/HRA/80CCD(1B) deductions. Rule of thumb for FY 2024-25: if your total deductions (80C + 80D + HRA + home loan + NPS) exceed ₹4-5 lakh, the Old Regime is cheaper. Below that, the New Regime wins. Always run both through our <a href="/income-tax/">Income Tax Calculator</a>.</p>
        <h3>Negotiating a higher in-hand</h3>
        <ul>
          <li><strong>Prefer a higher Basic</strong> if you plan to stay 5+ years — bigger PF, bigger gratuity, bigger HRA exemption.</li>
          <li><strong>Prefer a lower Basic / higher Special Allowance</strong> for higher short-term in-hand (PF is still a cost even if a retirement cost).</li>
          <li><strong>Negotiate perks</strong> like fuel/driver allowance, meal vouchers, and NPS employer contribution (80CCD(2), deductible over 80C limit) — these cut taxable salary without reducing in-hand.</li>
        </ul>`,
  faqs: [
    { q: 'What is the difference between CTC and gross salary?', a: 'CTC includes employer PF contribution and gratuity provision. Gross salary = CTC minus those two — the amount that shows on your payslip before deductions. In-hand = Gross minus (Employee PF + Professional Tax + Income Tax).' },
    { q: 'Why is my in-hand less than expected?', a: 'Common gotchas: (1) The quoted CTC includes employer PF that you never see monthly. (2) The employer "variable pay" (bonus) might be a quarterly or annual payout, not in your monthly salary. (3) Income tax is spread across months, so months 1-3 may have lower TDS than months 10-12 as the employer adjusts.' },
    { q: 'What is Basic salary % in CTC?', a: 'Typically 40-50% of CTC. Some firms (especially in private sector) keep Basic low (30-40%) to reduce the mandatory 12% PF outflow, bumping up Special Allowance instead. Others keep Basic high (50-60%) for more statutory benefits.' },
    { q: 'Should I opt for the New or Old Tax Regime?', a: 'New Regime wins if your total deductions (80C PF + 80D health insurance + HRA + home loan interest + NPS) are below ₹4-5 lakh. Old Regime wins above that. If you don\'t pay rent and have no home loan, New Regime almost always wins.' },
    { q: 'Is employer PF part of my salary?', a: 'Technically yes — it is counted in CTC. But it goes to your EPFO account, not your bank account, and is tax-free under 80C. You receive it on retirement or job change with 5+ years of service (tax-free; shorter service and withdrawal is taxable).' },
    { q: 'What about ESOPs, bonus, and variable pay?', a: 'ESOPs are not part of regular CTC — they are a one-time or vesting grant. Annual bonus and variable pay should be budgeted as "lumpy" income taxed at full slab. Many families use variable pay to invest in 80C/mutual funds rather than monthly expenses.' },
  ],
  related: [
    { slug: 'income-tax', icon: '📋', title: 'Income Tax Calculator', desc: 'Detailed Old vs New Regime calculator.' },
    { slug: 'hra', icon: '🏢', title: 'HRA Calculator', desc: 'Detailed HRA exemption breakdown.' },
    { slug: 'gratuity', icon: '🎓', title: 'Gratuity Calculator', desc: 'Project gratuity at job exit.' },
  ],
});

/* ═══════════════════════════════════
   RENDER PAGES
═══════════════════════════════════ */
let count = 0;
for (const tool of TOOLS) {
  const dir = join(ROOT, tool.slug);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  const html = buildPage(tool);
  writeFileSync(join(dir, 'index.html'), html);
  count++;
  console.log(`  + /${tool.slug}/`);
}
console.log(`\nDone. ${count} Phase 2 pages generated.`);
