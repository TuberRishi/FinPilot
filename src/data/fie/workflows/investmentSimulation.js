/**
 * FinPilot AI — WDS-02 Investment Simulation Workflow
 * The execution pipeline for investment simulation and scenario comparisons.
 */

import { getWorkflowContext } from '../contextManager';
import { scenarioTypes } from '../intentAnalyzer';
import { composeSimulationDecision } from '../decisionComposer';
import { generateExplanations } from '../explanationEngine';
import { calculateFutureValue } from '../../calculators';

/**
 * Execute the Investment Simulation Workflow
 * @param {object} collectedData - The data collected from the user
 * @param {object} options - Options including intent and scenarioType
 */
export function executeInvestmentSimulation(collectedData, options) {
  // 1. Context Manager: Get user profile and existing investments
  const context = getWorkflowContext();
  
  const scenarioType = options.scenarioType || 'comparePlans';
  const scenarioMeta = scenarioTypes[scenarioType] || { type: 'custom', label: 'Investment Simulation' };

  // 2. Simulation Engine & Comparison Engine
  const EXPECTED_RETURN = 12; // 12% standard equity assumption
  
  let baseline, alternative;

  switch (scenarioType) {
    case 'increaseSIP':
    case 'decreaseSIP':
      const currentSIP = collectedData.currentSIP || 5000;
      const newSIP = collectedData.newSIPAmount || 10000;
      const duration1 = collectedData.duration || 15;
      
      baseline = runSimulation(currentSIP, 0, duration1, EXPECTED_RETURN);
      alternative = runSimulation(newSIP, 0, duration1, EXPECTED_RETURN);
      
      scenarioMeta.baselineLabel = `Current SIP (₹${currentSIP})`;
      scenarioMeta.alternativeLabel = `New SIP (₹${newSIP})`;
      break;

    case 'changeDuration':
      const monthlySIP2 = collectedData.monthlyAmount || 10000;
      const oldDuration = collectedData.currentDuration || 10;
      const newDuration = collectedData.newDuration || 15;
      
      baseline = runSimulation(monthlySIP2, 0, oldDuration, EXPECTED_RETURN);
      alternative = runSimulation(monthlySIP2, 0, newDuration, EXPECTED_RETURN);
      
      scenarioMeta.baselineLabel = `${oldDuration} Years`;
      scenarioMeta.alternativeLabel = `${newDuration} Years`;
      break;

    case 'lumpSum':
      const monthlySIP3 = collectedData.monthlyAmount || 5000;
      const lumpSum = collectedData.lumpSumAmount || 100000;
      const duration3 = collectedData.duration || 15;
      
      baseline = runSimulation(monthlySIP3, 0, duration3, EXPECTED_RETURN);
      alternative = runSimulation(monthlySIP3, lumpSum, duration3, EXPECTED_RETURN);
      
      scenarioMeta.baselineLabel = `SIP Only`;
      scenarioMeta.alternativeLabel = `SIP + Lump Sum`;
      break;

    case 'delayStart':
      const monthlySIP4 = collectedData.monthlyAmount || 10000;
      const totalDuration = collectedData.totalDuration || 20;
      const delay = collectedData.delayYears || 3;
      
      baseline = runSimulation(monthlySIP4, 0, totalDuration, EXPECTED_RETURN);
      alternative = runSimulation(monthlySIP4, 0, totalDuration - delay, EXPECTED_RETURN);
      
      scenarioMeta.baselineLabel = `Start Now (${totalDuration} years)`;
      scenarioMeta.alternativeLabel = `Delay by ${delay} years`;
      break;

    case 'comparePlans':
    default:
      const planASIP = collectedData.planA_amount || 5000;
      const planAYears = collectedData.planA_duration || 20;
      const planBSIP = collectedData.planB_amount || 10000;
      const planBYears = collectedData.planB_duration || 15;
      
      baseline = runSimulation(planASIP, 0, planAYears, EXPECTED_RETURN);
      alternative = runSimulation(planBSIP, 0, planBYears, EXPECTED_RETURN);
      
      scenarioMeta.baselineLabel = `Plan A (₹${planASIP} for ${planAYears}y)`;
      scenarioMeta.alternativeLabel = `Plan B (₹${planBSIP} for ${planBYears}y)`;
      break;
  }

  // 3. Decision Composer
  const decision = composeSimulationDecision(baseline, alternative, scenarioMeta);

  // 4. Explanation Engine
  const explanations = generateExplanations(decision, context, scenarioMeta);

  // 5. Goal Auto-Integration (Check if either scenario helps achieve an existing goal)
  const goalIntegration = checkGoalIntegration(alternative.futureValue, context.goals);
  if (goalIntegration) {
    decision.recommendations.push(goalIntegration);
  }

  return {
    ...decision,
    explanations,
    reportTitle: `${scenarioMeta.label} Report`,
    reportSummary: decision.impactSummary,
  };
}

/**
 * Run a single simulation scenario
 */
function runSimulation(monthlyAmount, initialInvestment, years, rate) {
  const fv = calculateFutureValue(initialInvestment, monthlyAmount, years, rate);
  const totalInvested = initialInvestment + (monthlyAmount * years * 12);
  const totalGains = fv - totalInvested;
  
  return {
    monthlyAmount,
    initialInvestment,
    years,
    rate,
    futureValue: fv,
    totalInvested,
    totalGains,
    projectionData: generateProjection(initialInvestment, monthlyAmount, years, rate),
  };
}

/**
 * Generate year-by-year projection data for charts
 */
function generateProjection(initialInvestment, monthlySIP, years, rate) {
  const data = [];
  const monthlyRate = rate / 100 / 12;
  
  let currentPrincipal = initialInvestment;
  let currentTotal = initialInvestment;

  data.push({
    year: 0,
    invested: Math.round(currentPrincipal),
    total: Math.round(currentTotal),
  });

  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) {
      currentPrincipal += monthlySIP;
      currentTotal = (currentTotal + monthlySIP) * (1 + monthlyRate);
    }
    data.push({
      year: y,
      invested: Math.round(currentPrincipal),
      total: Math.round(currentTotal),
    });
  }

  return data;
}

/**
 * Check if the simulated amount achieves any existing user goals
 */
function checkGoalIntegration(projectedCorpus, goals) {
  if (!goals || goals.length === 0) return null;
  
  // Find the largest goal this corpus can satisfy
  const achievableGoals = goals.filter(g => projectedCorpus >= g.targetAmount)
                               .sort((a, b) => b.targetAmount - a.targetAmount);
                               
  if (achievableGoals.length > 0) {
    const goal = achievableGoals[0];
    return {
      text: `Goal Alignment: This plan fully funds your "${goal.name}" goal.`,
      priority: 'Medium',
      why: [
        `Projected Corpus: ₹${(projectedCorpus / 100000).toFixed(2)}L`,
        `Goal Target: ₹${(goal.targetAmount / 100000).toFixed(2)}L`,
        'You are on track to achieve this without any additional investments.',
      ],
      icon: '🎯'
    };
  }
  return null;
}
