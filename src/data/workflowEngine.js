/**
 * FinPilot AI — FIE Orchestrator (Workflow Engine)
 * Replaces the monolithic engine with a stateful, multi-turn conversational orchestrator.
 */

import { analyzeIntent } from './fie/intentAnalyzer';
import { generateExecutionPlan, getRequiredFields, fieldMetadata } from './fie/workflowPlanner';
import { createWorkflowState, setMissingFields, recordAnswer, startExecution, completeWorkflow, errorWorkflow, isDataComplete } from './fie/stateManager';
import { checkAvailability } from './fie/contextManager';
import { executeGoalPlanning } from './fie/workflows/goalPlanning';
import { executeInvestmentSimulation } from './fie/workflows/investmentSimulation';

// Keep imports for legacy builders needed by non-conversational pages (Reports etc.)
import { calculateSIP, calculateEMI, calculateGoalPlan, calculateHealthScore, analyzePortfolio, formatINR } from './calculators';
import { samplePortfolio } from './samplePortfolio';

// ─── NEW STATEFUL FIE API ───

/**
 * Process a user message in a stateful workflow session.
 * @param {string|object} input - Can be a raw text query, or an answer object { field, value }
 * @param {object} currentState - The current workflow state (null if starting new)
 * @returns {object} { type: 'question'|'report'|'clarification', state: updatedState, response: ... }
 */
export function processMessage(input, currentState = null) {
  try {
    let state = currentState;

    // 1. Initial Query (No state yet)
    if (!state) {
      if (typeof input !== 'string') {
        throw new Error('Initial input must be a string query.');
      }

      const analyzed = analyzeIntent(input);
      state = createWorkflowState(analyzed.intent, analyzed.intent, analyzed.extractedValues);
      
      const requiredFields = getRequiredFields(analyzed.intent, analyzed);
      const { available, missing } = checkAvailability(requiredFields);

      // Merge available context data directly into state
      state.collectedData = { ...state.collectedData, ...available };
      
      // Filter out missing fields if they were already extracted from the query (like amounts)
      const trulyMissing = missing.filter(f => state.collectedData[f] === undefined);

      state = setMissingFields(state, trulyMissing, fieldMetadata);
      
      const plan = generateExecutionPlan(analyzed.intent, {}, analyzed);
      state = startExecution(state, plan.timeline); // Initialize timeline
    } 
    // 2. User answering a question
    else if (typeof input === 'object' && input.field) {
      state = recordAnswer(state, input.field, input.value);
    }

    // 3. Are we still missing data? Ask the next question
    if (!isDataComplete(state)) {
      return {
        type: 'question',
        state,
        response: {
          question: state.currentQuestion,
          progress: getCollectionProgress(state),
        }
      };
    }

    // 4. Data is complete. Execute the appropriate workflow pipeline.
    let report;
    const options = {
      goalType: state.collectedData.goalType || state.intent.goalType,
      scenarioType: state.collectedData.scenarioType || state.intent.scenarioType,
    };

    switch (state.workflowId) {
      case 'goal-planning':
        report = executeGoalPlanning(state.collectedData, options);
        break;
      case 'simulation':
        report = executeInvestmentSimulation(state.collectedData, options);
        break;
      case 'portfolio':
        report = buildPortfolioReport(); // Using legacy for now
        break;
      case 'health':
        report = buildHealthReport(); // Using legacy for now
        break;
      case 'knowledge':
        report = buildKnowledgeReport(typeof input === 'string' ? input : ''); // Using legacy
        break;
      default:
        report = buildFallbackReport(typeof input === 'string' ? input : '');
    }

    state = completeWorkflow(state, report);

    return {
      type: 'report',
      state,
      response: report
    };

  } catch (error) {
    console.error('FIE Orchestration Error:', error);
    return {
      type: 'error',
      state: currentState ? errorWorkflow(currentState, error) : null,
      response: { message: error.message }
    };
  }
}

/**
 * Get progress of current data collection
 */
function getCollectionProgress(state) {
  const total = state.questionQueue.length;
  const answered = state.questionQueue.filter(q => q.answered).length;
  return {
    total,
    answered,
    percentage: total > 0 ? Math.round((answered / total) * 100) : 100,
  };
}


// ─── LEGACY BUILDERS (Kept for backward compatibility with Reports/Dashboard pages) ───

export function detectIntent(query) {
  const analyzed = analyzeIntent(query);
  return analyzed.intent;
}

export function executeWorkflow(query, intent) {
  switch (intent) {
    case 'simulation': return buildSimulationReport(query);
    case 'affordability': return buildAffordabilityReport(query);
    case 'planning': return buildPlanningReport(query);
    case 'portfolio': return buildPortfolioReport();
    case 'health': return buildHealthReport();
    case 'knowledge': return buildKnowledgeReport(query);
    default: return buildFallbackReport(query);
  }
}

