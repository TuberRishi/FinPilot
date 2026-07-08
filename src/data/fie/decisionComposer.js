/**
 * FinPilot AI — Decision Composer
 * Merges outputs from independent financial modules into a unified Decision Object.
 * Each module produces partial results → Decision Composer creates one coherent decision.
 */

import { formatINR } from '../calculators';

/**
 * Compose a Goal Planning Decision Object
 * Merges: Goal Planner + Affordability + Health + Risk results
 */
export function composeGoalDecision(goalResult, context, goalMeta, options = {}) {
  const { monthlyIncome, monthlyExpenses, monthlyEMIs, emergencyFund, emergencyMonths } = context.financial;
  const monthlySurplus = monthlyIncome - monthlyExpenses - monthlyEMIs;

  // Feasibility assessment
  const sipNeeded = goalResult.monthlySIP;
  const feasibility = assessFeasibility(sipNeeded, monthlySurplus, context);
  const probability = calculateProbability(sipNeeded, monthlySurplus, goalResult);

  // Business rule violations
  const warnings = [];
  const rules = checkBusinessRules(context.financial, sipNeeded);
  rules.forEach(r => { if (!r.passed) warnings.push(r); });

  // Goal conflict check
  const conflicts = checkGoalConflicts(context.goals, sipNeeded, monthlySurplus);

  // Priority-ranked recommendations
  const recommendations = generateGoalRecommendations(goalResult, context, goalMeta, feasibility, warnings);

  return {
    type: 'goal-planning',
    goalType: goalMeta.goalType,
    goalLabel: goalMeta.label,
    status: feasibility.level,
    probability: `${probability}%`,

    // Core metrics
    metrics: {
      monthlyContributionRequired: sipNeeded,
      currentMonthlySurplus: monthlySurplus,
      gap: Math.max(0, sipNeeded - monthlySurplus),
      targetAmount: goalMeta.goalAmount,
      timeline: `${goalMeta.years} years`,
      currentSavings: options.currentSavings || 0,
      futureValueOfSavings: goalResult.futureValueOfSavings,
      totalInvestment: goalResult.totalInvestment,
    },

    feasibility,
    warnings,
    conflicts,
    recommendations,
    projectionData: goalResult.projectionData,
  };
}

/**
 * Compose a Simulation Comparison Decision Object
 * Merges: Baseline result + Alternative result
 */
export function composeSimulationDecision(baseline, alternative, scenarioMeta) {
  const diff = alternative.futureValue - baseline.futureValue;
  const multiplier = baseline.futureValue > 0 ? (alternative.futureValue / baseline.futureValue).toFixed(2) : 0;
  const additionalInvested = alternative.totalInvested - baseline.totalInvested;

  return {
    type: 'simulation',
    scenarioType: scenarioMeta.type,
    scenarioLabel: scenarioMeta.label,

    baseline: {
      label: scenarioMeta.baselineLabel || 'Current Plan',
      ...baseline,
    },
    alternative: {
      label: scenarioMeta.alternativeLabel || 'New Plan',
      ...alternative,
    },

    comparison: {
      difference: diff,
      multiplier: `${multiplier}x`,
      additionalInvested,
      additionalGains: diff - additionalInvested,
      percentageImprovement: baseline.futureValue > 0 ? Math.round((diff / baseline.futureValue) * 100) : 0,
    },

    impactSummary: generateImpactSummary(baseline, alternative, diff, scenarioMeta),
    recommendations: generateSimulationRecommendations(baseline, alternative, diff, scenarioMeta),
  };
}

// ─── Feasibility Assessment ───

function assessFeasibility(sipNeeded, monthlySurplus, context) {
  const ratio = monthlySurplus > 0 ? sipNeeded / monthlySurplus : Infinity;

  if (sipNeeded <= 0) return { level: 'Already Achievable', color: 'hsl(170, 75%, 45%)', icon: '✅' };
  if (ratio <= 0.4)   return { level: 'Easy',                color: 'hsl(170, 75%, 45%)', icon: '✅' };
  if (ratio <= 0.7)   return { level: 'Moderate',             color: 'hsl(250, 80%, 68%)', icon: '📊' };
  if (ratio <= 1.0)   return { level: 'Challenging',          color: 'hsl(40, 95%, 58%)',  icon: '⚠️' };
  return { level: 'Currently Not Feasible', color: 'hsl(0, 75%, 60%)', icon: '🚫' };
}

