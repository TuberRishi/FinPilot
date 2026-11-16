/**
 * FinPilot AI — Budget Analyzer Tool (Facade)
 * 
 * Analyzes spending patterns using the 50/30/20 rule:
 * - 50% Needs (rent, food, utilities, insurance, EMIs)
 * - 30% Wants (entertainment, dining, shopping, travel)
 * - 20% Savings & Investments
 * 
 * Powered by the deep LiquidityEngine (`src/lib/finance/liquidityEngine.js`).
 */

import { createTool } from '../engine/baseTool.js';
import { analyze503020Budget, CATEGORY_TYPES } from '../lib/finance/liquidityEngine.js';

export { CATEGORY_TYPES };

export const budgetAnalyzerTool = createTool({
  id: 'budget-analyzer',
  name: 'Budget Analyzer',
  description: 'Analyzes monthly budget using the 50/30/20 rule (Needs/Wants/Savings). Identifies overspending categories, calculates savings potential, and provides optimization suggestions. Use when the user wants to understand their spending patterns.',
  category: 'analysis',

  inputSchema: {
    monthlyIncome: {
      type: 'number',
      required: true,
      min: 1000,
      max: 100000000,
      description: 'Total monthly income in ₹',
    },
    expenses: {
      type: 'array',
      required: true,
      description: 'Array of expenses: [{ category: string, amount: number, label?: string }]. Categories: rent, groceries, utilities, transport, insurance, healthcare, education, emi, dining, entertainment, shopping, travel, subscriptions, personalCare, gifts, investments, sip, ppf, fd, savings',
    },
  },

  execute(input, log) {
    const raw = input || {};
    const monthlyIncome = Number(raw.monthlyIncome) || 0;
    const expenses = Array.isArray(raw.expenses) ? raw.expenses : [];

    return analyze503020Budget({ monthlyIncome, expenses });
  },
});

export default budgetAnalyzerTool;
