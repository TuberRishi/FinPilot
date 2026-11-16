/**
 * FinPilot AI — EMI Calculator Tool
 * 
 * Calculates Equated Monthly Installment for loans.
 * Formula: EMI = P × r × (1+r)^n / ((1+r)^n - 1)
 * 
 * Provides full amortization schedule with principal/interest breakdowns.
 */

import { createTool } from '../engine/baseTool.js';

export const emiCalculatorTool = createTool({
  id: 'emi-calculator',
  name: 'EMI Calculator',
  description: 'Calculates loan EMI (Equated Monthly Installment), total interest, and full amortization schedule. Use for home loans, car loans, personal loans, or any EMI-based debt analysis.',
  category: 'calculation',

  inputSchema: {
    principal: {
      type: 'number',
      required: true,
      min: 1000,
      max: 1000000000,
      description: 'Loan principal amount in ₹',
    },
    annualRate: {
      type: 'number',
      required: true,
      min: 0.1,
      max: 50,
      description: 'Annual interest rate in %',
    },
    years: {
      type: 'number',
      required: true,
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
  },

  execute(input) {
    const raw = input || {};
    const principal = Number(raw.principal) || 0;
    const annualRate = Number(raw.annualRate) || 0;
    const years = Math.max(1, Number(raw.years) || 1);
    const prepaymentAmount = Number(raw.prepaymentAmount) || 0;
    const prepaymentYear = Number(raw.prepaymentYear) || 0;

    const r = annualRate / 100 / 12;
    const n = years * 12;

    // Calculate EMI
    let emi = 0;
    if (r > 0) {
      emi = principal * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
    } else {
      emi = principal / n;
    }

    const totalPayment = emi * n;
    const totalInterest = totalPayment - principal;

    // Full amortization schedule (yearly)
    const yearlyData = [];
    let balance = principal;
    let totalInterestPaid = 0;
    let totalPrincipalPaid = 0;
    let actualTotalPayment = 0;

    for (let y = 1; y <= years; y++) {
      let yearPrincipal = 0;
      let yearInterest = 0;

      // Apply prepayment
      if (prepaymentAmount > 0 && y === prepaymentYear) {
        balance = Math.max(0, balance - prepaymentAmount);
      }

      for (let m = 0; m < 12; m++) {
        if (balance <= 0) break;
        const interestPart = balance * r;
        const principalPart = Math.min(emi - interestPart, balance);
        yearInterest += interestPart;
        yearPrincipal += principalPart;
        balance -= principalPart;
        actualTotalPayment += interestPart + principalPart;
      }

      totalInterestPaid += yearInterest;
      totalPrincipalPaid += yearPrincipal;

      yearlyData.push({
        year: y,
        principal: Math.round(yearPrincipal),
        interest: Math.round(yearInterest),
        balance: Math.max(0, Math.round(balance)),
        totalPaid: Math.round(totalInterestPaid + totalPrincipalPaid),
      });

      if (balance <= 0) break;
    }

    return {
      emi: Math.round(emi),
      principalAmount: principal,
      annualRate,
      tenureYears: years,
      tenureMonths: n,
      totalPayment: Math.round(prepaymentAmount > 0 ? actualTotalPayment + prepaymentAmount : totalPayment),
      totalInterest: Math.round(prepaymentAmount > 0 ? totalInterestPaid : totalInterest),
      interestToLoanRatio: parseFloat((totalInterest / principal * 100).toFixed(1)),
      yearlyData,
    };
  },
});

export default emiCalculatorTool;
