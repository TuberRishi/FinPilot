/**
 * FinPilot AI — Insurance Analyzer Tool
 * 
 * Analyzes insurance coverage adequacy:
 * - Life insurance: Human Life Value (HLV) method
 * - Health insurance: Coverage gap analysis
 * - Term insurance premium estimation
 * - Overall insurance score
 */

import { createTool } from '../engine/baseTool.js';

export const insuranceAnalyzerTool = createTool({
  id: 'insurance-analyzer',
  name: 'Insurance Analyzer',
  description: 'Analyzes life and health insurance coverage adequacy. Calculates recommended coverage using the Human Life Value (HLV) method, estimates term insurance premiums, and identifies coverage gaps. Use when the user asks about insurance needs, coverage, or premium estimates.',
  category: 'analysis',

  inputSchema: {
    age: {
      type: 'number',
      required: true,
      min: 18,
      max: 70,
      description: 'Current age of the insured',
    },
    annualIncome: {
      type: 'number',
      required: true,
      min: 0,
      description: 'Annual income in ₹',
    },
    monthlyExpenses: {
      type: 'number',
      required: true,
      min: 0,
      description: 'Monthly household expenses in ₹',
    },
    existingLifeCover: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      description: 'Existing life insurance cover amount in ₹',
    },
    existingHealthCover: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      description: 'Existing health insurance cover amount in ₹',
    },
    dependents: {
      type: 'number',
      required: false,
      default: 1,
      min: 0,
      max: 20,
      description: 'Number of financial dependents',
    },
    outstandingLoans: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      description: 'Total outstanding loan amount in ₹',
    },
    retirementAge: {
      type: 'number',
      required: false,
      default: 60,
      min: 40,
      max: 80,
      description: 'Expected retirement age',
    },
    hasSmokingHabit: {
      type: 'boolean',
      required: false,
      default: false,
      description: 'Whether the person smokes (affects premium)',
    },
    familySize: {
      type: 'number',
      required: false,
      default: 2,
      min: 1,
      max: 10,
      description: 'Family size for health insurance calculation',
    },
  },

  execute(input, log) {
    const raw = input || {};
    const age = Number(raw.age) || 30;
    const annualIncome = Number(raw.annualIncome) || 0;
    const monthlyExpenses = Number(raw.monthlyExpenses) || 0;
    const existingLifeCover = Number(raw.existingLifeCover) || 0;
    const existingHealthCover = Number(raw.existingHealthCover) || 0;
    const dependents = Number(raw.dependents) || 0;
    const outstandingLoans = Number(raw.outstandingLoans) || 0;
    const retirementAge = Number(raw.retirementAge) || 60;
    const hasSmokingHabit = Boolean(raw.hasSmokingHabit);
    const familySize = Number(raw.familySize) || 3;

    const yearsToRetirement = Math.max(0, retirementAge - age);

    // ─── Life Insurance: Human Life Value Method ───
    // HLV = (Annual Income - Personal Expenses) × Remaining Working Years + Outstanding Loans
    const personalExpenseRatio = dependents > 0 ? 0.3 : 0.5; // Assume 30% for self if dependents
    const annualContribution = annualIncome * (1 - personalExpenseRatio);

    // Discounted present value of future income (discount rate 6%)
    const discountRate = 0.06;
    let hlv = 0;
    for (let y = 1; y <= yearsToRetirement; y++) {
      hlv += annualContribution / Math.pow(1 + discountRate, y);
    }
    hlv += outstandingLoans;

    // Simple multiplier method (backup)
    const multiplierCover = annualIncome * Math.max(10, Math.min(20, yearsToRetirement));

    // Recommended cover is the higher of HLV and multiplier
    const recommendedLifeCover = Math.max(Math.round(hlv), Math.round(multiplierCover));
    const lifeCoverGap = Math.max(0, recommendedLifeCover - existingLifeCover);

    // Life cover adequacy
    const lifeCoverRatio = existingLifeCover > 0 ? (existingLifeCover / recommendedLifeCover) * 100 : 0;
    const lifeCoverStatus =
      lifeCoverRatio >= 80 ? 'Adequate' :
      lifeCoverRatio >= 50 ? 'Partial' :
      lifeCoverRatio > 0 ? 'Insufficient' : 'No Cover';

    // ─── Term Insurance Premium Estimation ───
    // Rough estimate based on age and cover amount (per ₹1 Cr, per year)
    const basePremiumPer1Cr =
      age <= 25 ? 5500 :
      age <= 30 ? 7000 :
      age <= 35 ? 9000 :
      age <= 40 ? 13000 :
      age <= 45 ? 20000 :
      age <= 50 ? 30000 : 45000;

    const smokerMultiplier = hasSmokingHabit ? 1.5 : 1.0;
    const coverInCr = lifeCoverGap / 10000000;
    const estimatedAnnualPremium = Math.round(basePremiumPer1Cr * coverInCr * smokerMultiplier);
    const estimatedMonthlyPremium = Math.round(estimatedAnnualPremium / 12);

    // ─── Health Insurance Analysis ───
    // Recommended health cover: 10-15x monthly expenses (min ₹5L)
    const recommendedHealthCover = Math.max(500000,
      Math.round(monthlyExpenses * 12 * familySize * 0.5) // ~50% of annual family expenses
    );
    // Round to nearest lakh
    const roundedHealthCover = Math.ceil(recommendedHealthCover / 100000) * 100000;

    const healthCoverGap = Math.max(0, roundedHealthCover - existingHealthCover);
    const healthCoverRatio = existingHealthCover > 0 ? (existingHealthCover / roundedHealthCover) * 100 : 0;
    const healthCoverStatus =
      healthCoverRatio >= 80 ? 'Adequate' :
      healthCoverRatio >= 50 ? 'Partial' :
      healthCoverRatio > 0 ? 'Insufficient' : 'No Cover';

    // ─── Overall Insurance Score ───
    let insuranceScore = 0;
    insuranceScore += Math.min(50, lifeCoverRatio * 0.5); // Max 50 from life
    insuranceScore += Math.min(50, healthCoverRatio * 0.5); // Max 50 from health
    insuranceScore = Math.round(Math.min(100, insuranceScore));

    const insuranceLabel =
      insuranceScore >= 80 ? 'Well Covered' :
      insuranceScore >= 50 ? 'Partially Covered' :
      insuranceScore > 0 ? 'Under-Insured' : 'Uninsured';

    // ─── Recommendations ───
    const recommendations = [];
    if (lifeCoverGap > 0) {
      recommendations.push({
        priority: 'High',
        text: `Get term life insurance of ₹${(lifeCoverGap / 10000000).toFixed(1)} Cr. Estimated premium: ₹${estimatedMonthlyPremium.toLocaleString('en-IN')}/month.`,
        type: 'life',
      });
    }
    if (healthCoverGap > 0) {
      recommendations.push({
        priority: 'High',
        text: `Increase health insurance to ₹${(roundedHealthCover / 100000).toFixed(0)} Lakh. Current gap: ₹${(healthCoverGap / 100000).toFixed(0)} Lakh.`,
        type: 'health',
      });
    }
    if (existingLifeCover > 0 && existingLifeCover < recommendedLifeCover * 0.5) {
      recommendations.push({
        priority: 'Medium',
        text: 'Your current life cover is less than 50% of recommended. Consider a top-up term plan.',
        type: 'life',
      });
    }
    if (dependents > 0 && existingLifeCover === 0) {
      recommendations.push({
        priority: 'Critical',
        text: 'You have dependents but NO life insurance. This is the highest financial risk for your family.',
        type: 'life',
      });
    }

    return {
      insuranceScore,
      insuranceLabel,

      lifeInsurance: {
        recommendedCover: recommendedLifeCover,
        existingCover: existingLifeCover,
        gap: lifeCoverGap,
        coverRatio: parseFloat(lifeCoverRatio.toFixed(1)),
        status: lifeCoverStatus,
        hlvValue: Math.round(hlv),
        multiplierValue: Math.round(multiplierCover),
        estimatedPremium: {
          annual: estimatedAnnualPremium,
          monthly: estimatedMonthlyPremium,
        },
      },

      healthInsurance: {
        recommendedCover: roundedHealthCover,
        existingCover: existingHealthCover,
        gap: healthCoverGap,
        coverRatio: parseFloat(healthCoverRatio.toFixed(1)),
        status: healthCoverStatus,
      },

      recommendations,
    };
  },
});

export default insuranceAnalyzerTool;
