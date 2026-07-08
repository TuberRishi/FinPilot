/**
 * FinPilot AI — Workflow Planner
 * Generates execution plans based on intent + available data.
 * Decides which modules to run and in what order.
 */

// ─── Workflow Definitions ───
const workflowDefinitions = {
  'goal-planning': {
    name: 'Financial Goal Planning',
    description: 'Goal-based financial planning with affordability and risk analysis',
    modules: [
      { name: 'Context Manager',       required: true,  description: 'Load user profile and financial context' },
      { name: 'Goal Planner',          required: true,  description: 'Calculate SIP needed and feasibility' },
      { name: 'Affordability Engine',  required: false, description: 'Check EMI affordability for asset goals', condition: 'isAssetGoal' },
      { name: 'Investment Simulator',  required: true,  description: 'Project growth trajectory' },
      { name: 'Financial Health Check',required: false, description: 'Verify financial readiness', condition: 'always' },
      { name: 'Risk Assessment',       required: true,  description: 'Evaluate risk factors' },
      { name: 'Decision Composer',     required: true,  description: 'Merge all results into Decision Object' },
      { name: 'Recommendation Engine', required: true,  description: 'Generate prioritized recommendations' },
      { name: 'Explanation Engine',    required: true,  description: 'Generate explainability data' },
    ],
  },
  'simulation': {
    name: 'Investment Growth Simulation',
    description: 'Model and compare investment scenarios',
    modules: [
      { name: 'Context Manager',       required: true,  description: 'Load user profile' },
      { name: 'Simulation Engine',     required: true,  description: 'Run baseline scenario' },
      { name: 'Comparison Engine',     required: true,  description: 'Run alternative scenario and compare' },
      { name: 'Goal Integration',      required: false, description: 'Link simulation to existing goals', condition: 'hasRelatedGoal' },
      { name: 'Recommendation Engine', required: true,  description: 'Generate recommendations' },
      { name: 'Explanation Engine',    required: true,  description: 'Generate explainability data' },
    ],
  },
  'portfolio': {
    name: 'Portfolio Analysis',
    description: 'Analyze portfolio health and diversification',
    modules: [
      { name: 'Context Manager',       required: true,  description: 'Load portfolio data' },
      { name: 'Portfolio Analyzer',    required: true,  description: 'Analyze diversification and concentration' },
      { name: 'Sector Analyzer',      required: true,  description: 'Break down sector allocation' },
      { name: 'Risk Engine',          required: true,  description: 'Assess portfolio risk' },
      { name: 'Recommendation Engine', required: true,  description: 'Generate rebalancing suggestions' },
      { name: 'Explanation Engine',    required: true,  description: 'Generate explainability data' },
    ],
  },
  'health': {
    name: 'Financial Health Assessment',
    description: 'Comprehensive financial wellness evaluation',
    modules: [
      { name: 'Context Manager',       required: true,  description: 'Load financial profile' },
      { name: 'Income Analyzer',       required: true,  description: 'Analyze income and savings' },
      { name: 'Debt Analyzer',        required: true,  description: 'Analyze debt-to-income ratio' },
      { name: 'Emergency Fund Check',  required: true,  description: 'Verify emergency fund adequacy' },
      { name: 'Investment Analyzer',   required: true,  description: 'Evaluate investment rate' },
      { name: 'Decision Composer',     required: true,  description: 'Compute overall health score' },
      { name: 'Explanation Engine',    required: true,  description: 'Generate explainability data' },
    ],
  },
  'knowledge': {
    name: 'Financial Knowledge',
    description: 'Retrieve and explain financial concepts',
    modules: [
      { name: 'Knowledge Engine',     required: true,  description: 'Search knowledge base' },
      { name: 'Source Ranker',         required: true,  description: 'Rank and verify sources' },
      { name: 'Explanation Engine',    required: true,  description: 'Simplify for user' },
    ],
  },
};

/**
 * Generate an execution plan for a given workflow
 * @param {string} intent - Workflow intent
 * @param {object} context - Available context data
 * @param {object} options - Additional options (goalType, scenarioType, etc.)
 * @returns {object} { workflow, modules, timeline }
 */
