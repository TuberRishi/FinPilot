/**
 * FinPilot AI — Goal Planner Tool
 * 
 * Given a financial goal (target amount + timeline), calculates:
 * - Monthly SIP needed
 * - Gap analysis (current savings vs target)
 * - Feasibility assessment
 * - Year-by-year projection
 */

import { createTool } from '../engine/baseTool.js';

export const goalPlannerTool = createTool({
  id: 'goal-planner',
  name: 'Goal Planner',
  description: 'Calculates the monthly SIP required to achieve a financial goal within a given timeline. Considers existing savings and returns feasibility assessment. Use for house, car, retirement, education, wedding, or any financial target.',
  category: 'calculation',

  inputSchema: {
    targetAmount: {
      type: 'number',
      required: true,
      min: 1000,
      max: 10000000000,
      description: 'Goal target amount in ₹',
    },
    years: {
      type: 'number',
      required: true,
      min: 1,
      max: 50,
      description: 'Timeline to achieve the goal in years',
    },
    annualReturn: {
      type: 'number',
      required: false,
      default: 12,
      min: 0,
      max: 50,
      description: 'Expected annual return rate in % (default: 12%)',
    },
    currentSavings: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      description: 'Existing savings allocated toward this goal in ₹',
    },
    inflationRate: {
      type: 'number',
      required: false,
      default: 6,
      min: 0,
      max: 20,
      description: 'Expected annual inflation rate in % (default: 6%)',
    },
    monthlyIncome: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      description: 'User monthly income for feasibility assessment in ₹',
    },
    monthlyExpenses: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      description: 'User monthly expenses for feasibility assessment in ₹',
    },
  },

  execute(input) {
    const raw = input || {};
    const targetAmount = Number(raw.targetAmount) || 0;
    const years = Math.max(0.1, Number(raw.years) || 1);
    const annualReturn = Number(raw.annualReturn ?? 12);
    const currentSavings = Number(raw.currentSavings) || 0;
    const inflationRate = Number(raw.inflationRate ?? 6);
    const monthlyIncome = Number(raw.monthlyIncome) || 0;
    const monthlyExpenses = Number(raw.monthlyExpenses) || 0;

    const r = annualReturn / 100 / 12;
    const n = Math.round(years * 12);

    // Inflation-adjusted target
    const inflationAdjustedTarget = targetAmount * Math.pow(1 + inflationRate / 100, years);

    // Future value of current savings
    const fvSavings = currentSavings * Math.pow(1 + r, n);
    const remaining = Math.max(0, inflationAdjustedTarget - fvSavings);

    // Monthly SIP needed
    let monthlySIP = 0;
    if (r > 0 && remaining > 0) {
      const sipMultiplier = ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
      monthlySIP = remaining / sipMultiplier;
    } else if (remaining > 0) {
      monthlySIP = remaining / n;
    }

    // Feasibility assessment
    const surplus = monthlyIncome > 0 ? monthlyIncome - monthlyExpenses : 0;
    let feasibility = 'Unknown';
    let feasibilityScore = 50;

    if (surplus > 0) {
      const ratio = monthlySIP / surplus;
      if (monthlySIP <= 0) { feasibility = 'Already Achievable'; feasibilityScore = 100; }
      else if (ratio <= 0.3) { feasibility = 'Easy'; feasibilityScore = 90; }
      else if (ratio <= 0.5) { feasibility = 'Comfortable'; feasibilityScore = 75; }
      else if (ratio <= 0.7) { feasibility = 'Moderate'; feasibilityScore = 55; }
      else if (ratio <= 1.0) { feasibility = 'Challenging'; feasibilityScore = 35; }
      else { feasibility = 'Not Feasible'; feasibilityScore = 10; }
    }

    // Year-by-year projection
    const projectionData = [];
    for (let y = 1; y <= years; y++) {
      const months = y * 12;
      let sipValue = 0;
      if (r > 0) {
        sipValue = monthlySIP * ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
      } else {
        sipValue = monthlySIP * months;
      }
      const savingsValue = currentSavings * Math.pow(1 + r, months);
      const inflationTarget = targetAmount * Math.pow(1 + inflationRate / 100, y);

      projectionData.push({
        year: y,
        projected: Math.round(sipValue + savingsValue),
        target: Math.round(inflationTarget),
        sipContribution: Math.round(sipValue),
        savingsGrowth: Math.round(savingsValue),
        onTrack: Math.round(sipValue + savingsValue) >= Math.round(inflationTarget),
      });
    }

    return {
      targetAmount,
      inflationAdjustedTarget: Math.round(inflationAdjustedTarget),
      monthlySIP: Math.round(monthlySIP),
      totalInvestment: Math.round(monthlySIP * n),
      futureValueOfSavings: Math.round(fvSavings),
      gap: Math.round(remaining),
      years,
      annualReturn,
      inflationRate,
      feasibility,
      feasibilityScore,
      monthlySurplus: surplus > 0 ? Math.round(surplus) : null,
      sipToSurplusRatio: surplus > 0 ? parseFloat((monthlySIP / surplus * 100).toFixed(1)) : null,
      projectionData,
    };
  },
});

export default goalPlannerTool;
