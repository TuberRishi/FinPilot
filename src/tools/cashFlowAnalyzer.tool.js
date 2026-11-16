/**
 * FinPilot AI — Cash Flow Analyzer Tool
 * 
 * Tracks monthly inflows and outflows over time.
 * Projects surplus/deficit trends and sustainability.
 * Identifies months of potential cash crunch.
 */

import { createTool } from '../engine/baseTool.js';

export const cashFlowAnalyzerTool = createTool({
  id: 'cash-flow-analyzer',
  name: 'Cash Flow Analyzer',
  description: 'Analyzes monthly cash flow patterns — inflows vs outflows over multiple months. Projects surplus/deficit trends, identifies potential cash crunches, and rates cash flow sustainability. Use when the user wants to understand their money movement patterns.',
  category: 'analysis',

  inputSchema: {
    monthlyIncome: {
      type: 'number',
      required: true,
      min: 0,
      description: 'Primary monthly income in ₹',
    },
    additionalIncome: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      description: 'Any additional monthly income (freelance, rental, etc.) in ₹',
    },
    fixedExpenses: {
      type: 'number',
      required: true,
      min: 0,
      description: 'Total fixed monthly expenses (rent, EMIs, insurance, utilities) in ₹',
    },
    variableExpenses: {
      type: 'number',
      required: true,
      min: 0,
      description: 'Average variable monthly expenses (food, transport, shopping) in ₹',
    },
    monthlyInvestments: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      description: 'Monthly investments (SIPs, RDs, etc.) in ₹',
    },
    projectionMonths: {
      type: 'number',
      required: false,
      default: 12,
      min: 1,
      max: 60,
      description: 'Number of months to project cash flow (default: 12)',
    },
    expectedIncomeGrowth: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      max: 50,
      description: 'Expected annual income growth rate in %',
    },
    expectedExpenseGrowth: {
      type: 'number',
      required: false,
      default: 6,
      min: 0,
      max: 30,
      description: 'Expected annual expense inflation rate in % (default: 6%)',
    },
    irregularExpenses: {
      type: 'array',
      required: false,
      default: [],
      description: 'Irregular one-time expenses: [{ month: number, amount: number, label: string }]',
    },
  },

  execute(input, log) {
    const raw = input || {};
    const monthlyIncome = Number(raw.monthlyIncome) || 0;
    const additionalIncome = Number(raw.additionalIncome) || 0;
    const fixedExpenses = Number(raw.fixedExpenses) || 0;
    const variableExpenses = Number(raw.variableExpenses) || 0;
    const monthlyInvestments = Number(raw.monthlyInvestments) || 0;
    const projectionMonths = Math.max(1, Number(raw.projectionMonths) || 12);
    const expectedIncomeGrowth = Number(raw.expectedIncomeGrowth ?? 8);
    const expectedExpenseGrowth = Number(raw.expectedExpenseGrowth ?? 6);
    const irregularExpenses = Array.isArray(raw.irregularExpenses) ? raw.irregularExpenses : [];

    const totalIncome = monthlyIncome + additionalIncome;
    const totalExpenses = fixedExpenses + variableExpenses + monthlyInvestments;
    const monthlySurplus = totalIncome - totalExpenses;

    // Monthly growth factors
    const monthlyIncomeGrowth = Math.pow(1 + expectedIncomeGrowth / 100, 1 / 12);
    const monthlyExpenseGrowth = Math.pow(1 + expectedExpenseGrowth / 100, 1 / 12);

    // Project cash flow month by month
    const projection = [];
    let cumulativeSurplus = 0;
    let deficitMonths = 0;
    let minSurplusMonth = { month: 1, surplus: Infinity };
    let maxSurplusMonth = { month: 1, surplus: -Infinity };

    for (let m = 1; m <= projectionMonths; m++) {
      const growthFactor = m - 1;
      const projIncome = Math.round(totalIncome * Math.pow(monthlyIncomeGrowth, growthFactor));
      const projFixedExp = Math.round(fixedExpenses * Math.pow(monthlyExpenseGrowth, growthFactor));
      const projVarExp = Math.round(variableExpenses * Math.pow(monthlyExpenseGrowth, growthFactor));
      const projInvestments = monthlyInvestments; // Keep investments constant

      // Check for irregular expenses this month
      let irregularAmount = 0;
      let irregularLabel = '';
      if (Array.isArray(irregularExpenses)) {
        for (const ie of irregularExpenses) {
          if (ie.month === m) {
            irregularAmount += ie.amount;
            irregularLabel = ie.label || 'Irregular';
          }
        }
      }

      const totalOutflow = projFixedExp + projVarExp + projInvestments + irregularAmount;
      const surplus = projIncome - totalOutflow;
      cumulativeSurplus += surplus;

      if (surplus < 0) deficitMonths++;
      if (surplus < minSurplusMonth.surplus) minSurplusMonth = { month: m, surplus };
      if (surplus > maxSurplusMonth.surplus) maxSurplusMonth = { month: m, surplus };

      projection.push({
        month: m,
        income: projIncome,
        fixedExpenses: projFixedExp,
        variableExpenses: projVarExp,
        investments: projInvestments,
        irregularExpenses: irregularAmount,
        irregularLabel: irregularLabel || undefined,
        totalOutflow,
        surplus: Math.round(surplus),
        cumulativeSurplus: Math.round(cumulativeSurplus),
      });
    }

    // Sustainability score (0-100)
    let sustainabilityScore = 100;
    if (monthlySurplus < 0) sustainabilityScore -= 40;
    else if (monthlySurplus < totalIncome * 0.1) sustainabilityScore -= 20;

    if (deficitMonths > 0) sustainabilityScore -= deficitMonths * 5;
    if (cumulativeSurplus < 0) sustainabilityScore -= 20;

    // Expense growth outpacing income growth
    if (expectedExpenseGrowth > expectedIncomeGrowth) sustainabilityScore -= 10;

    sustainabilityScore = Math.max(0, Math.min(100, sustainabilityScore));

    const sustainabilityLabel =
      sustainabilityScore >= 80 ? 'Healthy' :
      sustainabilityScore >= 60 ? 'Stable' :
      sustainabilityScore >= 40 ? 'At Risk' : 'Critical';

    // Alerts
    const alerts = [];
    if (monthlySurplus < 0) {
      alerts.push({ type: 'critical', message: `Monthly deficit of ₹${Math.abs(monthlySurplus).toLocaleString('en-IN')}. You are spending more than you earn.` });
    }
    if (deficitMonths > 0) {
      alerts.push({ type: 'warning', message: `${deficitMonths} month(s) with negative cash flow in the projection period.` });
    }
    if (expectedExpenseGrowth > expectedIncomeGrowth && projectionMonths >= 12) {
      alerts.push({ type: 'warning', message: `Expenses growing faster (${expectedExpenseGrowth}%) than income (${expectedIncomeGrowth}%). Surplus will shrink over time.` });
    }
    if (fixedExpenses > totalIncome * 0.6) {
      alerts.push({ type: 'warning', message: `Fixed expenses are ${Math.round((fixedExpenses / totalIncome) * 100)}% of income. This leaves little flexibility.` });
    }

    return {
      currentMonthly: {
        totalIncome,
        fixedExpenses,
        variableExpenses,
        investments: monthlyInvestments,
        totalOutflow: totalExpenses,
        surplus: monthlySurplus,
      },
      sustainabilityScore,
      sustainabilityLabel,
      projectionSummary: {
        months: projectionMonths,
        deficitMonths,
        cumulativeSurplus: Math.round(cumulativeSurplus),
        worstMonth: minSurplusMonth,
        bestMonth: maxSurplusMonth,
      },
      alerts,
      projection,
    };
  },
});

export default cashFlowAnalyzerTool;
