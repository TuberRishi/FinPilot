/**
 * FinPilot AI — TVM & Goal Compounding Engine Tool
 * 
 * Deep financial calculation tool unifying:
 * 1. Systematic Investment Plan (SIP) compounding with optional step-up.
 * 2. Loan Equated Monthly Installment (EMI) amortisation with prepayments.
 * 3. Inflation-indexed goal planning and savings gap analysis.
 */

import { createTool } from '../engine/baseTool.js';
import { calculateSIP, calculateLoanEMI, calculateGoalSIP } from '../lib/finance/tvmEngine.js';

export const tvmEngineTool = createTool({
  id: 'tvm-engine',
  name: 'TVM & Goal Engine',
  description: 'Deep Time Value of Money (TVM) solver. Calculates SIP wealth compounding with annual step-up, loan EMI amortisation with prepayments, and inflation-indexed financial goal targets.',
  category: 'calculation',
  inputSchema: {
    action: {
      type: 'string',
      required: false,
      enum: ['sip', 'emi', 'goal', 'tvm'],
      default: 'sip',
      description: 'Which calculation to execute: "sip" (investments), "emi" (loans), "goal" (target corpus), or "tvm" (general TVM equation).',
    },
    // SIP parameters
    monthlyInvestment: {
      type: 'number',
      required: false,
      min: 100,
      description: 'Monthly investment amount for SIP in INR (e.g., 10000).',
    },
    stepUpPercent: {
      type: 'number',
      required: false,
      min: 0,
      max: 100,
      default: 0,
      description: 'Annual percentage step-up in monthly SIP contribution (e.g., 10 for 10% annual increase).',
    },
    // EMI parameters
    loanAmount: {
      type: 'number',
      required: false,
      min: 1000,
      description: 'Total loan principal amount in INR (e.g., 4500000 for ₹45L).',
    },
    interestRate: {
      type: 'number',
      required: false,
      min: 0.1,
      max: 50,
      default: 8.5,
      description: 'Annual interest or return rate in percent (e.g., 8.75 for loan, 12 for equity SIP).',
    },
    tenureYears: {
      type: 'number',
      required: false,
      min: 0.5,
      max: 50,
      default: 10,
      description: 'Tenure in years (e.g., 15 for 15-year loan or SIP horizon).',
    },
    prepaymentAmount: {
      type: 'number',
      required: false,
      min: 0,
      default: 0,
      description: 'Lump-sum prepayment amount towards loan principal.',
    },
    prepaymentYear: {
      type: 'number',
      required: false,
      min: 0,
      default: 0,
      description: 'Year at which loan prepayment occurs.',
    },
    // Goal parameters
    targetAmount: {
      type: 'number',
      required: false,
      min: 10000,
      description: 'Target goal corpus in today\'s rupees (e.g., 5000000 for ₹50L).',
    },
    currentSavings: {
      type: 'number',
      required: false,
      min: 0,
      default: 0,
      description: 'Current savings already allocated toward the goal.',
    },
    inflationRate: {
      type: 'number',
      required: false,
      min: 0,
      max: 20,
      default: 6,
      description: 'Expected annual inflation rate in percent (e.g., 6).',
    },
    monthlyIncome: {
      type: 'number',
      required: false,
      min: 0,
      description: 'User\'s monthly income to assess goal feasibility.',
    },
  },
  execute: async (input) => {
    try {
      // Inactive or empty inputs fallback safely
      const pMonthly = Number(input.monthlyInvestment || input.monthlyAmount || input.investmentPerMonth || 0);
      const pLoan = Number(input.loanAmount || input.principal || 0);
      const pTarget = Number(input.targetAmount || input.target || 0);
      const rate = Number(input.interestRate || input.annualRate || input.expectedReturn || input.annualReturn || 12);
      const years = Number(input.tenureYears || input.years || input.timeHorizonYears || 10);

      // Automatically infer action if not explicitly given
      let action = String(input.action || '').toLowerCase();
      if (!action) {
        if (pLoan > 0) action = 'emi';
        else if (pTarget > 0) action = 'goal';
        else action = 'sip';
      }

      if (action === 'emi') {
        const principal = pLoan || 2500000;
        const loanRate = Number(input.interestRate || input.annualRate || 8.5);
        const emiResult = calculateLoanEMI({
          principal,
          annualRate: loanRate,
          years: Math.max(1, years),
          prepaymentAmount: Number(input.prepaymentAmount || 0),
          prepaymentYear: Number(input.prepaymentYear || 0),
        });
        return {
          action: 'emi',
          ...emiResult,
        };
      }

      if (action === 'goal') {
        const target = pTarget || 5000000;
        const goalResult = calculateGoalSIP({
          targetAmount: target,
          years: Math.max(1, years),
          annualReturn: rate,
          inflationRate: Number(input.inflationRate ?? 6),
          currentSavings: Number(input.currentSavings || 0),
          monthlyIncome: Number(input.monthlyIncome || 0),
        });
        return {
          action: 'goal',
          ...goalResult,
        };
      }

      // Default: SIP compounding
      const monthly = pMonthly || 10000;
      const sipResult = calculateSIP({
        monthlyAmount: monthly,
        years: Math.max(0.5, years),
        annualReturn: rate,
        stepUpPercent: Number(input.stepUpPercent || 0),
      });

      return {
        action: 'sip',
        ...sipResult,
      };
    } catch (err) {
      return {
        action: input?.action || 'sip',
        error: err.message,
        futureValue: 0,
        totalInvested: 0,
        wealthGained: 0,
      };
    }
  },
});

export default tvmEngineTool;