export function getWorkflowTimeline(intent) {
  const plan = generateExecutionPlan(intent, {});
  return plan.timeline;
}

function buildSimulationReport(query) {
  // Use legacy builder
  const amountMatch = query.match(/₹?\s?(\d[\d,]*)/);
  const monthly = amountMatch ? parseInt(amountMatch[1].replace(/,/g, '')) : 5000;
  const yearsMatch = query.match(/(\d+)\s*year/i);
  const years = yearsMatch ? parseInt(yearsMatch[1]) : 15;
  const rate = 12;

  const result = calculateSIP(monthly, years, rate);
  const resultLow = calculateSIP(monthly, years, 8);
  const resultHigh = calculateSIP(monthly, years, 15);

  return {
    type: 'simulation',
    title: `SIP Investment Simulation`,
    summary: `A monthly SIP of ${formatINR(monthly)} invested over ${years} years at 12% expected return can grow to **${formatINR(result.futureValue)}**. You invest ${formatINR(result.totalInvested)} total, and compounding generates ${formatINR(result.wealthGained)} in wealth gain.`,
    situation: {
      label: 'Simulation Parameters',
      items: [
        { label: 'Monthly SIP', value: formatINR(monthly) },
        { label: 'Investment Period', value: `${years} years` },
        { label: 'Expected Return', value: `${rate}% p.a.` },
        { label: 'Inflation Assumption', value: '6% p.a.' },
      ],
    },
    calculations: [
      { label: 'Future Value', value: formatINR(result.futureValue), highlight: true },
      { label: 'Total Invested', value: formatINR(result.totalInvested) },
      { label: 'Wealth Gained', value: formatINR(result.wealthGained) },
      { label: 'Effective Multiplier', value: `${(result.futureValue / result.totalInvested).toFixed(1)}x` },
    ],
    chartData: result.yearlyData,
    recommendations: [
      {
        text: 'Start a step-up SIP — increase by 10% annually for significantly better results.',
        why: ['10% annual increase can boost final corpus by 40-60%', 'Aligns with expected salary growth', 'Compounding benefits amplify over longer periods'],
      },
    ],
    assumptions: [
      'Returns are assumed at 12% CAGR',
      'No withdrawals during investment period',
    ],
    alternatives: [
      { scenario: 'Conservative (8% return)', value: formatINR(resultLow.futureValue) },
      { scenario: 'Aggressive (15% return)', value: formatINR(resultHigh.futureValue) },
    ],
    nextSteps: [
      'Set up auto-debit SIP on salary day',
    ],
  };
}

function buildAffordabilityReport(query) {
  const loanAmount = 2000000;
  const rate = 8.5;
  const years = 20;
  const emiResult = calculateEMI(loanAmount, rate, years);
  const income = 80000;
  const emiRatio = Math.round((emiResult.emi / income) * 100);

  return {
    type: 'affordability',
    title: 'Home Affordability Analysis',
    summary: `Based on analysis, a ₹25 lakh house is **achievable**. The monthly EMI of ${formatINR(emiResult.emi)} represents ${emiRatio}% of your estimated income.`,
    situation: {
      label: 'Current Financial Snapshot',
      items: [
        { label: 'Estimated Monthly Income', value: '₹80,000' },
        { label: 'House Price', value: '₹25,00,000' },
        { label: 'Loan Amount', value: '₹20,00,000' },
      ],
    },
    calculations: [
      { label: 'Monthly EMI', value: formatINR(emiResult.emi), highlight: true },
      { label: 'Total Interest', value: formatINR(emiResult.totalInterest) },
      { label: 'EMI-to-Income Ratio', value: `${emiRatio}%` },
    ],
    chartData: emiResult.yearlyData,
    recommendations: [
      { text: 'Save for the ₹5 lakh down payment first.', why: ['Reduces loan amount'] },
    ],
    assumptions: ['Income estimated at ₹80,000/month', 'Home loan rate: 8.5%'],
    alternatives: [],
    nextSteps: ['Check your credit score'],
  };
}

