/**
 * FinPilot AI — Financial Health Engine Tool
 * 
 * Comprehensive financial health scoring system.
 * Evaluates: savings rate, debt ratio, emergency fund, investment rate, insurance.
 * Returns a 0-100 score with category breakdowns and actionable tips.
 */

import { createTool } from '../engine/baseTool.js';

export const healthEngineTool = createTool({
  id: 'health-engine',
  name: 'Financial Health Engine',
  description: 'Evaluates overall financial health by scoring savings rate, debt-to-income ratio, emergency fund adequacy, investment rate, and insurance coverage. Returns a 0-100 score with category-wise breakdown and improvement tips.',
  category: 'analysis',

  inputSchema: {
    monthlyIncome: {
      type: 'number',
      required: true,
      min: 1000,
      max: 100000000,
      description: 'Total monthly income in ₹',
    },
    monthlyExpenses: {
      type: 'number',
      required: true,
      min: 0,
      description: 'Total monthly expenses in ₹',
    },
    monthlySavings: {
      type: 'number',
      required: true,
      min: 0,
      description: 'Monthly savings amount in ₹',
    },
    monthlyEMIs: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      description: 'Total monthly EMI payments in ₹',
    },
    emergencyFund: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      description: 'Current emergency fund balance in ₹',
    },
    hasHealthInsurance: {
      type: 'boolean',
      required: false,
      default: false,
      description: 'Whether the user has health insurance',
    },
    hasLifeInsurance: {
      type: 'boolean',
      required: false,
      default: false,
      description: 'Whether the user has life/term insurance',
    },
    monthlyInvestments: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      description: 'Monthly investment amount (SIP, stocks, etc.) in ₹',
    },
  },

  execute(input) {
    const raw = input || {};
    const monthlyIncome = Number(raw.monthlyIncome) || 0;
    const monthlyExpenses = Number(raw.monthlyExpenses) || 0;
    const monthlySavings = Number(raw.monthlySavings) || 0;
    const monthlyEMIs = Number(raw.monthlyEMIs) || 0;
    const emergencyFund = Number(raw.emergencyFund) || 0;
    const hasHealthInsurance = Boolean(raw.hasHealthInsurance);
    const hasLifeInsurance = Boolean(raw.hasLifeInsurance);
    const monthlyInvestments = Number(raw.monthlyInvestments) || 0;

    const categories = {};

    // 1. Savings Rate (target: ≥ 20%)
    const savingsRatio = monthlyIncome > 0 ? (monthlySavings / monthlyIncome) * 100 : 0;
    categories.savingsRate = {
      label: 'Savings Rate',
      value: `${Math.round(savingsRatio)}%`,
      rawValue: Math.round(savingsRatio),
      score: Math.min(100, savingsRatio * 5),
      status: savingsRatio >= 20 ? 'good' : savingsRatio >= 10 ? 'warning' : 'danger',
      tip: savingsRatio >= 20
        ? `Excellent! You save ${Math.round(savingsRatio)}% of income (target: 20%+).`
        : `Your savings rate is ${Math.round(savingsRatio)}%. Aim for at least 20% of income.`,
      benchmark: '≥ 20%',
    };

    // 2. Debt-to-Income Ratio (target: ≤ 40%)
    const debtRatio = monthlyIncome > 0 ? (monthlyEMIs / monthlyIncome) * 100 : 0;
    categories.debtRatio = {
      label: 'Debt-to-Income',
      value: `${Math.round(debtRatio)}%`,
      rawValue: Math.round(debtRatio),
      score: debtRatio <= 20 ? 100 : debtRatio <= 40 ? 70 : debtRatio <= 60 ? 40 : 15,
      status: debtRatio <= 30 ? 'good' : debtRatio <= 50 ? 'warning' : 'danger',
      tip: debtRatio <= 40
        ? `Your debt ratio of ${Math.round(debtRatio)}% is manageable (safe limit: 40%).`
        : `Your EMIs are ${Math.round(debtRatio)}% of income. This is above the 40% safe limit. Consider debt reduction.`,
      benchmark: '≤ 40%',
    };

    // 3. Emergency Fund (target: ≥ 6 months expenses)
    const emergencyMonths = monthlyExpenses > 0 ? emergencyFund / monthlyExpenses : 0;
    categories.emergencyFund = {
      label: 'Emergency Fund',
      value: `${emergencyMonths.toFixed(1)} months`,
      rawValue: parseFloat(emergencyMonths.toFixed(1)),
      score: Math.min(100, (emergencyMonths / 6) * 100),
      status: emergencyMonths >= 6 ? 'good' : emergencyMonths >= 3 ? 'warning' : 'danger',
      tip: emergencyMonths >= 6
        ? `Strong! Your emergency fund covers ${emergencyMonths.toFixed(1)} months of expenses.`
        : `You need ₹${Math.round((6 * monthlyExpenses) - emergencyFund).toLocaleString('en-IN')} more to reach 6 months of expenses.`,
      benchmark: '≥ 6 months expenses',
    };

    // 4. Investment Rate (target: ≥ 15%)
    const investRate = (monthlyInvestments / monthlyIncome) * 100;
    categories.investmentRate = {
      label: 'Investment Rate',
      value: `${Math.round(investRate)}%`,
      rawValue: Math.round(investRate),
      score: Math.min(100, investRate * 6.67),
      status: investRate >= 15 ? 'good' : investRate >= 8 ? 'warning' : 'danger',
      tip: investRate >= 15
        ? `Great investment habit! ${Math.round(investRate)}% of income goes to investments.`
        : `You invest only ${Math.round(investRate)}% of income. Aim for at least 15%.`,
      benchmark: '≥ 15%',
    };

    // 5. Insurance Coverage
    const insuranceScore = (hasHealthInsurance ? 50 : 0) + (hasLifeInsurance ? 50 : 0);
    const insuranceParts = [];
    if (!hasHealthInsurance) insuranceParts.push('health insurance');
    if (!hasLifeInsurance) insuranceParts.push('term life insurance');

    categories.insurance = {
      label: 'Insurance Cover',
      value: insuranceScore === 100 ? 'Fully Covered' : insuranceScore === 50 ? 'Partial' : 'None',
      rawValue: insuranceScore,
      score: insuranceScore,
      status: insuranceScore === 100 ? 'good' : insuranceScore >= 50 ? 'warning' : 'danger',
      tip: insuranceScore === 100
        ? 'You have both health and life insurance coverage.'
        : `Get ${insuranceParts.join(' and ')} as soon as possible.`,
      benchmark: 'Health + Life insurance',
    };

    // Overall Score (weighted)
    const overall = Math.round(
      categories.savingsRate.score * 0.25 +
      categories.debtRatio.score * 0.2 +
      categories.emergencyFund.score * 0.25 +
      categories.investmentRate.score * 0.2 +
      categories.insurance.score * 0.1
    );

    const overallStatus = overall >= 75 ? 'good' : overall >= 50 ? 'warning' : 'danger';
    const overallLabel =
      overall >= 80 ? 'Excellent' :
      overall >= 65 ? 'Good' :
      overall >= 45 ? 'Needs Improvement' : 'At Risk';

    // Prioritized improvement actions
    const improvements = Object.values(categories)
      .filter(c => c.status !== 'good')
      .sort((a, b) => a.score - b.score)
      .map(c => ({
        category: c.label,
        currentScore: Math.round(c.score),
        action: c.tip,
        priority: c.status === 'danger' ? 'High' : 'Medium',
      }));

    return {
      overall,
      overallStatus,
      overallLabel,
      categories,
      improvements,
      monthlySnapshot: {
        income: monthlyIncome,
        expenses: monthlyExpenses,
        savings: monthlySavings,
        investments: monthlyInvestments,
        emis: monthlyEMIs,
        surplus: monthlyIncome - monthlyExpenses - monthlyEMIs,
      },
    };
  },
});

export default healthEngineTool;
