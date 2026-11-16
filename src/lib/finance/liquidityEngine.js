/**
 * FinPilot AI — Deep Liquidity & Cash Flow Engine
 * 
 * Cohesive financial intelligence module combining:
 * 1. 50/30/20 Budget Optimization (Needs, Wants, Savings).
 * 2. Multi-Month Cash Flow Projections (Surplus/Deficit trajectory).
 * 3. Emergency Runway & Liquidity Shock Horizon Testing (0-income survival).
 */

export const CATEGORY_TYPES = {
  // Needs (50% target)
  rent: 'needs',
  groceries: 'needs',
  utilities: 'needs',
  transport: 'needs',
  insurance: 'needs',
  healthcare: 'needs',
  education: 'needs',
  emi: 'needs',

  // Wants (30% target)
  dining: 'wants',
  entertainment: 'wants',
  shopping: 'wants',
  travel: 'wants',
  subscriptions: 'wants',
  personalCare: 'wants',
  gifts: 'wants',

  // Savings (20% target)
  investments: 'savings',
  sip: 'savings',
  ppf: 'savings',
  fd: 'savings',
  savings: 'savings',
};

/**
 * Analyze budget allocations according to the 50/30/20 framework
 * @param {object} params
 * @param {number} params.monthlyIncome
 * @param {Array<{ category: string, amount: number, label?: string }>} params.expenses
 * @returns {object}
 */
