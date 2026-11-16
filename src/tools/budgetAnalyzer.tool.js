/**
 * FinPilot AI — Budget Analyzer Tool
 * 
 * Analyzes spending patterns using the 50/30/20 rule:
 * - 50% Needs (rent, food, utilities, insurance, EMIs)
 * - 30% Wants (entertainment, dining, shopping, travel)
 * - 20% Savings & Investments
 * 
 * Returns category scores, optimization suggestions, and savings potential.
 */

import { createTool } from '../engine/baseTool.js';

// ─── Expense Categories ───
const CATEGORY_TYPES = {
  // Needs
  rent: 'needs',
  groceries: 'needs',
  utilities: 'needs',
  transport: 'needs',
  insurance: 'needs',
  healthcare: 'needs',
  education: 'needs',
  emi: 'needs',
  // Wants
  dining: 'wants',
  entertainment: 'wants',
  shopping: 'wants',
  travel: 'wants',
  subscriptions: 'wants',
  personalCare: 'wants',
  gifts: 'wants',
  // Savings
  investments: 'savings',
  sip: 'savings',
  ppf: 'savings',
  fd: 'savings',
  savings: 'savings',
};

export const budgetAnalyzerTool = createTool({
  id: 'budget-analyzer',
  name: 'Budget Analyzer',
  description: 'Analyzes monthly budget using the 50/30/20 rule (Needs/Wants/Savings). Identifies overspending categories, calculates savings potential, and provides optimization suggestions. Use when the user wants to understand their spending patterns.',
  category: 'analysis',

  inputSchema: {
    monthlyIncome: {
      type: 'number',
      required: true,
      min: 1000,
      max: 100000000,
      description: 'Total monthly income in ₹',
    },
    expenses: {
      type: 'array',
      required: true,
      description: 'Array of expenses: [{ category: string, amount: number, label?: string }]. Categories: rent, groceries, utilities, transport, insurance, healthcare, education, emi, dining, entertainment, shopping, travel, subscriptions, personalCare, gifts, investments, sip, ppf, fd, savings',
    },
  },

  execute(input, log) {
    const raw = input || {};
    const expenses = Array.isArray(raw.expenses) ? raw.expenses : [];

    if (expenses.length === 0) {
      throw new Error('Expenses array must contain at least one entry.');
    }

    // Categorize expenses into needs/wants/savings
    const buckets = { needs: 0, wants: 0, savings: 0, uncategorized: 0 };
    const categoryBreakdown = {};
    let totalExpenses = 0;

    for (const exp of expenses) {
      const amt = Number(exp?.amount);
      if (!exp?.category || isNaN(amt) || amt <= 0) {
        log.warn(`Skipping invalid expense entry: ${JSON.stringify(exp)}`);
        continue;
      }
      const type = CATEGORY_TYPES[exp.category] || 'uncategorized';
      buckets[type] += amt;
      totalExpenses += amt;

      if (!categoryBreakdown[exp.category]) {
        categoryBreakdown[exp.category] = {
          category: exp.category,
          label: exp.label || exp.category,
          type,
          amount: 0,
        };
      }
      categoryBreakdown[exp.category].amount += amt;
    }

    const income = Math.max(1, Number(raw.monthlyIncome) || totalExpenses || 50000);

    // Calculate percentages
    const needsPercent = (buckets.needs / income) * 100;
    const wantsPercent = (buckets.wants / income) * 100;
    const savingsPercent = (buckets.savings / income) * 100;
    const unallocated = income - totalExpenses;
    const unallocatedPercent = (unallocated / income) * 100;

    // 50/30/20 scoring
    const scoring = {
      needs: {
        label: 'Needs',
        amount: Math.round(buckets.needs),
        percentage: parseFloat(needsPercent.toFixed(1)),
        target: 50,
        status: needsPercent <= 50 ? 'good' : needsPercent <= 60 ? 'warning' : 'danger',
        deviation: parseFloat((needsPercent - 50).toFixed(1)),
      },
      wants: {
        label: 'Wants',
        amount: Math.round(buckets.wants),
        percentage: parseFloat(wantsPercent.toFixed(1)),
        target: 30,
        status: wantsPercent <= 30 ? 'good' : wantsPercent <= 40 ? 'warning' : 'danger',
        deviation: parseFloat((wantsPercent - 30).toFixed(1)),
      },
      savings: {
        label: 'Savings & Investments',
        amount: Math.round(buckets.savings),
        percentage: parseFloat(savingsPercent.toFixed(1)),
        target: 20,
        status: savingsPercent >= 20 ? 'good' : savingsPercent >= 10 ? 'warning' : 'danger',
        deviation: parseFloat((savingsPercent - 20).toFixed(1)),
      },
    };

    // Overall budget health score (0-100)
    let budgetScore = 100;
    if (needsPercent > 50) budgetScore -= Math.min(30, (needsPercent - 50) * 2);
    if (wantsPercent > 30) budgetScore -= Math.min(30, (wantsPercent - 30) * 2);
    if (savingsPercent < 20) budgetScore -= Math.min(30, (20 - savingsPercent) * 2);
    if (totalExpenses > monthlyIncome) budgetScore -= 20;
    budgetScore = Math.max(0, Math.round(budgetScore));

    const budgetLabel =
      budgetScore >= 80 ? 'Excellent' :
      budgetScore >= 60 ? 'Good' :
      budgetScore >= 40 ? 'Needs Work' : 'Critical';

    // Optimization suggestions
    const suggestions = [];
    if (needsPercent > 55) {
      suggestions.push({
        priority: 'High',
        text: `Needs spending is ${Math.round(needsPercent)}% of income (target: 50%). Look for savings in rent, transport, or utilities.`,
        potentialSaving: Math.round(buckets.needs - (monthlyIncome * 0.5)),
      });
    }
    if (wantsPercent > 35) {
      suggestions.push({
        priority: 'Medium',
        text: `Wants spending is ${Math.round(wantsPercent)}% (target: 30%). Review subscriptions, dining out, and shopping.`,
        potentialSaving: Math.round(buckets.wants - (monthlyIncome * 0.3)),
      });
    }
    if (savingsPercent < 15) {
      suggestions.push({
        priority: 'High',
        text: `Savings are only ${Math.round(savingsPercent)}% (target: 20%). Automate a SIP on salary day to enforce saving.`,
        potentialSaving: Math.round((monthlyIncome * 0.2) - buckets.savings),
      });
    }
    if (unallocated < 0) {
      suggestions.push({
        priority: 'Critical',
        text: `You are spending ₹${Math.abs(Math.round(unallocated)).toLocaleString('en-IN')} more than your income. This is unsustainable.`,
        potentialSaving: Math.abs(Math.round(unallocated)),
      });
    }

    // Top spending categories
    const topCategories = Object.values(categoryBreakdown)
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5)
      .map(c => ({
        ...c,
        amount: Math.round(c.amount),
        percentage: parseFloat(((c.amount / monthlyIncome) * 100).toFixed(1)),
      }));

    return {
      monthlyIncome,
      totalExpenses: Math.round(totalExpenses),
      unallocated: Math.round(unallocated),
      budgetScore,
      budgetLabel,
      scoring,
      topCategories,
      categoryBreakdown: Object.values(categoryBreakdown).map(c => ({
        ...c,
        amount: Math.round(c.amount),
        percentage: parseFloat(((c.amount / monthlyIncome) * 100).toFixed(1)),
      })),
      suggestions,
    };
  },
});

export default budgetAnalyzerTool;
