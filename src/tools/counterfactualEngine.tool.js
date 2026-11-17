/**
 * FinPilot AI — Counterfactual Decision & Debt Arbitrage Tool
 * 
 * Deep financial reasoning tool:
 * 1. Simulates Path A (Aggressive debt prepayment) vs Path B (Base EMI + Equity Index SIP).
 * 2. Models Section 24(b) tax deduction loss vs 12.5% LTCG tax drag.
 * 3. Identifies exact crossover inflection year (t*) and net worth delta curve.
 * 4. Compares Debt Avalanche vs Debt Snowball schedules with payment rollovers.
 */

import { createTool } from '../engine/baseTool.js';
import { simulateCounterfactualArbitrage, simulateDebtPayoff } from '../lib/finance/counterfactualEngine.js';

export const counterfactualEngineTool = createTool({
  id: 'counterfactual-engine',
  name: 'Counterfactual Decision Engine',
  description: 'Simulates deterministic counterfactual trajectories: Path A vs Path B arbitrage (e.g., Loan Prepayment vs. Equity Index Compounding over N years) and Debt Avalanche vs Debt Snowball payoff schedules.',
  category: 'analysis',
  inputSchema: {
    action: {
      type: 'string',
      required: false,
      enum: ['arbitrage', 'debt_payoff'],
      default: 'arbitrage',
      description: 'Which counterfactual simulation to run: "arbitrage" (Loan Prepayment vs Equity Compounding) or "debt_payoff" (Avalanche vs Snowball).',
    },
    // Arbitrage parameters
    loanPrincipal: {
      type: 'number',
      required: false,
      min: 100000,
      description: 'Outstanding loan principal amount in INR (e.g., 4500000 for ₹45L).',
    },
    loanRate: {
      type: 'number',
      required: false,
      min: 1,
      max: 30,
      default: 8.75,
      description: 'Annual interest rate on the loan in percent (e.g., 8.75).',
    },
    loanYears: {
      type: 'number',
      required: false,
      min: 1,
      max: 30,
      default: 15,
      description: 'Remaining loan tenure in years (e.g., 15).',
    },
    investmentReturn: {
      type: 'number',
      required: false,
      min: 1,
      max: 30,
      default: 12,
      description: 'Expected annual equity return in percent (e.g., 12 for Nifty 50).',
    },
    monthlySurplus: {
      type: 'number',
      required: false,
      min: 0,
      default: 15000,
      description: 'Discretionary monthly surplus in INR available for prepay or investment.',
    },
    ltcgRate: {
      type: 'number',
      required: false,
      min: 0,
      max: 30,
      default: 12.5,
      description: 'Statutory LTCG tax rate (Finance Act 2024 sets this at 12.5%).',
    },
    // Debt Payoff parameters
    debts: {
      type: 'array',
      required: false,
      description: 'Array of active debts for payoff comparison: [{ name: "Home Loan", balance: 3500000, rate: 8.5, minPayment: 32000 }].',
    },
    extraMonthlyPayment: {
      type: 'number',
      required: false,
      min: 0,
      description: 'Extra monthly debt acceleration budget above minimum payments.',
    },
  },
  execute: async (input) => {
    try {
      let action = String(input.action || '').toLowerCase();

      if (!action) {
        if (Array.isArray(input.debts) && input.debts.length > 0) {
          action = 'debt_payoff';
        } else {
          action = 'arbitrage';
        }
      }

      if (action === 'debt_payoff') {
        const debtsToUse = Array.isArray(input.debts) && input.debts.length > 0
          ? input.debts
          : [
              { name: 'Credit Card', balance: 75000, rate: 36, minPayment: 4000 },
              { name: 'Personal Loan', balance: 250000, rate: 14.5, minPayment: 7500 },
              { name: 'Car Loan', balance: 500000, rate: 9.2, minPayment: 11000 },
            ];

        const debtResult = simulateDebtPayoff({
          debts: debtsToUse,
          extraMonthlyPayment: Number(input.extraMonthlyPayment || 10000),
        });

        return {
          action: 'debt_payoff',
          ...debtResult,
        };
      }

      // Default: Counterfactual Arbitrage
      const principal = Number(input.loanPrincipal || input.loanAmount || input.principal || 4500000);
      const loanRate = Number(input.loanRate || input.interestRate || 8.75);
      const loanYears = Number(input.loanYears || input.years || 15);
      const investmentReturn = Number(input.investmentReturn || input.equityReturn || 12);
      const monthlySurplus = Number(input.monthlySurplus || 15000);
      const ltcgRate = Number(input.ltcgRate || 12.5);

      const arbitrageResult = simulateCounterfactualArbitrage({
        loanPrincipal: principal,
        loanRate,
        loanYears,
        investmentReturn,
        monthlySurplus,
        ltcgRate,
      });

      return {
        action: 'arbitrage',
        winningPath: arbitrageResult.recommendedPath,
        ...arbitrageResult,
      };
    } catch (err) {
      return {
        action: input?.action || 'arbitrage',
        error: err.message,
        winningPath: 'Path B (Invest Surplus)',
        deltaNetWorth: 0,
      };
    }
  },
});

export default counterfactualEngineTool;
