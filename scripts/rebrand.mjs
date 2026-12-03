#!/usr/bin/env node
// Bulk-rebrand copied HTML files: strip Faidence, update paths, update URLs.
// Run: node scripts/rebrand.mjs
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const SCRIPT_DIR = dirname(__filename);
const ROOT = resolve(SCRIPT_DIR, '..');

const NEW_DOMAIN = 'https://dailyfinancecalculator.com';
const NEW_BRAND = 'Daily Finance Calculator';
const NEW_BRAND_SHORT = 'DailyFinance';
const NEW_EMAIL = 'support@dailyfinancecalculator.com';

// Map: old finance-test path → new URL path (flat structure)
const URL_MAP = {
  '/emi-calculator': '/emi/',
  '/sip-calculator': '/sip/',
  '/fd-calculator': '/fd/',
  '/ppf-calculator': '/ppf/',
  '/compound-interest-calculator': '/compound-interest/',
  '/gst-calculator': '/gst/',
  '/income-tax-calculator': '/income-tax/',
  '/currency-converter': '/currency-converter/',
  '/privacy': '/privacy/',
  '/terms': '/terms/',
  '/about': '/about/',
  '/contact': '/contact/',
};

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

function sharedPath(filePath, asset) {
  // How to walk from filePath's directory UP to ROOT, then DOWN into _shared/<asset>
  const fileDir = dirname(filePath);
  const target = join(ROOT, '_shared', asset);
  let rel = relative(fileDir, target).replace(/\\/g, '/');
  if (!rel.startsWith('.')) rel = './' + rel;
  return rel;
}

function currentUrlFor(filePath) {
  // The new canonical URL for this file based on its monorepo path
  const rel = relative(ROOT, filePath).replace(/\\/g, '/').replace(/\/index\.html$/, '/').replace(/^index\.html$/, '/');
  return NEW_DOMAIN + '/' + rel.replace(/^\/+/, '');
}

