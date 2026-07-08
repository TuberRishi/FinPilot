/**
 * FinPilot AI — Proactive Insight Engine
 * Generates contextual financial insights based on user's financial state.
 * Triggered on: login, dashboard load, profile update, goal/portfolio changes.
 */

/**
 * Generate insights based on a user's financial profile
 * @param {object} profile - User financial data
 * @returns {Array} Prioritized insight objects
 */
export function generateInsights(profile = defaultProfile) {
  const insights = [];

  // --- Goal Insights ---
  profile.goals.forEach(goal => {
    if (goal.progressPct < 40 && goal.priority === 'High') {
      insights.push({
        id: `goal-behind-${goal.id}`,
        category: 'Goal',
        title: `${goal.name} goal is behind schedule`,
        description: `You've reached ${goal.progressPct}% of your ${goal.name} target. At current pace, you may miss the deadline by ${goal.behindMonths || 8} months.`,
        priority: 'High',
        icon: '🎯',
        action: `Increase monthly contribution by ₹${(goal.sipGap || 3000).toLocaleString('en-IN')} to get back on track.`,
        why: [
          `Current monthly contribution: ₹${(goal.currentSIP || 8000).toLocaleString('en-IN')}`,
          `Required for on-time completion: ₹${((goal.currentSIP || 8000) + (goal.sipGap || 3000)).toLocaleString('en-IN')}/month`,
          `Progress is ${100 - goal.progressPct}% behind ideal trajectory`,
          `Inflation assumption: 6% p.a.`
        ],
        link: '/dashboard/goals',
      });
    } else if (goal.progressPct >= 80) {
      insights.push({
        id: `goal-ontrack-${goal.id}`,
        category: 'Goal',
        title: `${goal.name} goal is on track! 🎉`,
        description: `You've reached ${goal.progressPct}% of your target. Keep going!`,
        priority: 'Low',
        icon: '✅',
        action: 'Continue your current investment plan.',
        why: [
          `Current progress: ${goal.progressPct}%`,
          `Estimated completion: ${goal.estimatedCompletion || 'On time'}`,
        ],
        link: '/dashboard/goals',
      });
    }
  });

  // --- Financial Health Insights ---
  if (profile.savingsRate < 20) {
    insights.push({
      id: 'health-savings-low',
      category: 'Financial Health',
      title: 'Savings rate below recommended target',
      description: `Your savings rate is ${profile.savingsRate}%. The recommended minimum is 20% of income.`,
      priority: profile.savingsRate < 10 ? 'Critical' : 'High',
      icon: '💰',
      action: `Increase monthly savings by ₹${Math.round((0.20 - profile.savingsRate / 100) * profile.monthlyIncome).toLocaleString('en-IN')}.`,
      why: [
        `Current savings rate: ${profile.savingsRate}%`,
        `Recommended: 20% minimum`,
        `Monthly income: ₹${profile.monthlyIncome.toLocaleString('en-IN')}`,
        `Gap: ₹${Math.round((0.20 - profile.savingsRate / 100) * profile.monthlyIncome).toLocaleString('en-IN')}/month`,
      ],
      link: '/dashboard/health',
    });
  }

  if (profile.emergencyMonths < 3) {
    insights.push({
      id: 'health-emergency-critical',
      category: 'Financial Health',
      title: 'Emergency fund critically low',
      description: `Your emergency fund covers only ${profile.emergencyMonths} month(s) of expenses. Target: 6 months.`,
      priority: 'Critical',
      icon: '🚨',
      action: `Build emergency fund to ₹${(profile.monthlyExpenses * 6).toLocaleString('en-IN')} (6 months of expenses).`,
      why: [
        `Current emergency fund: ₹${profile.emergencyFund.toLocaleString('en-IN')}`,
        `Monthly expenses: ₹${profile.monthlyExpenses.toLocaleString('en-IN')}`,
        `Coverage: ${profile.emergencyMonths} months (target: 6 months)`,
        `Shortfall: ₹${(profile.monthlyExpenses * 6 - profile.emergencyFund).toLocaleString('en-IN')}`,
      ],
      link: '/dashboard/health',
    });
  } else if (profile.emergencyMonths < 6) {
    insights.push({
      id: 'health-emergency-low',
      category: 'Financial Health',
      title: 'Emergency fund below target',
      description: `Your emergency fund covers ${profile.emergencyMonths} months. Recommended: 6 months.`,
      priority: 'Medium',
      icon: '⚠️',
      action: `Add ₹${Math.round((profile.monthlyExpenses * 6 - profile.emergencyFund) / 6).toLocaleString('en-IN')}/month to reach 6-month target in 6 months.`,
      why: [
        `Current coverage: ${profile.emergencyMonths} months`,
        `Target: 6 months of expenses`,
        `Remaining gap: ₹${(profile.monthlyExpenses * 6 - profile.emergencyFund).toLocaleString('en-IN')}`,
      ],
      link: '/dashboard/health',
    });
  }

  if (profile.debtRatio > 40) {
    insights.push({
      id: 'health-debt-high',
      category: 'Financial Health',
      title: 'Debt-to-income ratio too high',
      description: `Your EMIs consume ${profile.debtRatio}% of income. Safe limit is 40%.`,
      priority: 'High',
      icon: '⚠️',
      action: 'Consider prepaying high-interest loans or consolidating debt.',
      why: [
        `Monthly EMIs: ₹${profile.monthlyEMIs.toLocaleString('en-IN')}`,
        `Monthly income: ₹${profile.monthlyIncome.toLocaleString('en-IN')}`,
        `Ratio: ${profile.debtRatio}% (safe: <40%)`,
        `High debt reduces loan eligibility and increases financial risk`,
      ],
      link: '/dashboard/health',
    });
  }

  // --- Portfolio Insights ---
  if (profile.portfolioConcentration) {
    insights.push({
      id: 'portfolio-concentration',
      category: 'Portfolio',
      title: `Portfolio overweight in ${profile.topSector}`,
      description: `${profile.topSectorPct}% of your portfolio is in ${profile.topSector}. This creates concentration risk.`,
      priority: 'Medium',
      icon: '📊',
      action: `Consider rebalancing to reduce ${profile.topSector} exposure below 30%.`,
      why: [
        `${profile.topSector} allocation: ${profile.topSectorPct}%`,
        `Recommended max per sector: 25-30%`,
        `Concentration increases volatility and sector-specific risk`,
        `Consider diversifying into other sectors or asset classes`,
      ],
      link: '/dashboard/portfolio',
    });
  }

  if (!profile.hasDebtAllocation) {
    insights.push({
      id: 'portfolio-no-debt',
      category: 'Portfolio',
      title: 'Missing debt allocation in portfolio',
      description: 'Your portfolio has no debt/bond component. Adding 15-20% debt improves stability.',
      priority: 'Medium',
      icon: '📈',
      action: 'Consider adding debt mutual funds or PPF for stability.',
      why: [
        'Current portfolio: 100% equity-oriented',
        'Debt provides stability during market downturns',
        'Recommended debt allocation: 15-25% based on age and risk profile',
        'Options: Debt mutual funds, PPF, Government bonds',
      ],
      link: '/dashboard/portfolio',
    });
  }

  // --- Opportunity Insights ---
  if (profile.monthlySurplus > 5000) {
    insights.push({
      id: 'opportunity-sip-increase',
      category: 'Opportunity',
      title: 'You can increase your SIP',
      description: `You have a monthly surplus of ₹${profile.monthlySurplus.toLocaleString('en-IN')}. Investing even ₹${Math.round(profile.monthlySurplus * 0.5).toLocaleString('en-IN')} more could significantly accelerate your goals.`,
      priority: 'Medium',
      icon: '🚀',
      action: `Increase SIP by ₹${Math.round(profile.monthlySurplus * 0.5).toLocaleString('en-IN')}/month.`,
      why: [
        `Monthly surplus after expenses, EMIs, and investments: ₹${profile.monthlySurplus.toLocaleString('en-IN')}`,
        `Suggested additional SIP: ₹${Math.round(profile.monthlySurplus * 0.5).toLocaleString('en-IN')}`,
        `Still leaves ₹${Math.round(profile.monthlySurplus * 0.5).toLocaleString('en-IN')} as discretionary buffer`,
        `Extra ₹${Math.round(profile.monthlySurplus * 0.5).toLocaleString('en-IN')}/month at 12% = ₹${Math.round(profile.monthlySurplus * 0.5 * ((Math.pow(1.01, 120) - 1) / 0.01) * 1.01).toLocaleString('en-IN')} in 10 years`,
      ],
      link: '/dashboard/workspace',
    });
  }

  // --- Educational Insights ---
  insights.push({
    id: 'edu-inflation',
    category: 'Education',
    title: 'Why inflation matters for your goals',
    description: 'At 6% inflation, the cost of your goals doubles every 12 years. All FinPilot projections account for this.',
    priority: 'Low',
    icon: '💡',
    action: 'Ask FinPilot: "How does inflation affect my retirement goal?"',
    why: [
      'Current Indian CPI inflation: ~5-7%',
      'Rule of 72: Money halves in purchasing power every 72/inflation years',
      'A ₹50L goal today will cost ~₹90L in 10 years at 6% inflation',
      'FinPilot adjusts all long-term projections for inflation',
    ],
    link: '/dashboard/workspace',
  });

  // Sort by priority
  const priorityOrder = { Critical: 0, High: 1, Medium: 2, Low: 3 };
  insights.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return insights;
}