function calculateProbability(sipNeeded, monthlySurplus, goalResult) {
  if (sipNeeded <= 0) return 95;
  const ratio = monthlySurplus > 0 ? sipNeeded / monthlySurplus : 0;
  if (ratio <= 0.3) return 90;
  if (ratio <= 0.5) return 75;
  if (ratio <= 0.7) return 60;
  if (ratio <= 1.0) return 40;
  return 15;
}

// ─── Business Rules ───

function checkBusinessRules(financial, additionalSIP = 0) {
  const rules = [];

  // EMI ≤ 40% of income
  const emiRatio = ((financial.monthlyEMIs || 0) / financial.monthlyIncome) * 100;
  rules.push({
    rule: 'EMI-to-Income Ratio',
    threshold: '≤ 40%',
    actual: `${Math.round(emiRatio)}%`,
    passed: emiRatio <= 40,
    severity: emiRatio > 50 ? 'critical' : 'warning',
    message: emiRatio > 40
      ? `Your EMIs are ${Math.round(emiRatio)}% of income (safe limit: 40%). Reduce debt before taking new commitments.`
      : `EMI ratio of ${Math.round(emiRatio)}% is within safe limits.`,
  });

  // Savings Rate ≥ 20%
  const savingsRate = financial.savingsRate || ((financial.monthlySavings || 0) / financial.monthlyIncome * 100);
  rules.push({
    rule: 'Savings Rate',
    threshold: '≥ 20%',
    actual: `${Math.round(savingsRate)}%`,
    passed: savingsRate >= 20,
    severity: savingsRate < 10 ? 'critical' : 'warning',
    message: savingsRate < 20
      ? `Savings rate is ${Math.round(savingsRate)}% (target: 20%). Increase savings before committing to new goals.`
      : `Savings rate of ${Math.round(savingsRate)}% meets the target.`,
  });

  // Emergency Fund ≥ 6 months
  const emergencyMonths = financial.emergencyMonths || 0;
  rules.push({
    rule: 'Emergency Fund',
    threshold: '≥ 6 months expenses',
    actual: `${emergencyMonths.toFixed(1)} months`,
    passed: emergencyMonths >= 6,
    severity: emergencyMonths < 3 ? 'critical' : 'warning',
    message: emergencyMonths < 6
      ? `Emergency fund covers ${emergencyMonths.toFixed(1)} months (target: 6). Build this before new goals.`
      : `Emergency fund of ${emergencyMonths.toFixed(1)} months is adequate.`,
  });

  return rules;
}

// ─── Goal Conflict Detection ───

function checkGoalConflicts(existingGoals, newSIP, monthlySurplus) {
  if (!existingGoals || existingGoals.length === 0) return [];

  const totalExistingSIP = existingGoals.reduce((sum, g) => sum + (g.currentSIP || 0), 0);
  const totalNeeded = totalExistingSIP + newSIP;
  const conflicts = [];

  if (totalNeeded > monthlySurplus) {
    conflicts.push({
      type: 'surplus_exceeded',
      message: `Adding this goal requires ${formatINR(newSIP)}/month. Combined with existing goals (${formatINR(totalExistingSIP)}/month), total ${formatINR(totalNeeded)}/month exceeds your surplus of ${formatINR(monthlySurplus)}/month.`,
      suggestion: 'Consider extending the timeline, reducing the target, or deprioritizing another goal.',
    });
  }

  return conflicts;
}

// ─── Recommendation Generation ───

