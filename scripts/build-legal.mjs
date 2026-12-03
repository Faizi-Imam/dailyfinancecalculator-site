#!/usr/bin/env node
// Generates /privacy/, /terms/, /contact/, /disclaimer/ pages from one template.
// Run: node scripts/build-legal.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const ROOT = resolve(dirname(__filename), '..');

const pageShell = (slug, title, metaDesc, h1, intro, body) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2401176048519015" crossorigin="anonymous"></script>

  <title>${title} — Daily Finance Calculator</title>
  <meta name="description" content="${metaDesc}" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="https://dailyfinancecalculator.com/${slug}/" />

  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://dailyfinancecalculator.com/${slug}/" />
  <meta property="og:title" content="${title} — Daily Finance Calculator" />
  <meta property="og:site_name" content="Daily Finance Calculator" />
  <meta property="og:locale" content="en_IN" />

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
      <span>${h1}</span>
    </div>
    <h1>${h1}</h1>
    <p>${intro}</p>
  </header>

  <div style="max-width: 820px; margin: 0 auto; padding: 0 24px 80px; color: #cbd5e1; line-height: 1.75; font-size: 1rem;">
    ${body}
  </div>

  <footer class="footer">
    <div class="footer-inner">
      <div class="footer-brand">
        <a href="/" class="logo"><span class="logo-icon">₹</span>Daily Finance <span class="logo-fin">Calculator</span></a>
        <p>Free financial calculators for India.<br>No signup. No data stored. Always free.<br>Updated for FY 2025-26.</p>
      </div>
      <div class="footer-links-group">
        <h4>Calculators</h4>
        <ul>
          <li><a href="/emi/">EMI Calculator</a></li>
          <li><a href="/sip/">SIP Calculator</a></li>
          <li><a href="/lumpsum/">Lumpsum Calculator</a></li>
          <li><a href="/fd/">FD Calculator</a></li>
          <li><a href="/ppf/">PPF Calculator</a></li>
          <li><a href="/compound-interest/">Compound Interest</a></li>
          <li><a href="/gst/">GST Calculator</a></li>
          <li><a href="/income-tax/">Income Tax</a></li>
          <li><a href="/currency-converter/">Currency Converter</a></li>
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
  </footer>
  <script src="../_shared/app.js"></script>