export function analyze503020Budget({ monthlyIncome = 0, expenses = [] }) {
  const safeExpenses = Array.isArray(expenses) ? expenses : [];
  if (safeExpenses.length === 0) {
    throw new Error('Expenses array must contain at least one entry.');
  }

  const buckets = { needs: 0, wants: 0, savings: 0, uncategorized: 0 };
  const categoryBreakdown = {};
  let totalExpenses = 0;

  for (const exp of safeExpenses) {
    const amt = Number(exp?.amount);
    if (!exp?.category || isNaN(amt) || amt <= 0) {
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

  const income = Math.max(1, Number(monthlyIncome) || totalExpenses || 50000);

  const needsPercent = (buckets.needs / income) * 100;
  const wantsPercent = (buckets.wants / income) * 100;
  const savingsPercent = (buckets.savings / income) * 100;
  const unallocated = income - totalExpenses;
  const unallocatedPercent = (unallocated / income) * 100;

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

  let budgetScore = 100;
  if (needsPercent > 50) budgetScore -= Math.min(30, (needsPercent - 50) * 2);
  if (wantsPercent > 30) budgetScore -= Math.min(30, (wantsPercent - 30) * 2);
  if (savingsPercent < 20) budgetScore -= Math.min(30, (20 - savingsPercent) * 2);
  if (totalExpenses > income) budgetScore -= 20;
  budgetScore = Math.max(0, Math.round(budgetScore));

  const recommendations = [];
  if (needsPercent > 50) {
    recommendations.push({
      type: 'reduce_needs',
      priority: 'High',
      message: `Needs consume ${needsPercent.toFixed(1)}% of income (target: ≤50%). Look for cheaper rent or refinance high-interest EMIs.`,
    });
  }
  if (wantsPercent > 30) {
    recommendations.push({
      type: 'reduce_wants',
      priority: 'Medium',
      message: `Discretionary wants consume ${wantsPercent.toFixed(1)}% of income (target: ≤30%). Audit dining and recurring subscriptions.`,
    });
  }
  if (savingsPercent < 20) {
    recommendations.push({
      type: 'increase_savings',
      priority: 'High',
      message: `Savings rate is ${savingsPercent.toFixed(1)}% (target: ≥20%). Automate an SIP on salary credit day.`,
    });
  }

  return {
    monthlyIncome: income,
    totalExpenses: Math.round(totalExpenses),
    unallocated: Math.round(unallocated),
    unallocatedPercent: parseFloat(unallocatedPercent.toFixed(1)),
    budgetScore,
    scoring,
    categoryBreakdown: Object.values(categoryBreakdown),
    recommendations,
  };
}

/**
 * Multi-month cash-flow projection and runway analysis
 * @param {object} params
 * @returns {object}
 */
export function projectCashFlowRunway({
  monthlyIncome = 0,
  additionalIncome = 0,
  fixedExpenses = 0,
  variableExpenses = 0,
  monthlyInvestments = 0,
  liquidReserves = 0,
  projectionMonths = 12,
  expectedIncomeGrowth = 8,
  expectedExpenseGrowth = 6,
  irregularExpenses = [],
}) {
  const totalIncome = Number(monthlyIncome) + Number(additionalIncome);
  const totalExpenses = Number(fixedExpenses) + Number(variableExpenses) + Number(monthlyInvestments);
  const monthlySurplus = totalIncome - totalExpenses;
  const numMonths = Math.max(1, Number(projectionMonths) || 12);

  const monthlyIncomeGrowth = Math.pow(1 + expectedIncomeGrowth / 100, 1 / 12);
  const monthlyExpenseGrowth = Math.pow(1 + expectedExpenseGrowth / 100, 1 / 12);

  const projection = [];
  let cumulativeSurplus = 0;
  let deficitMonths = 0;
  let minSurplusMonth = { month: 1, surplus: Infinity };
  let maxSurplusMonth = { month: 1, surplus: -Infinity };

  for (let m = 1; m <= numMonths; m++) {
    const growthFactor = m - 1;
    const projIncome = Math.round(totalIncome * Math.pow(monthlyIncomeGrowth, growthFactor));
    const projFixedExp = Math.round(fixedExpenses * Math.pow(monthlyExpenseGrowth, growthFactor));
    const projVarExp = Math.round(variableExpenses * Math.pow(monthlyExpenseGrowth, growthFactor));
    const projInvestments = monthlyInvestments;

    let irregularAmount = 0;
    let irregularLabel = '';
    if (Array.isArray(irregularExpenses)) {
      for (const ie of irregularExpenses) {
        if (ie?.month === m) {
          irregularAmount += Number(ie.amount) || 0;
          irregularLabel = ie.label || 'Irregular';
        }
      }
    }

    const totalOutflow = projFixedExp + projVarExp + projInvestments + irregularAmount;
    const surplus = projIncome - totalOutflow;
    cumulativeSurplus += surplus;

    if (surplus < 0) deficitMonths++;
    if (surplus < minSurplusMonth.surplus) minSurplusMonth = { month: m, surplus };
    if (surplus > maxSurplusMonth.surplus) maxSurplusMonth = { month: m, surplus };

    projection.push({
      month: m,
      income: projIncome,
      fixedExpenses: projFixedExp,
      variableExpenses: projVarExp,
      investments: projInvestments,
      irregularExpenses: irregularAmount,
      irregularLabel: irregularLabel || undefined,
      totalOutflow,
      surplus: Math.round(surplus),
      cumulativeSurplus: Math.round(cumulativeSurplus),
    });
  }

  // Monthly burn rate (living expenses needed to survive)
  const monthlyBurn = Number(fixedExpenses) + Number(variableExpenses);
  const cashRunwayMonths = monthlyBurn > 0 ? parseFloat((Number(liquidReserves) / monthlyBurn).toFixed(1)) : 999;

  let sustainabilityScore = 100;
  if (monthlySurplus < 0) sustainabilityScore -= 40;
  else if (monthlySurplus < totalIncome * 0.1) sustainabilityScore -= 20;
  if (deficitMonths > 0) sustainabilityScore -= deficitMonths * 5;
  if (cumulativeSurplus < 0) sustainabilityScore -= 20;
  if (expectedExpenseGrowth > expectedIncomeGrowth) sustainabilityScore -= 10;
  sustainabilityScore = Math.max(0, Math.min(100, Math.round(sustainabilityScore)));

  const sustainability =
    sustainabilityScore >= 75 ? 'Strong' :
    sustainabilityScore >= 50 ? 'Moderate' :
    sustainabilityScore >= 25 ? 'At Risk' : 'Critical';

  return {
    totalIncome: Math.round(totalIncome),
    totalExpenses: Math.round(totalExpenses),
    monthlySurplus: Math.round(monthlySurplus),
    annualizedSurplus: Math.round(monthlySurplus * 12),
    savingsRate: totalIncome > 0 ? parseFloat(((monthlySurplus / totalIncome) * 100).toFixed(1)) : 0,
    sustainabilityScore,
    sustainability,
    deficitMonths,
    cashRunwayMonths,
    projection,
  };
}
