/**
 * FinPilot AI — EMI Calculator Tool (Facade)
 * 
 * Calculates loan EMI (Equated Monthly Installment), total interest, and full amortization schedule.
 * Powered by the deep TVMEngine (`src/lib/finance/tvmEngine.js`).
 */

import { createTool } from '../engine/baseTool.js';
import { calculateLoanEMI } from '../lib/finance/tvmEngine.js';
import { simulateDebtPayoff } from '../lib/finance/counterfactualEngine.js';

export const emiCalculatorTool = createTool({
  id: 'emi-calculator',
  name: 'EMI Calculator',
  description: 'Calculates loan EMI (Equated Monthly Installment), total interest, and full amortization schedule. Also compares Debt Avalanche vs Snowball payoff strategies across multiple loans.',
  category: 'calculation',

  inputSchema: {
    principal: {
      type: 'number',
      required: false,
      default: 1000000,
      min: 1000,
      max: 1000000000,
      description: 'Loan principal amount in ₹',
    },
    annualRate: {
      type: 'number',
      required: false,
      default: 8.5,
      min: 0.1,
      max: 50,
      description: 'Annual interest rate in %',
    },
    years: {
      type: 'number',
      required: false,
      default: 20,
      min: 1,
      max: 40,
      description: 'Loan tenure in years',
    },
    prepaymentAmount: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      description: 'Optional lump-sum prepayment amount in ₹',
    },
    prepaymentYear: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      description: 'Year in which prepayment is made',
    },
    debts: {
      type: 'array',
      required: false,
      default: [],
      description: 'Optional array of multiple debts for Avalanche vs Snowball comparison: [{ name, principal, rate, minEMI }]',
    },
    monthlyBudget: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      description: 'Total monthly cash allocated for debt elimination',
    },
  },

  execute(input) {
    const raw = input || {};
    if (Array.isArray(raw.debts) && raw.debts.length > 0) {
      return simulateDebtPayoff({
        debts: raw.debts,
        monthlyBudget: Number(raw.monthlyBudget) || 0,
      });
    }

    return calculateLoanEMI({
      principal: Number(raw.principal) || 0,
      annualRate: Number(raw.annualRate) || 0,
      years: Math.max(1, Number(raw.years) || 1),
      prepaymentAmount: Number(raw.prepaymentAmount) || 0,
      prepaymentYear: Number(raw.prepaymentYear) || 0,
    });
  },
});

export default emiCalculatorTool;
