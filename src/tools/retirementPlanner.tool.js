/**
 * FinPilot AI — Retirement Planner Tool
 * 
 * Comprehensive retirement planning:
 * - Required retirement corpus calculation (inflation-adjusted)
 * - Monthly pension estimation from corpus
 * - SIP needed to reach corpus
 * - FIRE (Financial Independence, Retire Early) feasibility
 * - Year-by-year corpus projection
 */

import { createTool } from '../engine/baseTool.js';

export const retirementPlannerTool = createTool({
  id: 'retirement-planner',
  name: 'Retirement Planner',
  description: 'Plans retirement by calculating the required corpus, monthly pension, SIP needed, and FIRE feasibility. Accounts for inflation, life expectancy, and post-retirement returns. Use when the user asks about retirement planning, pension, or financial independence.',
  category: 'calculation',

  inputSchema: {
    currentAge: {
      type: 'number',
      required: true,
      min: 18,
      max: 70,
      description: 'Current age of the user',
    },
    retirementAge: {
      type: 'number',
      required: false,
      default: 60,
      min: 30,
      max: 80,
      description: 'Desired retirement age (default: 60)',
    },
    lifeExpectancy: {
      type: 'number',
      required: false,
      default: 85,
      min: 60,
      max: 100,
      description: 'Expected life span (default: 85)',
    },
    monthlyExpenses: {
      type: 'number',
      required: true,
      min: 1000,
      max: 100000000,
      description: 'Current monthly living expenses in ₹',
    },
    monthlyIncome: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      description: 'Current monthly income in ₹ (for feasibility)',
    },
    currentSavings: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      description: 'Current total savings/investments allocated for retirement in ₹',
    },
    currentSIP: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      description: 'Current monthly SIP for retirement in ₹',
    },
    inflationRate: {
      type: 'number',
      required: false,
      default: 6,
      min: 0,
      max: 15,
      description: 'Expected annual inflation rate in % (default: 6%)',
    },
    preRetirementReturn: {
      type: 'number',
      required: false,
      default: 12,
      min: 0,
      max: 25,
      description: 'Expected pre-retirement return rate in % (default: 12%)',
    },
    postRetirementReturn: {
      type: 'number',
      required: false,
      default: 7,
      min: 0,
      max: 15,
      description: 'Expected post-retirement return rate in % (default: 7% — conservative)',
    },
    pensionIncome: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      description: 'Expected monthly pension/annuity income after retirement in ₹ (today\'s value)',
    },
  },

  execute(input) {
    const raw = input || {};
    const currentAge = Number(raw.currentAge) || 30;
    const retirementAge = Number(raw.retirementAge) || 60;
    const lifeExpectancy = Number(raw.lifeExpectancy) || 85;
    const monthlyExpenses = Number(raw.monthlyExpenses) || 0;
    const monthlyIncome = Number(raw.monthlyIncome) || 0;
    const currentSavings = Number(raw.currentSavings) || 0;
    const currentSIP = Number(raw.currentSIP) || 0;
    const inflationRate = Number(raw.inflationRate ?? 6);
    const preRetirementReturn = Number(raw.preRetirementReturn ?? 12);
    const postRetirementReturn = Number(raw.postRetirementReturn ?? 8);
    const pensionIncome = Number(raw.pensionIncome) || 0;

    if (retirementAge <= currentAge) {
      throw new Error(`Retirement age (${retirementAge}) must be greater than current age (${currentAge}).`);
    }
    if (lifeExpectancy <= retirementAge) {
      throw new Error(`Life expectancy (${lifeExpectancy}) must be greater than retirement age (${retirementAge}).`);
    }

    const yearsToRetirement = Math.max(1, retirementAge - currentAge);
    const yearsInRetirement = Math.max(1, lifeExpectancy - retirementAge);

    // ─── Step 1: Inflation-adjusted monthly expenses at retirement ───
    const monthlyExpensesAtRetirement = monthlyExpenses * Math.pow(1 + inflationRate / 100, yearsToRetirement);

    // Inflation-adjusted pension at retirement
    const pensionAtRetirement = pensionIncome * Math.pow(1 + inflationRate / 100, yearsToRetirement);

    // Net monthly need (what corpus must fund)
    const netMonthlyNeed = monthlyExpensesAtRetirement - pensionAtRetirement;

    // ─── Step 2: Required corpus (present value of annuity at retirement) ───
    // Using real return (post-retirement return minus inflation)
    const realReturn = (postRetirementReturn - inflationRate) / 100 / 12;
    const retirementMonths = yearsInRetirement * 12;

    let requiredCorpus = 0;
    if (realReturn > 0) {
      // PV of annuity: PMT × [(1 - (1+r)^-n) / r]
      requiredCorpus = netMonthlyNeed * ((1 - Math.pow(1 + realReturn, -retirementMonths)) / realReturn);
    } else {
      requiredCorpus = netMonthlyNeed * retirementMonths;
    }

    // ─── Step 3: What current savings + SIP will grow to ───
    const r = preRetirementReturn / 100 / 12;
    const n = yearsToRetirement * 12;

    const fvSavings = currentSavings * Math.pow(1 + r, n);
    let fvSIP = 0;
    if (r > 0 && currentSIP > 0) {
      fvSIP = currentSIP * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
    } else {
      fvSIP = currentSIP * n;
    }

    const projectedCorpus = fvSavings + fvSIP;
    const corpusGap = requiredCorpus - projectedCorpus;

    // ─── Step 4: Additional SIP needed ───
    let additionalSIPNeeded = 0;
    if (corpusGap > 0) {
      if (r > 0) {
        const sipMultiplier = ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
        additionalSIPNeeded = corpusGap / sipMultiplier;
      } else {
        additionalSIPNeeded = corpusGap / n;
      }
    }

    const totalSIPNeeded = currentSIP + additionalSIPNeeded;

    // ─── Step 5: FIRE Number ───
    // FIRE = 25x annual expenses (4% withdrawal rule)
    const fireNumber = monthlyExpensesAtRetirement * 12 * 25;

    // ─── Step 6: Year-by-year projection ───
    const projection = [];
    let accumulatedCorpus = currentSavings;
    const effectiveSIP = totalSIPNeeded;

    for (let y = 1; y <= yearsToRetirement; y++) {
      const months = 12;
      for (let m = 0; m < months; m++) {
        accumulatedCorpus = accumulatedCorpus * (1 + r) + effectiveSIP;
      }
      const inflatedExpenses = monthlyExpenses * Math.pow(1 + inflationRate / 100, y) * 12;

      projection.push({
        year: y,
        age: currentAge + y,
        corpus: Math.round(accumulatedCorpus),
        target: Math.round(requiredCorpus),
        annualExpenses: Math.round(inflatedExpenses),
        onTrack: accumulatedCorpus >= (requiredCorpus * (y / yearsToRetirement)),
      });
    }

    // Feasibility
    let feasibility = 'On Track';
    if (corpusGap <= 0) feasibility = 'Ahead of Target';
    else if (monthlyIncome > 0 && totalSIPNeeded > monthlyIncome * 0.4) feasibility = 'Challenging';
    else if (monthlyIncome > 0 && totalSIPNeeded > monthlyIncome * 0.7) feasibility = 'Very Difficult';

    return {
      currentAge,
      retirementAge,
      yearsToRetirement,
      yearsInRetirement,
      lifeExpectancy,

      monthlyExpensesNow: Math.round(monthlyExpenses),
      monthlyExpensesAtRetirement: Math.round(monthlyExpensesAtRetirement),
      requiredCorpus: Math.round(requiredCorpus),
      fireNumber: Math.round(fireNumber),

      currentPosition: {
        currentSavings,
        currentSIP,
        projectedCorpus: Math.round(projectedCorpus),
        fvOfSavings: Math.round(fvSavings),
        fvOfSIP: Math.round(fvSIP),
      },

      gap: {
        corpusGap: Math.round(Math.max(0, corpusGap)),
        additionalSIPNeeded: Math.round(Math.max(0, additionalSIPNeeded)),
        totalSIPNeeded: Math.round(totalSIPNeeded),
      },

      feasibility,

      assumptions: {
        inflationRate: `${inflationRate}%`,
        preRetirementReturn: `${preRetirementReturn}%`,
        postRetirementReturn: `${postRetirementReturn}%`,
        pensionIncome: pensionIncome > 0 ? `₹${pensionIncome.toLocaleString('en-IN')}/month (today's value)` : 'None',
      },

      projection,
    };
  },
});

export default retirementPlannerTool;
