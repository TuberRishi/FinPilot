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

function sampleNormal(mean, stdDev) {
  let u = 1 - Math.random();
  let v = Math.random();
  let z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  return z * stdDev + mean;
}

/**
 * 1,000-Run Monte Carlo FIRE Longevity & Safe Withdrawal Rate (SWR) Simulator
 * Models year-by-year portfolio depletion under stochastic returns and inflation.
 */
export function runMonteCarloFIRELongevity({
  corpus = 0,
  initialAnnualExpense = 0,
  yearsInRetirement = 30,
  baseInflation = 6.5,
  inflationStdDev = 1.5,
  baseReturn = 10.0,
  returnStdDev = 4.0,
  swr = 3.0,
  iterations = 1000,
} = {}) {
  const safeYears = Math.max(1, Math.min(60, Number(yearsInRetirement) || 30));
  const testedSWR = Number(swr) || 3.0;
  let startingCorpus = Number(corpus) || 0;
  let year1Expense = Number(initialAnnualExpense) || 0;

  if (startingCorpus <= 0 && year1Expense > 0) {
    startingCorpus = year1Expense / (testedSWR / 100);
  } else if (year1Expense <= 0 && startingCorpus > 0) {
    year1Expense = startingCorpus * (testedSWR / 100);
  } else if (startingCorpus <= 0 && year1Expense <= 0) {
    startingCorpus = 10000000; // 1 Crore fallback
    year1Expense = startingCorpus * (testedSWR / 100);
  }

  const terminalWealths = [];
  let survivedRuns = 0;

  for (let i = 0; i < iterations; i++) {
    let currentCorpus = startingCorpus;
    let currentAnnualExpense = year1Expense;
    let survived = true;

    for (let y = 1; y <= safeYears; y++) {
      // Annual withdrawal at start of year
      currentCorpus -= currentAnnualExpense;

      if (currentCorpus <= 0) {
        currentCorpus = 0;
        survived = false;
        break;
      }

      // Sample asset return and inflation for the year
      const annualReturn = sampleNormal(baseReturn, returnStdDev) / 100;
      const annualInflation = sampleNormal(baseInflation, inflationStdDev) / 100;

      // Portfolio growth on remaining balance
      currentCorpus = currentCorpus * (1 + annualReturn);

      // Adjust next year's expense for inflation
      currentAnnualExpense = currentAnnualExpense * (1 + annualInflation);
    }

    if (survived && currentCorpus > 0) {
      survivedRuns++;
    }
    terminalWealths.push(Math.max(0, currentCorpus));
  }

  terminalWealths.sort((a, b) => a - b);

  const survivalRate = Math.round((survivedRuns / iterations) * 1000) / 10;
  const p5TerminalWealth = Math.round(terminalWealths[Math.floor(iterations * 0.05)]);
  const medianTerminalWealth = Math.round(terminalWealths[Math.floor(iterations * 0.50)]);
  const p95TerminalWealth = Math.round(terminalWealths[Math.floor(iterations * 0.95)]);

  return {
    iterations,
    yearsSimulated: safeYears,
    startingCorpus: Math.round(startingCorpus),
    initialAnnualExpense: Math.round(year1Expense),
    testedSWR,
    survivalRate,
    medianTerminalWealth,
    p5TerminalWealth,
    p95TerminalWealth,
    baseInflation,
    inflationStdDev,
    baseReturn,
    returnStdDev,
    summary: `${survivalRate}% probability of portfolio survival over ${safeYears} years at ${testedSWR}% initial SWR (Median terminal wealth: ₹${Math.round(medianTerminalWealth).toLocaleString('en-IN')}).`,
  };
}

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
    swr: {
      type: 'number',
      required: false,
      default: 3.0,
      min: 1.0,
      max: 10.0,
      description: 'Safe Withdrawal Rate (SWR) percentage to test (default: 3.0% for Indian inflation)',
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

    // ─── Step 6: 1,000-Run Monte Carlo FIRE Longevity & SWR Simulator ───
    const corpusForSimulation = requiredCorpus > 0 ? requiredCorpus : fireNumber;
    const initialExpenseForSimulation = monthlyExpensesAtRetirement * 12;
    const testedSWR = Number(raw.swr) || 3.0;

    const fireSimulation = runMonteCarloFIRELongevity({
      corpus: corpusForSimulation,
      initialAnnualExpense: initialExpenseForSimulation,
      yearsInRetirement,
      baseInflation: inflationRate,
      inflationStdDev: 1.5,
      baseReturn: postRetirementReturn > 0 ? postRetirementReturn : 10.0,
      returnStdDev: 4.0,
      swr: testedSWR,
      iterations: 1000,
    });

    // ─── Step 7: Year-by-year projection ───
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
      fireSimulation,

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
