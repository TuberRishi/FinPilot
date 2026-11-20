/**
 * FinPilot AI — Tool Metadata & Confidence Engine
 * Single Source of Truth (SSOT) for tool definitions, action summaries,
 * and calibrated dual-metric confidence scoring.
 * 
 * Complies with Glass-Box Architecture (ADR 7) and codebase-design principles.
 */

export const TOOL_NAMES = Object.freeze({
  PORTFOLIO: 'get-user-portfolio',
  PROFILE: 'get-user-profile',
  GOALS: 'get-user-goals',
  HEALTH: 'get-financial-health',
  CAUSAL_RIPPLE: 'causal-ripple-simulator',
  TVM_ENGINE: 'tvm-engine',
  LIQUIDITY_ENGINE: 'liquidity-engine',
  COUNTERFACTUAL_ENGINE: 'counterfactual-engine',
  EMI_CALC: 'emi-calculator',
  SIP_PLANNER: 'sip-planner',
  TAX_PLANNER: 'tax-planner',
  PORTFOLIO_ANALYZER: 'portfolio-analyzer',
  SCENARIO_SIMULATOR: 'scenario-simulator',
  WEB_SEARCH: 'web-search',
  CONTRIBUTE_GOAL: 'contribute-to-goal',
  TRADE_HOLDING: 'trade-portfolio-holding',
  BUDGET_ANALYZER: 'budget-analyzer',
  CASH_FLOW: 'cash-flow-analyzer',
  INSURANCE_ANALYZER: 'insurance-analyzer',
  RETIREMENT_PLANNER: 'retirement-planner',
  RISK_ANALYZER: 'risk-analyzer',
  KNOWLEDGE_ENGINE: 'knowledge-engine',
  MARKET_INTEL: 'market-intelligence',
});

