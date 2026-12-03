'use strict';
/* Phase 2 calculators — Home/Car/Personal Loan EMI, HRA, Gratuity, NPS, RD, SSY, Capital Gains, TDS, Retirement, Salary CTC */
/* Depends on app.js for fmt, fmtNum, el, setVal, syncPair, drawDonut, updateSliderFill */

/* ═══════════════════════════════════
   10. HOME LOAN EMI
   Same formula as EMI, dedicated page for SEO (home-loan-emi-calculator queries)
═══════════════════════════════════ */
function calcHomeLoan() {
  if (!el('hl-principal')) return;
  var P = parseFloat(el('hl-principal').value) || 0;
  var rate = parseFloat(el('hl-rate').value) || 0;
  var years = parseFloat(el('hl-tenure').value) || 0;
  var r = rate / 12 / 100;
  var n = years * 12;
  var emi = 0, total = 0, interest = 0;
  if (r > 0 && n > 0) {
    var x = Math.pow(1 + r, n);
    emi = P * r * x / (x - 1);
    total = emi * n;
    interest = total - P;
  } else if (n > 0) {
    emi = P / n; total = P; interest = 0;
  }
  setVal('hl-result', fmt(Math.round(emi)));
  setVal('hl-principal-out', fmt(Math.round(P)));
  setVal('hl-interest-out', fmt(Math.round(interest)));
  setVal('hl-total-out', fmt(Math.round(total)));
  updateSliderFill('hl-principal-r', 100000, 50000000);
  updateSliderFill('hl-rate-r', 5, 15);
  updateSliderFill('hl-tenure-r', 5, 30);
  drawDonut('hl-chart', [P, Math.max(0, interest)]);
}

/* ═══════════════════════════════════
   11. CAR LOAN EMI
═══════════════════════════════════ */
function calcCarLoan() {
  if (!el('car-principal')) return;
  var P = parseFloat(el('car-principal').value) || 0;
  var rate = parseFloat(el('car-rate').value) || 0;
  var years = parseFloat(el('car-tenure').value) || 0;
  var r = rate / 12 / 100;
  var n = years * 12;
  var emi = 0, total = 0, interest = 0;
  if (r > 0 && n > 0) {
    var x = Math.pow(1 + r, n);
    emi = P * r * x / (x - 1);
    total = emi * n;
    interest = total - P;
  } else if (n > 0) {
    emi = P / n; total = P;
  }
  setVal('car-result', fmt(Math.round(emi)));
  setVal('car-principal-out', fmt(Math.round(P)));
  setVal('car-interest-out', fmt(Math.round(interest)));
  setVal('car-total-out', fmt(Math.round(total)));
  updateSliderFill('car-principal-r', 50000, 10000000);
  updateSliderFill('car-rate-r', 6, 18);
  updateSliderFill('car-tenure-r', 1, 8);
  drawDonut('car-chart', [P, Math.max(0, interest)]);
}

/* ═══════════════════════════════════
   12. PERSONAL LOAN EMI
═══════════════════════════════════ */
function calcPersonalLoan() {
  if (!el('pl-principal')) return;
  var P = parseFloat(el('pl-principal').value) || 0;
  var rate = parseFloat(el('pl-rate').value) || 0;
  var years = parseFloat(el('pl-tenure').value) || 0;
  var r = rate / 12 / 100;
  var n = years * 12;
  var emi = 0, total = 0, interest = 0;
  if (r > 0 && n > 0) {
    var x = Math.pow(1 + r, n);
    emi = P * r * x / (x - 1);
    total = emi * n;
    interest = total - P;
  } else if (n > 0) {
    emi = P / n; total = P;
  }
  setVal('pl-result', fmt(Math.round(emi)));
  setVal('pl-principal-out', fmt(Math.round(P)));
  setVal('pl-interest-out', fmt(Math.round(interest)));
  setVal('pl-total-out', fmt(Math.round(total)));
  updateSliderFill('pl-principal-r', 10000, 5000000);
  updateSliderFill('pl-rate-r', 8, 30);
  updateSliderFill('pl-tenure-r', 1, 7);
  drawDonut('pl-chart', [P, Math.max(0, interest)]);
}

