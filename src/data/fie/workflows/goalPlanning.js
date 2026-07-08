/**
 * FinPilot AI — WDS-01 Financial Goal Planning Workflow
 * The execution pipeline for goal-based financial planning.
 */

import { getWorkflowContext } from '../contextManager';
import { goalTypes } from '../intentAnalyzer';
import { composeGoalDecision } from '../decisionComposer';
import { generateExplanations } from '../explanationEngine';
import { calculateSIPNeeded, calculateFutureValue } from '../../calculators';

/**
 * Execute the Goal Planning Workflow
 * @param {object} collectedData - The data collected from the user during the stateful conversation
 * @param {object} options - Options including intent and goalType
 */
export function executeGoalPlanning(collectedData, options) {
  // 1. Context Manager: Get user profile and financial context
  const context = getWorkflowContext();
  
  // Merge collected data over the context so we use the user's fresh inputs
  const mergedFinancial = {
    ...context.financial,
    monthlyIncome: collectedData.monthlyIncome || context.financial.monthlyIncome,
    monthlyExpenses: collectedData.monthlyExpenses || context.financial.monthlyExpenses,
    monthlyEMIs: collectedData.monthlyEMIs || context.financial.monthlyEMIs,
    emergencyFund: collectedData.emergencyFund || context.financial.emergencyFund,
  };
  context.financial = mergedFinancial;

  // 2. Goal Planner: Determine parameters
  const goalType = options.goalType || 'custom';
  const goalMeta = goalTypes[goalType] || goalTypes.custom;
  
  const targetAmount = collectedData.goalAmount || goalMeta.defaultAmount;
  const years = collectedData.goalTimeline || goalMeta.defaultYears;
  const currentSavings = collectedData.currentSavings || 0;
  
  const specificGoalMeta = {
    ...goalMeta,
    goalType,
    goalAmount: targetAmount,
    years: years,
  };

  // 3. Investment Simulator: Calculate required SIP and projections
  const EXPECTED_RETURN = 12; // Standard 12% equity return assumption
  const inflationAdjustedReturn = EXPECTED_RETURN; // Keeping it simple for now, can adjust for inflation
  
  // Calculate future value of current savings
  const fvSavings = calculateFutureValue(currentSavings, 0, years, EXPECTED_RETURN);
  
  // Remaining amount needed to reach target
  const remainingTarget = Math.max(0, targetAmount - fvSavings);
  
  // Calculate SIP needed for the remaining target
  const requiredSIP = remainingTarget > 0 
    ? calculateSIPNeeded(remainingTarget, years, inflationAdjustedReturn)
    : 0;

  // Generate projection data for the chart
  const projectionData = generateProjection(currentSavings, requiredSIP, years, EXPECTED_RETURN, targetAmount);

  const goalResult = {
    monthlySIP: requiredSIP,
    futureValueOfSavings: fvSavings,
    totalInvestment: currentSavings + (requiredSIP * years * 12),
    projectionData,
  };

  // 4. Decision Composer: Merge results, assess feasibility, check business rules
  const decision = composeGoalDecision(goalResult, context, specificGoalMeta, { currentSavings });

  // 5. Explanation Engine: Generate "Why?" reasoning
  const explanations = generateExplanations(decision, context, specificGoalMeta);

  // 6. Return final report object
  return {
    ...decision,
    explanations,
    reportTitle: `${specificGoalMeta.label} Planning Report`,
    reportSummary: `You need a monthly SIP of ₹${requiredSIP.toLocaleString('en-IN')} to reach ₹${(targetAmount / 100000).toFixed(2)} Lakhs in ${years} years.`,
  };
}

/**
 * Generate year-by-year projection data for charts
 */
function generateProjection(initialInvestment, monthlySIP, years, rate, targetAmount) {
  const data = [];
  const monthlyRate = rate / 100 / 12;
  
  let currentPrincipal = initialInvestment;
  let currentTotal = initialInvestment;

  data.push({
    year: 0,
    invested: Math.round(currentPrincipal),
    total: Math.round(currentTotal),
    target: targetAmount
  });

  for (let y = 1; y <= years; y++) {
    // Add 12 months of SIPs
    for (let m = 0; m < 12; m++) {
      currentPrincipal += monthlySIP;
      currentTotal = (currentTotal + monthlySIP) * (1 + monthlyRate);
    }

    data.push({
      year: y,
      invested: Math.round(currentPrincipal),
      total: Math.round(currentTotal),
      target: targetAmount
    });
  }

  return data;
}