function transform(html, filePath) {
  let s = html;

  const sharedCss = sharedPath(filePath, 'style.css');
  const sharedJs = sharedPath(filePath, 'app.js');

  // 1. Asset references
  s = s.replace(/href="\/style\.css"/g, `href="${sharedCss}"`);
  s = s.replace(/src="\/app\.js"/g, `src="${sharedJs}"`);
  s = s.replace(/href="style\.css"/g, `href="${sharedCss}"`);
  s = s.replace(/src="app\.js"/g, `src="${sharedJs}"`);

  // 2. Update canonical to match new path. Match old canonicals first:
  const newUrl = currentUrlFor(filePath);
  // old canonical was https://finance.faidence.com/emi-calculator (no trailing slash in sitemap)
  s = s.replace(/<link rel="canonical" href="https:\/\/finance\.faidence\.com[^"]*" \/>/g,
    `<link rel="canonical" href="${newUrl}" />`);
  // og:url too
  s = s.replace(/<meta property="og:url" content="https:\/\/finance\.faidence\.com[^"]*" \/>/g,
    `<meta property="og:url" content="${newUrl}" />`);
  // schema.org "url" fields pointing at old domain: update to new file-URL
  s = s.replace(/"url":\s*"https:\/\/finance\.faidence\.com[^"]*"/g,
    `"url": "${newUrl.replace(/\/$/, '')}"`);

  // 3. Any other mentions of old domain → new domain root
  s = s.replace(/https:\/\/finance\.faidence\.com/g, NEW_DOMAIN);

  // 4. Internal link path updates
  for (const [oldPath, newPath] of Object.entries(URL_MAP)) {
    const safeOld = oldPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    s = s.replace(new RegExp(`href="${safeOld}"`, 'g'), `href="${newPath}"`);
    s = s.replace(new RegExp(`href="${safeOld}/"`, 'g'), `href="${newPath}"`);
  }

  // 5. Remove tutoring-related blocks entirely.
  // (a) Landing-page tutor card: entire <section class="tutor-section">...</section>
  s = s.replace(/<!-- ════════════ TUTORING CARD ════════════ -->[\s\S]*?<\/section>/g, '');
  s = s.replace(/<section class="tutor-section">[\s\S]*?<\/section>/g, '');
  // (b) Inner-page sidebar "Tutoring Widget" is ONE <div class="sidebar-widget">...</div>
  // Remove ONLY that div, ending at its own balancing </div> (depth 1). The block starts
  // with the "Tutoring Widget" comment and has a fixed shape; match it tightly:
  s = s.replace(
    /<!-- Tutoring Widget -->\s*<div class="sidebar-widget"[^>]*>\s*<h4[^>]*>Need Academic Help\?<\/h4>\s*<p[^>]*>[\s\S]*?<\/p>\s*<a [^>]*>[^<]*<\/a>\s*<\/div>/g,
    ''
  );

  // 6. Remove ANY "Find a Tutor" / tutoring links/anchors left in the HTML
  s = s.replace(/<li><a href="https:\/\/faidence\.com[^<]*<\/a><\/li>/g, '');
  s = s.replace(/<li><a [^>]*class="nav-tutor-link"[^>]*>[^<]*<\/a><\/li>/g, '');
  s = s.replace(/<a [^>]*href="[^"]*\/find-a-tutor[^"]*"[^>]*>[^<]*<\/a>/g, '');

  // 7. Remove Faidence section from footer
  s = s.replace(/<div class="footer-links-group">\s*<h4>Faidence<\/h4>[\s\S]*?<\/div>/g, '');

  // 7b. Insert LUMPSUM into sidebar links if missing (after SIP entry)
  s = s.replace(
    /(<a href="\/sip\/"[^>]*>[\s\S]*?SIP Calculator<\/a>)(\s*<a href="\/fd\/")/g,
    `$1\n          <a href="/lumpsum/"><span class="sidebar-icon-span">💰</span> Lumpsum Calculator</a>$2`
  );

  // 7c. Insert LUMPSUM into footer Calculators list (after SIP entry)
  s = s.replace(
    /(<li><a href="\/sip\/">SIP Calculator<\/a><\/li>)(\s*<li><a href="\/fd\/">FD Calculator<\/a><\/li>)/g,
    `$1\n          <li><a href="/lumpsum/">Lumpsum Calculator</a></li>$2`
  );

  // 7d. Replace the removed Faidence column with a Company column
  s = s.replace(
    /(<div class="footer-links-group">\s*<h4>Calculators<\/h4>[\s\S]*?<\/ul>\s*<\/div>)(\s*)(<\/div>\s*<div class="footer-bottom">)/g,
    `$1\n      <div class="footer-links-group">\n        <h4>Company</h4>\n        <ul>\n          <li><a href="/about/">About Us</a></li>\n          <li><a href="/contact/">Contact Us</a></li>\n          <li><a href="/privacy/">Privacy Policy</a></li>\n          <li><a href="/terms/">Terms &amp; Conditions</a></li>\n          <li><a href="/disclaimer/">Financial Disclaimer</a></li>\n        </ul>\n      </div>$2$3`
  );

  // 8. LOGO SPANS FIRST (before the text-level Faidence → brand substitution) —
  // original split markup is "...>₹</span>Faidence <span class=logo-fin>Finance</span>"
  // After generic replacement that would become "DailyFinance Finance". Handle the
  // split pattern directly:
  s = s.replace(
    /(<span class="logo-icon">₹<\/span>)Faidence\s*<span class="logo-fin">Finance<\/span>/g,
    `$1Daily Finance <span class="logo-fin">Calculator</span>`
  );

  // 9. Text-level rebrand
  s = s.replace(/Faidence Finance/g, NEW_BRAND);
  s = s.replace(/Faidence/g, NEW_BRAND_SHORT);
  s = s.replace(/support@faidence\.com/g, NEW_EMAIL);
  s = s.replace(/faidence\.com/g, 'dailyfinancecalculator.com');

  // 10. Remove any stray "scrolled" class pre-baked into the HTML (it is a runtime JS class)
  s = s.replace(/<nav class="navbar scrolled" id="navbar">/g, '<nav class="navbar" id="navbar">');

  // 11. Author schema
  s = s.replace(/"author":\s*{\s*"@type":\s*"Organization",\s*"name":\s*"DailyFinance"\s*}/g,
    `"author": { "@type": "Organization", "name": "${NEW_BRAND}" }`);
  s = s.replace(/"author":\s*"Faidence"/g, `"author": "${NEW_BRAND}"`);

  return s;
}

const files = walk(ROOT);
let touched = 0;
for (const f of files) {
  const before = readFileSync(f, 'utf8');
  const after = transform(before, f);
  if (before !== after) {
    writeFileSync(f, after);
    touched++;
    console.log('  rebranded:', relative(ROOT, f));
  }
}
console.log(`\nDone. Rewrote ${touched} of ${files.length} HTML files.`);