/* ═══════════════════════════════════
   13. HRA CALCULATOR
   Exemption = MIN(Actual HRA received, Rent - 10% of Basic, 50% of Basic [metro] / 40% [non-metro])
═══════════════════════════════════ */
function calcHRA() {
  if (!el('hra-basic')) return;
  var basic = parseFloat(el('hra-basic').value) || 0;      // annual
  var hra = parseFloat(el('hra-received').value) || 0;      // annual
  var rent = parseFloat(el('hra-rent').value) || 0;         // annual
  var isMetro = (el('hra-city') || {value:'metro'}).value === 'metro';

  var cond1 = hra;
  var cond2 = Math.max(0, rent - 0.10 * basic);
  var cond3 = (isMetro ? 0.50 : 0.40) * basic;

  var exemption = Math.max(0, Math.min(cond1, cond2, cond3));
  var taxable = Math.max(0, hra - exemption);

  setVal('hra-cond1', fmt(Math.round(cond1)));
  setVal('hra-cond2', fmt(Math.round(cond2)));
  setVal('hra-cond3', fmt(Math.round(cond3)));
  setVal('hra-exemption', fmt(Math.round(exemption)));
  setVal('hra-taxable', fmt(Math.round(taxable)));
  updateSliderFill('hra-basic-r', 100000, 5000000);
  updateSliderFill('hra-received-r', 50000, 2500000);
  updateSliderFill('hra-rent-r', 50000, 2500000);
  drawDonut('hra-chart', [exemption, taxable]);
}

/* ═══════════════════════════════════
   14. GRATUITY CALCULATOR
   Gratuity = (last drawn Basic+DA) × 15/26 × years of service
   Capped at ₹20 lakhs under the Payment of Gratuity Act
═══════════════════════════════════ */
function calcGratuity() {
  if (!el('grat-salary')) return;
  var salary = parseFloat(el('grat-salary').value) || 0;   // monthly (Basic + DA)
  var years = parseFloat(el('grat-years').value) || 0;

  // Round years: 6 months+ counts as full year
  var effectiveYears = Math.floor(years) + (years - Math.floor(years) >= 0.5 ? 1 : 0);

  var gratuity = (salary * 15 / 26) * effectiveYears;
  var capped = Math.min(gratuity, 2000000);  // ₹20 lakh cap

  setVal('grat-result', fmt(Math.round(capped)));
  setVal('grat-formula', fmt(Math.round(gratuity)));
  setVal('grat-effective-years', effectiveYears);
  setVal('grat-exceeded', gratuity > 2000000 ? 'Yes — capped at ₹20,00,000' : 'No');
  updateSliderFill('grat-salary-r', 10000, 500000);
  updateSliderFill('grat-years-r', 5, 40);
}

/* ═══════════════════════════════════
   15. NPS CALCULATOR
   Corpus = SIP FV; mandatory 40% annuity, up to 60% lumpsum
   Monthly pension = (annuity corpus × annuity rate) / 12
═══════════════════════════════════ */
function calcNPS() {
  if (!el('nps-monthly')) return;
  var monthly = parseFloat(el('nps-monthly').value) || 0;
  var curAge = parseFloat(el('nps-cur-age').value) || 30;
  var retAge = parseFloat(el('nps-ret-age').value) || 60;
  var ret = parseFloat(el('nps-return').value) || 10;
  var annuityPct = parseFloat(el('nps-annuity-pct').value) || 40;
  var annuityRate = parseFloat(el('nps-annuity-rate').value) || 6;

  var years = Math.max(0, retAge - curAge);
  var n = years * 12;
  var r = ret / 12 / 100;

  var invested = monthly * n;
  var corpus = r > 0 && n > 0 ? monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r) : invested;
  var annuityCorpus = corpus * annuityPct / 100;
  var lumpsum = corpus - annuityCorpus;
  var pension = (annuityCorpus * annuityRate / 100) / 12;

  setVal('nps-invested', fmt(Math.round(invested)));
  setVal('nps-corpus', fmt(Math.round(corpus)));
  setVal('nps-lumpsum', fmt(Math.round(lumpsum)));
  setVal('nps-annuity-corpus', fmt(Math.round(annuityCorpus)));
  setVal('nps-pension', fmt(Math.round(pension)));
  updateSliderFill('nps-monthly-r', 500, 50000);
  updateSliderFill('nps-cur-age-r', 18, 60);
  updateSliderFill('nps-ret-age-r', 50, 70);
  updateSliderFill('nps-return-r', 6, 15);
  updateSliderFill('nps-annuity-pct-r', 40, 100);
  updateSliderFill('nps-annuity-rate-r', 4, 10);
  drawDonut('nps-chart', [invested, Math.max(0, corpus - invested)]);
}