export function generateExecutionPlan(intent, context, options = {}) {
  const definition = workflowDefinitions[intent];
  if (!definition) {
    return {
      workflow: { name: 'Unknown Workflow', description: 'Unrecognized intent' },
      modules: [],
      timeline: [],
    };
  }

  // Filter modules based on conditions
  const activeModules = definition.modules.filter(mod => {
    if (mod.required) return true;
    if (mod.condition === 'always') return true;
    if (mod.condition === 'isAssetGoal') {
      return ['house', 'car', 'land'].includes(options.goalType);
    }
    if (mod.condition === 'hasRelatedGoal') {
      return context.goals && context.goals.length > 0;
    }
    return true;
  });

  // Build timeline for UI
  const timeline = [
    { label: 'Intent Detection', detail: `Detected: ${definition.name}`, status: 'done' },
    { label: 'Context Collection', detail: 'User profile loaded', status: 'done' },
    ...activeModules.map(mod => ({
      label: mod.name,
      detail: mod.description,
      status: 'pending',
    })),
  ];

  return {
    workflow: { name: definition.name, description: definition.description },
    modules: activeModules,
    timeline,
  };
}

/**
 * Get the required data fields for a workflow
 */
export function getRequiredFields(intent, options = {}) {
  switch (intent) {
    case 'goal-planning':
      return getGoalPlanningFields(options.goalType);
    case 'simulation':
      return getSimulationFields(options.scenarioType);
    case 'health':
      return getHealthFields();
    default:
      return [];
  }
}

function getGoalPlanningFields(goalType) {
  const base = ['monthlyIncome', 'monthlyExpenses', 'monthlyEMIs', 'currentSavings'];
  
  // goalAmount and timeline are always needed but may come from query or defaults
  const goalFields = ['goalAmount', 'goalTimeline'];
  
  // Asset goals also need loan preference
  if (['house', 'car', 'land'].includes(goalType)) {
    return [...goalFields, ...base, 'downPaymentPct'];
  }
  
  return [...goalFields, ...base];
}

function getSimulationFields(scenarioType) {
  switch (scenarioType) {
    case 'increaseSIP':
    case 'decreaseSIP':
      return ['currentSIP', 'newSIPAmount'];
    case 'changeDuration':
      return ['monthlyAmount', 'currentDuration', 'newDuration'];
    case 'comparePlans':
      return ['planA_amount', 'planA_duration', 'planB_amount', 'planB_duration'];
    case 'lumpSum':
      return ['lumpSumAmount', 'monthlyAmount', 'duration'];
    case 'delayStart':
      return ['monthlyAmount', 'delayYears', 'totalDuration'];
    default:
      return ['monthlyAmount', 'duration'];
  }
}

function getHealthFields() {
  return ['monthlyIncome', 'monthlyExpenses', 'monthlySavings', 'monthlyEMIs', 'emergencyFund', 'hasInsurance', 'monthlyInvestments'];
}

/**
 * Field metadata for building collection forms
 */
