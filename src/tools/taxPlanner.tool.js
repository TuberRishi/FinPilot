/**
 * FinPilot AI — Tax Planner Tool
 * 
 * Indian Income Tax Calculator for FY 2025-26 (AY 2026-27).
 * Compares Old Regime vs New Regime and recommends the better option.
 * 
 * Handles:
 * - Tax slabs (both regimes)
 * - Section 80C, 80D, 80CCD, HRA, standard deduction
 * - Surcharge and cess
 * - Tax-saving investment recommendations
 */

import { createTool } from '../engine/baseTool.js';

// ─── Tax Slabs FY 2024-25 & FY 2025-26 (Statutory Finance Act 2024) ───

export const NEW_REGIME_SLABS = [
  { min: 0,        max: 300000,   rate: 0 },
  { min: 300000,   max: 700000,   rate: 5 },
  { min: 700000,   max: 1000000,  rate: 10 },
  { min: 1000000,  max: 1200000,  rate: 15 },
  { min: 1200000,  max: 1500000,  rate: 20 },
  { min: 1500000,  max: Infinity, rate: 30 },
];

export const OLD_REGIME_SLABS = [
  { min: 0,        max: 250000,   rate: 0 },
  { min: 250000,   max: 500000,   rate: 5 },
  { min: 500000,   max: 1000000,  rate: 20 },
  { min: 1000000,  max: Infinity, rate: 30 },
];

function calculateSlabTax(income, slabs) {
  let tax = 0;
  const breakdown = [];

  for (const slab of slabs) {
    if (income <= slab.min) break;
    const taxable = Math.min(income, slab.max) - slab.min;
    const slabTax = taxable * (slab.rate / 100);
    tax += slabTax;
    if (taxable > 0) {
      breakdown.push({
        range: `₹${slab.min.toLocaleString('en-IN')} - ${slab.max === Infinity ? 'Above' : '₹' + slab.max.toLocaleString('en-IN')}`,
        rate: `${slab.rate}%`,
        taxableAmount: Math.round(taxable),
        tax: Math.round(slabTax),
      });
    }
  }

  return { tax: Math.round(tax), breakdown };
}

function calculateSurcharge(tax, income) {
  if (income <= 5000000) return 0;
  if (income <= 10000000) return tax * 0.10;
  if (income <= 20000000) return tax * 0.15;
  if (income <= 50000000) return tax * 0.25;
  return tax * 0.37;
}