/* ═══════════════════════════════════
   16. RD CALCULATOR
   Quarterly compounded (standard Indian bank RD formula)
   M = R × [(1+i)^n - 1] / (1 - (1+i)^(-1/3))  where i = annual/400, n = tenure in quarters
═══════════════════════════════════ */
function calcRD() {
  if (!el('rd-monthly')) return;
  var R = parseFloat(el('rd-monthly').value) || 0;
  var rate = parseFloat(el('rd-rate').value) || 0;
  var months = parseFloat(el('rd-tenure').value) || 0;

  var invested = R * months;
  var maturity = invested;
  if (rate > 0 && months > 0) {
    var i = rate / 400;                   // quarterly rate decimal
    var n = months / 3;                   // number of quarters
    maturity = R * (Math.pow(1 + i, n) - 1) / (1 - Math.pow(1 + i, -1/3));
  }
  var interest = maturity - invested;

  setVal('rd-result', fmt(Math.round(maturity)));
  setVal('rd-invested', fmt(Math.round(invested)));
  setVal('rd-interest', fmt(Math.round(interest)));
  setVal('rd-total', fmt(Math.round(maturity)));
  updateSliderFill('rd-monthly-r', 500, 100000);
  updateSliderFill('rd-rate-r', 3, 10);
  updateSliderFill('rd-tenure-r', 6, 120);
  drawDonut('rd-chart', [invested, Math.max(0, interest)]);
}

/* ═══════════════════════════════════
   17. SUKANYA SAMRIDDHI YOJANA
   15 years of deposits, matures at girl's age 21
   Current rate: 8.2% p.a. (Q3 FY2025-26)
═══════════════════════════════════ */
function calcSSY() {
  if (!el('ssy-annual')) return;
  var annual = parseFloat(el('ssy-annual').value) || 0;
  var rate = parseFloat(el('ssy-rate').value) || 8.2;
  var girlAge = parseFloat(el('ssy-age').value) || 5;

  var r = rate / 100;
  var depositYears = 15;
  var maturityYear = 21;   // from account opening
  var balance = 0;

  // Phase 1: 15 years of annual deposits with compound interest
  for (var y = 0; y < depositYears; y++) {
    balance = (balance + annual) * (1 + r);
  }

  // Phase 2: remaining years (no deposit, interest only)
  var remainingYears = maturityYear - depositYears;
  for (var y2 = 0; y2 < remainingYears; y2++) {
    balance = balance * (1 + r);
  }

  var invested = annual * depositYears;
  var interest = balance - invested;
  var maturityAge = girlAge + maturityYear;

  setVal('ssy-result', fmt(Math.round(balance)));
  setVal('ssy-invested', fmt(Math.round(invested)));
  setVal('ssy-interest', fmt(Math.round(interest)));
  setVal('ssy-maturity-age', 'age ' + maturityAge);
  updateSliderFill('ssy-annual-r', 250, 150000);
  updateSliderFill('ssy-rate-r', 6, 12);
  updateSliderFill('ssy-age-r', 0, 10);
  drawDonut('ssy-chart', [invested, Math.max(0, interest)]);
}

