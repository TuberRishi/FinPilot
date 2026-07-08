/**
 * FinPilot AI — Financial Calculators
 * All formulas are deterministic and documented.
 */

/**
 * SIP Future Value Calculator
 * FV = P × [((1+r)^n - 1) / r] × (1+r)
 * @param {number} monthly - Monthly investment amount (₹)
 * @param {number} years - Duration in years
 * @param {number} annualRate - Expected annual return (%)
 * @returns {object} { futureValue, totalInvested, wealthGained, yearlyData }
 */
export function calculateSIP(monthly, years, annualRate) {
  const r = annualRate / 100 / 12;
  const n = years * 12;
  const totalInvested = monthly * n;

  let futureValue = 0;
  if (r > 0) {
    futureValue = monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
  } else {
    futureValue = totalInvested;
  }

  const wealthGained = futureValue - totalInvested;

  // Generate yearly data for charts
  const yearlyData = [];
  for (let y = 1; y <= years; y++) {
    const months = y * 12;
    const invested = monthly * months;
    let fv = 0;
    if (r > 0) {
      fv = monthly * ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
    } else {
      fv = invested;
    }
    yearlyData.push({
      year: y,
      invested: Math.round(invested),
      value: Math.round(fv),
      gains: Math.round(fv - invested),
    });
  }

  return {
    futureValue: Math.round(futureValue),
    totalInvested: Math.round(totalInvested),
    wealthGained: Math.round(wealthGained),
    yearlyData,
  };
}

/**
 * EMI Calculator
 * EMI = P × r × (1+r)^n / ((1+r)^n - 1)
 * @param {number} principal - Loan amount (₹)
 * @param {number} annualRate - Annual interest rate (%)
 * @param {number} years - Tenure in years
 * @returns {object} { emi, totalPayment, totalInterest, yearlyData }
 */
export function calculateEMI(principal, annualRate, years) {
  const r = annualRate / 100 / 12;
  const n = years * 12;

  let emi = 0;
  if (r > 0) {
    emi = principal * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
  } else {
    emi = principal / n;
  }

  const totalPayment = emi * n;
  const totalInterest = totalPayment - principal;

  // Yearly amortization data
  const yearlyData = [];
  let balance = principal;
  for (let y = 1; y <= years; y++) {
    let yearPrincipal = 0;
    let yearInterest = 0;
    for (let m = 0; m < 12; m++) {
      const interestPart = balance * r;
      const principalPart = emi - interestPart;
      yearInterest += interestPart;
      yearPrincipal += principalPart;
      balance -= principalPart;
    }
    yearlyData.push({
      year: y,
      principal: Math.round(yearPrincipal),
      interest: Math.round(yearInterest),
      balance: Math.max(0, Math.round(balance)),
    });
  }

  return {
    emi: Math.round(emi),
    totalPayment: Math.round(totalPayment),
    totalInterest: Math.round(totalInterest),
    principalAmount: principal,
    yearlyData,
  };
}

/**
 * Compound Interest Calculator
 * A = P × (1 + r/n)^(n×t)
 */
export function calculateCompoundInterest(principal, annualRate, years, compoundsPerYear = 12) {
  const r = annualRate / 100;
  const amount = principal * Math.pow(1 + r / compoundsPerYear, compoundsPerYear * years);
  return {
    amount: Math.round(amount),
    interest: Math.round(amount - principal),
    principal,
  };
}

/**
 * Goal Planner
 * Given a target amount and timeline, calculate the monthly SIP needed.
 * SIP needed = Target / [((1+r)^n - 1) / r × (1+r)]
 */