export const taxPlannerTool = createTool({
  id: 'tax-planner',
  name: 'Tax Planner',
  description: 'Compares Old vs New tax regime for Indian income tax (FY 2025-26). Calculates tax liability under both regimes considering deductions (80C, 80D, HRA, NPS). Recommends the better regime and tax-saving investments.',
  category: 'calculation',

  inputSchema: {
    annualIncome: {
      type: 'number',
      required: true,
      min: 0,
      max: 1000000000,
      description: 'Total annual gross income in ₹ (salary + other income)',
    },
    section80C: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      max: 150000,
      description: 'Total 80C deductions (PPF, ELSS, LIC, etc.) in ₹. Max ₹1.5 lakh.',
    },
    section80D: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      max: 100000,
      description: 'Health insurance premium (80D) in ₹. Max ₹25,000 self + ₹50,000 parents.',
    },
    section80CCD: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      max: 50000,
      description: 'NPS additional deduction under 80CCD(1B) in ₹. Max ₹50,000.',
    },
    hra: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      description: 'HRA exemption amount in ₹ (only for Old Regime)',
    },
    homeLoanInterest: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      max: 200000,
      description: 'Home loan interest deduction (Section 24) in ₹. Max ₹2 lakh.',
    },
    otherDeductions: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      description: 'Any other deductions (80G, 80E, etc.) in ₹',
    },
    age: {
      type: 'number',
      required: false,
      default: 30,
      min: 18,
      max: 100,
      description: 'Taxpayer age (affects exemption limits for senior citizens)',
    },
  },

  execute(input) {
    const raw = input || {};
    const annualIncome = Number(raw.annualIncome) || 0;
    const section80C = Number(raw.section80C) || 0;
    const section80D = Number(raw.section80D) || 0;
    const section80CCD = Number(raw.section80CCD) || 0;
    const hra = Number(raw.hra) || 0;
    const homeLoanInterest = Number(raw.homeLoanInterest) || 0;
    const otherDeductions = Number(raw.otherDeductions) || 0;
    const age = Number(raw.age) || 30;

    // ─── Old Regime Calculation ───
    const oldStandardDeduction = 50000;
    const oldTotalDeductions = oldStandardDeduction + section80C + section80D + section80CCD + hra + homeLoanInterest + otherDeductions;
    const oldTaxableIncome = Math.max(0, annualIncome - oldTotalDeductions);
    const oldTaxResult = calculateSlabTax(oldTaxableIncome, OLD_REGIME_SLABS);

    // Rebate u/s 87A for old regime (income ≤ 5L)
    let oldRebate = 0;
    if (oldTaxableIncome <= 500000) {
      oldRebate = Math.min(oldTaxResult.tax, 12500);
    }

    const oldTaxAfterRebate = oldTaxResult.tax - oldRebate;
    const oldSurcharge = calculateSurcharge(oldTaxAfterRebate, oldTaxableIncome);
    const oldCess = (oldTaxAfterRebate + oldSurcharge) * 0.04;
    const oldTotalTax = Math.round(oldTaxAfterRebate + oldSurcharge + oldCess);

    // ─── New Regime Calculation (Statutory Finance Act 2024 Section 115BAC) ───
    const newStandardDeduction = 75000;
    const newTaxableIncome = Math.max(0, annualIncome - newStandardDeduction);
    const newTaxResult = calculateSlabTax(newTaxableIncome, NEW_REGIME_SLABS);

    // Rebate u/s 87A for New Regime under Finance Act 2024:
    // Taxable income up to ₹7,00,000 gets 100% tax rebate (max ₹25,000, zero tax)
    let newRebate = 0;
    if (newTaxableIncome <= 700000) {
      newRebate = Math.min(newTaxResult.tax, 25000);
    } else if (newTaxableIncome > 700000 && newTaxableIncome <= 727777) {
      // Marginal relief u/s 87A: tax payable cannot exceed income above ₹7,00,000
      const excessIncome = newTaxableIncome - 700000;
      if (newTaxResult.tax > excessIncome) {
        newRebate = newTaxResult.tax - excessIncome;
      }
    }

    const newTaxAfterRebate = Math.max(0, newTaxResult.tax - newRebate);
    const newSurcharge = calculateSurcharge(newTaxAfterRebate, newTaxableIncome);
    const newCess = (newTaxAfterRebate + newSurcharge) * 0.04;
    const newTotalTax = Math.round(newTaxAfterRebate + newSurcharge + newCess);

    // ─── Break-Even Deductions Calculation ───
    // Approximate Old Regime deductions needed to beat New Regime
    let breakEvenDeductions = 0;
    if (newTotalTax === 0) {
      // Old regime needs taxable <= 5L
      breakEvenDeductions = Math.max(0, annualIncome - 500000);
    } else {
      // Numerical approximation of break-even deductions
      let low = 0;
      let high = annualIncome;
      for (let i = 0; i < 20; i++) {
        const mid = (low + high) / 2;
        const testTaxable = Math.max(0, annualIncome - mid);
        const testTaxRes = calculateSlabTax(testTaxable, OLD_REGIME_SLABS);
        const testRebate = testTaxable <= 500000 ? Math.min(testTaxRes.tax, 12500) : 0;
        const testTotal = Math.round((testTaxRes.tax - testRebate) * 1.04);
        if (testTotal <= newTotalTax) {
          high = mid;
        } else {
          low = mid;
        }
      }
      breakEvenDeductions = Math.round(high);
    }

    // ─── Comparison ───
    const savings = oldTotalTax - newTotalTax;
    const recommendedRegime = savings > 0 ? 'New Regime' : savings < 0 ? 'Old Regime' : 'Either (same tax)';

    // ─── Tax-saving suggestions ───
    const suggestions = [];
    const unused80C = Math.max(0, 150000 - section80C);
    if (unused80C > 0 && recommendedRegime === 'Old Regime') {
      suggestions.push({
        section: '80C',
        text: `You can save up to ₹${unused80C.toLocaleString('en-IN')} more under Section 80C (PPF, ELSS, NPS).`,
        potentialSaving: Math.round(unused80C * 0.3), // At highest slab
        priority: 'High',
      });
    }
    if (section80D === 0) {
      suggestions.push({
        section: '80D',
        text: 'Get health insurance to claim up to ₹25,000 deduction (₹50,000 for senior citizen parents).',
        potentialSaving: Math.round(25000 * 0.3),
        priority: 'High',
      });
    }
    if (section80CCD === 0 && recommendedRegime === 'Old Regime') {
      suggestions.push({
        section: '80CCD(1B)',
        text: 'Invest ₹50,000 in NPS for additional deduction over 80C limit.',
        potentialSaving: Math.round(50000 * 0.3),
        priority: 'Medium',
      });
    }

    const effectiveTaxRate = annualIncome > 0
      ? parseFloat((Math.min(oldTotalTax, newTotalTax) / annualIncome * 100).toFixed(1))
      : 0;

    return {
      annualIncome,
      recommendedRegime,
      savingsWithRecommended: Math.abs(savings),
      effectiveTaxRate,

      oldRegime: {
        taxableIncome: oldTaxableIncome,
        totalDeductions: oldTotalDeductions,
        slabTax: oldTaxResult.tax,
        rebate: oldRebate,
        surcharge: Math.round(oldSurcharge),
        cess: Math.round(oldCess),
        totalTax: oldTotalTax,
        breakdown: oldTaxResult.breakdown,
        deductions: {
          standardDeduction: oldStandardDeduction,
          section80C,
          section80D,
          section80CCD,
          hra,
          homeLoanInterest,
          otherDeductions,
        },
      },

      newRegime: {
        taxableIncome: newTaxableIncome,
        standardDeduction: newStandardDeduction,
        slabTax: newTaxResult.tax,
        rebate: newRebate,
        surcharge: Math.round(newSurcharge),
        cess: Math.round(newCess),
        totalTax: newTotalTax,
        breakdown: newTaxResult.breakdown,
      },

      breakEvenDeductions,
      statutoryReference: 'Statutory Finance Act 2024 (Section 115BAC)',
      suggestions,
    };
  },
});

export default taxPlannerTool;