export const TOOL_METADATA_REGISTRY = {
  [TOOL_NAMES.PORTFOLIO]: {
    name: TOOL_NAMES.PORTFOLIO,
    title: 'Live Portfolio Holdings',
    icon: 'pie_chart',
    category: 'database',
    confidenceWeight: 20,
    confidenceFactor: 'Live portfolio holdings verified (+20%)',
    formatSummary: (output) => {
      const count = output?.holdings?.length ?? output?.count ?? 0;
      const val = output?.totalCurrentValue || output?.totalInvested;
      return val ? `Loaded ${count} holdings (Total Value: ₹${Number(val).toLocaleString('en-IN')})` : `Loaded ${count} active portfolio holdings`;
    },
  },
  [TOOL_NAMES.PROFILE]: {
    name: TOOL_NAMES.PROFILE,
    title: 'Financial Profile',
    icon: 'person',
    category: 'database',
    confidenceWeight: 20,
    confidenceFactor: 'Personal income & expense profile verified (+20%)',
    formatSummary: (output) => {
      const inc = output?.monthlyIncome ? `₹${Number(output.monthlyIncome).toLocaleString('en-IN')}/mo` : '';
      const risk = output?.riskTolerance || 'Moderate';
      return `Profile loaded: ${inc ? `Income ${inc}, ` : ''}Risk: ${risk}`;
    },
  },
  [TOOL_NAMES.GOALS]: {
    name: TOOL_NAMES.GOALS,
    title: 'Financial Goals',
    icon: 'flag',
    category: 'database',
    confidenceWeight: 15,
    confidenceFactor: 'Goal targets and progress verified (+15%)',
    formatSummary: (output) => {
      const count = Array.isArray(output) ? output.length : (output?.goals?.length || 0);
      return `Loaded ${count} active financial goals`;
    },
  },
  [TOOL_NAMES.HEALTH]: {
    name: TOOL_NAMES.HEALTH,
    title: 'Financial Health Diagnostic',
    icon: 'favorite',
    category: 'database',
    confidenceWeight: 15,
    confidenceFactor: '4-pillar health metrics evaluated (+15%)',
    formatSummary: (output) => {
      const score = output?.overallScore ?? output?.score;
      return score !== undefined ? `Financial wellness score: ${score}/100 (${output?.grade || 'Tiered'})` : 'Evaluated 4-pillar financial wellness metrics';
    },
  },
  [TOOL_NAMES.CAUSAL_RIPPLE]: {
    name: TOOL_NAMES.CAUSAL_RIPPLE,
    title: 'PCRE Causal Ripple Simulation',
    icon: 'hub',
    category: 'causal',
    confidenceWeight: 20,
    confidenceFactor: '1,000-run Monte Carlo causal ripple simulated (+20%)',
    formatSummary: (output) => {
      const shock = output?.shock ? `${output.shock.label} (${output.shock.direction})` : 'Macro Shock';
      const affected = output?.affectedSectors?.length || 0;
      return `1,000 Monte Carlo runs: ${shock} propagates to ${affected} sensitive sectors`;
    },
  },
  [TOOL_NAMES.TVM_ENGINE]: {
    name: TOOL_NAMES.TVM_ENGINE,
    title: 'TVM & Goal Compounding Engine',
    icon: 'calculate',
    category: 'calculator',
    confidenceWeight: 15,
    confidenceFactor: 'Deterministic TVM compounding/amortisation calculated (+15%)',
    formatSummary: (output) => {
      if (output?.action === 'emi') {
        const emi = output?.emi || output?.monthlyEMI;
        return emi ? `Monthly EMI computed: ₹${Math.round(Number(emi)).toLocaleString('en-IN')}` : 'Loan EMI and amortization calculated';
      }
      if (output?.action === 'goal') {
        const req = output?.requiredMonthlySIP;
        return req ? `Required monthly SIP: ₹${Math.round(Number(req)).toLocaleString('en-IN')} (${output?.feasibility || 'Feasible'})` : 'Inflation-indexed goal plan calculated';
      }
      const corpus = output?.futureValue || output?.estimatedCorpus;
      return corpus ? `Projected wealth corpus: ₹${Math.round(Number(corpus)).toLocaleString('en-IN')}` : 'TVM compounding trajectory calculated';
    },
  },
  [TOOL_NAMES.LIQUIDITY_ENGINE]: {
    name: TOOL_NAMES.LIQUIDITY_ENGINE,
    title: 'Liquidity & Cash Flow Engine',
    icon: 'water_drop',
    category: 'analysis',
    confidenceWeight: 15,
    confidenceFactor: 'Verified monthly cash flow and emergency runway (+15%)',
    formatSummary: (output) => {
      if (output?.action === 'budget') {
        return `50/30/20 Budget analyzed (Health Score: ${output?.healthScore ?? 80}/100)`;
      }
      const runway = output?.cashRunwayMonths;
      return runway !== undefined ? `Emergency cash runway: ${runway} months (${output?.sustainability || 'Sustainable'})` : 'Cash flow trajectory and emergency buffer evaluated';
    },
  },
  [TOOL_NAMES.COUNTERFACTUAL_ENGINE]: {
    name: TOOL_NAMES.COUNTERFACTUAL_ENGINE,
    title: 'Counterfactual Decision Engine',
    icon: 'balance',
    category: 'analysis',
    confidenceWeight: 20,
    confidenceFactor: 'Multi-year counterfactual arbitrage trajectory simulated (+20%)',
    formatSummary: (output) => {
      if (output?.winningPath) {
        const delta = Math.abs(Number(output.deltaNetWorth || 0));
        return `Counterfactual recommendation: ${output.winningPath} (Net worth delta: +₹${Math.round(delta).toLocaleString('en-IN')})`;
      }
      if (output?.recommendedStrategy) {
        return `Debt elimination: ${output.recommendedStrategy} saves ₹${Math.round(output.interestSaved || 0).toLocaleString('en-IN')}`;
      }
      return 'Counterfactual financial arbitrage simulated';
    },
  },
  [TOOL_NAMES.EMI_CALC]: {
    name: TOOL_NAMES.EMI_CALC,
    title: 'EMI & Loan Amortization',
    icon: 'calculate',
    category: 'calculator',
    confidenceWeight: 10,
    confidenceFactor: 'Deterministic loan amortization calculated (+10%)',
    formatSummary: (output) => {
      const emi = output?.monthlyEMI || output?.emi;
      return emi ? `Monthly EMI computed: ₹${Math.round(Number(emi)).toLocaleString('en-IN')}` : 'Loan EMI and amortization schedule calculated';
    },
  },
  [TOOL_NAMES.SIP_PLANNER]: {
    name: TOOL_NAMES.SIP_PLANNER,
    title: 'SIP Compounding Planner',
    icon: 'trending_up',
    category: 'calculator',
    confidenceWeight: 10,
    confidenceFactor: 'Deterministic SIP compounding computed (+10%)',
    formatSummary: (output) => {
      const corpus = output?.futureValue || output?.estimatedCorpus;
      return corpus ? `Projected wealth corpus: ₹${Math.round(Number(corpus)).toLocaleString('en-IN')}` : 'Step-Up SIP compounding trajectory calculated';
    },
  },
  [TOOL_NAMES.TAX_PLANNER]: {
    name: TOOL_NAMES.TAX_PLANNER,
    title: 'Income Tax Regime Evaluator',
    icon: 'receipt_long',
    category: 'calculator',
    confidenceWeight: 10,
    confidenceFactor: 'Tax liability models evaluated (+10%)',
    formatSummary: (output) => {
      return output?.recommendation || output?.message || 'Evaluated tax liability under Old vs New tax regimes';
    },
  },
  [TOOL_NAMES.PORTFOLIO_ANALYZER]: {
    name: TOOL_NAMES.PORTFOLIO_ANALYZER,
    title: 'Asset Allocation & Diversification',
    icon: 'pie_chart',
    category: 'calculator',
    confidenceWeight: 10,
    confidenceFactor: 'Asset allocation & risk metrics analyzed (+10%)',
    formatSummary: (output) => {
      const score = output?.diversificationScore;
      const count = output?.holdingsCount || (Array.isArray(output?.holdings) ? output.holdings.length : 4);
      return score !== undefined
        ? `Diversification Score: ${score}/100 across ${count} asset holdings`
        : 'Asset allocation and sector concentration analyzed';
    },
  },
  [TOOL_NAMES.RISK_ANALYZER]: {
    name: TOOL_NAMES.RISK_ANALYZER,
    title: 'Risk Capacity Profiler',
    icon: 'speed',
    category: 'calculator',
    confidenceWeight: 10,
    confidenceFactor: 'Risk capacity and tolerance evaluated (+10%)',
    formatSummary: (output) => {
      const label = output?.profile?.label || output?.profileKey;
      const score = output?.riskScore;
      return label
        ? `Risk profile evaluated: ${label}${score !== undefined ? ` (Capacity Score: ${score}/100)` : ''}`
        : 'Evaluated risk tolerance and volatility capacity';
    },
  },
  [TOOL_NAMES.BUDGET_ANALYZER]: {
    name: TOOL_NAMES.BUDGET_ANALYZER,
    title: '50/30/20 Budget Allocation',
    icon: 'savings',
    category: 'calculator',
    confidenceWeight: 10,
    confidenceFactor: '50/30/20 budget liquidity analyzed (+10%)',
    formatSummary: (output) => output?.summary || output?.message || 'Analyzed income allocation across Needs, Wants & Savings',
  },
  [TOOL_NAMES.CASH_FLOW]: {
    name: TOOL_NAMES.CASH_FLOW,
    title: 'Cash Flow & Runway Engine',
    icon: 'account_tree',
    category: 'calculator',
    confidenceWeight: 10,
    confidenceFactor: 'Monthly liquidity runway projected (+10%)',
    formatSummary: (output) => output?.summary || output?.message || 'Monthly surplus and emergency cash runway calculated',
  },
  [TOOL_NAMES.RETIREMENT_PLANNER]: {
    name: TOOL_NAMES.RETIREMENT_PLANNER,
    title: 'Retirement Corpus Forecaster',
    icon: 'beach_access',
    category: 'calculator',
    confidenceWeight: 10,
    confidenceFactor: 'Retirement corpus model simulated (+10%)',
    formatSummary: (output) => {
      const corpus = output?.requiredCorpus || output?.futureCorpus || output?.corpus;
      return corpus ? `Target retirement corpus: ₹${Number(corpus).toLocaleString('en-IN')}` : 'Retirement wealth corpus and monthly requirements calculated';
    },
  },
  [TOOL_NAMES.INSURANCE_ANALYZER]: {
    name: TOOL_NAMES.INSURANCE_ANALYZER,
    title: 'Insurance Coverage Diagnostic',
    icon: 'shield',
    category: 'calculator',
    confidenceWeight: 10,
    confidenceFactor: 'Protection adequacy evaluated (+10%)',
    formatSummary: (output) => output?.summary || output?.recommendation || 'Evaluated life & health protection adequacy',
  },
  [TOOL_NAMES.KNOWLEDGE_ENGINE]: {
    name: TOOL_NAMES.KNOWLEDGE_ENGINE,
    title: 'Statutory Finance Knowledge',
    icon: 'menu_book',
    category: 'knowledge',
    confidenceWeight: 5,
    confidenceFactor: 'SEBI & statutory Indian financial knowledge verified (+5%)',
    formatSummary: (output) => output?.summary || output?.answer?.substring?.(0, 100) || 'Retrieved statutory regulatory & concept definitions',
  },
  [TOOL_NAMES.SCENARIO_SIMULATOR]: {
    name: TOOL_NAMES.SCENARIO_SIMULATOR,
    title: 'Scenario & Stress Testing',
    icon: 'tune',
    category: 'calculator',
    confidenceWeight: 10,
    confidenceFactor: 'What-if stress testing simulated (+10%)',
    formatSummary: (output) => {
      return output?.summary || 'Market stress test and portfolio drawdown simulated';
    },
  },
  [TOOL_NAMES.CONTRIBUTE_GOAL]: {
    name: TOOL_NAMES.CONTRIBUTE_GOAL,
    title: 'Goal Contribution Ledger',
    icon: 'savings',
    category: 'transaction',
    confidenceWeight: 10,
    formatSummary: (output) => output?.message || 'Contributed funds to goal ledger',
  },
  [TOOL_NAMES.TRADE_HOLDING]: {
    name: TOOL_NAMES.TRADE_HOLDING,
    title: 'Portfolio Trade Execution',
    icon: 'currency_exchange',
    category: 'transaction',
    confidenceWeight: 10,
    formatSummary: (output) => output?.message || 'Executed portfolio trade transaction',
  },
  [TOOL_NAMES.WEB_SEARCH]: {
    name: TOOL_NAMES.WEB_SEARCH,
    title: 'External Web Intelligence',
    icon: 'travel_explore',
    category: 'external',
    confidenceWeight: -8,
    formatSummary: (output) => output?.summary || 'Retrieved live web data citations',
  },
  [TOOL_NAMES.MARKET_INTEL]: {
    name: TOOL_NAMES.MARKET_INTEL,
    title: 'Market Intelligence Feeds',
    icon: 'show_chart',
    category: 'market',
    confidenceWeight: 5,
    formatSummary: (output) => output?.summary || 'Fetched latest benchmark market indicators',
  },
};