export function calculateGoalPlan(targetAmount, years, annualRate, currentSavings = 0) {
  const r = annualRate / 100 / 12;
  const n = years * 12;

  // Future value of current savings
  const fvSavings = currentSavings * Math.pow(1 + r, n);
  const remaining = Math.max(0, targetAmount - fvSavings);

  let monthlySIP = 0;
  if (r > 0 && remaining > 0) {
    const sipMultiplier = ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
    monthlySIP = remaining / sipMultiplier;
  } else if (remaining > 0) {
    monthlySIP = remaining / n;
  }

  const feasibility = monthlySIP < targetAmount * 0.05 ? 'Easy' : monthlySIP < targetAmount * 0.1 ? 'Moderate' : 'Challenging';

  // Projection data
  const projectionData = [];
  for (let y = 1; y <= years; y++) {
    const months = y * 12;
    let sipValue = 0;
    if (r > 0) {
      sipValue = monthlySIP * ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
    } else {
      sipValue = monthlySIP * months;
    }
    const savingsValue = currentSavings * Math.pow(1 + r, months);
    projectionData.push({
      year: y,
      projected: Math.round(sipValue + savingsValue),
      target: targetAmount,
    });
  }

  return {
    monthlySIP: Math.round(monthlySIP),
    totalInvestment: Math.round(monthlySIP * n),
    futureValueOfSavings: Math.round(fvSavings),
    gap: Math.round(remaining),
    feasibility,
    projectionData,
  };
}

/**
 * Financial Health Score Calculator
 * Returns a score 0-100 with category breakdowns
 */
export function calculateHealthScore({
  monthlyIncome,
  monthlyExpenses,
  monthlySavings,
  monthlyEMIs,
  emergencyFund,
  hasInsurance,
  monthlyInvestments,
}) {
  const scores = {};

  // Savings ratio (target: 20%+)
  const savingsRatio = (monthlySavings / monthlyIncome) * 100;
  scores.savingsRatio = {
    value: Math.round(savingsRatio),
    score: Math.min(100, savingsRatio * 5),
    label: 'Savings Rate',
    tip: savingsRatio >= 20 ? 'Great! You save 20%+ of income.' : `Try to save at least 20% of income. You're at ${Math.round(savingsRatio)}%.`,
    status: savingsRatio >= 20 ? 'good' : savingsRatio >= 10 ? 'warning' : 'danger',
  };

  // Debt ratio (target: <40%)
  const debtRatio = (monthlyEMIs / monthlyIncome) * 100;
  scores.debtRatio = {
    value: Math.round(debtRatio),
    score: debtRatio <= 20 ? 100 : debtRatio <= 40 ? 70 : debtRatio <= 60 ? 40 : 15,
    label: 'Debt-to-Income',
    tip: debtRatio <= 40 ? 'Your debt is manageable.' : 'Your EMIs are too high. Consider reducing debt.',
    status: debtRatio <= 30 ? 'good' : debtRatio <= 50 ? 'warning' : 'danger',
  };

  // Emergency fund (target: 6 months expenses)
  const emergencyMonths = monthlyExpenses > 0 ? emergencyFund / monthlyExpenses : 0;
  scores.emergencyFund = {
    value: Math.round(emergencyMonths * 10) / 10,
    score: Math.min(100, (emergencyMonths / 6) * 100),
    label: 'Emergency Fund',
    tip: emergencyMonths >= 6 ? 'Excellent! 6+ months covered.' : `Build to ${Math.round(6 * monthlyExpenses - emergencyFund).toLocaleString('en-IN')} more.`,
    status: emergencyMonths >= 6 ? 'good' : emergencyMonths >= 3 ? 'warning' : 'danger',
  };

  // Investment rate (target: 15%+)
  const investRate = (monthlyInvestments / monthlyIncome) * 100;
  scores.investmentRate = {
    value: Math.round(investRate),
    score: Math.min(100, investRate * 6.67),
    label: 'Investment Rate',
    tip: investRate >= 15 ? 'Strong investment habit!' : 'Try investing at least 15% of income.',
    status: investRate >= 15 ? 'good' : investRate >= 8 ? 'warning' : 'danger',
  };

  // Insurance
  scores.insurance = {
    value: hasInsurance ? 'Yes' : 'No',
    score: hasInsurance ? 100 : 20,
    label: 'Insurance Cover',
    tip: hasInsurance ? 'Good, you have insurance.' : 'Get term life and health insurance.',
    status: hasInsurance ? 'good' : 'danger',
  };

  // Overall score (weighted)
  const overall = Math.round(
    scores.savingsRatio.score * 0.25 +
    scores.debtRatio.score * 0.2 +
    scores.emergencyFund.score * 0.25 +
    scores.investmentRate.score * 0.2 +
    scores.insurance.score * 0.1
  );

  const overallStatus = overall >= 75 ? 'good' : overall >= 50 ? 'warning' : 'danger';
  const overallLabel = overall >= 80 ? 'Excellent' : overall >= 65 ? 'Good' : overall >= 45 ? 'Needs Work' : 'At Risk';

  return {
    overall,
    overallStatus,
    overallLabel,
    categories: scores,
  };
}

