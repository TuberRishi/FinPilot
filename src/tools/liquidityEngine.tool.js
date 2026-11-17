/**
 * FinPilot AI — Liquidity & Cash Flow Engine Tool
 * 
 * Deep financial analysis tool unifying:
 * 1. 50/30/20 Budget analysis (Needs, Wants, Savings).
 * 2. Multi-month cash flow projections and surplus/deficit trajectory.
 * 3. Emergency runway testing under zero-income or shock scenarios.
 */

import { createTool } from '../engine/baseTool.js';
import { analyze503020Budget, projectCashFlowRunway } from '../lib/finance/liquidityEngine.js';

export const liquidityEngineTool = createTool({
  id: 'liquidity-engine',
  name: 'Liquidity & Cash Flow Engine',
  description: 'Deep liquidity analysis engine. Evaluates 50/30/20 budget allocations, multi-month cash flow surplus projections, and emergency cash runway under income halts.',
  category: 'analysis',
  inputSchema: {
    action: {
      type: 'string',
      required: false,
      enum: ['budget', 'cash_flow', 'runway'],
      default: 'budget',
      description: 'Which analysis to run: "budget" (50/30/20 breakdown), "cash_flow" (multi-month surplus projection), or "runway" (months of emergency cash).',
    },
    monthlyIncome: {
      type: 'number',
      required: false,
      min: 0,
      description: 'Primary monthly in-hand income in INR (e.g., 85000).',
    },
    expenses: {
      type: 'array',
      required: false,
      description: 'List of categorized monthly expenses: [{ category: "rent"|"groceries"|"dining"|"sip", amount: 25000 }].',
    },
    fixedExpenses: {
      type: 'number',
      required: false,
      min: 0,
      description: 'Total monthly fixed commitments (rent, EMIs, utilities, insurance).',
    },
    variableExpenses: {
      type: 'number',
      required: false,
      min: 0,
      description: 'Total monthly variable lifestyle expenses (groceries, dining, entertainment).',
    },
    monthlyInvestments: {
      type: 'number',
      required: false,
      min: 0,
      description: 'Monthly savings or investment outflows (SIPs, PPF).',
    },
    liquidReserves: {
      type: 'number',
      required: false,
      min: 0,
      description: 'Available cash and liquid savings reserves (bank balances, liquid funds) for runway testing.',
    },
    projectionMonths: {
      type: 'number',
      required: false,
      min: 1,
      max: 60,
      default: 12,
      description: 'Number of months to project cash flow trajectory (e.g., 12).',
    },
  },
  execute: async (input) => {
    try {
      const income = Number(input.monthlyIncome || 0);
      let action = String(input.action || '').toLowerCase();

      // Automatically infer action
      if (!action) {
        if (Array.isArray(input.expenses) && input.expenses.length > 0) {
          action = 'budget';
        } else if (input.liquidReserves !== undefined || input.fixedExpenses !== undefined) {
          action = 'cash_flow';
        } else {
          action = 'budget';
        }
      }

      if (action === 'cash_flow' || action === 'runway') {
        const cashFlowResult = projectCashFlowRunway({
          monthlyIncome: income || 75000,
          additionalIncome: Number(input.additionalIncome || 0),
          fixedExpenses: Number(input.fixedExpenses || 35000),
          variableExpenses: Number(input.variableExpenses || 20000),
          monthlyInvestments: Number(input.monthlyInvestments || 15000),
          liquidReserves: Number(input.liquidReserves || 300000),
          projectionMonths: Number(input.projectionMonths || 12),
          expectedIncomeGrowth: Number(input.expectedIncomeGrowth || 8),
          expectedExpenseGrowth: Number(input.expectedExpenseGrowth || 6),
          irregularExpenses: Array.isArray(input.irregularExpenses) ? input.irregularExpenses : [],
        });

        return {
          action,
          ...cashFlowResult,
        };
      }

      // Default: 50/30/20 Budget Analysis
      const rawExpenses = Array.isArray(input.expenses) ? input.expenses : [];
      const fallbackExpenses = [
        { category: 'rent', amount: Math.round(income * 0.28 || 25000) },
        { category: 'groceries', amount: Math.round(income * 0.12 || 10000) },
        { category: 'utilities', amount: Math.round(income * 0.05 || 4000) },
        { category: 'dining', amount: Math.round(income * 0.10 || 8000) },
        { category: 'shopping', amount: Math.round(income * 0.08 || 6000) },
        { category: 'investments', amount: Math.round(income * 0.20 || 15000) },
      ];

      const expensesToUse = rawExpenses.length > 0 ? rawExpenses : fallbackExpenses;
      const budgetResult = analyze503020Budget({
        monthlyIncome: income || 75000,
        expenses: expensesToUse,
      });

      return {
        action: 'budget',
        ...budgetResult,
      };
    } catch (err) {
      return {
        action: input?.action || 'budget',
        error: err.message,
        monthlyIncome: Number(input?.monthlyIncome || 0),
        sustainabilityScore: 50,
      };
    }
  },
});

export default liquidityEngineTool;
