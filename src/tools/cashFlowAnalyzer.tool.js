/**
 * FinPilot AI — Cash Flow Analyzer Tool (Facade)
 * 
 * Tracks monthly inflows and outflows over time.
 * Projects surplus/deficit trends and sustainability.
 * Powered by the deep LiquidityEngine (`src/lib/finance/liquidityEngine.js`).
 */

import { createTool } from '../engine/baseTool.js';
import { projectCashFlowRunway } from '../lib/finance/liquidityEngine.js';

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
    liquidReserves: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      description: 'Total liquid cash and savings buffer available in ₹ for runway analysis',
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
      default: 8,
      min: 0,
      max: 50,
      description: 'Expected annual income growth rate in % (default: 8%)',
    },
    expectedExpenseGrowth: {
      type: 'number',
      required: false,
      default: 6,
      min: 0,
      max: 50,
      description: 'Expected annual expense inflation rate in % (default: 6%)',
    },
    irregularExpenses: {
      type: 'array',
      required: false,
      default: [],
      description: 'Known upcoming one-time expenses: [{ month: number, amount: number, label: string }]',
    },
  },

  execute(input, log) {
    const raw = input || {};
    return projectCashFlowRunway({
      monthlyIncome: Number(raw.monthlyIncome) || 0,
      additionalIncome: Number(raw.additionalIncome) || 0,
      fixedExpenses: Number(raw.fixedExpenses) || 0,
      variableExpenses: Number(raw.variableExpenses) || 0,
      monthlyInvestments: Number(raw.monthlyInvestments) || 0,
      liquidReserves: Number(raw.liquidReserves) || 0,
      projectionMonths: Math.max(1, Number(raw.projectionMonths) || 12),
      expectedIncomeGrowth: Number(raw.expectedIncomeGrowth ?? 8),
      expectedExpenseGrowth: Number(raw.expectedExpenseGrowth ?? 6),
      irregularExpenses: Array.isArray(raw.irregularExpenses) ? raw.irregularExpenses : [],
    });
  },
});

export default cashFlowAnalyzerTool;
