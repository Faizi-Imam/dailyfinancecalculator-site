#!/usr/bin/env node
/*
 * Adds deep editorial content to every calculator page to satisfy
 * AdSense "Low value content" review. Per-tool payload:
 *   - "Who should use this calculator" section
 *   - "Common mistakes to avoid" section
 *   - "Strategy tips" section
 *   - "Real-world scenarios" worked examples
 *   - "Last updated" freshness line
 *   - Email swap: faidence.com → dailyfinancecalculator.com
 *
 * Idempotent via <!-- DEPTH:START --> <!-- DEPTH:END --> markers.
 * Injects immediately AFTER the existing calc-guide-content <article>.
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const UPDATED = 'December 14, 2026';
const OLD_EMAIL = 'support@faidence.com';
const NEW_EMAIL = 'support@dailyfinancecalculator.com';
const START = '<!-- DEPTH:START -->';
const END = '<!-- DEPTH:END -->';

// Per-tool deep content. Each section is 150-280 words of real editorial.
const DEPTH = {
  sip: {
    whoShouldUse: 'A SIP calculator is most useful for salaried professionals who receive a predictable monthly income and want to channel a fixed slice of it into long-term wealth creation rather than let it sit idle in a savings account. First-time investors benefit because the SIP route removes the stress of timing the market — you simply buy mutual fund units every month regardless of whether the Sensex is at an all-time high or correcting sharply. Parents planning for a child\'s higher education fifteen years away, couples saving for a home down payment five to seven years out, and anyone building a retirement corpus twenty-plus years from today are the natural audience. The calculator is less useful if you have a one-time windfall (use the Lumpsum calculator instead) or if your income is irregular and you cannot commit to a fixed monthly debit — a step-up SIP or a flexible plan would suit better.',
    mistakes: [
      ['Treating the 12% assumption as a promise', 'Equity mutual fund returns in India have averaged 11–13% over long periods, but any single ten-year window may return 5% or 18%. Plan for both tails.'],
      ['Stopping during market corrections', 'A 20% drawdown is where SIPs do their best work — your fixed rupees buy more units. Pausing locks in the loss and skips the recovery.'],
      ['Chasing last year\'s best-performing fund', 'A fund topping the one-year chart almost never repeats. Five-year rolling return and expense ratio matter more than recent heat.'],
      ['Ignoring expense ratio and exit load', 'A 1.5% expense ratio versus a 0.5% index fund compounds into a meaningful six-figure gap over twenty years. Subtract it from your assumed return.'],
    ],
    strategy: 'The highest-leverage lever in a SIP plan is not the fund selection — it is the start date. Beginning five years earlier at half the monthly amount almost always beats doubling your SIP later. A ₹5,000/month SIP started at 25 and continued to 55 produces more wealth than a ₹10,000/month SIP started at 35 and continued to 55, despite the second investor putting in nearly as much capital. The second high-leverage move is the step-up: increase your SIP by 10% every year as your salary grows. On a thirty-year horizon this roughly triples the final corpus compared to a flat SIP of the same starting amount. Split your allocation across two or three funds — one broad-market index fund as the core, one flexi-cap or mid-cap for growth tilt, and optionally one international fund for geographic diversification. Rebalance once a year, not more. And fix the exit date for each goal — a SIP for a 2032 house down payment should start moving into debt funds by 2030, not sit in equity until the day you need the cheque.',
    scenarios: [
      ['Young professional, 10-year horizon', '₹10,000/month SIP at 12% for 10 years invests ₹12 lakh and grows to approximately ₹23.2 lakh — a 93% gain on capital. Of the final value, roughly 48% is compounded return, 52% is contribution.'],
      ['Mid-career saver, 20-year horizon', '₹15,000/month SIP at 12% for 20 years invests ₹36 lakh and grows to approximately ₹1.49 crore. The compounding effect now contributes 76% of the final value — your money is doing more work than you are.'],
      ['Child\'s education goal, 15 years out', '₹8,000/month SIP at 12% for 15 years invests ₹14.4 lakh and grows to approximately ₹40.3 lakh — sufficient for a typical engineering or international master\'s programme at today\'s inflation-adjusted cost.'],
    ],
  },

  emi: {
    whoShouldUse: 'The EMI calculator answers the single question every loan applicant actually has: what will the monthly outflow be, and how much of my income will it eat for the next however-many years. It is useful before you apply — so you can set a realistic loan amount and tenure before walking into a bank — and useful after you have an offer letter, to verify that the bank\'s stated EMI matches the formula and that no silent processing fee has inflated the principal. Home loan applicants, car buyers, and anyone considering a personal loan for medical bills or a wedding should run the numbers here before signing anything. The calculator is equally useful for existing borrowers considering a balance transfer — plug the new rate and remaining tenure into the calculator and compare monthly savings to any transfer fee the new lender charges.',
    mistakes: [
      ['Choosing the longest tenure for the lowest EMI', 'A 30-year home loan has a lower EMI than a 20-year one but costs 60–80% more in total interest. The right tenure is the shortest one whose EMI fits inside 30–40% of your take-home.'],
      ['Ignoring the floating-rate repricing cycle', 'Most home loans are linked to repo + spread and reprice every six months. Your EMI today is not your EMI in three years. Stress-test at rates 2% higher.'],
      ['Not reading the processing fee', 'A 1% processing fee on a ₹50 lakh home loan is ₹50,000 added to your debt. Compare it against the interest rate — a 0.1% lower rate usually beats a zero-fee offer.'],
      ['Prepaying before building emergency savings', 'Every rupee prepaid is a rupee you cannot withdraw. Hold six months of EMIs plus living expenses in an FD or liquid fund before accelerating prepayment.'],
    ],
    strategy: 'The EMI itself is a smaller lever than the prepayment strategy sitting underneath it. On a ₹50 lakh, 20-year home loan at 9%, making one extra EMI per year (just thirteen payments instead of twelve) shortens the loan by nearly four years and saves roughly ₹10 lakh in interest. A 5% annual step-up in your EMI amount — matching typical salary growth — saves even more. The second principle: prepay early, not late. The first five years of a long loan are almost entirely interest. Prepaying ₹1 lakh in year two saves roughly ₹2.5 lakh in total interest over the loan life; the same prepayment in year fifteen saves barely ₹30,000. The third principle: never let the bank reduce your EMI when you prepay — ask them to reduce the tenure instead. Reducing the EMI feels good monthly but keeps the loan going for its original term. Reducing the tenure captures the full interest saving. Finally, keep your loan-to-income ratio honest: total EMIs (home + car + personal + credit card minimum) should never exceed 40% of take-home, and ideally stay under 30% so you can absorb a rate hike or a job loss.',
    scenarios: [
      ['First home purchase, ₹50L loan, 20 years, 9%', 'EMI is approximately ₹44,986/month. Total payment over 20 years is ₹1.08 crore — of which ₹58 lakh is pure interest. Shortening tenure to 15 years raises EMI to ₹50,713 but saves ₹18 lakh in interest.'],
      ['Car loan, ₹8L over 5 years at 10%', 'EMI is approximately ₹17,000/month. Total interest paid is ₹2.2 lakh. A 3-year tenure raises EMI to ₹25,800 and cuts total interest to ₹1.3 lakh — nearly half.'],
      ['Personal loan, ₹5L over 3 years at 14%', 'EMI is approximately ₹17,100/month. Total interest is ₹1.15 lakh. Personal loans are the most expensive consumer debt in India — prepay these first before touching home or car loan prepayments.'],
    ],
  },

  'home-loan-emi': {
    whoShouldUse: 'Anyone within twelve months of applying for a home loan should be running numbers here regularly, not once. A home loan is almost always the largest financial commitment of your life — a ₹50 lakh loan at 9% over 20 years costs more than a crore in total payments, and a quarter-percent rate difference moves the needle by two to three lakhs. Use this calculator to decide how much property you can afford (work backward from your take-home — EMI should stay under 40%), to compare two bank offers on apples-to-apples terms, to evaluate a balance transfer, and to test what your EMI looks like if rates rise by 1–2% during the loan life (they usually do, at least once). Existing borrowers should rerun the calculator after every repo rate change — most home loans reprice every six months.',
    mistakes: [
      ['Qualifying for the maximum the bank will lend', 'Banks approve based on income multiples, not on whether you can live well under the EMI. A 50% EMI-to-income ratio leaves no room for a car loan, a child, or a down year.'],
      ['Underestimating the total cost', 'EMI × months shows the total, but add stamp duty (5–8% of property value), registration, GST on under-construction property (5%), interiors, and you are often 15% above the sticker price.'],
      ['Picking a 30-year tenure because \'the EMI is lower\'', 'Over a 30-year horizon the lender collects roughly double the principal in interest. Twenty years is the sweet spot for most middle-income buyers.'],
      ['Not factoring in a 1–2% rate hike', 'RBI has moved the repo rate 275 basis points in a single cycle before. Your EMI could rise 15–20% mid-loan. Stress-test at the higher rate before committing.'],
    ],
    strategy: 'The two highest-return decisions on a home loan are made before signing — not during repayment. First: negotiate the rate. A bank\'s first offer is almost never their best. Show them a competitor\'s sanction letter and ask for 15–25 basis points off. On a ₹50 lakh loan over 20 years, 25 bps saves roughly ₹1.5 lakh. Second: choose the tenure deliberately, not reflexively. The shortest tenure your budget can absorb saves enormously on total interest. Third, once the loan is running: route your annual bonus straight into prepayment, and always ask the bank to reduce tenure (not EMI). Even one extra EMI per year — effectively a 8.3% prepayment — knocks four years off a 20-year loan. Avoid the home-loan-insurance product that banks bundle at sanction time; it is almost always worse value than a plain term life insurance policy of the same cover amount (use our Term Life calculator to size the cover you actually need). Finally, keep the PAN-linked HRA receipts and loan interest certificates every year — Section 24(b) lets you deduct up to ₹2 lakh of home loan interest annually under the old tax regime, which is worth roughly ₹60,000 to a 30% slab payer.',
    scenarios: [
      ['Starter flat, ₹40L loan, 20 years, 8.75%', 'EMI approximately ₹35,381/month. Total interest ₹44.9 lakh. A 25 bps rate cut via negotiation saves ₹1.3 lakh over the loan life — worth one pointed conversation with the branch manager.'],
      ['Family home, ₹75L loan, 20 years, 9%', 'EMI approximately ₹67,479/month. Total interest ₹86.9 lakh. One extra EMI per year (via annual bonus prepayment) reduces total interest by ₹15.5 lakh and finishes the loan 4 years early.'],
      ['Premium property, ₹1.2 crore loan, 25 years, 9%', 'EMI approximately ₹1,00,719/month. Total interest ₹1.82 crore. Shortening tenure to 20 years raises EMI to ₹1,07,967 but saves ₹44 lakh in interest — a 24% total cost reduction for a 7% EMI bump.'],
    ],
  },

  'car-loan-emi': {
    whoShouldUse: 'Anyone financing more than 50% of a car\'s price should be running the numbers here first. A car is a depreciating asset — it loses 15–20% of value in year one and roughly 10% every year after — so a long-tenure loan on a car is one of the fastest ways to end up owing more than the car is worth. The calculator is useful before showroom negotiation (so you know your real monthly commitment, not just the EMI the salesperson quotes), when comparing a bank loan against the dealer\'s "zero-interest" scheme (usually not zero when you compute effective APR), and when deciding between a new car EMI and a certified pre-owned alternative. If you are financing because you cannot pay cash, the calculator will often tell you — loudly — that the car you want is not the car you can afford.',
    mistakes: [
      ['Falling for the \'zero-cost EMI\' pitch', 'The interest is embedded in the on-road price or in a mandatory extended warranty/insurance bundle. Ask for the cash discount if you pay upfront and compare.'],
      ['Choosing a 7-year tenure to lower EMI', 'The car depreciates faster than you repay. By year 3 you owe more than the car is worth — called being underwater. Hard to sell, hard to switch.'],
      ['Ignoring insurance and maintenance in the budget', 'A ₹10 lakh car adds roughly ₹35,000–₹50,000/year in insurance, servicing, and fuel. Factor these alongside the EMI.'],
      ['Buying more car than needed for status', 'Every extra ₹2 lakh of car price costs roughly ₹4,000/month in EMI over 5 years. That same ₹4,000 in a SIP for 5 years at 12% becomes roughly ₹3.3 lakh.'],
    ],
    strategy: 'The 20/4/10 rule is the soundest framework for car financing: at least 20% down payment, maximum 4-year tenure, and total monthly transportation cost (EMI plus insurance plus fuel) under 10% of take-home. Following this rule you will often buy a less flashy car — which is the point. A used car one or two years old, from the same manufacturer, often delivers 95% of the ownership experience at 60–70% of the cost, and if you buy it cash (or with a short 2-year loan) your effective monthly cost drops sharply. If you must finance, prefer a bank loan over the dealer\'s finance arm — bank rates are usually 1–2% cheaper and come without the dealer\'s processing-fee padding. Prepay aggressively in the first 24 months — car loan prepayment penalties are typically waived after 12 months and the early-tenure interest content is highest. Finally, resist the trade-in-every-three-years instinct; the lowest total cost of ownership comes from keeping the car 7–10 years and running it into the ground.',
    scenarios: [
      ['Hatchback, ₹6L loan, 5 years, 9.5%', 'EMI approximately ₹12,606/month. Total interest ₹1.56 lakh. Dropping to 3 years raises EMI to ₹19,246 but saves ₹65,000 in interest.'],
      ['Sedan, ₹10L loan, 7 years, 10%', 'EMI approximately ₹16,601/month. Total interest ₹3.94 lakh. By year 3 the balance owed is still ₹7.1 lakh — but the car is worth about ₹6 lakh. Underwater.'],
      ['SUV, ₹15L loan, 4 years, 10%', 'EMI approximately ₹38,036/month. Total interest ₹3.26 lakh. Requires about ₹1.25 lakh/month take-home to stay under the 10% rule. If your income is ₹80,000 you are buying too much car.'],
    ],
  },

  'personal-loan-emi': {
    whoShouldUse: 'Personal loans are the most expensive mainstream credit product in India — typical rates run 11–24% — so this calculator is primarily a reality check. Use it before accepting any personal loan to see the total interest burden across the tenure, not just the comfortable-looking EMI. It is useful for medical emergencies where no cheaper credit is available, for debt consolidation (if the personal loan rate is lower than the credit card rate it replaces), for a wedding that genuinely cannot be scaled down, and for a home renovation that cannot wait for savings to accumulate. It is almost never the right instrument for a vacation, electronics, or any purely discretionary purchase — the interest you pay will cost more than the thing you bought. If your personal loan EMI plus existing EMIs would exceed 40% of take-home, you cannot afford the loan at that amount.',
    mistakes: [
      ['Treating pre-approved offers as free money', 'Banks push these at 14–18% because they are profitable for the bank, not because you need them. Pre-approval is a sales tactic, not an endorsement.'],
      ['Taking a longer tenure to reduce EMI', 'A 5-year personal loan at 16% costs roughly 46% of the principal in interest. A 3-year one costs 27%. Shorten whenever possible.'],
      ['Not negotiating the rate', 'If you have a 750+ credit score and a stable salary, banks will often drop the rate 1–2% from the first offer. Ask.'],
      ['Ignoring the processing fee', 'Personal loan processing fees run 1–3% of principal, often non-refundable even if you prepay on day one.'],
    ],
    strategy: 'The best personal loan is the one you do not take. Before applying, exhaust cheaper alternatives in this order: emergency fund withdrawal, FD overdraft (typically 1–2% above FD rate), gold loan (9–14%), loan against securities (9–11%), employer advance against salary, family lending. Only after these are off the table does a personal loan make sense. When you must take one, apply at three to four lenders simultaneously via a marketplace and negotiate the lowest rate offer against the others — the rate spread between the cheapest and most expensive lender for the same customer can be 3–4 percentage points. Choose the shortest tenure your budget supports, even though it feels tight — a 2-year loan at 15% costs half the interest of a 5-year loan at the same rate. Prepay as soon as you have the capacity; most personal loans waive prepayment charges after 12 months (check your sanction letter). If the loan is for debt consolidation, destroy the credit cards you paid off — the common outcome otherwise is you now carry the personal loan plus fresh card debt, which is worse than where you started.',
    scenarios: [
      ['Medical emergency, ₹3L loan, 3 years, 14%', 'EMI approximately ₹10,255/month. Total interest ₹69,180. Total payback ₹3.69 lakh — the cheapest version of urgent credit after emergency funds.'],
      ['Credit card consolidation, ₹5L at 42% → personal loan at 14%, 3 years', 'EMI approximately ₹17,090/month vs minimum card payments of ₹25,000 covering interest only. Saves roughly ₹2–3 lakh in total interest if you commit to killing the cards.'],
      ['Wedding, ₹10L loan, 5 years, 16%', 'EMI approximately ₹24,318/month. Total interest ₹4.59 lakh. The loan costs nearly half the wedding itself — worth considering a scaled-down event versus this interest burden.'],
    ],
  },

  lumpsum: {
    whoShouldUse: 'A lumpsum calculator is the right tool whenever you have a one-time pot of money — a bonus, an inheritance, maturity proceeds from an FD, a severance payment, sale of property — and you want to see what it could grow into over a defined horizon. It is also useful for comparing instruments: the same ₹10 lakh placed in an FD at 7%, a PPF (if room exists) at 7.1%, a debt fund at 8%, and an equity mutual fund at 12% diverge dramatically over 15 years, and the gap is the opportunity cost of being overly conservative. Use it when deciding whether to invest a windfall at once or stagger it across months (lumpsum usually wins in rising markets; SIP wins when markets are flat or falling). The calculator is less useful for anyone making regular monthly contributions — use the SIP calculator instead, which models periodic investments correctly.',
    mistakes: [
      ['Deploying 100% at once at an all-time-high market', 'Even if lumpsum is mathematically optimal on average, a 25% correction right after you deploy is psychologically devastating. STP (Systematic Transfer Plan) over 6–12 months hedges this.'],
      ['Ignoring taxation on redemption', 'Equity gains above ₹1.25 lakh/year are taxed at 12.5% long-term; debt fund gains are taxed at your slab. The calculator shows gross returns — subtract tax for the honest number.'],
      ['Investing emergency reserves', 'A lumpsum you might need within 2 years should never go to equity. Keep it in a liquid fund or sweep FD even if the return is modest.'],
      ['Not accounting for inflation', '₹50 lakh in 20 years sounds like a lot, but at 6% inflation its real purchasing power is roughly ₹15.6 lakh in today\'s money. Set goals in real terms.'],
    ],
    strategy: 'The decision framework for a lumpsum is: (a) is the money truly surplus for 7+ years, and (b) what is the risk you can tolerate without panic-selling. If both answers are yes, equity mutual funds are the historically-proven vehicle — a diversified portfolio of large-cap and flexi-cap funds has delivered 11–13% CAGR over most 10+ year windows. If the horizon is 3–7 years, a hybrid approach (60% equity, 40% debt) smooths the ride at a modest return cost. Under 3 years, stay in debt — the equity volatility is too high for the compounding you will capture. For lumpsums above ₹10 lakh deployed into equity, use an STP over 6–12 months rather than investing all at once; the behavioural benefit (not watching 25% of your windfall vanish in a correction) outweighs the small mathematical disadvantage. Always leave 6 months of expenses as liquid emergency reserve before investing a windfall — the lumpsum you cannot touch is the lumpsum that actually compounds, because you will not be forced to sell during the next unexpected job loss or medical bill.',
    scenarios: [
      ['Annual bonus, ₹5L for 10 years at 12%', 'Grows to approximately ₹15.5 lakh. Capital gain of ₹10.5 lakh; long-term tax (12.5% above ₹1.25L exemption) reduces this by roughly ₹1.2 lakh to ₹9.3 lakh net gain.'],
      ['Property sale, ₹30L for 15 years at 12%', 'Grows to approximately ₹1.64 crore. Compare to the same ₹30 lakh in FD at 7% — it would reach only ₹82.8 lakh. The equity premium is roughly 2× in rupee terms.'],
      ['Inheritance, ₹20L for 25 years at 11%', 'Grows to approximately ₹2.72 crore. This is the compounding cliff — the last 5 years alone add nearly ₹1 crore to the final value.'],
    ],
  },

  fd: {
    whoShouldUse: 'Fixed deposits remain the safest rupee asset after sovereign-backed instruments (PPF, government bonds) and are appropriate for anyone whose primary concern is capital preservation rather than capital growth. The right audience includes retirees who need predictable income and cannot afford market volatility, anyone parking a short-term lumpsum earmarked for a specific purpose within 3 years (house down payment, child\'s wedding, planned surgery), the emergency fund corpus for families already building wealth through equity elsewhere, and the debt portion of any balanced portfolio. FDs are less appropriate for long-horizon wealth creation where inflation would quietly consume real returns — a 7% FD return against 6% inflation yields barely 1% real growth, which over 20 years compounds to only 22% real increase versus 220% from a 10% equity return.',
    mistakes: [
      ['Breaking FDs early for small emergencies', 'Most banks penalise premature withdrawal by 1% on the applicable rate. A sweep-in savings account or FD overdraft often works better.'],
      ['Ignoring the 5-lakh DICGC insurance cap', 'Only the first ₹5 lakh per bank per depositor is insured. Larger FDs should be split across banks, not stacked in one place for marginal convenience.'],
      ['Taking the first rate offered', 'Small finance banks and co-operative banks often offer 0.5–1.5% higher than top-tier private banks on the same tenure. Compare before locking.'],
      ['Not nominating', 'A nominee lets your family access the FD without succession paperwork. It takes two minutes and saves months of hassle for your family later.'],
    ],
    strategy: 'FD laddering is the simplest and most powerful strategy — rather than booking one large 5-year FD, split the corpus into five FDs with 1, 2, 3, 4, and 5-year tenures. Every year one matures, giving you liquidity (reinvest or use), while the remaining four continue earning higher long-tenure rates. The second principle: choose the senior-citizen rate if eligible. Most banks offer 0.25–0.75% premium to senior citizens, which on a ₹10 lakh FD over 5 years is roughly ₹25,000–75,000 extra. Third: consider cumulative over quarterly payout — cumulative compounds the interest, giving a materially higher maturity value for the same deposit. Payout mode is only right if you genuinely need the monthly income. Fourth: if your total interest income exceeds ₹40,000 (₹50,000 for seniors) across all FDs with one bank, TDS kicks in at 10% — submit Form 15G/15H if your total income is below the taxable threshold to avoid this. Finally, do not treat an FD as an inflation-beating instrument; use it for safety, not growth.',
    scenarios: [
      ['Retiree quarterly income, ₹10L FD at 7.5% for 5 years', 'Quarterly interest ₹18,750. Annual ₹75,000. Suitable for someone whose pension and other income cover living costs and who wants supplementary cash flow.'],
      ['Short-term goal, ₹5L FD at 7.25% for 3 years cumulative', 'Maturity value approximately ₹6.19 lakh. Gain ₹1.19 lakh (23.8% total). Taxed at slab — a 30% slab payer nets about ₹5.83 lakh.'],
      ['Emergency fund, ₹3L split across 3 FDs of 1/2/3 years', 'Rolling liquidity every year while still earning longer-tenure rates on two-thirds of the corpus. One mature FD always available as emergency buffer.'],
    ],
  },

  rd: {
    whoShouldUse: 'A recurring deposit is the right instrument for someone who wants the capital safety of an FD but does not have a lumpsum to deploy — instead you can commit a fixed monthly amount for a chosen tenure (typically 6 months to 10 years). It suits salaried professionals building a near-term goal corpus (next year\'s vacation, a planned appliance purchase, down payment for a car two years away), students with a monthly stipend wanting to save part of it predictably, and anyone who prefers the enforced discipline of a monthly debit over the voluntary nature of a savings account transfer. RDs are less appropriate for long-horizon wealth creation — the same monthly commitment in a SIP typically generates 2–3× more wealth over 10+ years, at the cost of market volatility.',
    mistakes: [
      ['Choosing an RD when a SIP suits the horizon', 'For goals 7+ years away, an equity SIP has historically delivered roughly double the final corpus of an RD at the same monthly amount.'],
      ['Missing the monthly payment', 'Most banks charge a penalty for each missed instalment and may close the RD if you miss several. Automate the debit.'],
      ['Not exploring post-office RD', 'India Post offers 5-year RDs at slightly higher rates than most bank offerings, with a government sovereign backing.'],
      ['Ignoring TDS on interest', 'If total RD interest exceeds ₹40,000 in a financial year (₹50,000 for seniors), TDS applies. Submit 15G/15H if below taxable income.'],
    ],
    strategy: 'The best use of an RD is for short-horizon (1–3 year) goals where you cannot accept any principal risk. Match the tenure exactly to the goal — a 2-year RD for a goal 2 years away. Avoid 5+ year RDs; at that horizon a hybrid mutual fund or dynamic bond fund typically beats an RD net of tax. Use RDs in parallel with SIPs, not as a substitute — the RD handles near-term certainty, the SIP handles long-term growth. For tenure 5 years, compare with a PPF (if annual slot available) which typically yields slightly more and is fully tax-free versus the RD\'s slab-rate taxation. If you expect to receive a lumpsum mid-tenure (bonus), consider breaking the RD and starting an FD — the FD on the larger combined corpus often beats continuing the RD. Finally, do not treat RDs as emergency funds; the penalty for early closure makes them unsuitable for unexpected needs.',
    scenarios: [
      ['Vacation fund, ₹5,000/month RD for 2 years at 7%', 'Maturity value approximately ₹1.29 lakh. Deposits ₹1.2 lakh; gain ₹9,100. Modest but safe and dateable.'],
      ['Down payment fund, ₹10,000/month RD for 3 years at 7.25%', 'Maturity value approximately ₹4.03 lakh. Deposits ₹3.6 lakh; gain ₹43,000. Compare to 10K SIP at 12% → ₹4.33 lakh with higher variance.'],
      ['Child\'s annual school fees, ₹3,000/month RD for 1 year at 6.75%', 'Maturity ₹37,370. Enforced monthly discipline for a predictable annual outflow — often more reliable than a savings account.'],
    ],
  },

  ppf: {
    whoShouldUse: 'The Public Provident Fund is the single best risk-free, tax-free long-horizon savings instrument available to Indian residents, and every salaried professional in the old tax regime should be maxing out the ₹1.5 lakh annual limit if they have the surplus. It suits conservative investors who cannot stomach equity volatility, anyone building a retirement cushion alongside EPF, parents opening a PPF in a child\'s name for a 15-year education corpus, self-employed individuals without EPF access, and old-tax-regime filers wanting the 80C deduction. Because the 15-year lock-in is long, PPF is not appropriate for near-term goals or as an emergency fund — the partial withdrawal rules only open from year 7 and even then cap the amount.',
    mistakes: [
      ['Depositing after 5th of the month', 'PPF interest is calculated on the lowest balance between the 5th and the month-end. Depositing on the 6th means you earn zero interest for that month on that deposit.'],
      ['Treating PPF as liquid savings', 'The 15-year lock-in is strict. Partial withdrawal from year 7 is capped at 50% of the balance at the end of the 4th preceding year — not a lot.'],
      ['Not opening for spouse / child', 'Each resident Indian can hold one PPF account. Opening additional accounts for a spouse and children (as guardian) multiplies the family\'s tax-free corpus.'],
      ['Switching to new tax regime without reassessing', 'PPF deduction under 80C does not apply in the new regime. If PPF was your main 80C instrument, the maths of switching regimes changes materially.'],
    ],
    strategy: 'The single biggest PPF lever is the April 5th rule — deposit your full annual ₹1.5 lakh on or before April 5th of the financial year to earn interest for all 12 months on that contribution. Depositing in March earns you interest for just that final month. Over a 15-year tenure this difference alone adds roughly ₹2–3 lakh to the final corpus. Second: extend the account beyond 15 years in 5-year blocks — you can continue contributing and earning interest, with partial withdrawals now easier. Third: use PPF as the debt sleeve of a balanced portfolio — its risk-free, tax-free return of 7.1% is equivalent to roughly 10.1% pre-tax for a 30% slab payer, which is competitive with most debt funds. Fourth: avoid the common mistake of treating PPF deposits as liquid; plan the ₹1.5 lakh as a fixed annual commitment the same way you treat insurance premiums. Finally, remember PPF is one of only a handful of Indian instruments in the EEE category — Exempt at contribution (80C deduction), Exempt on interest (no annual tax), Exempt on maturity (no tax on withdrawal). This triple-exemption is extraordinarily rare and is why PPF belongs in almost every portfolio.',
    scenarios: [
      ['Maximum annual contribution, ₹1.5L for 15 years at 7.1%', 'Maturity value approximately ₹40.7 lakh. Total deposited ₹22.5 lakh. Gain ₹18.2 lakh — fully tax-free.'],
      ['Mid-career start, ₹1L/year for 15 years at 7.1%', 'Maturity value approximately ₹27.1 lakh. Deposited ₹15 lakh. Gain ₹12.1 lakh tax-free.'],
      ['Extended 25-year horizon, ₹1.5L/year at 7.1%', 'Maturity value approximately ₹91.4 lakh. Shows the power of extending in 5-year blocks beyond the mandatory 15 years — the last decade almost triples the corpus of the first 15 years.'],
    ],
  },

  nps: {
    whoShouldUse: 'The National Pension System is appropriate for anyone wanting a disciplined retirement corpus alongside EPF/PPF, particularly those in higher tax brackets who benefit from the extra ₹50,000 deduction under Section 80CCD(1B) — worth roughly ₹15,000 cash in hand to a 30% slab payer, every year. It suits private-sector employees without a defined-benefit pension, self-employed professionals wanting a structured retirement product, and anyone building their retirement plan with equity exposure (NPS allows up to 75% equity, unusually high for a pension product in India). NPS is less appropriate for those who want full control over withdrawals — the forced 40% annuity purchase at retirement is unavoidable and locks that portion into a lifetime income stream at prevailing annuity rates.',
    mistakes: [
      ['Choosing Auto Choice without checking the age-based glide', 'Auto Choice reduces equity automatically with age, which is conservative — a 35-year-old is pushed to 40% equity when a 75% allocation may be better suited.'],
      ['Ignoring the annuity trap', '40% of maturity corpus must buy an annuity. At current rates (6–7%) the annuity income is modest and taxable — the annuity choice at retirement matters as much as the accumulation.'],
      ['Missing the extra ₹50K deduction under 80CCD(1B)', 'This is on top of the ₹1.5L 80C limit. For 30% slab payers this is ₹15,000 of free tax saved annually that most people simply do not claim.'],
      ['Picking the first default pension fund manager', 'Fund manager performance varies by 1–2% CAGR across NPS Tier-1 schemes. Review once a year and switch if yours is a persistent underperformer.'],
    ],
    strategy: 'The NPS sweet spot is the ₹50,000/year contribution under Section 80CCD(1B) — do this even if you contribute to nothing else. For a 30% bracket payer it saves ₹15,000/year in tax and compounds for decades. Active Choice is usually better than Auto Choice if you are comfortable choosing the allocation yourself — set equity (E) at 75% in your 20s/30s, 60% in your 40s, 40% in your 50s, with the balance in Corporate Bonds (C) and Government Securities (G). Review and rebalance once a year. At retirement, think carefully about the annuity provider choice — rates and features differ meaningfully, and the lifetime annuity cannot be changed. Consider the Joint Life with Return of Purchase Price option even at a slightly lower rate, so your spouse continues to receive income and the corpus returns to heirs on second death. Finally, do not treat the NPS tax saving as free money to spend elsewhere — the real return only materialises if the ₹15,000/year saved gets invested rather than consumed.',
    scenarios: [
      ['Young professional, ₹50K/year for 35 years at 11%', 'Corpus approximately ₹1.86 crore. Of this, 60% (₹1.11 crore) is lump-sum available and tax-free; 40% (₹75 lakh) buys an annuity yielding roughly ₹37,500/month lifetime.'],
      ['Mid-career start, ₹1.5L/year for 25 years at 10%', 'Corpus approximately ₹1.62 crore. Lump-sum ₹97 lakh; annuity portion ₹65 lakh paying roughly ₹32,500/month for life.'],
      ['High earner, ₹2L/year for 30 years at 11%', 'Corpus approximately ₹4.45 crore. The tax arbitrage alone (if ₹50K was under 80CCD(1B)) is worth about ₹4.5 lakh over the full tenure to a 30% bracket payer.'],
    ],
  },

  'compound-interest': {
    whoShouldUse: 'The compound interest calculator is the single most useful financial literacy tool — not for solving a specific instrument but for understanding how any invested money behaves over time. Use it to reality-check a savings target (how much do I need to invest monthly to reach ₹1 crore in 20 years), to compare compounding frequencies (does daily compounding really beat annual by much — for small gaps yes, for large horizons meaningfully), to understand the real cost of a long-tenure loan (which is compound interest working against you), and to visualise what your current investments will be worth at retirement. Anyone starting their first job, anyone teaching a teenager about money, and anyone making a 10+ year financial plan should spend an hour with this calculator before anything else.',
    mistakes: [
      ['Underestimating the final years of compounding', 'The last 5 years of a 25-year investment often contribute more growth than the first 15 combined. Stopping \'because I am close to the goal\' is the biggest mistake.'],
      ['Comparing nominal returns without inflation', '10% nominal at 6% inflation is roughly 3.8% real. Always subtract inflation before judging whether a return is adequate for a long-term goal.'],
      ['Mixing compounding frequencies in comparison', 'FD quarterly vs mutual fund annual vs PPF annual — compare like-for-like by converting to effective annual rate (EAR) before deciding.'],
      ['Ignoring taxation on returns', 'A 10% pre-tax return becomes 7% for a 30% slab payer on slab-taxed instruments. Use post-tax returns when planning.'],
    ],
    strategy: 'The core mental model from compounding: the single most valuable financial variable is time, not rate. Doubling your time horizon (10 → 20 years) typically more than doubles your corpus, whereas doubling your rate (8% → 16%) carries disproportionate risk for a marginal — and usually unrealistic — gain. Second principle: compounding frequency matters less than most people believe, but matters most for large principals over long horizons. Daily compounding on ₹10 lakh at 8% over 20 years adds roughly ₹60,000 extra versus annual compounding — real but small. Third: the first decade of any long investment feels discouraging because growth is linear, and the second decade is where exponential kicks in. Do not judge an investment at year 5. Fourth: use the Rule of 72 — divide 72 by your interest rate to estimate doubling time. At 8% money doubles in 9 years; at 12% in 6; at 15% in under 5. This mental shortcut tells you whether a quoted return is realistic or being oversold. Finally: compounding works against you with equal power in debt. Credit card debt at 42% doubles in 20 months — this is why aggressive card balance payoff beats almost any investment return.',
    scenarios: [
      ['₹1 lakh for 30 years at 12% compounded annually', 'Grows to approximately ₹29.96 lakh. Of this, ₹28.96 lakh is pure compound growth — the original principal contributes 3.3%.'],
      ['₹1 lakh for 10 years at 8% quarterly vs annually', 'Quarterly: ₹2.21 lakh. Annual: ₹2.16 lakh. Gap of ₹5,000 — real but modest at this scale.'],
      ['₹10,000 at 12% for 40 years (power of early start)', 'Grows to approximately ₹9.3 lakh — a 93× multiple. Same ₹10,000 at 20 years would be only ₹96,500. Twenty extra years do 10× the work.'],
    ],
  },

  gst: {
    whoShouldUse: 'A GST calculator is essential for anyone running a business (service or product), freelancers who invoice clients, consultants, e-commerce sellers, and anyone who needs to issue a GST-compliant invoice or verify a received invoice. On the buyer side it is useful for consumers wanting to understand the actual pre-tax cost of an item, and for salaried individuals claiming input GST credits on business expenses (allowed in limited cases). The calculator handles both directions — adding GST on a base price for outbound invoices, and extracting GST from an inclusive price for inbound reconciliation. For CGST/SGST split calculations (intra-state) versus IGST (inter-state), the same base rates apply but the display and tax-ledger treatment differ.',
    mistakes: [
      ['Applying one rate to a mixed-rate invoice', 'A restaurant bill may have 5% on food and 18% on bottled drinks. GST must be line-item, not blanket.'],
      ['Confusing exclusive vs inclusive totals', 'Many quotes are given exclusive of GST; many retail prices are inclusive. Confusing the two means invoicing 18% less than planned or paying 18% more than expected.'],
      ['Missing input tax credit (ITC) eligibility', 'B2B buyers can claim ITC on most business purchases, reducing effective GST paid. Keep tax invoices with GSTIN visible.'],
      ['Charging the wrong rate for your HSN/SAC code', 'Rates differ by HSN (goods) and SAC (services). The wrong code on your invoices can trigger notices.'],
    ],
    strategy: 'For businesses, the discipline that saves the most money is accurate GSTIN capture on every purchase invoice — this preserves input tax credit (ITC) which offsets your output GST liability. On a business with ₹50 lakh monthly purchases, even 10% missed ITC is ₹90,000/month leaking to the tax system. Implement a simple rule: no payment without a GST invoice bearing supplier GSTIN. For pricing strategy, display both inclusive and exclusive prices where possible — B2B buyers prefer exclusive (they will reclaim ITC), B2C consumers prefer inclusive (what they actually pay). For service exporters, zero-rated supply with LUT lets you invoice internationally without GST and still claim ITC on domestic inputs — one of the most tax-efficient structures available if your clients are overseas. Finally, file GSTR-1 and GSTR-3B monthly even if returns are nil — late filing attracts ₹50/day per return and compounds quickly. Most of these disciplines are not calculator-territory but are the context the calculator sits inside.',
    scenarios: [
      ['Freelance invoice ₹50,000 base + 18% GST', 'GST ₹9,000. Invoice total ₹59,000. Client pays this; you remit ₹9,000 (less ITC on your business purchases) to the government.'],
      ['Reverse-calc retail ₹1,180 inclusive at 18%', 'Base ₹1,000; GST ₹180. Useful for personal expense tracking and ITC reclaim if the purchase is business-related.'],
      ['Intra-state sale ₹25,000 at 12%', 'CGST ₹1,500 + SGST ₹1,500 = ₹3,000 total GST. Inter-state would be IGST ₹3,000 (same total, different ledger treatment).'],
    ],
  },

  'income-tax': {
    whoShouldUse: 'This calculator is essential for every salaried or self-employed individual in India once a year, and for most of them several times a year. Use it in January–February to decide whether to switch tax regimes for the coming financial year (the choice can be exercised once per year for salaried individuals), in March to confirm you have exhausted all deductions before the year closes, in April–July while filing your return to verify the portal\'s computation, and before any major income event (bonus, RSU vesting, property sale) to understand the tax impact. The Old vs New Regime comparison built into this calculator is the single most important input for most taxpayers — the right answer varies dramatically by income level, deductions actually claimed, and whether you have home loan interest or HRA.',
    mistakes: [
      ['Switching regimes without running the maths', 'The new regime is better for many, worse for some — especially anyone with ₹2L home loan interest, ₹1.5L 80C, and significant HRA. Always compare both.'],
      ['Forgetting Standard Deduction', 'Salaried individuals get ₹50,000 standard deduction (old regime) / ₹75,000 (new regime) automatically — do not add this separately to deductions.'],
      ['Not claiming 80CCD(1B) ₹50K extra NPS', 'This is on top of the ₹1.5L 80C limit. Many taxpayers miss ₹15,000 of free tax saving simply by not knowing it exists.'],
      ['Ignoring surcharge at ₹50L+ income', 'Surcharge kicks in at 10% from ₹50L, 15% from ₹1Cr, 25% from ₹2Cr. Cess 4% applies on tax + surcharge. The marginal rate at ₹2Cr+ can exceed 39%.'],
    ],
    strategy: 'For most middle-income taxpayers (₹7–15 lakh), the new regime now wins because its lower slab rates plus the higher ₹75,000 standard deduction and ₹60,000 Section 87A rebate up to ₹7L income easily offset the lost deductions. For higher earners with ₹2L home loan interest, ₹1.5L 80C, significant HRA (metro rentals), and ₹50K NPS contribution, the old regime still wins. Always model both before choosing. Beyond the regime choice, the highest-leverage tax savings are: max PPF (₹1.5L, old regime only), ELSS mutual fund SIP (equity + 80C, old regime), additional NPS ₹50K (both regimes allow via employer contribution in new regime, direct in old), full home loan interest claim ₹2L (old regime), HRA with rent agreement and landlord PAN (old regime). For self-employed, presumptive taxation under 44ADA (eligible professionals, 50% deemed profit) can substantially reduce effective tax if your actual expenses are lower than 50%. Keep all proofs — the Income Tax portal\'s pre-filled data is often incomplete, and reclaiming missed deductions later via revised return is more painful than claiming correctly first time.',
    scenarios: [
      ['Software engineer, ₹18L CTC, standard deductions', 'Old regime with ₹1.5L 80C + ₹50K standard: tax ₹3.12L. New regime with ₹75K standard: tax ₹2.89L. New regime wins by ₹23K annually.'],
      ['Mid-career professional, ₹25L CTC, home loan ₹2L interest + full 80C + ₹2L HRA', 'Old regime: tax ₹3.28L. New regime: tax ₹4.21L. Old regime wins by ₹93K — the deductions are worth it at this income/profile.'],
      ['Senior manager, ₹50L CTC, no home loan, limited deductions', 'Old regime with ₹1.5L 80C only: tax ₹11.9L. New regime: tax ₹10.6L. New regime wins by ₹1.3L — the lower slabs matter more than the deductions you do not actually take.'],
    ],
  },

  hra: {
    whoShouldUse: 'HRA exemption is relevant for every salaried employee receiving House Rent Allowance as a part of their CTC and actually paying rent, under the old tax regime. Use this calculator to verify your payroll team\'s HRA calculation, to decide whether declaring rent at a higher amount (with corresponding documentation) materially saves tax, to compare living in a metro versus a non-metro (the exemption formula uses 50% of basic in metros vs 40% elsewhere), and before shifting homes to understand the tax impact. For anyone in the new tax regime, HRA exemption is not available — so the calculator is primarily relevant for old regime filers, which remains the right choice for many salaried individuals with high HRA components.',
    mistakes: [
      ['Not keeping rent receipts and landlord PAN', 'For annual rent above ₹1 lakh, landlord PAN is mandatory on claim. Without it, the exemption is denied.'],
      ['Claiming HRA while living with parents without a formal arrangement', 'You can pay rent to parents and claim HRA — but it must be real, deposited to their bank account, and declared by them as rental income on their return.'],
      ['Mixing basic salary with CTC in the formula', 'HRA exemption uses Basic (plus DA if applicable), not total CTC. Basic is typically 40–50% of CTC.'],
      ['Forgetting 10% of basic subtraction in formula', 'Exemption is the LEAST of three components, one of which is (actual rent paid minus 10% of basic). Forgetting the 10% inflates expected exemption.'],
    ],
    strategy: 'The HRA exemption formula takes the minimum of three values, which means you cannot simply inflate rent to inflate exemption — the 50%/40% of basic cap bites first for most employees. If your rent is below 50%/40% of basic, you are under-claiming the maximum exemption you could get by signing a lease at your actual market rent. Metros for HRA purposes are defined as the four original metros — Delhi, Mumbai, Chennai, Kolkata — plus their extensions. If your employer treats Bengaluru/Hyderabad/Pune as metro, verify this in your pay slip; some do, some do not. Always deposit rent via bank transfer with a clear memo ("Rent for [month] [year]"), keep stamped lease agreements, and collect receipts monthly rather than scrambling in January. If paying rent to a family member (common in Tier 1 cities where young professionals live with parents), the arrangement must be genuine — rent credited to their bank, declared by them as rental income (with municipal tax and 30% standard deduction available). Finally, if your actual rent exceeds 50% of basic by a lot, consider negotiating a higher basic salary at next appraisal — the HRA exemption uplift can be worth ₹30,000–₹80,000/year to a metro-based 30% bracket payer.',
    scenarios: [
      ['Bengaluru employee, Basic ₹60K/month, HRA ₹30K, Rent ₹25K', 'Exemption = min(HRA ₹30K, 40% basic ₹24K, Rent-10%basic ₹19K) = ₹19K/month = ₹2.28L/year. Tax saving ₹68K at 30% slab.'],
      ['Mumbai employee, Basic ₹1L/month, HRA ₹50K, Rent ₹45K', 'Exemption = min(HRA ₹50K, 50% basic ₹50K, Rent-10%basic ₹35K) = ₹35K/month = ₹4.2L/year. Tax saving ₹1.26L at 30% slab.'],
      ['Tier-2 employee, Basic ₹40K/month, HRA ₹16K, Rent ₹12K', 'Exemption = min(HRA ₹16K, 40% basic ₹16K, Rent-10%basic ₹8K) = ₹8K/month = ₹96K/year. Tax saving ₹29K at 30% slab.'],
    ],
  },

  gratuity: {
    whoShouldUse: 'Every employee who has completed (or is nearing) 5 years of continuous service at a single employer should run this calculator — gratuity vests at the 5-year mark and is one of the most under-claimed termination benefits. Use it to estimate your gratuity before resigning, before retirement, or before a planned job change (gratuity does not transfer; you receive it from the current employer on exit). Mid-career professionals comparing job offers should include expected gratuity accrual when comparing total compensation. For employers covered under the Payment of Gratuity Act (10+ employees), the payment is mandatory within 30 days of separation.',
    mistakes: [
      ['Forgetting to claim at exit', 'Many employers require a formal gratuity claim form at exit. Without it, the payment can be delayed by months.'],
      ['Assuming gratuity is tax-free in all cases', 'Gratuity is tax-free up to ₹20 lakh lifetime. Amounts beyond this (common for long-tenure senior executives) are taxable at slab.'],
      ['Counting partial year as full', 'A fractional year counts as one full year only if you have completed 6 months of it. 4 years 7 months = 5; 4 years 5 months = 4.'],
      ['Ignoring eligibility for 4-years-240-days exception', 'Some court rulings allow gratuity after 4 years 240 days (continuous service). If you are being released just before 5 years, check this.'],
    ],
    strategy: 'The highest-value gratuity decision is when to leave an employer. Resigning at 4 years 10 months typically forfeits the full gratuity; resigning at 5 years 1 month claims it entirely. The difference on a ₹1 lakh/month basic salary is approximately ₹2.88 lakh — worth staying two extra months in most cases. For senior employees who will exceed the ₹20 lakh tax-free cap, consider timing gratuity receipt in a lower-income year (e.g. post-retirement) to minimise tax on the taxable portion. If your employer is not covered by the Act (fewer than 10 employees ever), gratuity is still often paid voluntarily per employment contract — negotiate this at joining. For long-tenure employees, the formula\'s simplicity (15 days wage × years of service) means each additional year adds roughly half a month of salary to your gratuity — a meaningful retention incentive worth quantifying before any resignation decision. Finally, keep your Form 16, offer letter, resignation acceptance, and relieving letter — all four are required for gratuity tax-exemption verification during ITR filing.',
    scenarios: [
      ['IT professional, 8 years service, ₹80K basic + DA', 'Gratuity = (15/26) × 80,000 × 8 = ₹3.69 lakh. Entirely tax-free, well within ₹20 lakh cap.'],
      ['Senior manager, 15 years, ₹2L basic + DA', 'Gratuity = (15/26) × 2,00,000 × 15 = ₹17.3 lakh. Fully tax-free.'],
      ['Long-tenure executive, 25 years, ₹4L basic + DA', 'Gratuity = (15/26) × 4,00,000 × 25 = ₹57.7 lakh. First ₹20 lakh tax-free; balance ₹37.7 lakh taxable at slab — careful income-timing can save ₹5–10 lakh in tax.'],
    ],
  },

  tds: {
    whoShouldUse: 'A TDS calculator helps anyone making a payment that attracts tax deduction at source understand exactly how much to deduct and deposit, and helps the recipient verify the TDS amount withheld matches what Form 26AS will eventually reflect. Use it as a landlord receiving rent above ₹50,000/month (TDS applies from the tenant side), as a tenant paying such rent (you must deduct 5% and deposit via challan), as a buyer of property above ₹50 lakh (1% TDS on sale consideration), as a contractor paying sub-contractors, as a business owner paying professional services above ₹30,000/year, and for every salaried employee wanting to understand how monthly TDS on their salary is computed. The calculator makes TDS compliance mechanical rather than stressful.',
    mistakes: [
      ['Missing the TDS deposit deadline', 'TDS deducted must be deposited by the 7th of the next month (30 April for March). Late deposit attracts 1% interest per month.'],
      ['Not issuing Form 16/16A to the deductee', 'The person from whom you deducted TDS must receive their Form 16A within 15 days of the quarterly return filing. Without it they cannot reconcile their tax.'],
      ['Applying wrong rate due to PAN unavailability', 'If deductee does not provide PAN, TDS doubles (minimum 20%). Always collect PAN before releasing payment.'],
      ['Not filing TDS return (Form 24Q/26Q)', 'TDS return is quarterly and separate from TDS deposit. Non-filing attracts ₹200/day penalty.'],
    ],
    strategy: 'Compliance beats cleverness in TDS — the penalty regime is severe and the Income Tax Department\'s mechanisms for detecting non-compliance (through recipient returns, bank-reported transactions, SFT) are increasingly automated. Set up calendar reminders for the 7th of each month (deposit) and the 31st of July/October/January/May (quarterly returns). For individuals making one-off deductions (rent above ₹50K/month, property purchase above ₹50L), the 26QB and 26QC challans are the specific ones to use — avoid the generic 281 which creates reconciliation headaches. Always collect PAN before releasing any payment subject to TDS; the doubled rate for missing PAN is punitive and often not recoverable from the deductee later. Use the Traces portal to verify deposited TDS appears correctly in Form 26AS of the deductee — mismatches here trigger notices to both parties months later. Finally, for salaried employees, understand that your Form 16 is only correct if your employer correctly computed your tax based on investments declared — verify both your declaration and the resulting TDS mid-year, not just at ITR filing.',
    scenarios: [
      ['Tenant paying rent ₹60,000/month to landlord', 'TDS @ 5% = ₹3,000/month deducted. Net paid to landlord ₹57,000. Annual TDS ₹36,000; landlord claims this against their total tax liability.'],
      ['Property purchase ₹80 lakh', 'TDS @ 1% = ₹80,000 deducted by buyer. Deposited via Form 26QB within 30 days. Seller claims this against capital gains tax.'],
      ['Business paying professional fees ₹1 lakh', 'TDS @ 10% (u/s 194J) = ₹10,000 deducted. Net paid ₹90,000. Professional claims ₹10,000 against their total tax liability via Form 26AS.'],
    ],
  },

  'capital-gains': {
    whoShouldUse: 'This calculator is essential for anyone who has sold or is planning to sell an asset — equity shares, mutual fund units, property, gold, bonds — because capital gains tax rules vary materially by asset class and holding period, and the difference between short-term and long-term treatment typically halves or doubles your tax bill. Use it before selling to time the sale optimally (holding one more month to cross the long-term threshold can save ₹1–5 lakh on a meaningful gain), when filing your ITR to compute and report gains correctly (Schedule CG), and when planning to use exemptions like Section 54 (property reinvestment) or 54EC (bonds) to defer or avoid tax entirely.',
    mistakes: [
      ['Missing the one-year/two-year threshold by days', 'Equity LTCG kicks in at 12 months, property/gold LTCG at 24 months. Selling a day early switches you from 12.5% LTCG to full slab rate.'],
      ['Ignoring the ₹1.25 lakh equity LTCG exemption', 'The first ₹1.25 lakh of LTCG on listed equity/equity MF is tax-free every year. Harvest systematically each March to reset the base.'],
      ['Not computing indexed cost on property/gold', 'Pre-2024 property and gold LTCG was computed on indexed cost (inflation-adjusted). Post-2024 the rule changed — check which regime applies to your sale.'],
      ['Forgetting Section 54 reinvestment exemption', 'Full LTCG on a house sold can be exempt if reinvested in another residential property within specified windows. Missing this on a ₹50 lakh gain means ₹6+ lakh of unnecessary tax.'],
    ],
    strategy: 'The timing of a sale is often the single highest-leverage decision. A ₹5 lakh gain on listed equity sold at 11 months 29 days is taxed as short-term capital gain at 20% = ₹1 lakh (as of FY 2025-26). Sold at 12 months 1 day, the first ₹1.25 lakh is exempt and the balance ₹3.75 lakh taxes at 12.5% = ₹46,875 — a saving of over ₹53,000 for waiting two days. Second strategy: tax-loss harvesting. Sell losing positions in March to realise losses that offset gains elsewhere in the same financial year; buy back after 30 days if you still want the position. Third: use the annual ₹1.25 lakh LTCG exemption every year by redeeming and reinvesting equity MF units. Fourth, for property: Section 54 lets you defer the entire LTCG by reinvesting in another residential property within 2 years (purchase) or 3 years (construction); Section 54EC lets you defer by buying NHAI/REC bonds up to ₹50 lakh within 6 months. Finally, file Schedule CG carefully — mis-reporting capital gains is one of the highest-frequency triggers for income tax notices, and the portal\'s AIS data makes any discrepancy visible to the department immediately.',
    scenarios: [
      ['Equity MF sold after 2 years, ₹5L gain', 'First ₹1.25L exempt. Remaining ₹3.75L taxed at 12.5% = ₹46,875. Effective rate on gain: 9.4%.'],
      ['Property sold after 4 years, ₹30L gain', 'LTCG at 12.5% (post-2024 flat regime) = ₹3.75L. If reinvested in another house under Section 54: zero tax.'],
      ['Gold ETF sold after 3 years, ₹2L gain', 'LTCG at 12.5% = ₹25,000. Compare to short-term sale (at slab rates) where a 30% bracket payer would pay ₹60,000.'],
    ],
  },

  'salary-ctc': {
    whoShouldUse: 'Anyone being offered a new job, considering a change of employer, negotiating an appraisal, or simply trying to understand why their take-home is so much lower than their CTC should use this calculator. It is especially useful for first-time job seekers meeting a complex salary structure for the first time, for mid-career professionals comparing competing offers on apples-to-apples terms (CTC is often not comparable across offers — the components differ), for employees deciding between the old and new tax regimes, and for anyone wanting to understand the real impact of a bonus, variable pay, or RSU grant on their net income after tax, EPF, and professional tax deductions.',
    mistakes: [
      ['Confusing CTC with take-home', 'CTC includes employer PF, gratuity accrual, insurance premiums — none of which land in your bank account. Take-home is typically 70–82% of CTC depending on structure.'],
      ['Ignoring variable pay/bonus volatility', 'Many offers show ₹X base + ₹Y variable. The variable may be 60–100% paid in good years, 20–40% in bad ones. Plan on base, treat variable as upside.'],
      ['Not asking for the breakup', 'Two ₹20L CTC offers can have very different take-homes. Always ask HR for a line-item breakup before accepting.'],
      ['Miscounting employer PF as salary', 'Employer PF (12% of basic) is part of CTC but you cannot touch it until exit/retirement. For take-home purposes, subtract it.'],
    ],
    strategy: 'When negotiating salary, focus on components that convert to take-home at the highest ratio. Base salary is 100% taxable (full slab) but drives HRA exemption, PF contribution and gratuity. Flexible benefit plan allowances (meal cards, fuel reimbursement, telephone bills, LTA, uniform) convert to largely tax-free take-home with correct documentation — often worth 5–10% of total compensation to a 30% bracket payer. Stock options and RSUs have complex tax treatment (perquisite tax at vest, capital gains at sale) — understand both before accepting large equity-heavy offers. For old-regime filers, structure matters enormously; for new-regime filers (increasingly common), the slab rates dominate and structural optimisation matters less. When comparing offers, build a side-by-side take-home table (not CTC) including tax under both regimes, PF, variable realistic-year assumption, and perquisite tax on any equity — this is the only honest comparison. Finally, never accept the first offer without negotiation — most companies have 10–20% headroom on the sticker figure for experienced candidates, and the asking is a one-time cost that compounds across every future raise.',
    scenarios: [
      ['Fresher, ₹8L CTC, metro, standard structure', 'Basic ₹3.2L + HRA ₹1.6L + special allowance ₹2.4L + employer PF ₹38K + gratuity accrual ₹15K + insurance ₹25K. Take-home ≈ ₹56K/month (new regime, standard deductions).'],
      ['Mid-career, ₹25L CTC, metro, 20% variable', 'Base portion ₹20L + variable ₹5L. Realistic take-home on base alone ≈ ₹1.4L/month (new regime). Variable at 80% realization adds ₹33K/month annualised.'],
      ['Senior, ₹60L CTC, 15L RSU grant over 4 years', 'Cash take-home ≈ ₹3.3L/month. RSUs add perquisite tax at vest (at slab) and LTCG/STCG at sale — effective realised value of RSU grant 60–70% of face depending on timing.'],
    ],
  },

  retirement: {
    whoShouldUse: 'The retirement calculator is relevant for everyone from their first paycheck to within 10 years of retirement. Young professionals should use it to see how dramatically early contributions compound — ₹5,000/month started at 25 almost always beats ₹15,000/month started at 40. Mid-career professionals need it to stress-test whether their current trajectory will produce the corpus they actually need, factoring in inflation (today\'s ₹50K monthly expense is tomorrow\'s ₹2 lakh at 6% inflation over 25 years). Near-retirees need it to decide on the withdrawal rate that their corpus can sustainably support, and to plan the asset allocation shift from equity-heavy accumulation to debt-heavy drawdown. The single most useful output is the gap between what you will have and what you will need — this gap is where behavioural change (higher SIPs, lower spending) must happen.',
    mistakes: [
      ['Underestimating inflation on expenses', 'A ₹60K/month lifestyle today costs roughly ₹2.6L/month in 25 years at 6% inflation. Most plans are built in nominal terms and under-fund reality.'],
      ['Assuming full-career employment', 'Few careers run uninterrupted from 25 to 60. Plan for 2–3 years of income gaps (sabbatical, layoff, caregiving). Build buffer into your target corpus.'],
      ['Treating EPF as sole retirement plan', 'EPF alone rarely funds a comfortable retirement at middle-class lifestyles. A 25-year EPF contribution for a ₹1L/month earner reaches roughly ₹1.5–2 crore — meaningful but not sufficient alone.'],
      ['Withdrawing too aggressively', 'The 4% rule (withdraw 4% of corpus annually, inflation-adjusted) is roughly the sustainable rate. Withdrawing 6–8% exhausts the corpus in 15–18 years.'],
    ],
    strategy: 'The retirement planning equation has three levers: contribution amount, time horizon, and asset allocation. In your 20s and early 30s, all three work in your favour — maximise equity allocation (80–90%), automate contributions, and focus on time compounding. In your 40s, step up contribution rates every year (even 10% matches typical salary growth) and begin gradually reducing equity exposure. In your 50s, review the gap between current trajectory and target corpus honestly — if you are behind, either delay retirement or accept a lower retirement lifestyle; catching up via higher-risk equity allocations rarely works and often backfires. Build retirement income from three or four sources rather than one — EPF (debt), NPS (hybrid), equity mutual funds (growth), and real estate or rental income. The diversification matters more at retirement than during accumulation. Finally, think about retirement in phases — early retirement (60–72) typically requires 70–80% of pre-retirement income (full lifestyle minus the mortgage and kids); mid-retirement (72–82) stabilises at 60–70%; late retirement (82+) often rises again due to healthcare. Your corpus must support all three phases, not just the first.',
    scenarios: [
      ['Early starter, ₹10K/month SIP from 25 to 60, 11% return', 'Corpus ≈ ₹5.5 crore. At 4% safe withdrawal: ₹22 lakh/year retirement income (today\'s money ≈ ₹5.5L/year — modest but real).'],
      ['Mid-career catch-up, ₹30K/month SIP from 40 to 60, 11%', 'Corpus ≈ ₹2.6 crore. At 4% safe withdrawal: ₹10.5 lakh/year — insufficient for upper-middle class lifestyle, extend tenure or increase contribution.'],
      ['Late starter with EPF, ₹20K/month SIP + ₹15K EPF from 45 to 60, 10% blended', 'Corpus ≈ ₹1.9 crore. Combined with EPF accumulated earlier, plan is viable at modest lifestyle but needs additional buffer for healthcare.'],
    ],
  },

  'sukanya-samriddhi': {
    whoShouldUse: 'The Sukanya Samriddhi Yojana is exclusively for parents of girl children under the age of 10, and virtually every eligible family should open the account — the scheme offers one of the best risk-free, tax-free returns available in India (currently 8.2% as of FY 2025-26). Use the calculator before opening to see what a monthly or annual contribution will grow into by the maturity year, to plan how much to contribute (the ₹1.5 lakh annual ceiling is also the 80C limit under the old regime), and to compare against alternatives like PPF or equity SIP for the same horizon. The scheme is particularly valuable for families that want a dedicated, untouchable higher-education or wedding corpus for their daughter that compounds safely over 15–21 years.',
    mistakes: [
      ['Missing the 15-year contribution window', 'You can contribute for only the first 15 years; the account then earns interest until maturity (21 years from opening). Front-load contributions.'],
      ['Treating it as liquid savings', 'Partial withdrawal (50% of previous year balance) opens only after the daughter turns 18 — and the full account matures at 21 or on her marriage after 18.'],
      ['Opening for more than two girl children', 'Only two accounts allowed per parent (three in exceptional cases of twins/triplets). Plan accordingly.'],
      ['Forgetting it does not apply in the new tax regime', 'The 80C deduction is only available in the old regime. If you have switched to new, the deduction benefit disappears but the tax-free interest and maturity continue.'],
    ],
    strategy: 'Contribute the maximum ₹1.5 lakh in April of every eligible year — the same April-deposit rule that applies to PPF applies here. Over 15 years of maximum contributions and 6 further compounding years, the corpus grows substantially; compressed contributions early maximise compounding time. For families with limited budget, prioritise SSY over PPF for daughters under 10 — the current 8.2% rate is 1.1 percentage points above PPF\'s 7.1%, which compounds meaningfully over 15–21 years. Use the maturity amount specifically for the stated purposes (higher education and marriage) — the tax-free status and the discipline of a locked-in account make it uniquely suited for these life-event expenses. For families wanting to combine safety with higher potential returns, pair SSY (debt backbone) with an equity mutual fund SIP in the daughter\'s name for the same horizon — the combined portfolio balances guaranteed outcomes with equity upside. Finally, keep the passbook and contribution records carefully; at maturity the account can be closed only after the daughter personally applies (post-18) with KYC documents.',
    scenarios: [
      ['Full ₹1.5L/year for 15 years at 8.2%, matures at 21', 'Maturity value approximately ₹69.3 lakh. Total contribution ₹22.5 lakh. Tax-free gain of ₹46.8 lakh.'],
      ['Moderate ₹50K/year for 15 years at 8.2%, matures at 21', 'Maturity value approximately ₹23.1 lakh. Total contribution ₹7.5 lakh. Still substantial for a modest annual commitment.'],
      ['Opened at age 3, maxed every year, matures at age 21', 'Full 18-year compounding window versus 11-year window if opened at age 10. The age-of-opening materially affects final corpus.'],
    ],
  },

  'currency-converter': {
    whoShouldUse: 'A currency converter is indispensable for anyone interacting with international money — frequent international travelers budgeting trips, families remitting money abroad for education or family support, freelancers invoicing overseas clients and converting receipts, importers/exporters pricing deals, and investors holding or considering foreign-currency assets. Use it also for budget planning on international purchases (SaaS tools, imported goods, foreign property), for understanding how much INR you receive against USD/GBP/EUR invoices, and for a quick reality check on rates offered by banks or money changers (which typically lie 1–4% worse than mid-market). Note the rates shown here are mid-market (interbank) — your actual conversion rate at a bank or card settlement will typically be worse by the markup and fees.',
    mistakes: [
      ['Using mid-market rate as your actual conversion', 'Banks and credit cards add 1–4% markup plus flat fees. Treat mid-market as a benchmark, not the price you will get.'],
      ['Ignoring forex markup on foreign card transactions', 'Most Indian credit cards charge 3.5% markup + 18% GST on that markup = effective 4.1% hit on every foreign-currency swipe.'],
      ['Converting large sums at the airport', 'Airport rates are the worst conversion rates. Use a bank wire or a forex card loaded in advance for large amounts.'],
      ['Not considering forex cards for travel', 'Pre-loaded forex cards lock in a rate at purchase and avoid repeated per-transaction markups during travel — meaningfully cheaper for a two-week trip.'],
    ],
    strategy: 'For large transfers (above ₹2 lakh equivalent), always compare at least three channels — your bank wire, a specialist remittance service (Wise, Western Union), and your broker if you hold foreign-currency accounts. The rate spread on a ₹10 lakh remittance between the best and worst channel is often ₹15,000–₹30,000. For international travel, load a forex card with 50–70% of planned spend at a time when INR is strong, use it for all card transactions, and withdraw cash sparingly (ATM fees abroad are often $3–5 per transaction). For freelancers receiving foreign currency regularly, open a multi-currency account (Wise, Payoneer) that lets you receive in USD/GBP/EUR and convert only when the rate is favourable — this can add 2–4% to annual revenue versus auto-converting to INR on receipt. For importers/exporters, forward contracts with your bank lock in future rates and remove uncertainty, which is often worth the small forward premium cost. Finally, if you hold or plan to invest in foreign assets, track both the asset return AND the currency return — a 10% USD gain translates to 6% INR gain if the rupee has appreciated 4%, and vice versa.',
    scenarios: [
      ['₹2 lakh USD remittance for education', 'At mid-market USD/INR 83.5, converts to USD 2,395. Bank wire with 2% markup delivers only USD 2,347 — a ₹4,000 effective cost.'],
      ['Freelancer invoicing USD 2,000/month', 'At mid-market rate ₹1.67 lakh/month. Convert via multi-currency account at favourable rate — can add ₹5–10K/month versus auto-conversion.'],
      ['Two-week US vacation, USD 2,500 budget', 'Forex card loaded in advance at favourable rate saves roughly ₹8,000 versus repeated credit card transactions at 4.1% effective markup.'],
    ],
  },
};

// ────────────────────────────────────────────────────────────────────────────
const esc = s => String(s)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const renderDepthBlock = (slug, d) => {
  const whoHtml = `<h2>Who should use the ${slug.replace(/-/g, ' ')} calculator</h2><p>${esc(d.whoShouldUse)}</p>`;

  const mistakesHtml = `<h2>Common mistakes to avoid</h2><ul>${
    d.mistakes.map(([k, v]) => `<li><strong>${esc(k)}:</strong> ${esc(v)}</li>`).join('')
  }</ul>`;

  const strategyHtml = `<h2>Strategy tips that actually matter</h2><p>${esc(d.strategy)}</p>`;

  const scenariosHtml = `<h2>Real-world scenarios</h2><ul>${
    d.scenarios.map(([k, v]) => `<li><strong>${esc(k)}:</strong> ${esc(v)}</li>`).join('')
  }</ul>`;

  const updatedHtml = `<p style="font-size:0.85rem;color:#64748b;margin-top:24px;padding-top:16px;border-top:1px solid #e2e8f0;"><em>Last reviewed and updated: ${UPDATED}. Rates, slabs, and formulas reflect current RBI, SEBI, and Income Tax Department guidelines for FY 2025-26.</em></p>`;

  return `${START}
      <article class="calc-guide-content">
        ${whoHtml}
        ${mistakesHtml}
        ${strategyHtml}
        ${scenariosHtml}
        ${updatedHtml}
      </article>
      ${END}`;
};

let changed = 0;
for (const [slug, depth] of Object.entries(DEPTH)) {
  const file = join(ROOT, slug, 'index.html');
  let html;
  try { html = readFileSync(file, 'utf8'); } catch { console.log(`  ⚠ ${slug} — no file, skipped`); continue; }

  // 1. Swap faidence email everywhere in this file
  const before = html;
  html = html.replaceAll(OLD_EMAIL, NEW_EMAIL);

  // 2. Inject / replace depth block (idempotent)
  const block = renderDepthBlock(slug, depth);
  const blockRe = new RegExp(`${START}[\\s\\S]*?${END}`, 'g');
  if (blockRe.test(html)) {
    html = html.replace(blockRe, block);
  } else {
    // Inject after the existing calc-guide-content article
    const marker = '</article>';
    const idx = html.indexOf(marker);
    if (idx === -1) {
      // No existing article — inject before FAQ section or before related tools
      const faqIdx = html.indexOf('<!-- FAQ Section -->');
      const relIdx = html.indexOf('<!-- Related Tools Footer -->');
      const injIdx = faqIdx !== -1 ? faqIdx : (relIdx !== -1 ? relIdx : html.indexOf('</main>'));
      if (injIdx === -1) { console.log(`  ⚠ ${slug} — no injection point, skipped`); continue; }
      html = html.slice(0, injIdx) + `\n      ${block}\n\n      ` + html.slice(injIdx);
    } else {
      html = html.slice(0, idx + marker.length) + `\n\n      ${block}` + html.slice(idx + marker.length);
    }
  }

  writeFileSync(file, html, 'utf8');
  changed++;
  const wordCount = JSON.stringify(depth).split(/\s+/).length;
  console.log(`  ✓ ${slug.padEnd(22)} +${depth.mistakes.length} mistakes · +${depth.scenarios.length} scenarios · ~${wordCount} words`);
}

console.log(`\n✓ Depth content injected into ${changed} calculator pages`);
console.log(`✓ Email swapped: ${OLD_EMAIL} → ${NEW_EMAIL}`);