/* ═══════════════════════════════════
   18. CAPITAL GAINS CALCULATOR (LTCG/STCG)
   Post Jul-2024 rules:
   - Equity > 12m: LTCG 12.5% above ₹1.25L/yr
   - Equity ≤ 12m: STCG 20%
   - Debt fund: slab rate (user picks)
   - Property > 24m: LTCG 12.5% without indexation
   - Property ≤ 24m: Slab rate
═══════════════════════════════════ */
function calcCapGains() {
  if (!el('cg-buy-price')) return;
  var buyPrice = parseFloat(el('cg-buy-price').value) || 0;
  var sellPrice = parseFloat(el('cg-sell-price').value) || 0;
  var months = parseFloat(el('cg-holding').value) || 0;
  var assetType = (el('cg-asset') || {value:'equity_mf'}).value;
  var slabRate = parseFloat((el('cg-slab') || {value:'30'}).value) || 30;

  var gain = sellPrice - buyPrice;
  var taxable = Math.max(0, gain);
  var taxRate = 0;
  var classification = '';
  var exemption = 0;

  if (assetType === 'equity_mf' || assetType === 'equity_share') {
    if (months > 12) {
      classification = 'Long Term Capital Gain (LTCG)';
      exemption = Math.min(taxable, 125000);
      taxable = Math.max(0, taxable - exemption);
      taxRate = 12.5;
    } else {
      classification = 'Short Term Capital Gain (STCG)';
      taxRate = 20;
    }
  } else if (assetType === 'debt_fund') {
    classification = 'Taxed at Income Tax Slab (debt fund, post Apr-2023)';
    taxRate = slabRate;
  } else if (assetType === 'property') {
    if (months > 24) {
      classification = 'Long Term Capital Gain — Property (12.5%, no indexation)';
      taxRate = 12.5;
    } else {
      classification = 'Short Term Capital Gain — Property (slab rate)';
      taxRate = slabRate;
    }
  }

  var tax = taxable * taxRate / 100;
  var netGain = gain - tax;

  setVal('cg-gain', fmt(Math.round(gain)));
  setVal('cg-classification', classification);
  setVal('cg-exemption', exemption > 0 ? fmt(Math.round(exemption)) : '—');
  setVal('cg-taxable', fmt(Math.round(taxable)));
  setVal('cg-rate', taxRate + '%');
  setVal('cg-tax', fmt(Math.round(tax)));
  setVal('cg-net', fmt(Math.round(netGain)));
}

/* ═══════════════════════════════════
   19. TDS CALCULATOR
   Simplified common sections. PAN: without PAN = 20% default rate
═══════════════════════════════════ */
function calcTDS() {
  if (!el('tds-amount')) return;
  var amount = parseFloat(el('tds-amount').value) || 0;
  var section = (el('tds-section') || {value:'194J'}).value;
  var hasPAN = (el('tds-pan') || {value:'yes'}).value === 'yes';
  var isSenior = (el('tds-senior') || {value:'no'}).value === 'yes';

  var rate = 0;
  var threshold = 0;
  var sectionName = '';

  if (section === '194J') {
    sectionName = 'Professional / Technical Services (Sec 194J)';
    rate = 10; threshold = 30000;
  } else if (section === '194I_building') {
    sectionName = 'Rent — Building / Land (Sec 194I)';
    rate = 10; threshold = 240000;
  } else if (section === '194I_plant') {
    sectionName = 'Rent — Plant & Machinery (Sec 194I)';
    rate = 2; threshold = 240000;
  } else if (section === '194C_ind') {
    sectionName = 'Contractor Payment — Individual/HUF (Sec 194C)';
    rate = 1; threshold = 30000;
  } else if (section === '194C_other') {
    sectionName = 'Contractor Payment — Other (Sec 194C)';
    rate = 2; threshold = 30000;
  } else if (section === '194A') {
    sectionName = 'Interest from Bank FD/RD (Sec 194A)';
    rate = 10; threshold = isSenior ? 50000 : 40000;
  } else if (section === '194K') {
    sectionName = 'Dividend / Mutual Fund Income (Sec 194K)';
    rate = 10; threshold = 5000;
  } else if (section === '194H') {
    sectionName = 'Commission / Brokerage (Sec 194H)';
    rate = 2; threshold = 15000;
  } else if (section === '194DA') {
    sectionName = 'Life Insurance Maturity (Sec 194DA)';
    rate = 2; threshold = 100000;
  }

  // No PAN → higher of 20% or applicable
  if (!hasPAN) rate = Math.max(rate, 20);

  var belowThreshold = amount <= threshold;
  var tds = belowThreshold ? 0 : amount * rate / 100;
  var net = amount - tds;

  setVal('tds-section-name', sectionName);
  setVal('tds-rate', rate + '%');
  setVal('tds-threshold', threshold > 0 ? fmt(threshold) : '—');
  setVal('tds-status', belowThreshold ? 'Below threshold — No TDS' : 'TDS applicable');
  setVal('tds-tds-amount', fmt(Math.round(tds)));
  setVal('tds-net', fmt(Math.round(net)));
  updateSliderFill('tds-amount-r', 10000, 10000000);
}