// Default demo profile for generating sample insights
export const defaultProfile = {
  name: 'User',
  monthlyIncome: 80000,
  monthlyExpenses: 42000,
  monthlySavings: 15000,
  monthlyEMIs: 8000,
  monthlyInvestments: 12000,
  monthlySurplus: 3000,
  emergencyFund: 180000,
  emergencyMonths: 4.3,
  savingsRate: 18.75,
  debtRatio: 10,
  hasInsurance: true,
  portfolioConcentration: true,
  topSector: 'IT',
  topSectorPct: 34,
  hasDebtAllocation: false,
  healthScore: 72,
  goals: [
    {
      id: 'house',
      name: 'House Down Payment',
      target: 1500000,
      current: 420000,
      progressPct: 28,
      priority: 'High',
      deadline: '2029',
      currentSIP: 10000,
      sipGap: 4200,
      behindMonths: 10,
      estimatedCompletion: '2030 (delayed)',
      monthlyTarget: 14200,
      icon: '🏠',
    },
    {
      id: 'retirement',
      name: 'Retirement Corpus',
      target: 30000000,
      current: 496000,
      progressPct: 12,
      priority: 'High',
      deadline: '2050',
      currentSIP: 15000,
      sipGap: 3000,
      behindMonths: 0,
      estimatedCompletion: 'On track',
      monthlyTarget: 18000,
      icon: '🏖️',
    },
    {
      id: 'emergency',
      name: 'Emergency Fund',
      target: 252000,
      current: 180000,
      progressPct: 71,
      priority: 'Medium',
      deadline: '2026',
      currentSIP: 5000,
      sipGap: 0,
      estimatedCompletion: 'On track',
      monthlyTarget: 5000,
      icon: '🛡️',
    },
  ],
};

export const priorityColors = {
  Critical: { bg: 'hsla(0, 75%, 55%, 0.12)', text: 'hsl(0, 75%, 60%)', border: 'hsla(0, 75%, 55%, 0.25)' },
  High: { bg: 'hsla(40, 95%, 55%, 0.12)', text: 'hsl(40, 95%, 58%)', border: 'hsla(40, 95%, 55%, 0.25)' },
  Medium: { bg: 'hsla(250, 80%, 60%, 0.12)', text: 'hsl(250, 80%, 68%)', border: 'hsla(250, 80%, 60%, 0.25)' },
  Low: { bg: 'hsla(170, 75%, 45%, 0.12)', text: 'hsl(170, 75%, 52%)', border: 'hsla(170, 75%, 45%, 0.25)' },
};