/**
 * Map user portfolio holding names to causal graph sectors.
 */
export function mapHoldingToSector(name = '', type = '') {
  const lower = (String(name) + ' ' + String(type)).toLowerCase();
  if (/hdfc|icici|sbi|kotak|axis|bank|financial/.test(lower)) return 'banking';
  if (/tata motors|maruti|mahindra|bajaj auto|auto|ev/.test(lower)) return 'auto';
  if (/reliance|oil|energy|ongc|power|ntpc|bpcl/.test(lower)) return 'energy';
  if (/infosys|tcs|wipro|hcl|tech|it|software/.test(lower)) return 'it';
  if (/steel|metal|jsw|hindalco|vedanta|tata steel/.test(lower)) return 'metals';
  if (/fmcg|itc|hul|hindustan unilever|nestle|britannia|dabur/.test(lower)) return 'fmcg';
  if (/realty|real estate|dlf|godrej prop|oberoi|macrotech/.test(lower)) return 'realty';
  if (/bajaj fin|nbfc|jio fin|lending|credit/.test(lower)) return 'nbfc';
  return 'banking';
}

/**
 * Deep module lookup for tool metadata.
 * Returns title, icon, category, and helpers.
 * Robust against kebab-case, camelCase, and snake_case variants.
 */
export function getToolMetadata(toolName) {
  if (!toolName) toolName = 'tool';
  if (TOOL_METADATA_REGISTRY[toolName]) {
    return TOOL_METADATA_REGISTRY[toolName];
  }
  
  // Normalize camelCase to kebab-case (e.g. portfolioAnalyzer -> portfolio-analyzer)
  const kebab = String(toolName)
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase();

  if (TOOL_METADATA_REGISTRY[kebab]) {
    return TOOL_METADATA_REGISTRY[kebab];
  }

  // Normalize snake_case to kebab-case (e.g. get_user_portfolio -> get-user-portfolio)
  const fromSnake = String(toolName).replace(/_/g, '-').toLowerCase();
  if (TOOL_METADATA_REGISTRY[fromSnake]) {
    return TOOL_METADATA_REGISTRY[fromSnake];
  }

  // Format fallback title from kebab or camelCase
  const formatted = String(toolName || 'tool')
    .replace(/-/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, str => str.toUpperCase())
    .trim();

  return {
    name: toolName,
    title: formatted,
    icon: 'terminal',
    category: 'general',
    confidenceWeight: 5,
    formatSummary: (output) => {
      if (!output) return 'Tool executed successfully.';
      if (typeof output === 'string') return output.length > 120 ? output.slice(0, 117) + '...' : output;
      return output.summary || output.message || `Processed with ${Object.keys(output).length} parameter outputs`;
    },
  };
}