/* ═══════════════════════════════════
   20. RETIREMENT PLANNING CALCULATOR
   corpusNeeded = PV of inflation-adjusted monthly expense over retirement years
   monthlySIP = future-value of corpus discounted to monthly contribution needed from now
═══════════════════════════════════ */
function calcRetirement() {
  if (!el('ret-cur-age')) return;
  var curAge = parseFloat(el('ret-cur-age').value) || 30;
  var retAge = parseFloat(el('ret-ret-age').value) || 60;
  var lifeExp = parseFloat(el('ret-life-exp').value) || 80;
  var monthlyExpense = parseFloat(el('ret-expense').value) || 0;
  var inflation = parseFloat(el('ret-inflation').value) || 6;
  var preRet = parseFloat(el('ret-pre-return').value) || 12;
  var postRet = parseFloat(el('ret-post-return').value) || 7;

  var yearsToRet = Math.max(0, retAge - curAge);
  var yearsInRet = Math.max(0, lifeExp - retAge);

  // Future monthly expense at retirement (inflation adjusted)
  var futureExpense = monthlyExpense * Math.pow(1 + inflation/100, yearsToRet);

  // Corpus needed = PV of annuity (inflation adjusted) at post-retire return
  // Using real rate = (1+postRet)/(1+inflation) - 1 for inflation-adjusted PV
  var realRate = (1 + postRet/100) / (1 + inflation/100) - 1;
  var realRateMonthly = Math.pow(1 + realRate, 1/12) - 1;
  var nRet = yearsInRet * 12;
  var corpusNeeded = 0;
  if (realRateMonthly > 0 && nRet > 0) {
    corpusNeeded = futureExpense * (1 - Math.pow(1 + realRateMonthly, -nRet)) / realRateMonthly;
  } else {
    corpusNeeded = futureExpense * nRet;
  }

  // Monthly SIP needed to reach corpusNeeded in yearsToRet years at preRet return
  var r = preRet / 12 / 100;
  var n = yearsToRet * 12;
  var monthlySIP = 0;
  if (r > 0 && n > 0) {
    monthlySIP = corpusNeeded * r / ((Math.pow(1 + r, n) - 1) * (1 + r));
  } else if (n > 0) {
    monthlySIP = corpusNeeded / n;
  }

  setVal('ret-years-left', Math.round(yearsToRet));
  setVal('ret-future-expense', fmt(Math.round(futureExpense)));
  setVal('ret-corpus', fmt(Math.round(corpusNeeded)));
  setVal('ret-sip', fmt(Math.round(monthlySIP)));
  updateSliderFill('ret-cur-age-r', 18, 60);
  updateSliderFill('ret-ret-age-r', 45, 75);
  updateSliderFill('ret-life-exp-r', 65, 100);
  updateSliderFill('ret-expense-r', 10000, 500000);
  updateSliderFill('ret-inflation-r', 3, 12);
  updateSliderFill('ret-pre-return-r', 6, 20);
  updateSliderFill('ret-post-return-r', 4, 12);
}

