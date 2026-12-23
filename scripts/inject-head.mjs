#!/usr/bin/env node
/**
 * Inject favicon + OG image + Twitter image + Google Funding Choices CMP
 * + AdSense Auto Ads initialization into the <head> of every HTML page.
 *
 * Idempotent via <!-- HEAD-INJECT:START --> ... <!-- HEAD-INJECT:END -->.
 * On re-run, replaces the existing block in place.
 */
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE_URL = 'https://dailyfinancecalculator.com';
const SITE_NAME = 'Daily Finance Calculator';
const ADSENSE = 'ca-pub-2401176048519015';
const START = '<!-- HEAD-INJECT:START -->';
const END = '<!-- HEAD-INJECT:END -->';

const block = `${START}
  <!-- Google Funding Choices (CMP) — required for EEA/UK AdSense traffic -->
  <script async src="https://fundingchoicesmessages.google.com/i/${ADSENSE.replace('ca-', '')}?ers=1"></script>
  <script>(function(){function signalGooglefcPresent(){if(!window.frames.googlefcPresent){if(document.body){var iframe=document.createElement('iframe');iframe.style='width:0;height:0;border:none;z-index:-1000;left:-1000px;top:-1000px;';iframe.style.display='none';iframe.name='googlefcPresent';document.body.appendChild(iframe);}else{setTimeout(signalGooglefcPresent,0);}}}signalGooglefcPresent();})();</script>
  <!-- AdSense Auto Ads -->
  <script>(adsbygoogle=window.adsbygoogle||[]).push({google_ad_client:"${ADSENSE}",enable_page_level_ads:true});</script>
  <!-- Brand assets + social preview -->
  <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg" />
  <link rel="apple-touch-icon" href="/assets/favicon.svg" />
  <meta name="theme-color" content="#0b4d2c" />
  <meta property="og:site_name" content="${SITE_NAME}" />
  <meta property="og:image" content="${SITE_URL}/assets/og-default.svg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:image" content="${SITE_URL}/assets/og-default.svg" />
${END}`;

const injectInto = (html) => {
  if (html.includes(START) && html.includes(END)) {
    return html.replace(new RegExp(`${START}[\\s\\S]*?${END}`), block);
  }
  const closeHead = html.indexOf('</head>');
  if (closeHead === -1) return html;
  return html.slice(0, closeHead) + '  ' + block + '\n' + html.slice(closeHead);
};

const walkHtml = (dir, out = []) => {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir)) {
    if (entry.startsWith('_') || entry.startsWith('.') || entry === 'node_modules' || entry === 'assets' || entry === 'scripts') continue;
    const full = join(dir, entry);
    const s = statSync(full);
    if (s.isDirectory()) walkHtml(full, out);
    else if (entry === 'index.html' || entry === '404.html') out.push(full);
  }
  return out;
};

let patched = 0;
let skipped = 0;
for (const file of walkHtml(ROOT)) {
  const html = readFileSync(file, 'utf8');
  if (!html.includes('</head>')) { skipped++; continue; }
  const next = injectInto(html);
  if (next !== html) {
    writeFileSync(file, next);
    patched++;
  }
}
console.log(`✓ head-inject: patched ${patched} files (${skipped} skipped)`);
