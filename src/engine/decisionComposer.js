/**
 * FinPilot AI — Decision Composer
 * 
 * Takes the raw data output from one or more executed tools and composes
 * it into a standardized Report object that the React UI (Decision Canvas) expects.
 */

// Format numbers as Indian Rupees
function formatINR(value) {
  if (value === undefined || value === null) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function composeDecisionReport(intent, results, context) {
  switch (intent) {
    case 'TAX_PLANNING':
      return buildTaxReport(results['tax-planner']);
    case 'RETIREMENT':
      return buildRetirementReport(results['retirement-planner'], results['market-intelligence']);
    case 'SIP_CALCULATOR':
      return buildSIPReport(results['sip-planner']);
    case 'EMI_CALCULATOR':
      return buildEMIReport(results['emi-calculator']);
    case 'GOAL_PLANNING':
      return buildGoalReport(results['goal-planner']);
    case 'PORTFOLIO_ANALYSIS':
      return buildPortfolioReport(results['portfolio-analyzer']);
    case 'HEALTH_CHECK':
      return buildHealthReport(results['health-engine']);
    case 'BUDGETING':
      return buildBudgetReport(results['budget-analyzer']);
    case 'CASH_FLOW':
      return buildCashFlowReport(results['cash-flow-analyzer']);
    case 'INSURANCE':
      return buildInsuranceReport(results['insurance-analyzer']);
    default:
      return buildFallbackReport();
  }
}

function buildTaxReport(data) {
  return {
    type: 'tax',
    title: 'Tax Planning & Optimization',
    summary: `Based on your income of ${formatINR(data.annualIncome)}, the **${data.recommendedRegime}** is better for you. You save ${formatINR(data.savingsWithRecommended)} in taxes compared to the other regime.`,
    situation: {
      label: 'Tax Snapshot',
      items: [
        { label: 'Gross Income', value: formatINR(data.annualIncome) },
        { label: 'Old Regime Tax', value: formatINR(data.oldRegime.totalTax) },
        { label: 'New Regime Tax', value: formatINR(data.newRegime.totalTax) },
      ],
    },
    calculations: [
      { label: 'Effective Tax Rate', value: `${data.effectiveTaxRate}%` },
      { label: 'Total Deductions (Old)', value: formatINR(data.oldRegime.totalDeductions) },
    ],
    recommendations: data.suggestions.map(s => ({
      text: s.text,
      why: [`Potential Saving: ${formatINR(s.potentialSaving)}`],
      priority: s.priority,
    })),
    rawResult: data,
  };
}

function buildRetirementReport(retData, marketData) {
  return {
    type: 'retirement',
    title: 'Retirement & FIRE Blueprint',
    summary: `To retire at age ${retData.retirementAge}, you need a corpus of **${formatINR(retData.requiredCorpus)}**. You are currently **${retData.feasibility}**.`,
    situation: {
      label: 'Retirement Profile',
      items: [
        { label: 'Years to Retire', value: `${retData.yearsToRetirement} years` },
        { label: 'Current Savings', value: formatINR(retData.currentPosition.currentSavings) },
        { label: 'FIRE Number', value: formatINR(retData.fireNumber) },
      ],
    },
    calculations: [
      { label: 'Corpus Required', value: formatINR(retData.requiredCorpus), highlight: true },
      { label: 'Corpus Shortfall', value: formatINR(retData.gap.corpusGap) },
      { label: 'Total SIP Needed', value: `${formatINR(retData.gap.totalSIPNeeded)}/mo` },
    ],
    chartData: retData.projection,
    recommendations: retData.gap.corpusGap > 0 ? [
      { text: `Increase your SIP by ${formatINR(retData.gap.additionalSIPNeeded)}/mo to close the gap.`, why: ['Required to hit target corpus'] }
    ] : [
      { text: 'Maintain your current SIP discipline.', why: ['You are on track'] }
    ],
    assumptions: Object.values(retData.assumptions),
  };
}

function buildSIPReport(data) {
  return {
    type: 'simulation',
    title: 'Investment Growth Simulation',
    summary: `A monthly investment of ${formatINR(data.monthlyAmount)} over ${data.years} years grows to **${formatINR(data.futureValue)}**. You invest ${formatINR(data.totalInvested)}, earning ${formatINR(data.wealthGained)} in returns.`,
    situation: {
      label: 'Investment Profile',
      items: [
        { label: 'Monthly SIP', value: formatINR(data.monthlyAmount) },
        { label: 'Duration', value: `${data.years} years` },
        { label: 'Expected Return', value: `${data.annualReturn}% p.a.` },
      ],
    },
    calculations: [
      { label: 'Future Value', value: formatINR(data.futureValue), highlight: true },
      { label: 'Total Invested', value: formatINR(data.totalInvested) },
      { label: 'Wealth Gained', value: formatINR(data.wealthGained) },
      { label: 'Wealth Multiplier', value: `${data.effectiveMultiplier}x` },
    ],
    chartData: data.yearlyData,
    recommendations: data.stepUpPercent === 0 ? [
      { text: 'Consider a 10% annual Step-up SIP.', why: ['Aligns with salary growth', 'Dramatically increases final corpus'] }
    ] : [],
  };
}

function buildEMIReport(data) {
  return {
    type: 'affordability',
    title: 'Loan Amortization Analysis',
    summary: `For a loan of ${formatINR(data.principalAmount)}, your EMI is **${formatINR(data.emi)}/mo**. Over ${data.tenureYears} years, you will pay ${formatINR(data.totalInterest)} in interest.`,
    situation: {
      label: 'Loan Details',
      items: [
        { label: 'Principal', value: formatINR(data.principalAmount) },
        { label: 'Interest Rate', value: `${data.annualRate}% p.a.` },
        { label: 'Tenure', value: `${data.tenureYears} years` },
      ],
    },
    calculations: [
      { label: 'Monthly EMI', value: formatINR(data.emi), highlight: true },
      { label: 'Total Interest', value: formatINR(data.totalInterest) },
      { label: 'Total Payment', value: formatINR(data.totalPayment) },
    ],
    chartData: data.yearlyData,
    recommendations: [
      { text: 'Make one extra EMI payment every year.', why: ['Reduces tenure significantly', 'Saves massive interest costs'] }
    ],
  };
}

function buildGoalReport(data) {
  return {
    type: 'planning',
    title: 'Goal Affordability Plan',
    summary: `To reach your inflation-adjusted target of ${formatINR(data.inflationAdjustedTarget)} in ${data.years} years, you need a SIP of **${formatINR(data.monthlySIP)}/mo**. Feasibility: **${data.feasibility}**.`,
    situation: {
      label: 'Goal Parameters',
      items: [
        { label: 'Target (Today\'s Value)', value: formatINR(data.targetAmount) },
        { label: 'Target (Inflated)', value: formatINR(data.inflationAdjustedTarget) },
        { label: 'Timeline', value: `${data.years} years` },
      ],
    },
    calculations: [
      { label: 'Required SIP', value: formatINR(data.monthlySIP), highlight: true },
      { label: 'Current Savings Growth', value: formatINR(data.futureValueOfSavings) },
      { label: 'Total Investment', value: formatINR(data.totalInvestment) },
    ],
    chartData: data.projectionData,
    recommendations: [],
  };
}

function buildPortfolioReport(data) {
  return {
    type: 'portfolio',
    title: 'Portfolio Diversification Analysis',
    summary: `Your portfolio of ${formatINR(data.totalValue)} has a diversification score of **${data.diversificationScore}/100**.`,
    situation: {
      label: 'Portfolio Snapshot',
      items: [
        { label: 'Total Value', value: formatINR(data.totalValue) },
        { label: 'Top Holding', value: `${data.topHolding.name} (${data.topHolding.percentage}%)` },
      ],
    },
    calculations: [
      { label: 'Diversification Score', value: `${data.diversificationScore}/100`, highlight: true },
      { label: 'Concentration (HHI)', value: data.hhi.toString() },
    ],
    recommendations: data.suggestions.map(s => ({
      text: s.text,
      why: [],
      priority: s.priority,
    })),
    rawResult: data, // UI can use this to draw pie charts
  };
}

function buildHealthReport(data) {
  return {
    type: 'health',
    title: 'Financial Health Assessment',
    summary: `Your overall financial health score is **${data.overall}/100 (${data.overallLabel})**.`,
    situation: {
      label: 'Key Metrics',
      items: [
        { label: 'Savings Rate', value: data.categories.savingsRate.value },
        { label: 'Debt Ratio', value: data.categories.debtRatio.value },
        { label: 'Emergency Fund', value: data.categories.emergencyFund.value },
      ],
    },
    calculations: [
      { label: 'Overall Score', value: `${data.overall}/100`, highlight: true },
    ],
    recommendations: data.improvements.map(i => ({
      text: i.action,
      why: [`Improves ${i.category}`],
      priority: i.priority,
    })),
    healthScore: data,
  };
}

function buildBudgetReport(data) {
  return {
    type: 'budget',
    title: '50/30/20 Budget Analysis',
    summary: `Your budget health is **${data.budgetLabel}** (${data.budgetScore}/100). You have ${formatINR(data.unallocated)} unallocated per month.`,
    situation: {
      label: 'Budget Snapshot',
      items: [
        { label: 'Income', value: formatINR(data.monthlyIncome) },
        { label: 'Total Expenses', value: formatINR(data.totalExpenses) },
      ],
    },
    calculations: [
      { label: 'Needs (Target 50%)', value: `${data.scoring.needs.percentage}%` },
      { label: 'Wants (Target 30%)', value: `${data.scoring.wants.percentage}%` },
      { label: 'Savings (Target 20%)', value: `${data.scoring.savings.percentage}%`, highlight: true },
    ],
    recommendations: data.suggestions.map(s => ({
      text: s.text,
      why: [`Potential Saving: ${formatINR(s.potentialSaving)}`],
      priority: s.priority,
    })),
    rawResult: data,
  };
}

function buildCashFlowReport(data) {
  return {
    type: 'cashflow',
    title: 'Cash Flow Projection',
    summary: `Your cash flow sustainability is **${data.sustainabilityLabel}**. You are projecting ${data.projectionSummary.deficitMonths} deficit months in the next year.`,
    situation: {
      label: 'Monthly Cash Flow',
      items: [
        { label: 'Inflows', value: formatINR(data.currentMonthly.totalIncome) },
        { label: 'Outflows', value: formatINR(data.currentMonthly.totalOutflow) },
        { label: 'Surplus', value: formatINR(data.currentMonthly.surplus) },
      ],
    },
    calculations: [
      { label: 'Sustainability Score', value: `${data.sustainabilityScore}/100`, highlight: true },
      { label: 'Cumulative Surplus', value: formatINR(data.projectionSummary.cumulativeSurplus) },
    ],
    chartData: data.projection,
    recommendations: data.alerts.map(a => ({
      text: a.message,
      why: [],
      priority: a.type === 'critical' ? 'High' : 'Medium',
    })),
  };
}

function buildInsuranceReport(data) {
  return {
    type: 'insurance',
    title: 'Insurance Adequacy Analysis',
    summary: `Your insurance profile is **${data.insuranceLabel}**. You have a life cover gap of ${formatINR(data.lifeInsurance.gap)}.`,
    situation: {
      label: 'Current Coverage',
      items: [
        { label: 'Life Cover', value: formatINR(data.lifeInsurance.existingCover) },
        { label: 'Health Cover', value: formatINR(data.healthInsurance.existingCover) },
      ],
    },
    calculations: [
      { label: 'Required Life Cover (HLV)', value: formatINR(data.lifeInsurance.recommendedCover), highlight: true },
      { label: 'Required Health Cover', value: formatINR(data.healthInsurance.recommendedCover) },
    ],
    recommendations: data.recommendations.map(r => ({
      text: r.text,
      why: [],
      priority: r.priority,
    })),
    rawResult: data,
  };
}

function buildFallbackReport() {
  return {
    type: 'general',
    title: 'Analysis Complete',
    summary: `Your request was processed successfully.`,
    situation: { label: 'Status', items: [{ label: 'Execution', value: 'Success' }] },
    calculations: [],
    recommendations: [],
  };
}

export default { composeDecisionReport };
