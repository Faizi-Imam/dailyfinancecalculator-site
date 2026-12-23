#!/usr/bin/env node
/**
 * Inject FAQPage JSON-LD schema into the 16 calculator pages that currently
 * lack it. These are specific, substantive FAQs — not boilerplate —
 * because AdSense policy reviewers reject thin FAQ blocks.
 *
 * Idempotent via a sentinel string in the JSON-LD payload.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const FAQS = {
  'ppf': [
    ['What is the current PPF interest rate for FY 2025-26?', 'The PPF interest rate is set by the Ministry of Finance every quarter. For the April-June 2026 quarter the rate was 7.1% per annum, compounded annually. The rate has been 7.1% since April 2020 and is reviewed each quarter but has not changed in that window.'],
    ['What is the maximum I can invest in PPF each year?', 'The annual investment cap is ₹1.5 lakh for an individual account. If you have a minor child\'s account you operate as guardian, the combined contribution across both accounts also stays at ₹1.5 lakh. Deposits can be made in up to 12 instalments or as a single lumpsum; deposits beyond the cap earn no interest and are returned without tax benefit.'],
    ['Is the PPF maturity amount tax-free?', 'Yes. PPF enjoys EEE (Exempt-Exempt-Exempt) status: the ₹1.5 lakh annual contribution qualifies for Section 80C deduction, the interest earned each year is exempt from income tax, and the maturity amount at the end of 15 years is also fully tax-free in the hands of the account holder.'],
    ['Can I withdraw money from PPF before 15 years?', 'Partial withdrawals are allowed from the 7th financial year onwards, limited to 50% of the balance at the end of the 4th year preceding the withdrawal year, or the balance at the end of the preceding year — whichever is lower. Premature closure is permitted only after 5 years and only for specified reasons (medical, higher education, change of residency) with a 1% interest penalty on the entire term.'],
    ['Can I extend my PPF account after 15 years?', 'Yes. At maturity you can extend the account in 5-year blocks, either with fresh contributions (file Form H within one year of maturity) or without contributions (just let the balance earn interest). Both options preserve the EEE tax status. If you make no declaration, the account automatically extends in the no-contribution mode.'],
  ],
  'fd': [
    ['Is FD interest taxable?', 'Yes. Interest earned on fixed deposits is fully taxable as "Income from Other Sources" at your slab rate. Banks deduct TDS at 10% if annual FD interest across that bank exceeds ₹40,000 (₹50,000 for senior citizens). If your total income is below the taxable threshold, you can submit Form 15G (or 15H for seniors) to avoid TDS.'],
    ['What is the difference between cumulative and non-cumulative FDs?', 'A cumulative FD compounds interest quarterly and pays the entire principal + interest at maturity — best when you do not need interim cash flow. A non-cumulative FD pays interest monthly, quarterly, or annually to your savings account — useful for retirees or anyone who wants regular income. Cumulative typically yields marginally more because the compounded interest keeps earning until maturity.'],
    ['Can I break an FD before maturity?', 'Yes, but most banks apply a 0.5-1% penalty on the applicable interest rate, and the rate paid is the one that was applicable on the deposit date for the actual period the money stayed, not the originally contracted rate. Some banks waive the penalty for senior citizens or for partial withdrawals within specified limits.'],
    ['Is a bank FD safer than a corporate FD?', 'Bank FDs are insured by DICGC up to ₹5 lakh per depositor per bank (principal + interest combined), which makes them among the safest investments available in India. Corporate FDs are not covered by DICGC; their safety depends entirely on the issuer\'s credit rating. A AAA-rated corporate FD is reasonably safe but carries measurable credit risk; anything below AA should be approached with caution.'],
    ['Should I ladder multiple FDs?', 'Laddering splits your FD corpus into several deposits of staggered maturities (say ₹2 lakh each maturing in 1, 2, 3, 4, 5 years). This gives you regular liquidity without breaking any single deposit prematurely, lets you reinvest at prevailing rates as each tranche matures, and averages out interest-rate risk if rates move in either direction.'],
  ],
  'compound-interest': [
    ['What is the difference between simple and compound interest?', 'Simple interest is calculated only on the original principal: ₹1,00,000 at 10% for 5 years earns ₹50,000 (₹10,000 × 5). Compound interest adds each period\'s interest back to the principal, so subsequent interest is earned on the growing balance: the same ₹1,00,000 at 10% compounded annually for 5 years grows to ₹1,61,051 — roughly ₹11,000 more than simple interest, with the gap widening sharply as the horizon lengthens.'],
    ['How does compounding frequency affect returns?', 'More frequent compounding means slightly higher returns because interest starts earning interest sooner. ₹1 lakh at 10% for 10 years grows to ₹2.59 lakh with annual compounding, ₹2.65 lakh quarterly, ₹2.70 lakh monthly, and ₹2.72 lakh daily. The gap between annual and daily compounding is about 5% over a 10-year horizon — meaningful but not dramatic.'],
    ['What is the Rule of 72?', 'The Rule of 72 is a mental-math shortcut: your money doubles in approximately (72 ÷ annual rate) years. At 8% it doubles in 9 years, at 12% in 6 years, at 15% in roughly 5 years. It assumes annual compounding and is accurate for rates between 6% and 15%. For more precise estimates, use the actual compound interest formula.'],
    ['Why does starting early beat investing more later?', 'Because compound interest rewards time quadratically relative to contributions. ₹5,000/month invested from age 25 to 35 (₹6 lakh total) at 12% compounds to ~₹70 lakh by age 60. ₹5,000/month invested from age 35 to 60 (₹15 lakh total — 2.5× more capital) reaches only ~₹92 lakh. Ten extra early years almost equals twenty-five later years.'],
    ['Does inflation eat compound interest?', 'Partially, yes. If your FD earns 7% nominal interest and inflation is 5%, your real return is about 2% — the number you can actually spend in future rupees. Equity mutual funds historically beat inflation by 6-8% long-term, which is why pure debt instruments like FDs preserve capital but rarely build real wealth over multi-decade horizons.'],
  ],
  'currency-converter': [
    ['Are these exchange rates live and official?', 'The rates shown are indicative mid-market rates sourced from a public foreign-exchange rate API, updated multiple times per day. They are useful for travel planning, invoicing estimates, and reading the news — but any actual transaction (remittance, forex card loading, business invoice) will be executed at your bank\'s or forex provider\'s rate, which includes their spread (typically 1-3% worse than mid-market).'],
    ['How often are the rates updated?', 'Rates refresh when the page loads. The underlying rate feed updates multiple times each trading day. For non-trading days (weekends, bank holidays) you will see Friday\'s closing mid-market rates until markets reopen.'],
    ['Why is the bank\'s rate different from the one shown here?', 'Banks and forex providers quote two rates: a buy rate (what they pay you for foreign currency) and a sell rate (what they charge you to acquire foreign currency). The mid-market rate shown here is the midpoint between the two. The difference — the spread — is the provider\'s margin and typically ranges from 1% (digital remittance services) to 5% (airport counters).'],
    ['Which currencies does the converter support?', 'The converter supports 150+ world currencies including all major reserve currencies (USD, EUR, GBP, JPY, CHF), the Indian rupee (INR), Gulf currencies (AED, SAR, QAR, KWD, BHD, OMR), ASEAN currencies, major African and Latin American currencies, and most freely-traded minor currencies. Non-convertible or restricted currencies (North Korean won, Cuban peso) are not shown.'],
    ['Can I use these rates for tax or customs purposes?', 'No. For Income Tax purposes in India, the SBI telegraphic transfer buying rate (TTBR) on the specific transaction date is the prescribed reference. For customs duty, the CBIC notification rate applies. The indicative mid-market rates here should not be used for any statutory filing, audit, or compliance purpose.'],
  ],
  'home-loan-emi': [
    ['What is the typical home loan tenure in India?', 'Home loans in India are available for tenures of 1 to 30 years, with 20 years being the most common choice. Some banks offer up to 30 years for salaried applicants under 35, which lowers the EMI but materially increases total interest paid. The right tenure is the shortest one whose EMI fits comfortably within 35-40% of your net monthly income.'],
    ['Should I prepay my home loan or invest the surplus?', 'Rule of thumb: prepay if the loan interest rate exceeds the realistic after-tax return on alternative investments. At today\'s home-loan rates (8.5-9.5%) and realistic equity SIP returns (10-12% pre-tax, 9-11% after LTCG tax), the arithmetic is close. If you are early in the loan (bulk of interest still ahead), prepayment wins. If you are late in the loan, SIPs win. See our guide on home-loan prepayment strategy for worked examples.'],
    ['What is the MCLR vs RLLR floating rate?', 'MCLR (Marginal Cost of Funds Lending Rate) was the dominant floating-rate benchmark until 2019 and reprices every 6-12 months. RLLR (Repo Linked Lending Rate), mandated by RBI for new floating home loans since October 2019, resets within 3 months of any repo rate change — faster transmission of both cuts and hikes. RLLR is more volatile but more transparent.'],
    ['Is a floating-rate or fixed-rate home loan better?', 'Floating-rate loans dominate the Indian market (over 95% of outstanding home loans) because historically rates have trended down or sideways and floating loans typically carry 50-100 basis points lower starting rate than fixed. Fixed rates are usually fixed for a limited period (2-5 years) and then reset to floating. For most borrowers, floating with a disciplined prepayment plan outperforms fixed over a 15-20 year horizon.'],
    ['Can I claim tax benefits on my home loan?', 'Yes. Under Section 80C you can claim up to ₹1.5 lakh/year on the principal repayment component. Under Section 24(b) you can claim up to ₹2 lakh/year on interest paid for a self-occupied property. For a let-out property, the entire interest is deductible against the rental income with the resulting loss capped at ₹2 lakh/year against other heads. Section 80EE and 80EEA offer additional benefits for first-time buyers meeting specific loan-amount and property-value conditions.'],
  ],
  'car-loan-emi': [
    ['What is the typical car loan interest rate in India?', 'Car loan rates in India range from 8.5% to 12% per annum depending on the lender, your credit score (750+ gets the best rates), loan tenure, and whether it is a new or used car. Public sector banks (SBI, BoB, PNB) typically offer 8.7-10%; private banks (HDFC, ICICI, Axis) 9.5-11%; NBFCs may go higher. A 0.5% rate difference on a ₹10 lakh / 5-year loan is roughly ₹15,000 in total interest.'],
    ['What is the maximum car loan tenure?', 'New cars: typically up to 7 years, with 5 years being most common. Used cars: 3-5 years, limited by the car\'s age (lender rules often cap loan maturity so the car is not more than 10-12 years old at loan maturity). Longer tenures reduce the monthly EMI but increase total interest paid and may leave you "underwater" (loan balance greater than resale value) for more of the loan.'],
    ['How much down payment should I make on a car loan?', 'Lenders typically finance up to 85-90% of the on-road price. A larger down payment (25%+) reduces interest, prevents immediate negative equity (a new car depreciates 15-20% in year one), and strengthens your loan application. If you cannot comfortably afford 20% down plus the first few EMIs from existing savings, you cannot comfortably afford the car.'],
    ['Are car loans eligible for tax deduction?', 'For salaried individuals: no. A car loan for personal use carries no income-tax deduction. For self-employed professionals and business owners who use the car for business, the interest portion is deductible as a business expense, and depreciation on the car itself can also be claimed. Keep a log of business vs personal use if the car serves both.'],
    ['Should I prepay my car loan?', 'If you have a lumpsum and your car loan rate is 10%+, prepayment makes mathematical sense — the risk-free return on prepayment (saved interest) is roughly 7% after-tax, which beats most fixed-income alternatives. Check for prepayment charges: PSU banks often allow fee-free prepayment on floating-rate loans, while fixed-rate loans may carry 2-5% penalty.'],
  ],
  'personal-loan-emi': [
    ['What is the typical personal loan interest rate?', 'Personal loan rates in India range widely — 10.5% to 24% — depending on your credit score, income, employer category, and existing debt. A salaried professional in a top-tier company with a 750+ CIBIL score can get 10.5-12% from HDFC/ICICI/SBI. A salaried person in a smaller firm with a 700-750 score typically pays 14-18%. Subprime (below 700) often starts at 20%+.'],
    ['How quickly can I get a personal loan disbursed?', 'Pre-approved customers of major private banks (HDFC, ICICI, Axis) can get approval and disbursal within minutes to a few hours through their net banking or mobile app. First-time applicants typically see 24-72 hours for document verification and disbursal. Public sector banks are slower (3-7 working days).'],
    ['Are personal loans tax-deductible?', 'A personal loan used for personal consumption (wedding, travel, consumer durables) is not tax-deductible. However, if you use a personal loan to buy or renovate a self-occupied property, the interest paid can be claimed under Section 24 up to ₹2 lakh/year — keep documentary proof of end-use. Interest on a personal loan used for business purposes is deductible as a business expense.'],
    ['Should I pay off credit card debt with a personal loan?', 'Usually yes. Credit cards charge 36-48% effective annual rate on revolving balances. Personal loans at 12-15% are materially cheaper. Consolidating ₹3 lakh of credit card debt into a 3-year personal loan at 13% saves roughly ₹70,000-1,00,000 in interest versus running the credit card balance. Just do not then run the credit card back up — that doubles the problem.'],
    ['What is the difference between personal loan and overdraft?', 'A personal loan is a one-time disbursal with a fixed EMI schedule; interest accrues on the full outstanding balance from day one until the loan is closed. An overdraft (OD) is a sanctioned credit limit you draw against as needed, with interest charged only on the drawn-and-outstanding amount day by day. For irregular cash-flow needs an OD is cheaper; for a planned lumpsum need a personal loan has lower rates.'],
  ],
  'hra': [
    ['How is HRA exemption calculated?', 'HRA exemption is the minimum of three amounts: (a) actual HRA received from the employer, (b) 50% of basic+DA if you live in a metro (Delhi, Mumbai, Chennai, Kolkata) or 40% if non-metro, (c) actual rent paid minus 10% of basic+DA. If you live rent-free in your own house or in parents\'/relatives\' house without paying rent, no HRA exemption is available.'],
    ['Can I claim HRA if I live with my parents?', 'Yes, provided you actually pay rent to your parents and they declare the rental income in their tax return. The arrangement must be genuine — a written rent agreement, rent paid by bank transfer monthly (not in a single lumpsum at year-end), and the amount should align with the market rate for that property. If annual rent exceeds ₹1 lakh, you must provide the landlord\'s (parent\'s) PAN to your employer.'],
    ['What is the HRA rule for self-employed individuals?', 'HRA is available only to salaried employees receiving HRA as part of their CTC. Self-employed individuals cannot claim HRA. They can instead claim deduction under Section 80GG for rent paid, subject to lower limits — the minimum of ₹5,000/month, 25% of total income, or (rent paid minus 10% of total income).'],
    ['Does the new tax regime allow HRA exemption?', 'No. The new tax regime (default since FY 2023-24) removes HRA exemption along with most other deductions and exemptions, in exchange for lower slab rates. If your HRA + 80C + Section 24 (home-loan interest) + other deductions exceed roughly ₹3-3.5 lakh/year, the old regime typically beats the new one. Use our Old vs New Tax Regime calculator to compare for your specific case.'],
    ['Can I claim HRA and home-loan interest together?', 'Yes, in specific situations: if you own a house in one city but live and work in another and rent there, you can claim HRA on the rented property AND Section 24 interest deduction on the home loan for the owned property. If the owned property is in the same city where you work, the department may question the arrangement — document the reason (longer commute, kids\' school, elderly care) carefully.'],
  ],
  'gratuity': [
    ['Who is eligible for gratuity?', 'Any employee who has completed 5 or more years of continuous service with the same employer is eligible for gratuity on resignation, retirement, or termination. The 5-year rule is waived in case of death or disability — in those cases gratuity is payable regardless of tenure. Employees of establishments covered under the Payment of Gratuity Act 1972 (10+ employees) are covered automatically.'],
    ['How is gratuity calculated?', 'For employees covered under the Gratuity Act: Gratuity = (Last drawn basic + DA) × 15 ÷ 26 × Years of service. The 15/26 represents 15 days of wages for every completed year, with the month treated as 26 working days. Years of service are rounded to the nearest full year — 5 years 7 months counts as 6; 5 years 5 months counts as 5. The maximum statutory limit is ₹20 lakh.'],
    ['Is gratuity tax-free?', 'For government employees: fully tax-free. For private-sector employees covered under the Gratuity Act: tax-free up to ₹20 lakh (lifetime cumulative limit across all employers). For private-sector employees NOT covered under the Act: tax-free up to the lower of (a) ₹20 lakh, (b) half-month\'s average salary × years served, or (c) actual gratuity received.'],
    ['Can I get gratuity before 5 years?', 'Only in case of death, permanent disability, or termination due to disablement caused by accident or disease. Voluntary resignation before 5 years forfeits gratuity entirely, unless your employer runs a voluntary gratuity scheme more generous than the Act (some IT companies and MNCs do — check your offer letter).'],
    ['What happens to gratuity if I change jobs?', 'Gratuity does not carry over between employers — you must complete 5 years at each employer to earn gratuity from that employer. Some companies honour transfer within group entities for gratuity continuity, but between unrelated companies, the clock resets. This is one of the strongest arguments for staying put through the 5-year mark when the employer is reasonable.'],
  ],
  'rd': [
    ['How does an RD differ from an FD?', 'A recurring deposit (RD) involves depositing a fixed amount monthly for a chosen tenure (typically 6 months to 10 years). A fixed deposit (FD) is a single lumpsum deposit. RD is suited to monthly salary earners who cannot invest a lumpsum upfront; FD is for those with a windfall or existing corpus to lock away.'],
    ['What is the typical RD interest rate?', 'RD rates typically mirror 1-year FD rates at the same bank — currently 6.5-7.5% for most banks, with small finance banks offering 7.5-8.5%. Senior citizens get 0.25-0.75% higher. RD rates are usually marginally lower than FD rates of the same tenure because the effective average money invested is only half of the final deposit.'],
    ['Is RD interest taxable?', 'Yes. RD interest is fully taxable as "Income from Other Sources" at your slab rate. TDS applies if annual RD interest exceeds ₹40,000 (₹50,000 for senior citizens), identically to FDs. Unlike PPF or NSC, RD offers no Section 80C benefit.'],
    ['Can I break an RD before maturity?', 'Yes. Most banks allow premature closure with a 1-2% penalty on the applicable interest rate. The rate paid is for the actual period the deposit was held, not the originally contracted rate. Missing a monthly instalment typically attracts a small penalty (₹1-2 per ₹100 of missed instalment) and may bar further deposits until the shortfall is paid.'],
    ['Should I choose RD or SIP in mutual funds?', 'For short-term goals (1-3 years), RDs win — capital-protected, predictable, no market risk. For medium-to-long term (5+ years), equity SIPs historically outperform RDs by a wide margin (11-13% long-term vs 7% for RD), at the cost of interim volatility. For most salaried savers, a mix — RD for emergency fund and near-term goals, SIP for long-term wealth — covers both needs.'],
  ],
  'sukanya-samriddhi': [
    ['Who is eligible to open a Sukanya Samriddhi account?', 'A parent or legal guardian can open an SSA for a girl child below the age of 10 years. Each family can open accounts for a maximum of 2 daughters (3 in the specific case of twins or triplets being the second birth). Only one account per girl child is permitted, held either at a post office or a designated bank branch.'],
    ['What is the current Sukanya Samriddhi interest rate?', 'The SSY interest rate for the April-June 2026 quarter was 8.2% per annum, compounded annually. The rate is reviewed quarterly by the Ministry of Finance and is historically higher than PPF (currently 7.1%). SSY has been among the highest-yielding guaranteed-return instruments available to Indian households.'],
    ['How much can I deposit in SSY each year?', 'Minimum ₹250 and maximum ₹1.5 lakh per financial year. Deposits must continue for 15 years from account opening; the account matures 21 years after opening (or when the girl marries after turning 18, whichever is earlier). The ₹1.5 lakh annual cap is shared across the SSY and PPF combined if you want full 80C benefit from a single instrument.'],
    ['Is the SSY maturity amount tax-free?', 'Yes. SSY enjoys full EEE status: the ₹1.5 lakh annual contribution is deductible under Section 80C, the interest earned each year is exempt from income tax, and the final maturity amount is fully tax-free. For a girl child born today, a ₹1.5 lakh/year SSY contribution for 15 years grows to roughly ₹65-70 lakh by maturity year 21 — entirely tax-free.'],
    ['Can I withdraw from SSY early?', 'Partial withdrawal of up to 50% of the preceding year\'s balance is allowed once the girl turns 18 or finishes class 10 (whichever is earlier), earmarked for higher education expenses. Premature closure before maturity is allowed only in specific circumstances — death of the girl, relocation of the parent to a jurisdiction where SSY is not available, or extreme medical hardship (with documentary proof).'],
  ],
  'capital-gains': [
    ['What is the difference between short-term and long-term capital gains?', 'The holding period threshold depends on the asset class. For listed equity shares and equity mutual funds: holdings over 12 months qualify as long-term (LTCG), under 12 months as short-term (STCG). For debt mutual funds purchased after 1 April 2023: all gains are treated as short-term regardless of holding period (taxed at slab rate). For residential property and unlisted shares: 24 months is the LTCG threshold.'],
    ['How is LTCG on equity taxed?', 'LTCG on listed equity and equity mutual funds exceeding ₹1.25 lakh in a financial year is taxed at 12.5% without indexation benefit (change effective from FY 2024-25; earlier it was 10% + grandfathered pre-2018 gains). The first ₹1.25 lakh of LTCG each year is exempt. STCG on the same assets is taxed at 20% flat.'],
    ['How is property capital gain calculated?', 'Sale price minus (indexed cost of acquisition + indexed cost of improvement + transfer expenses). Indexation uses the Cost Inflation Index (CII) published by the CBDT for the acquisition and sale years. For property sold after 23 July 2024, you can choose between 12.5% without indexation OR 20% with indexation — whichever produces lower tax. This dual option applies only to property acquired before 23 July 2024.'],
    ['How can I save capital gains tax on property sale?', 'Main options: (a) Section 54 — buy or construct a residential property within specified timeframes (1 year before or 2 years after sale for purchase, 3 years for construction) to exempt the LTCG. (b) Section 54EC — invest up to ₹50 lakh in specified bonds (NHAI, REC) within 6 months of sale, 5-year lock-in. (c) Section 54F — if selling a non-residential asset, invest full sale proceeds in one residential property to claim exemption.'],
    ['Do I need to pay advance tax on capital gains?', 'Yes, if your total tax liability for the year exceeds ₹10,000. Advance tax is payable in four instalments (15% by 15 June, 45% cumulative by 15 Sept, 75% by 15 Dec, 100% by 15 March). Capital gains income is treated as accrued when the sale happens, so plan the next advance-tax instalment accordingly and factor it into the sale timing if you have flexibility.'],
  ],
  'tds': [
    ['What is TDS and who deducts it?', 'Tax Deducted at Source is tax collected by the payer at the point of making specified payments — salary, interest above thresholds, professional fees, rent, contract payments, property purchases. The payer deducts TDS, deposits it with the government, and issues a TDS certificate (Form 16 for salary, Form 16A for others) that the payee can claim credit for when filing their income tax return.'],
    ['What are the common TDS rates for FY 2025-26?', 'Salary: as per slab. Interest above ₹40,000 (₹50,000 for seniors): 10%. Professional fees (Section 194J): 10%. Contract payments (Section 194C): 1% individual/HUF, 2% company. Rent above ₹2.4 lakh/year: 10%. Commission/brokerage: 5%. Dividend from Indian companies above ₹5,000: 10%. Property purchase of ₹50 lakh+: 1%. These rates double if the payee has not furnished PAN.'],
    ['What is Form 15G / 15H?', 'Form 15G (for individuals under 60) and Form 15H (for senior citizens 60+) are self-declarations submitted to a bank or other TDS deductor stating that your total annual income is below the taxable threshold. Submitting a valid form avoids TDS deduction on interest income. Submit at the start of each financial year to every bank where you hold deposits.'],
    ['How do I claim a TDS refund?', 'If TDS deducted exceeds your actual tax liability (for example, 10% TDS on FD interest when you fall in the 5% slab or have no taxable income), file your income tax return before the due date claiming credit for the TDS from your Form 26AS / AIS. The excess is refunded with interest under Section 244A, typically within 1-6 months of return processing.'],
    ['Why does TDS show on Form 26AS but not in salary slip?', 'Form 26AS consolidates every TDS entry made against your PAN from every deductor — employer, banks, mutual fund houses, property buyers, etc. Your salary slip only shows TDS deducted by that one employer. Always reconcile Form 26AS against your own records before filing — unreported TDS (because the deductor failed to upload) is a common cause of tax notices.'],
  ],
  'salary-ctc': [
    ['What is the difference between CTC, gross, and take-home salary?', 'CTC (Cost to Company) is the total annual cost the employer incurs on you — fixed pay, variable pay, employer PF contribution, gratuity accrual, insurance premiums, and often notional values like meal allowances. Gross salary excludes employer\'s PF and benefit-fund contributions. Take-home is what hits your bank each month after employee PF, professional tax, income-tax TDS, and voluntary deductions (NPS Tier-I, insurance top-ups).'],
    ['Why is my take-home much less than my CTC?', 'A typical ₹20 lakh CTC breaks down roughly as: ₹18-18.5 lakh gross (after employer PF and gratuity accrual), minus ~₹30,000 employee PF, minus ~₹2,500 professional tax, minus ₹2-3 lakh income-tax TDS (old regime) or ₹1-1.5 lakh (new regime). Net take-home: ₹14-15 lakh — about 70-75% of CTC. The exact figure depends on tax regime choice, HRA structure, and voluntary deductions.'],
    ['How can I legally increase my take-home salary?', 'Restructure the salary with the employer (where permitted): maximise exempt components in the old regime — HRA (if you pay rent), LTA (for domestic travel), meal cards, gift vouchers up to ₹5,000/year, telephone/internet reimbursement, driver salary. In the new regime almost all of these are irrelevant; focus instead on NPS Tier-I up to ₹50,000 (still deductible under 80CCD(1B) even in the new regime).'],
    ['Is employer PF contribution taxable?', 'Employer PF contribution up to 12% of basic salary is fully exempt and does not count in your gross taxable salary. Above that threshold, or combined employer contribution to PF, superannuation and NPS exceeding ₹7.5 lakh per year, the excess is taxable as a perquisite. Interest accrued on employee PF contributions above ₹2.5 lakh/year is also taxable.'],
    ['How do I calculate my in-hand salary quickly?', 'Rule of thumb for a salaried person below 50 with no major reimbursements: Monthly take-home ≈ (Annual CTC × 70% ÷ 12) for old regime with standard deductions, (Annual CTC × 73% ÷ 12) for new regime. At CTC ₹12 lakh: approximately ₹70,000/month take-home. At CTC ₹25 lakh: approximately ₹1.40 lakh/month take-home. Use the CTC calculator for your specific structure.'],
  ],
  'retirement': [
    ['How much do I need to retire in India?', 'A commonly used rule is 25-30× your annual expenses at retirement — the inverse of the "4% safe withdrawal rate" (adjusted to 3.3-3.5% for Indian inflation reality). If you expect to spend ₹10 lakh/year in today\'s rupees at retirement, you need roughly ₹2.5-3 crore in today\'s rupees. In future rupees (assuming 5% inflation over 25 years), that is ₹8.5-10 crore at retirement.'],
    ['How much should I save for retirement at age 30?', 'A reasonable benchmark: save 15-20% of gross income into retirement-dedicated vehicles (NPS, EPF, equity SIPs) starting in your late 20s. At ₹10 lakh annual income, that is ₹1.5-2 lakh/year or ₹12,500-16,500/month. Starting this at 30 and continuing at the same rate (plus annual step-ups matching inflation) should produce ₹3-5 crore by 60, depending on return assumptions.'],
    ['Is NPS a good retirement option?', 'NPS is useful but should not be your only retirement vehicle. Pros: low costs, tax benefit (₹50,000/year additional 80CCD(1B) deduction, works in both regimes), forced lock-in until 60. Cons: 40% of corpus must be converted into annuity at retirement (annuity rates in India are currently 6-7%, not generous), partial taxation of withdrawals. Treat NPS as one of three legs (NPS + EPF + equity SIP), not the whole chair.'],
    ['Should I take my EPF or move it to the retirement fund?', 'If you are below 50 and changing jobs, always transfer the EPF balance to your new employer\'s account via UAN — withdrawals before 58 are taxable at slab rate if service is under 5 years. If you are nearing retirement (55+), EPF remains among the safest guaranteed-return instruments (8.25% for FY 2024-25) and should generally be kept intact until 58 and then annuitised or converted to a monthly income stream.'],
    ['How should the retirement corpus be invested after retirement?', 'Common allocation at retirement: 40-50% in guaranteed-income instruments (Senior Citizen Savings Scheme capped at ₹30 lakh, PMVVY, Post Office MIS, bank FDs), 20-30% in debt mutual funds for liquidity, 20-30% in equity mutual funds for inflation protection over a 20-30 year retirement horizon, 5-10% held as cash for emergency liquidity. Pure debt is tempting but underprepared for a 25-year retirement with 5% inflation.'],
  ],
  'lumpsum': [
    ['What is the difference between SIP and lumpsum investing?', 'A lumpsum is a one-time investment of a large amount today. A SIP (Systematic Investment Plan) spreads the same total over many smaller monthly instalments. Lumpsum wins when markets are undervalued and you have the entire amount available; SIP wins when markets are at or near all-time highs (as rupee-cost averaging smooths entry price) or when you simply do not have a lumpsum but can invest monthly from salary.'],
    ['Is lumpsum better than SIP in the long run?', 'Mathematically, if markets rise over the investment horizon (which they historically do over 10+ years), lumpsum at the start beats SIP, because more money is invested earlier and compounds for longer. In practice, lumpsum carries timing risk — a lumpsum invested at a market peak takes years longer to recover than one invested at a low. Most investors cannot time the market, which is why disciplined SIPs usually outperform ambitious lumpsum attempts.'],
    ['What is STP and when should I use it?', 'A Systematic Transfer Plan (STP) parks a lumpsum in a liquid or ultra-short debt fund and systematically transfers a fixed amount into equity funds each month — effectively a SIP from a lumpsum. STP is the right choice when you have a windfall (bonus, inheritance, property sale) and want equity exposure but are uncomfortable deploying the whole amount at today\'s market level. Typical STP period: 12-24 months.'],
    ['What tax applies to lumpsum mutual fund investments?', 'Equity mutual funds held 12+ months: 12.5% LTCG above ₹1.25 lakh/year exemption. Equity held under 12 months: 20% STCG. Debt funds purchased after 1 April 2023: all gains taxed at slab rate regardless of holding period. Hybrid funds taxation depends on equity allocation — 65%+ equity is treated as equity, below as debt.'],
    ['Can I do a lumpsum in NPS or PPF?', 'Both accept lumpsum deposits subject to annual contribution caps. PPF: ₹1.5 lakh/year maximum. NPS: there is no upper cap in Tier-I, but the Section 80CCD deduction is capped at 10% of salary (14% for government employees) plus the ₹50,000 additional under 80CCD(1B). Lumpsum timing in PPF matters: deposit before 5 April of each year to earn interest for the full year.'],
  ],
  'gst': [
    ['What are the current GST slab rates?', 'India uses 5 main rate slabs: 0% (essential food items, education, healthcare), 5% (packaged food, railway tickets, small restaurants), 12% (mobile phones, business class air tickets), 18% (most services, financial services, consumer goods — the most common slab), and 28% (cars, luxury items, cement, tobacco, carbonated drinks). Gold is taxed at 3% and rough diamonds at 0.25%.'],
    ['What is the difference between CGST, SGST, and IGST?', 'For intra-state transactions (buyer and seller in the same state), GST is split equally into CGST (central government) and SGST (state government) — so 18% becomes 9% CGST + 9% SGST. For inter-state transactions (different states), IGST (integrated GST) applies at the full rate — 18% as a single IGST. The split affects which government books the revenue but has no impact on the tax payer\'s total liability.'],
    ['When is GST registration mandatory?', 'For most goods suppliers: annual turnover above ₹40 lakh (₹20 lakh in special category states). For most services: ₹20 lakh (₹10 lakh in special category states). Mandatory regardless of turnover for inter-state suppliers, e-commerce operators, casual taxable persons, and anyone selling through platforms like Amazon/Flipkart. Voluntary registration is also allowed below the threshold if you want to pass on Input Tax Credit to business customers.'],
    ['What is Input Tax Credit (ITC)?', 'ITC allows a GST-registered business to subtract GST paid on business inputs (raw materials, services, rent, utilities) from GST collected on sales — you remit only the net difference. ITC is available only on inputs used for business supplies (not personal use), only if the supplier has filed their GST return properly, and must be claimed within the prescribed time limit (typically by 30 November of the following FY).'],
    ['How do I calculate GST-inclusive price?', 'If the quoted price is GST-exclusive (common for B2B), multiply by (1 + rate ÷ 100): ₹1,000 + 18% GST = ₹1,180. If the quoted price is GST-inclusive (common for B2C at MRP), divide by (1 + rate ÷ 100) to find the pre-GST amount: ₹1,180 ÷ 1.18 = ₹1,000 base + ₹180 GST. The calculator above handles both directions.'],
  ],
};

const buildFaqJsonLd = (faqs) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map(([q, a]) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const SCHEMA_MARKER = '<!-- FAQ-SCHEMA:INJECTED -->';

const renderFaqSection = (faqs) => `
  <section class="calc-faq" style="max-width:900px;margin:40px auto;padding:0 24px;">
    <h2 style="color:#0f172a;font-size:1.6rem;margin-bottom:20px;">Frequently asked questions</h2>
    ${faqs.map(([q, a], i) => `
    <details${i === 0 ? ' open' : ''} style="border-bottom:1px solid #e5e7eb;padding:14px 0;">
      <summary style="cursor:pointer;font-weight:600;font-size:1.05rem;color:#0f172a;">${esc(q)}</summary>
      <p style="margin-top:10px;color:#475569;line-height:1.7;">${esc(a)}</p>
    </details>`).join('')}
  </section>`;

// Remove any previously-injected duplicate (sentinel-marked) block.
// Safe to re-run: this reverts dupes before deciding whether to inject again.
const stripSentinel = (html) => {
  // Remove the sentinel comment line + the following script tag on its own line.
  const re = new RegExp(`\\s*${SCHEMA_MARKER}\\s*\\n\\s*<script type="application/ld\\+json">\\{"@context":"https://schema\\.org","@type":"FAQPage"[^<]*</script>`, 'g');
  return html.replace(re, '');
};

let patched = 0;
let skippedHadNative = 0;
let errored = 0;
for (const [slug, faqs] of Object.entries(FAQS)) {
  const file = resolve(ROOT, slug, 'index.html');
  try {
    let html = readFileSync(file, 'utf8');
    // First, undo any previous injection so we can re-evaluate idempotently.
    html = stripSentinel(html);
    // Pages that already carry a native FAQPage schema (hand-authored) are left alone.
    const faqSchemas = (html.match(/"@type"\s*:\s*"FAQPage"/g) || []).length;
    if (faqSchemas >= 1) {
      writeFileSync(file, html); // commit the strip
      skippedHadNative++;
      console.log(`  - ${slug} — kept existing FAQPage, stripped duplicate (if any)`);
      continue;
    }
    const jsonLd = `${SCHEMA_MARKER}\n  <script type="application/ld+json">${JSON.stringify(buildFaqJsonLd(faqs))}</script>`;
    let next = html.replace('</head>', `  ${jsonLd}\n</head>`);
    if (!next.includes('calc-faq')) {
      next = next.replace('</body>', `${renderFaqSection(faqs)}\n</body>`);
    }
    writeFileSync(file, next);
    console.log(`  ✓ ${slug} — ${faqs.length} FAQs`);
    patched++;
  } catch (e) {
    console.warn(`  ! ${slug} — error: ${e.message}`);
    errored++;
  }
}
console.log(`\n✓ FAQ-inject: patched ${patched}, kept ${skippedHadNative} with native schema, ${errored} errors`);