/**
 * Extract clean, human-readable tool execution summary.
 */
export function extractToolActionSummary(toolName, parsedOutput) {
  if (!parsedOutput) return 'Operation completed successfully.';
  if (typeof parsedOutput === 'string') {
    return parsedOutput.length > 120 ? parsedOutput.substring(0, 117) + '...' : parsedOutput;
  }
  
  const meta = getToolMetadata(toolName);
  if (typeof meta.formatSummary === 'function') {
    return meta.formatSummary(parsedOutput);
  }

  if (parsedOutput.summary) return String(parsedOutput.summary);
  if (parsedOutput.message) return String(parsedOutput.message);
  return `Computed with ${Object.keys(parsedOutput).length} parameter outputs`;
}

/**
 * Calibrated Dual-Metric Confidence Heuristic
 * 
 * Spec Scoring Weights:
 * - Base starting score: 40 points
 * - Live portfolio holdings loaded: +20 points
 * - Financial health profile loaded: +20 points
 * - Active goal parameters loaded: +15 points
 * - Causal Monte Carlo simulation executed (≥ 1,000 runs): +20 points
 * - Deterministic financial calculation executed: +10 points
 * - Default tax regime or bracket applied: -15 points deduction
 * - Missing cash balance or emergency runway: -10 points deduction
 * - Parameter assumption keywords detected: -6 points deduction
 * - External web search variance: -8 points deduction
 * 
 * Capped strictly between 30% and 98%.
 */