export const fieldMetadata = {
  monthlyIncome:    { label: 'Monthly Income',        type: 'currency', min: 10000, max: 1000000, step: 5000, placeholder: '₹80,000', quickOptions: [50000, 80000, 100000, 150000] },
  monthlyExpenses:  { label: 'Monthly Expenses',      type: 'currency', min: 5000,  max: 500000,  step: 5000, placeholder: '₹40,000', quickOptions: [25000, 40000, 60000, 80000] },
  monthlyEMIs:      { label: 'Existing Monthly EMIs',  type: 'currency', min: 0,     max: 200000,  step: 1000, placeholder: '₹0',      quickOptions: [0, 5000, 10000, 20000] },
  monthlySavings:   { label: 'Monthly Savings',       type: 'currency', min: 0,     max: 500000,  step: 2000, placeholder: '₹15,000', quickOptions: [5000, 10000, 15000, 25000] },
  monthlyInvestments:{ label: 'Monthly Investments',  type: 'currency', min: 0,     max: 500000,  step: 2000, placeholder: '₹12,000', quickOptions: [5000, 10000, 15000, 25000] },
  currentSavings:   { label: 'Current Savings (for this goal)', type: 'currency', min: 0, max: 10000000, step: 10000, placeholder: '₹2,00,000', quickOptions: [0, 100000, 200000, 500000] },
  emergencyFund:    { label: 'Emergency Fund Balance', type: 'currency', min: 0,    max: 5000000, step: 10000, placeholder: '₹1,80,000', quickOptions: [0, 100000, 200000, 500000] },
  hasInsurance:     { label: 'Do you have life/health insurance?', type: 'boolean', quickOptions: ['Yes', 'No'] },
  goalAmount:       { label: 'Target Amount',          type: 'currency', min: 50000, max: 100000000, step: 100000, placeholder: '₹30,00,000', quickOptions: [1000000, 2500000, 5000000, 10000000] },
  goalTimeline:     { label: 'Timeline (years)',       type: 'number',   min: 1,     max: 40,       step: 1,     placeholder: '7 years', quickOptions: [3, 5, 7, 10, 15] },
  downPaymentPct:   { label: 'Down Payment (%)',       type: 'percentage', min: 10, max: 50, step: 5, placeholder: '20%', quickOptions: [10, 15, 20, 25] },
  currentSIP:       { label: 'Current Monthly SIP',    type: 'currency', min: 500,   max: 500000,  step: 1000, placeholder: '₹5,000',  quickOptions: [3000, 5000, 10000, 15000] },
  newSIPAmount:     { label: 'New SIP Amount',          type: 'currency', min: 500,   max: 500000,  step: 1000, placeholder: '₹10,000', quickOptions: [5000, 10000, 15000, 25000] },
  monthlyAmount:    { label: 'Monthly Investment',      type: 'currency', min: 500,   max: 500000,  step: 1000, placeholder: '₹5,000',  quickOptions: [3000, 5000, 10000, 15000] },
  duration:         { label: 'Investment Period (years)',type: 'number',   min: 1,     max: 40,       step: 1,     placeholder: '15 years', quickOptions: [5, 10, 15, 20, 25] },
  currentDuration:  { label: 'Current Plan Duration (years)', type: 'number', min: 1, max: 40, step: 1, placeholder: '10 years', quickOptions: [5, 10, 15, 20] },
  newDuration:      { label: 'New Duration (years)',    type: 'number',   min: 1,     max: 40,       step: 1,     placeholder: '15 years', quickOptions: [5, 10, 15, 20, 25] },
  lumpSumAmount:    { label: 'Lump Sum Amount',         type: 'currency', min: 10000, max: 10000000, step: 50000, placeholder: '₹1,00,000', quickOptions: [50000, 100000, 500000, 1000000] },
  delayYears:       { label: 'Years of Delay',          type: 'number',   min: 1,     max: 10,       step: 1,     placeholder: '3 years', quickOptions: [1, 2, 3, 5] },
  totalDuration:    { label: 'Total Investment Period (years)', type: 'number', min: 5, max: 40, step: 1, placeholder: '15 years', quickOptions: [10, 15, 20, 25] },
  planA_amount:     { label: 'Plan A — Monthly Amount',  type: 'currency', min: 500,   max: 500000, step: 1000, placeholder: '₹5,000', quickOptions: [3000, 5000, 10000, 15000] },
  planA_duration:   { label: 'Plan A — Duration (years)',type: 'number',   min: 1,     max: 40,      step: 1,    placeholder: '10 years', quickOptions: [5, 10, 15, 20] },
  planB_amount:     { label: 'Plan B — Monthly Amount',  type: 'currency', min: 500,   max: 500000, step: 1000, placeholder: '₹10,000', quickOptions: [5000, 10000, 15000, 25000] },
  planB_duration:   { label: 'Plan B — Duration (years)',type: 'number',   min: 1,     max: 40,      step: 1,    placeholder: '15 years', quickOptions: [5, 10, 15, 20] },
};