function buildPlanningReport(query) {
  const goalResult = calculateGoalPlan(5000000, 10, 12, 200000);
  return {
    type: 'planning',
    title: 'Financial Goal Planning Report',
    summary: `To achieve your goal of ₹50 lakh in 10 years, you need to invest **${formatINR(goalResult.monthlySIP)}/month** through SIP.`,
    situation: {
      label: 'Goal Parameters',
      items: [
        { label: 'Target Amount', value: '₹50,00,000' },
        { label: 'Timeline', value: '10 years' },
      ],
    },
    calculations: [
      { label: 'Monthly SIP Needed', value: formatINR(goalResult.monthlySIP), highlight: true },
      { label: 'Feasibility', value: goalResult.feasibility },
    ],
    chartData: goalResult.projectionData,
    recommendations: [
      { text: `Start a SIP of ${formatINR(goalResult.monthlySIP)}/month.`, why: ['Required to reach target'] },
    ],
    assumptions: ['12% return assumed'],
    alternatives: [],
    nextSteps: ['Set up SIP'],
  };
}

function buildPortfolioReport() {
  const analysis = analyzePortfolio(samplePortfolio);
  return {
    type: 'portfolio',
    title: 'Portfolio Intelligence Report',
    summary: `Your portfolio of ${formatINR(analysis.totalValue)} scores **${analysis.diversificationScore}/100** on diversification.`,
    situation: {
      label: 'Portfolio Overview',
      items: [
        { label: 'Total Value', value: formatINR(analysis.totalValue) },
        { label: 'Diversification Score', value: `${analysis.diversificationScore}/100` },
      ],
    },
    calculations: analysis.sectorAllocation.map(s => ({
      label: s.sector, value: `${s.percentage}%`,
    })),
    recommendations: analysis.suggestions.map(s => ({
      text: s, why: ['Improves portfolio health'],
    })),
    assumptions: ['Current market values as provided'],
    alternatives: [],
    nextSteps: ['Review sector allocation'],
  };
}

function buildHealthReport() {
  const inputs = { monthlyIncome: 80000, monthlyExpenses: 42000, monthlySavings: 15000, monthlyEMIs: 8000, emergencyFund: 180000, hasInsurance: true, monthlyInvestments: 12000 };
  const result = calculateHealthScore(inputs);
  return {
    type: 'health',
    title: 'Financial Health Assessment',
    summary: `Your overall financial health score is **${result.overall}/100 (${result.overallLabel})**.`,
    situation: {
      label: 'Financial Snapshot',
      items: [{ label: 'Score', value: `${result.overall}/100` }],
    },
    calculations: Object.values(result.categories).map(c => ({
      label: c.label, value: typeof c.value === 'number' ? `${c.value}%` : c.value, highlight: c.status === 'danger',
    })),
    healthScore: result,
    recommendations: [],
    assumptions: ['Standard financial guidelines applied'],
    alternatives: [],
    nextSteps: ['Build emergency fund'],
  };
}

function buildKnowledgeReport(query) {
  return {
    type: 'knowledge',
    title: 'Financial Concept',
    summary: `Here is information regarding your query: "${query}". (Demo knowledge response)`,
    situation: { label: 'Sources', items: [{ label: 'Source', value: 'FinPilot Demo' }] },
    calculations: [],
    recommendations: [],
    assumptions: [],
    alternatives: [],
    nextSteps: [],
  };
}

function buildFallbackReport(query) {
  return {
    type: 'general',
    title: 'FinPilot Analysis',
    summary: `I didn't quite catch a specific workflow. Try asking about goal planning, simulations, portfolio analysis, or financial health.`,
    situation: { label: 'System', items: [{ label: 'Mode', value: 'Demo' }] },
    calculations: [],
    recommendations: [],
    assumptions: [],
    alternatives: [],
    nextSteps: [],
  };
}

export const demoReports = [
  { id: 'rpt-1', title: 'Home Affordability Analysis', type: 'affordability', date: '2025-07-04', status: 'Completed', summary: 'Analyzed affordability of ₹25L house.', report: buildAffordabilityReport('') },
  { id: 'rpt-2', title: 'SIP Growth Simulation', type: 'simulation', date: '2025-07-03', status: 'Completed', summary: '₹5,000/month SIP projected over 15 years.', report: buildSimulationReport('') },
  { id: 'rpt-3', title: 'Portfolio Health Review', type: 'portfolio', date: '2025-07-02', status: 'Completed', summary: 'Portfolio analyzed for diversification and risk.', report: buildPortfolioReport() },
  { id: 'rpt-4', title: 'Financial Health Assessment', type: 'health', date: '2025-07-01', status: 'Completed', summary: 'Comprehensive financial wellness evaluation.', report: buildHealthReport() },
  { id: 'rpt-5', title: 'Retirement Goal Plan', type: 'planning', date: '2025-06-28', status: 'Completed', summary: '₹50L goal in 10 years.', report: buildPlanningReport('') },
];

export const workflowSuggestions = [
  "I want to buy a house",
  "What will ₹5,000 SIP become in 15 years?",
  "Is my portfolio too risky?",
  "What should I improve in my finances?",
];