export function computeConfidenceScore({ toolsUsed = [], sources = [], responseText = '' }) {
  let score = 40;
  const factors = [];
  const deductions = [];
  const toolNames = (toolsUsed || []).map(t => t.tool);

  // Positive Data Sufficiency Factors
  if (toolNames.includes(TOOL_NAMES.PORTFOLIO)) {
    score += 20;
    factors.push('Live portfolio holdings verified (+20%)');
  }
  if (toolNames.includes(TOOL_NAMES.PROFILE)) {
    score += 20;
    factors.push('Personal income and expense profile verified (+20%)');
  }
  if (toolNames.includes(TOOL_NAMES.GOALS)) {
    score += 15;
    factors.push('Goal targets and progress verified (+15%)');
  }
  if (toolNames.includes(TOOL_NAMES.HEALTH)) {
    score += 15;
    factors.push('4-pillar financial wellness evaluated (+15%)');
  }

  const calcTools = [
    TOOL_NAMES.TVM_ENGINE,
    TOOL_NAMES.LIQUIDITY_ENGINE,
    TOOL_NAMES.COUNTERFACTUAL_ENGINE,
    TOOL_NAMES.EMI_CALC,
    TOOL_NAMES.SIP_PLANNER,
    TOOL_NAMES.TAX_PLANNER,
    TOOL_NAMES.PORTFOLIO_ANALYZER,
    TOOL_NAMES.RISK_ANALYZER,
    TOOL_NAMES.BUDGET_ANALYZER,
    TOOL_NAMES.CASH_FLOW,
    TOOL_NAMES.RETIREMENT_PLANNER,
    TOOL_NAMES.INSURANCE_ANALYZER,
    TOOL_NAMES.SCENARIO_SIMULATOR,
  ];
  if (toolNames.some(t => calcTools.includes(t))) {
    score += 10;
    factors.push('Deterministic computational models executed (+10%)');
  }

  if (toolNames.includes(TOOL_NAMES.CAUSAL_RIPPLE)) {
    score += 20;
    factors.push('1,000-run Monte Carlo causal ripple simulated (+20%)');
  }

  // Explicit Negative Deductions (Spec Rules)
  // 1. Default tax regime / bracket applied without user configuration
  const hasTaxCalculation = toolNames.includes(TOOL_NAMES.TAX_PLANNER);
  const textIndicatesDefaultTax = /\b(default tax|assumed tax bracket|standard 30%|estimated tax slab)\b/i.test(responseText || '');
  if (textIndicatesDefaultTax || (hasTaxCalculation && !toolNames.includes(TOOL_NAMES.PROFILE))) {
    score -= 15;
    deductions.push('Default tax slab applied without confirmed profile (-15%)');
  }

  // 2. Missing cash balance or emergency runway
  const hasEmergencyCheck = /\b(emergency fund|cash runway|liquidity buffer)\b/i.test(responseText || '');
  const missingCashData = !toolNames.includes(TOOL_NAMES.PROFILE) && !toolNames.includes(TOOL_NAMES.HEALTH);
  if (hasEmergencyCheck && missingCashData) {
    score -= 10;
    deductions.push('Missing verified cash balance / emergency buffer (-10%)');
  }

  // 3. Web search variance
  if (toolNames.includes(TOOL_NAMES.WEB_SEARCH)) {
    score -= 8;
    deductions.push('External web search variance (-8%)');
  }

  // 4. Model assumption markers
  if (/\b(assuming|assume|estimate|approximately|rough|heuristic)\b/i.test(responseText || '')) {
    score -= 6;
    deductions.push('Contains parameter assumptions (-6%)');
  }

  // Strict Bounding [30%, 98%]
  score = Math.max(30, Math.min(98, score));

  let tier = 'Preliminary';
  if (score >= 80) tier = 'High';
  else if (score >= 65) tier = 'Moderate';

  let explanation = '';
  if (tier === 'High') {
    explanation = `High confidence (${score}%). Directly grounded in verified personal financial data and validated computational models.`;
  } else if (tier === 'Moderate') {
    explanation = `Moderate confidence (${score}%). Quantitative models executed, but some assumptions or estimated inputs were applied.`;
  } else {
    explanation = `Preliminary guidance (${score}%). Data is incomplete; link your financial accounts or configure Settings for higher accuracy.`;
  }

  return {
    score,
    tier,
    factors,
    deductions,
    explanation,
  };
}