/* ═══════════════════════════════════
   21. SALARY CTC → TAKE-HOME CALCULATOR
   Industry-standard breakdown. New Regime default.
═══════════════════════════════════ */
function _slabTaxNew(taxable) {
  if (taxable <= 1200000) return 0;
  var slabs = [[400000,0],[800000,0.05],[1200000,0.10],[1600000,0.15],[2000000,0.20],[2400000,0.25],[Infinity,0.30]];
  var tax = 0, prev = 0, rem = taxable;
  slabs.forEach(function(s){
    var w = s[0] - prev, t = Math.min(rem, w);
    if (t > 0) { tax += t * s[1]; rem -= t; }
    prev = s[0];
  });
  return tax;
}
function _slabTaxOld(taxable) {
  if (taxable <= 500000) return 0;
  var slabs = [[250000,0],[500000,0.05],[1000000,0.20],[Infinity,0.30]];
  var tax = 0, prev = 0, rem = taxable;
  slabs.forEach(function(s){
    var w = s[0] - prev, t = Math.min(rem, w);
    if (t > 0) { tax += t * s[1]; rem -= t; }
    prev = s[0];
  });
  return tax;
}

function calcSalary() {
  if (!el('sal-ctc')) return;
  var ctc = parseFloat(el('sal-ctc').value) || 0;
  var regime = (el('sal-regime') || {value:'new'}).value;
  var isMetro = (el('sal-city') || {value:'metro'}).value === 'metro';
  var basicPct = parseFloat((el('sal-basic-pct') || {value:'50'}).value) || 50;

  // Component split (annual)
  var basic = ctc * basicPct / 100;
  var hra = basic * (isMetro ? 0.50 : 0.40);
  var employerPF = Math.min(basic * 0.12, 21600);           // statutory cap ₹1800/mo × 12
  var gratuity = basic * 0.0481;                            // 4.81% approx
  var specialAllowance = Math.max(0, ctc - basic - hra - employerPF - gratuity);

  // Gross (what shows on payslip minus retirals)
  var gross = ctc - employerPF - gratuity;

  // Deductions
  var employeePF = Math.min(basic * 0.12, 21600);
  var profTax = 2400;                                        // ₹200/mo × 12

  // Income Tax
  var tax = 0;
  if (regime === 'new') {
    var taxableNew = Math.max(0, gross - 75000);             // std deduction ₹75K
    tax = _slabTaxNew(taxableNew);
  } else {
    var taxableOld = Math.max(0, gross - 50000 - employeePF); // std ded ₹50K + PF (80C)
    tax = _slabTaxOld(taxableOld);
  }
  var cess = tax * 0.04;
  var totalTax = tax + cess;

  var inHandAnnual = gross - employeePF - profTax - totalTax;
  var inHandMonthly = inHandAnnual / 12;

  setVal('sal-ctc-out', fmt(Math.round(ctc)));
  setVal('sal-basic', fmt(Math.round(basic)));
  setVal('sal-hra', fmt(Math.round(hra)));
  setVal('sal-special', fmt(Math.round(specialAllowance)));
  setVal('sal-employer-pf', fmt(Math.round(employerPF)));
  setVal('sal-gratuity', fmt(Math.round(gratuity)));
  setVal('sal-gross', fmt(Math.round(gross)));
  setVal('sal-employee-pf', fmt(Math.round(employeePF)));
  setVal('sal-prof-tax', fmt(Math.round(profTax)));
  setVal('sal-income-tax', fmt(Math.round(totalTax)));
  setVal('sal-inhand-annual', fmt(Math.round(inHandAnnual)));
  setVal('sal-inhand-monthly', fmt(Math.round(inHandMonthly)));
  updateSliderFill('sal-ctc-r', 300000, 10000000);
  drawDonut('sal-chart', [inHandAnnual, totalTax + employeePF + profTax]);
}

