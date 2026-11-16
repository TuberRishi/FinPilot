/**
 * FinPilot AI — SIP Planner Tool (Facade)
 * 
 * Calculates the future value of a Systematic Investment Plan (SIP).
 * Powered by the deep TVMEngine (`src/lib/finance/tvmEngine.js`).
 */

import { createTool } from '../engine/baseTool.js';
import { calculateSIP } from '../lib/finance/tvmEngine.js';

export const sipPlannerTool = createTool({
  id: 'sip-planner',
  name: 'SIP Planner',
  description: 'Calculates SIP (Systematic Investment Plan) future value with year-by-year projection. Use when the user wants to know how much their monthly investments will grow over time.',
  category: 'calculation',

  inputSchema: {
    monthlyAmount: {
      type: 'number',
      required: true,
      min: 100,
      max: 100000000,
      description: 'Monthly SIP investment amount in ₹',
    },
    years: {
      type: 'number',
      required: true,
      min: 1,
      max: 50,
      description: 'Investment duration in years',
    },
    annualReturn: {
      type: 'number',
      required: false,
      default: 12,
      min: 0,
      max: 50,
      description: 'Expected annual return rate in % (default: 12%)',
    },
    stepUpPercent: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      max: 50,
      description: 'Annual step-up percentage for SIP amount (default: 0%)',
    },
  },

  execute(input) {
    const raw = input || {};
    return calculateSIP({
      monthlyAmount: Number(raw.monthlyAmount) || 0,
      years: Math.max(0.1, Number(raw.years) || 1),
      annualReturn: Number(raw.annualReturn ?? 12),
      stepUpPercent: Number(raw.stepUpPercent) || 0,
    });
  },
});

export default sipPlannerTool;
