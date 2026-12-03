# Daily Finance Calculator

Free online finance calculators for India. Static site, deployed to Cloudflare Pages. No framework, no build step for the site itself — just HTML, CSS, JavaScript.

**Live:** https://dailyfinancecalculator.com

## Calculators

| Path | Tool |
|------|------|
| `/emi/` | EMI Calculator (Home / Car / Personal Loan) |
| `/sip/` | SIP Calculator (Mutual Fund Monthly) |
| `/lumpsum/` | Lumpsum Calculator (One-Time Investment) |
| `/fd/` | Fixed Deposit Calculator |
| `/ppf/` | PPF Calculator |
| `/compound-interest/` | Compound Interest Calculator |
| `/gst/` | GST Calculator |
| `/income-tax/` | Income Tax Calculator (Old vs New Regime FY 2025-26) |
| `/currency-converter/` | Currency Converter |

## Structure

```
dailyfinancecalculator-site/
├── index.html                  # Homepage
├── 404.html                    # Custom 404
├── ads.txt                     # Google AdSense auth
├── robots.txt
├── sitemap.xml
├── wrangler.jsonc              # Cloudflare Pages config
├── _redirects                  # Legacy .html → clean paths
├── _shared/
│   ├── style.css               # All page styles
│   └── app.js                  # All calculator logic
├── <calculator>/index.html     # One directory per calculator
└── scripts/
    ├── rebrand.mjs             # Migration tool (one-off, not for runtime)
    └── build-legal.mjs         # Legal-page generator (one-off)
```

## Local preview

```bash
# Any static server works. Python:
python -m http.server 8080
# or Node:
npx serve .
```

## Deploy

Pushed to the `main` branch on GitHub. Cloudflare Pages auto-deploys from main.

## License

Content © Daily Finance Calculator. Calculator formulas are standard mathematical formulas and not copyrightable.
