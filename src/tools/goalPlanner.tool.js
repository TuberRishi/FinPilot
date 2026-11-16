/**
 * FinPilot AI — Goal Planner Tool (Facade)
 * 
 * Calculates the monthly SIP required to achieve a financial goal within a given timeline.
 * Powered by the deep TVMEngine (`src/lib/finance/tvmEngine.js`).
 */

import { createTool } from '../engine/baseTool.js';
import { calculateGoalSIP } from '../lib/finance/tvmEngine.js';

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
      description: 'User monthly income in ₹ (used for feasibility assessment)',
    },
  },

  execute(input) {
    const raw = input || {};
    return calculateGoalSIP({
      targetAmount: Number(raw.targetAmount) || 0,
      years: Math.max(0.1, Number(raw.years) || 1),
      annualReturn: Number(raw.annualReturn ?? 12),
      currentSavings: Number(raw.currentSavings) || 0,
      inflationRate: Number(raw.inflationRate ?? 6),
      monthlyIncome: Number(raw.monthlyIncome) || 0,
    });
  },
});

export default goalPlannerTool;