/* ═══════════════════════════════════
   PHASE 2 INIT
═══════════════════════════════════ */
document.addEventListener('DOMContentLoaded', function () {

  /* Home Loan */
  syncPair('hl-principal', 'hl-principal-r', calcHomeLoan);
  syncPair('hl-rate', 'hl-rate-r', calcHomeLoan);
  syncPair('hl-tenure', 'hl-tenure-r', calcHomeLoan);
  calcHomeLoan();

  /* Car Loan */
  syncPair('car-principal', 'car-principal-r', calcCarLoan);
  syncPair('car-rate', 'car-rate-r', calcCarLoan);
  syncPair('car-tenure', 'car-tenure-r', calcCarLoan);
  calcCarLoan();

  /* Personal Loan */
  syncPair('pl-principal', 'pl-principal-r', calcPersonalLoan);
  syncPair('pl-rate', 'pl-rate-r', calcPersonalLoan);
  syncPair('pl-tenure', 'pl-tenure-r', calcPersonalLoan);
  calcPersonalLoan();

  /* HRA */
  syncPair('hra-basic', 'hra-basic-r', calcHRA);
  syncPair('hra-received', 'hra-received-r', calcHRA);
  syncPair('hra-rent', 'hra-rent-r', calcHRA);
  var hraCity = el('hra-city');
  if (hraCity) hraCity.addEventListener('change', calcHRA);
  calcHRA();

  /* Gratuity */
  syncPair('grat-salary', 'grat-salary-r', calcGratuity);
  syncPair('grat-years', 'grat-years-r', calcGratuity);
  calcGratuity();

  /* NPS */
  syncPair('nps-monthly', 'nps-monthly-r', calcNPS);
  syncPair('nps-cur-age', 'nps-cur-age-r', calcNPS);
  syncPair('nps-ret-age', 'nps-ret-age-r', calcNPS);
  syncPair('nps-return', 'nps-return-r', calcNPS);
  syncPair('nps-annuity-pct', 'nps-annuity-pct-r', calcNPS);
  syncPair('nps-annuity-rate', 'nps-annuity-rate-r', calcNPS);
  calcNPS();

  /* RD */
  syncPair('rd-monthly', 'rd-monthly-r', calcRD);
  syncPair('rd-rate', 'rd-rate-r', calcRD);
  syncPair('rd-tenure', 'rd-tenure-r', calcRD);
  calcRD();

  /* SSY */
  syncPair('ssy-annual', 'ssy-annual-r', calcSSY);
  syncPair('ssy-rate', 'ssy-rate-r', calcSSY);
  syncPair('ssy-age', 'ssy-age-r', calcSSY);
  calcSSY();

  /* Capital Gains */
  ['cg-buy-price', 'cg-sell-price', 'cg-holding', 'cg-slab'].forEach(function(id){
    var e = el(id); if (e) e.addEventListener('input', calcCapGains);
  });
  var cgAsset = el('cg-asset');
  if (cgAsset) cgAsset.addEventListener('change', calcCapGains);
  calcCapGains();

  /* TDS */
  var tdsAmt = el('tds-amount');
  if (tdsAmt) tdsAmt.addEventListener('input', calcTDS);
  var tdsSld = el('tds-amount-r');
  if (tdsSld) syncPair('tds-amount', 'tds-amount-r', calcTDS);
  ['tds-section', 'tds-pan', 'tds-senior'].forEach(function(id){
    var e = el(id); if (e) e.addEventListener('change', calcTDS);
  });
  calcTDS();

  /* Retirement */
  ['ret-cur-age','ret-ret-age','ret-life-exp','ret-expense','ret-inflation','ret-pre-return','ret-post-return'].forEach(function(id){
    syncPair(id, id + '-r', calcRetirement);
  });
  calcRetirement();

  /* Salary */
  syncPair('sal-ctc', 'sal-ctc-r', calcSalary);
  ['sal-regime', 'sal-city', 'sal-basic-pct'].forEach(function(id){
    var e = el(id); if (e) e.addEventListener('change', calcSalary);
    if (id === 'sal-basic-pct' && e) e.addEventListener('input', calcSalary);
  });
  calcSalary();
});