function generateGoalRecommendations(goalResult, context, goalMeta, feasibility, warnings) {
  const recs = [];
  const surplus = context.financial.monthlyIncome - context.financial.monthlyExpenses - (context.financial.monthlyEMIs || 0);

  // High Priority — critical actions
  if (feasibility.level === 'Currently Not Feasible') {
    recs.push({
      text: `Extend your timeline by 2-3 years to reduce the monthly SIP from ${formatINR(goalResult.monthlySIP)} to a more affordable amount.`,
      priority: 'High',
      why: [
        `Required SIP of ${formatINR(goalResult.monthlySIP)} exceeds your monthly surplus of ${formatINR(surplus)}`,
        'Extending timeline reduces monthly burden due to compounding',
        'Even 2 extra years can reduce SIP by 20-30%',
      ],
    });
    recs.push({
      text: `Consider reducing the target amount by 15-20% to make the goal achievable within your current income.`,
      priority: 'High',
      why: [
        'A smaller target directly reduces the monthly SIP needed',
        `Current target: ${formatINR(goalMeta.goalAmount)}`,
        `Reduced target (~80%): ${formatINR(Math.round(goalMeta.goalAmount * 0.8))}`,
      ],
    });
  } else {
    recs.push({
      text: `Start a monthly SIP of ${formatINR(goalResult.monthlySIP)} in a diversified equity fund.`,
      priority: 'High',
      why: [
        `${goalMeta.years}-year horizon supports equity allocation`,
        'SIP provides rupee-cost averaging in volatile markets',
        `This amount is ${Math.round((goalResult.monthlySIP / surplus) * 100)}% of your available surplus`,
      ],
    });
  }

  // Medium Priority — improvement actions
  if (goalMeta.years >= 5) {
    recs.push({
      text: 'Apply a 10% annual step-up to your SIP to reach the goal 1-2 years early.',
      priority: 'Medium',
      why: [
        'Annual income growth typically supports 10-15% SIP increases',
        'Step-up dramatically accelerates compounding in later years',
        `Can potentially reach ${formatINR(goalMeta.goalAmount)} 1-2 years ahead of schedule`,
      ],
    });
  }

  // Business rule warnings become recommendations
  warnings.forEach(w => {
    if (!w.passed) {
      recs.push({
        text: w.message,
        priority: w.severity === 'critical' ? 'High' : 'Medium',
        why: [`${w.rule}: ${w.actual} (threshold: ${w.threshold})`, 'Improving this metric will strengthen your financial foundation', 'Address this before or alongside your goal planning'],
      });
    }
  });

  // Low Priority — educational
  recs.push({
    text: `Review and rebalance your goal investments every 6 months.`,
    priority: 'Low',
    why: [
      'Market conditions change — rebalancing locks in gains',
      'Keeps your asset allocation aligned with timeline',
      'As goal approaches, gradually shift from equity to debt',
    ],
  });

  return recs;
}

function generateImpactSummary(baseline, alternative, diff, meta) {
  if (diff > 0) {
    return `By ${meta.label.toLowerCase()}, you could accumulate **${formatINR(Math.abs(diff))} more** over the investment period. Your total corpus grows from ${formatINR(baseline.futureValue)} to ${formatINR(alternative.futureValue)}.`;
  } else if (diff < 0) {
    return `This change reduces your corpus by **${formatINR(Math.abs(diff))}**. Your total drops from ${formatINR(baseline.futureValue)} to ${formatINR(alternative.futureValue)}.`;
  }
  return `Both scenarios produce the same result: ${formatINR(baseline.futureValue)}.`;
}

function generateSimulationRecommendations(baseline, alternative, diff, meta) {
  const recs = [];

  if (diff > 0) {
    recs.push({
      text: `The ${meta.alternativeLabel || 'new plan'} outperforms by ${formatINR(diff)}. Consider adopting it if your budget allows.`,
      priority: 'High',
      why: [
        `${meta.alternativeLabel || 'New plan'}: ${formatINR(alternative.futureValue)}`,
        `${meta.baselineLabel || 'Current plan'}: ${formatINR(baseline.futureValue)}`,
        `Net benefit: ${formatINR(diff)} (${Math.round((diff / baseline.futureValue) * 100)}% more)`,
      ],
    });
  } else if (diff < 0) {
    recs.push({
      text: `The ${meta.alternativeLabel || 'alternative'} produces ${formatINR(Math.abs(diff))} less. Stick with the ${meta.baselineLabel || 'current plan'} unless you have other priorities.`,
      priority: 'High',
      why: [
        `${meta.baselineLabel || 'Current plan'}: ${formatINR(baseline.futureValue)}`,
        `${meta.alternativeLabel || 'Alternative'}: ${formatINR(alternative.futureValue)}`,
        `Reduction: ${formatINR(Math.abs(diff))}`,
      ],
    });
  }

  recs.push({
    text: 'Consider a step-up SIP (increase by 10% annually) for even better results.',
    priority: 'Medium',
    why: [
      'Step-up SIPs align with salary growth',
      'Compounding effect amplifies in later years',
      'Can boost final corpus by 40-60% over fixed SIPs',
    ],
  });

  return recs;
}