</body>
</html>
`;

const H2 = (t) => `<h2 style="color: #f1f5f9; margin-top: 40px; font-size: 1.6rem;">${t}</h2>`;
const H3 = (t) => `<h3 style="color: #e2e8f0; margin-top: 24px; font-size: 1.15rem;">${t}</h3>`;
const A = (href, text) => `<a href="${href}" style="color: #60a5fa;">${text}</a>`;
const LAST_UPDATED = '3 December 2026';

// ====== PRIVACY ======
const privacy = pageShell(
  'privacy',
  'Privacy Policy',
  'Privacy Policy for Daily Finance Calculator. Calculations run in your browser. We do not store your loan, investment, salary or tax inputs. Google AdSense cookies and anonymised analytics details inside.',
  'Privacy Policy',
  `Last updated: ${LAST_UPDATED}. The short version: every calculation runs in your browser. We do not transmit or store your financial inputs. Standard anonymised web analytics and Google AdSense cookies apply — the detail is below.`,
  `
    ${H2('1. What data runs through this website')}
    <p>Daily Finance Calculator is a static-content website. Every calculator (EMI, SIP, Lumpsum, FD, PPF, Compound Interest, GST, Income Tax, Currency Converter) runs <strong>entirely in your browser</strong> using JavaScript. Your loan amount, salary, investment totals, tax deductions, GST rates, and other calculator inputs <strong>never leave your device</strong>. We do not transmit, store, log, or have any ability to see them.</p>
    <p>The Currency Converter is the one exception — it calls a public exchange-rate API (currently <strong>Frankfurter / European Central Bank reference data</strong>) to fetch mid-market rates. That request transmits the currency codes you chose (for example "USD → INR") but no personal information.</p>

    ${H2('2. What we do collect, in anonymised form')}
    <p>Running any website generates standard server and browser information. We collect the following, in anonymised form:</p>
    <ul>
      <li><strong>Page views</strong> — which page was visited, when, for how long.</li>
      <li><strong>Device information</strong> — browser type, operating system, screen size, device category (mobile / tablet / desktop).</li>
      <li><strong>Approximate location</strong> — country and region, derived from your IP address.</li>
      <li><strong>Referrer</strong> — the website or search result you came from.</li>
    </ul>
    <p>This information is used solely to understand which calculators are useful, which need improvement, and to detect abuse. It is not combined with any personal identifier and is not sold.</p>

    ${H2('3. Google AdSense')}
    <p>The site is supported by advertisements served by <strong>Google AdSense</strong> (publisher ID ca-pub-2401176048519015). Google and its partners may use cookies and similar technologies to serve ads based on a user's prior visits to this and other websites. This behaviour is governed by Google's own privacy and advertising policies:</p>
    <ul>
      <li>${A('https://policies.google.com/privacy', "Google's Privacy Policy")}</li>
      <li>${A('https://policies.google.com/technologies/ads', "How Google uses information from sites or apps that use its services")}</li>
      <li>${A('https://www.google.com/settings/ads', "Ads personalisation settings")} — control Google's use of advertising cookies on your account.</li>
    </ul>
    <p>You can opt out of personalised advertising by visiting the Google Ads settings linked above, or by using the ${A('https://optout.aboutads.info/', 'Digital Advertising Alliance opt-out page')} or ${A('https://youronlinechoices.eu/', 'Your Online Choices (EU)')}.</p>

    ${H2('4. Cookies')}
    <p>This website uses the following categories of cookies:</p>
    <ul>
      <li><strong>Essential cookies</strong> — none at present. The site does not require a session, login, or persistent state to function.</li>
      <li><strong>Analytics cookies</strong> — may be set by website analytics (if enabled) to count page views and understand usage patterns.</li>
      <li><strong>Advertising cookies</strong> — set by Google AdSense and its partners to serve ads. See section 3 above for details and opt-out.</li>
    </ul>
    <p>You can disable cookies at any time through your browser settings. Doing so does not break the calculators — they will continue to work entirely in-browser.</p>

    ${H2('5. Third-party services')}
    <ul>
      <li><strong>Google AdSense</strong> — advertising network (details above).</li>
      <li><strong>Google Fonts</strong> — loads the Inter font family from fonts.googleapis.com. Your IP address is visible to Google for this request.</li>
      <li><strong>Frankfurter API / ECB</strong> — exchange rate data for the Currency Converter.</li>
      <li><strong>Cloudflare Pages</strong> — our hosting provider. Server logs may include your IP address and User-Agent for security and performance purposes; retention is per Cloudflare's policy.</li>
    </ul>

    ${H2('6. Children')}
    <p>This website is not directed at children under 13. We do not knowingly collect any information from children. If you believe a child has provided personal information through our contact form, please email us at <a href="mailto:support@dailyfinancecalculator.com" style="color: #60a5fa;">support@dailyfinancecalculator.com</a> and we will delete it.</p>

    ${H2('7. Your rights')}
    <p>Because we do not collect personally identifiable information through the calculators themselves, there is typically nothing specific to you for us to access, correct, or delete. If you have contacted us through the Contact page or by email, you can request deletion of that correspondence at any time by writing to <a href="mailto:support@dailyfinancecalculator.com" style="color: #60a5fa;">support@dailyfinancecalculator.com</a>.</p>
    <p>For Google AdSense cookies and personalisation, use the opt-out links in section 3.</p>

    ${H2('8. Changes to this policy')}
    <p>We may update this Privacy Policy from time to time as the website evolves, as applicable laws change, or as third-party services we rely on update their own policies. The "Last updated" date at the top of this page will reflect any changes. Material changes will also be surfaced on the site.</p>

    ${H2('9. Contact')}
    <p>Questions about this Privacy Policy? Email <a href="mailto:support@dailyfinancecalculator.com" style="color: #60a5fa;">support@dailyfinancecalculator.com</a>.</p>
  `
);

// ====== TERMS ======
const terms = pageShell(
  'terms',
  'Terms & Conditions',
  'Terms and Conditions of using Daily Finance Calculator. Educational tools only. Not financial, investment, tax or legal advice. Results are estimates — verify with your bank, CA or advisor before acting.',
  'Terms &amp; Conditions',
  `Last updated: ${LAST_UPDATED}. By using Daily Finance Calculator you accept these terms. In short: the calculators are educational tools, the results are estimates, and nothing on this site is personalised financial, tax, or legal advice.`,
  `
    ${H2('1. Acceptance of terms')}
    <p>By accessing or using dailyfinancecalculator.com (the "Website"), you agree to be bound by these Terms &amp; Conditions. If you do not agree with any part of these terms, please do not use the Website.</p>

    ${H2('2. Nature of the service')}
    <p>Daily Finance Calculator is a free collection of online finance calculators that apply standard mathematical formulas to the numerical inputs you provide. The calculators are educational tools intended to help you understand the mechanics of loans, investments, tax, and other everyday finance topics.</p>
    <p>The calculators run entirely in your browser. No user account is required. No financial data entered into a calculator is transmitted to us or stored by us.</p>

    ${H2('3. Not financial, tax, or legal advice')}
    <p>Daily Finance Calculator is <strong>not a SEBI-registered investment advisor</strong>, is not a chartered accountancy firm, is not a bank, and is not a tax consultancy. Nothing on this Website constitutes financial, investment, tax, or legal advice, nor is it a solicitation or recommendation to buy, sell, or hold any financial product.</p>
    <p>The output of any calculator is a mathematical estimate derived from the inputs you supplied and standard formulas. Real-world outcomes vary with bank policies, processing fees, prepayment charges, changes to tax law, GST notifications, regulatory changes, market conditions, and your individual circumstances. You should always verify material financial decisions with a qualified financial advisor, chartered accountant, or your bank before acting.</p>

    ${H2('4. Accuracy and limitations')}
    <p>We take reasonable care to ensure the formulas, slabs, and rates used in the calculators match published figures from the RBI, Income Tax Department, and major Indian banks as of the date shown. However:</p>
    <ul>
      <li>Rates and slabs change. For example, the PPF rate is reviewed quarterly, FD rates vary by bank, income tax slabs change with each Budget, and GST notifications may reclassify items.</li>
      <li>The calculators use simplifying assumptions — annual compounding for PPF, quarterly compounding for FD, fixed return rates for SIP and Lumpsum, standard formulas for EMI — which may not match every real-world scenario exactly.</li>
      <li>Exchange rates in the Currency Converter are indicative mid-market figures from public sources (currently Frankfurter / ECB reference data). Actual exchange rates from your bank or forex provider will include spreads and transaction fees.</li>
    </ul>
    <p>We do not warrant that the results are error-free or suitable for any specific purpose. Use at your own risk.</p>

    ${H2('5. No warranties')}
    <p>The Website and the calculators are provided "AS IS" and "AS AVAILABLE", without warranties of any kind, express or implied, including but not limited to warranties of merchantability, fitness for a particular purpose, non-infringement, or that the service will be uninterrupted, timely, secure, or error-free.</p>

    ${H2('6. Limitation of liability')}
    <p>To the maximum extent permitted by applicable law, Daily Finance Calculator, its owners, and contributors shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits or revenues, whether incurred directly or indirectly, or any loss of data, use, goodwill, or other intangible losses, resulting from (a) your access to or use of or inability to access or use the Website or its calculators; (b) any financial, investment, or tax decision you make based on calculator output; (c) unauthorised access to or alteration of your transmissions or data; or (d) any other matter related to the Website.</p>

    ${H2('7. Advertising')}
    <p>The Website is supported by advertisements, including advertisements served by Google AdSense. We do not endorse, control, or guarantee any product, service, or statement contained within an advertisement. Any transaction you enter into with an advertiser is strictly between you and that advertiser; we are not a party to it.</p>

    ${H2('8. Intellectual property')}
    <p>All content on this Website, including the calculators' design, articles, page layouts, graphics, and code, is the property of Daily Finance Calculator or its licensors and is protected by applicable copyright and intellectual-property laws. You may use the calculators for personal, non-commercial purposes. You may not copy, reproduce, republish, or redistribute the content without written permission.</p>
    <p>Mathematical formulas themselves are not copyrightable — standard formulas for EMI, compound interest, and similar calculations are freely available. The expression of those formulas (code, articles, explanations) on this Website is protected.</p>

    ${H2('9. Third-party links')}
    <p>The Website may link to third-party websites (government notifications, bank websites, financial-data sources, affiliate partners). We do not control and are not responsible for the content, privacy practices, or availability of those websites. A link does not imply endorsement.</p>

    ${H2('10. Governing law')}
    <p>These Terms are governed by the laws of India. Any dispute arising in connection with these Terms shall be subject to the exclusive jurisdiction of the courts in India.</p>

    ${H2('11. Changes to these terms')}
    <p>We may update these Terms &amp; Conditions from time to time. The "Last updated" date at the top of this page will reflect any changes. Continued use of the Website after a change constitutes acceptance of the updated terms.</p>

    ${H2('12. Contact')}
    <p>Questions about these Terms? Email <a href="mailto:support@dailyfinancecalculator.com" style="color: #60a5fa;">support@dailyfinancecalculator.com</a>.</p>
  `
);

// ====== DISCLAIMER ======
const disclaimer = pageShell(
  'disclaimer',
  'Financial Disclaimer',
  'Financial Disclaimer for Daily Finance Calculator. The calculators are educational estimates, not personalised advice. Always verify with a qualified financial advisor, CA, or your bank.',
  'Financial Disclaimer',
  `The calculators on this Website are educational tools, not personalised financial advice. Results are mathematical estimates — real-world outcomes vary. Always consult a qualified advisor, CA, or your bank before acting on them.`,
  `
    ${H2('Educational purpose only')}
    <p>Every calculator on dailyfinancecalculator.com — EMI, SIP, Lumpsum, FD, PPF, Compound Interest, GST, Income Tax, Currency Converter — is provided for <strong>educational and informational purposes only</strong>. The calculators apply standard mathematical formulas to the inputs you provide and return a numerical estimate. They do not constitute financial, investment, tax, legal, or any other form of professional advice.</p>

    ${H2('We are not advisors')}
    <p>Daily Finance Calculator is <strong>not a SEBI-registered investment advisor</strong>, is not a chartered accountancy firm, is not a bank, is not a tax consultancy, and is not licensed to provide any regulated financial service. We do not sell or recommend specific financial products.</p>

    ${H2('Results are estimates, not promises')}
    <p>Real-world financial outcomes depend on factors that no calculator can fully model:</p>
    <ul>
      <li><strong>Interest rate changes</strong> — floating-rate home loans, FD rates, and PPF rates can change over the life of the product.</li>
      <li><strong>Bank policies and fees</strong> — processing charges, prepayment penalties, foreclosure fees, and insurance add-ons change the real cost of a loan.</li>
      <li><strong>Market performance</strong> — mutual fund SIP and Lumpsum returns depend on actual market behaviour, which can deviate substantially from the fixed return rate assumed in the calculator.</li>
      <li><strong>Tax law changes</strong> — Income Tax slabs, deductions, and GST classifications can change each financial year through the Union Budget or government notifications.</li>
      <li><strong>Individual circumstances</strong> — your actual tax liability depends on your full income composition, allowances, exemptions, and deductions, which may extend beyond what any simplified calculator captures.</li>
    </ul>

    ${H2('Always verify before acting')}
    <p>Before making any financial decision based on a calculator result, you should:</p>
    <ol>
      <li>Confirm interest rates, loan terms, and fees directly with your bank or lender.</li>
      <li>Confirm tax calculations with a qualified chartered accountant or tax consultant, especially if your return includes capital gains, business income, HRA, or other complexities.</li>
      <li>Confirm investment product features and risks directly with the fund house or a SEBI-registered investment advisor.</li>
      <li>Confirm GST classifications and rates from the current notifications on the official GST portal.</li>
      <li>Confirm currency exchange rates with your bank or authorised forex provider — the Currency Converter shows indicative mid-market rates, not transactable retail rates.</li>
    </ol>

    ${H2('No data stored, no advice offered')}
    <p>We do not collect, store, or transmit your financial inputs. We cannot see your loan amount, salary, or investment figures. Consequently, we cannot and do not provide personalised advice based on your situation. For that, you need a qualified human advisor who can review your full circumstances.</p>

    ${H2('Contact')}
    <p>If you spot an arithmetic error, outdated rate, or incorrect slab in any calculator, please email <a href="mailto:support@dailyfinancecalculator.com" style="color: #60a5fa;">support@dailyfinancecalculator.com</a> so we can fix it.</p>
  `
);

// ====== CONTACT ======
const contact = pageShell(
  'contact',
  'Contact Us',
  'Contact Daily Finance Calculator. Report a bug, suggest a calculator, or ask a question. Email support@dailyfinancecalculator.com.',
  'Contact Us',
  `Have a question, spotted an error, or want a new calculator? Reach us by email — we read every message.`,
  `
    ${H2('Email')}
    <p>The fastest way to reach us is email:</p>
    <p style="font-size: 1.2rem; color: #f1f5f9; padding: 20px; background: #0d1220; border-radius: 10px; border: 1px solid rgba(255, 255, 255, 0.07); text-align: center;"><a href="mailto:support@dailyfinancecalculator.com" style="color: #60a5fa; font-weight: 700;">support@dailyfinancecalculator.com</a></p>

    ${H2('What to tell us')}
    <ul>
      <li><strong>Found a bug?</strong> Tell us which calculator, what you entered, and what the expected vs actual result was.</li>
      <li><strong>Want a new calculator?</strong> Describe the use case — HRA, gratuity, NPS, capital gains, retirement planning, and salary take-home are already on the roadmap, but let us know what else would help.</li>
      <li><strong>Outdated rate or slab?</strong> Point us to the current official source and we will update it in the next release.</li>
      <li><strong>Partnership / advertising enquiry?</strong> Use the same email with a clear subject line.</li>
    </ul>

    ${H2('What this is not')}
    <p>Contact support is for feedback on the Website and its calculators. It is <strong>not</strong> a channel for personalised financial advice. We cannot answer questions like "which mutual fund should I buy" or "which tax regime should I pick" — those require a qualified financial advisor or chartered accountant who can review your full situation. See our <a href="/disclaimer/" style="color: #60a5fa;">Financial Disclaimer</a>.</p>

    ${H2('Response time')}
    <p>We aim to reply to legitimate messages within 3-5 business days. We do not respond to unsolicited sales pitches, SEO or backlink proposals, or promotional outreach.</p>
  `
);

const pages = {
  privacy: { slug: 'privacy', content: privacy },
  terms: { slug: 'terms', content: terms },
  contact: { slug: 'contact', content: contact },
  disclaimer: { slug: 'disclaimer', content: disclaimer },
};

for (const [name, p] of Object.entries(pages)) {
  const outDir = join(ROOT, p.slug);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, 'index.html'), p.content);
  console.log('  wrote:', p.slug + '/index.html');
}
console.log(`\nDone. Wrote ${Object.keys(pages).length} legal pages.`);