/**
 * Portfolio Diversification Score
 * Returns concentration metrics and suggestions
 */
export function analyzePortfolio(holdings) {
  const totalValue = holdings.reduce((sum, h) => sum + h.value, 0);

  // Sector allocation
  const sectorMap = {};
  holdings.forEach(h => {
    sectorMap[h.sector] = (sectorMap[h.sector] || 0) + h.value;
  });

  const sectorAllocation = Object.entries(sectorMap).map(([sector, value]) => ({
    sector,
    value,
    percentage: Math.round((value / totalValue) * 100),
  })).sort((a, b) => b.percentage - a.percentage);

  // HHI concentration score (lower is better diversified)
  const hhi = sectorAllocation.reduce((sum, s) => sum + Math.pow(s.percentage, 2), 0);
  const normalizedHHI = Math.round(hhi);

  // Diversification score (100 = perfect, 0 = all in one)
  const maxHHI = 10000; // 100% in one sector
  const minHHI = Math.round(10000 / sectorAllocation.length);
  const diversificationScore = Math.round(((maxHHI - hhi) / (maxHHI - minHHI)) * 100);

  // Asset type allocation
  const typeMap = {};
  holdings.forEach(h => {
    typeMap[h.type] = (typeMap[h.type] || 0) + h.value;
  });
  const typeAllocation = Object.entries(typeMap).map(([type, value]) => ({
    type,
    value,
    percentage: Math.round((value / totalValue) * 100),
  }));

  // Concentration risks
  const risks = [];
  sectorAllocation.forEach(s => {
    if (s.percentage > 40) risks.push(`High concentration in ${s.sector} (${s.percentage}%)`);
    else if (s.percentage > 25) risks.push(`Moderate concentration in ${s.sector} (${s.percentage}%)`);
  });

  const topHolding = holdings.reduce((max, h) => h.value > max.value ? h : max, holdings[0]);
  const topPct = Math.round((topHolding.value / totalValue) * 100);
  if (topPct > 30) {
    risks.push(`Single holding "${topHolding.name}" is ${topPct}% of portfolio`);
  }

  // Suggestions
  const suggestions = [];
  if (diversificationScore < 50) suggestions.push('Consider spreading investments across more sectors.');
  if (!typeMap['Debt'] && !typeMap['Bond']) suggestions.push('Add some debt/bond allocation for stability.');
  if (!typeMap['Gold'] && !typeMap['Commodity']) suggestions.push('Consider adding gold/commodity for diversification.');
  if (sectorAllocation.length < 4) suggestions.push('Increase sector count for better risk distribution.');

  return {
    totalValue,
    diversificationScore: Math.min(100, Math.max(0, diversificationScore)),
    hhi: normalizedHHI,
    sectorAllocation,
    typeAllocation,
    risks,
    suggestions,
    holdings,
  };
}

/**
 * Format Indian currency
 */
export function formatINR(amount) {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)} L`;
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatINRFull(amount) {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function calculateFutureValue(principal, monthlySIP, years, annualRate) {
  const r = annualRate / 100 / 12;
  const n = years * 12;
  const fvPrincipal = principal * Math.pow(1 + r, n);
  const fvSIP = monthlySIP > 0 && r > 0 ? monthlySIP * ((Math.pow(1 + r, n) - 1) / r) * (1 + r) : monthlySIP * n;
  return Math.round(fvPrincipal + fvSIP);
}

export function calculateSIPNeeded(targetAmount, years, annualRate) {
  const r = annualRate / 100 / 12;
  const n = years * 12;
  if (r === 0) return Math.round(targetAmount / n);
  const sipMultiplier = ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
  return Math.round(targetAmount / sipMultiplier);
}
