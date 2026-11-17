/**
 * FinPilot AI — Research Skills Registry
 * 
 * Central registry of advanced financial research strategies and decision engines.
 * Each skill represents a multi-hop quantitative research framework (counterfactual,
 * stochastic Monte Carlo, statutory tax optimization, debt payoff, or macro stress testing).
 * 
 * Used by:
 * 1. Slash command menu in the Conversational Workspace (/dashboard/workspace)
 * 2. Query Classifier for autonomous semantic auto-triggering
 * 3. LangGraph Orchestrator for structured Due Diligence Dossier generation
 */

export const RESEARCH_SKILLS = [
  {
    id: 'counterfactual',
    command: '/counterfactual',
    name: 'Counterfactual Arbitrage',
    icon: 'balance',
    category: 'Capital Allocation Strategy',
    summary: 'Compare loan prepayment vs. equity compounding with tax drag.',
    description: `Simulates two parallel financial trajectories (Path A vs. Path B) over a 10–25 year horizon. 
Mathematically weighs guaranteed debt interest savings against compounding index equity returns, accounting for Section 24(b) home loan tax deduction loss vs. 12.5% Long-Term Capital Gains (LTCG) tax drag. 
Outputs a year-by-year net worth delta curve and calculates the exact crossover inflection point (t*).`,
    promptTemplate: 'Prepay ₹45L home loan at 8.75% vs invest in Nifty 50 at 12%: Which yields higher net worth after tax over 15 years?',
    triggerKeywords: [
      'prepay', 'prepayment', 'loan vs invest', 'invest vs prepay', 
      'pay off debt vs invest', 'rent vs buy', 'counterfactual', 'arbitrage'
    ],
  },
  {
    id: 'stress-test',
    command: '/stress-test',
    name: 'Macro Shockwave Matrix',
    icon: 'electric_bolt',
    category: 'Macroeconomic Risk',
    summary: 'Stress-test portfolio & loans against simultaneous macro shocks.',
    description: `Executes a 12-node Directed Acyclic Graph (DAG) causal ripple simulation combining 4 macro nodes (RBI Repo Rate, USD/INR, Crude Oil, FII Flows) and 8 sector nodes. 
Connects directly to your live MongoDB holdings to compute portfolio drawdown boundaries, EMI rate hike sensitivity, and 1,000-run Monte Carlo probability distributions.`,
    promptTemplate: 'Simulate a 50 bps RBI repo rate hike combined with a 15% crude oil surge on my portfolio holdings.',
    triggerKeywords: [
      'stress test', 'macro shock', 'repo rate hike', 'crude oil', 
      'causal ripple', 'rate hike', 'market crash', 'drawdown'
    ],
  },
  {
    id: 'fire-sim',
    command: '/fire-sim',
    name: 'FIRE & Retirement Sim',
    icon: 'trending_up',
    category: 'Stochastic Retirement',
    summary: '1,000 Monte Carlo runs testing safe withdrawal rate & sequence of returns.',
    description: `Evaluates Financial Independence, Retire Early (FIRE) feasibility. 
Replaces fragile linear calculations with 1,000 stochastic runs modeling Sequence of Returns Risk (SRR). 
Calibrated for Indian inflation (6–7%) using an initial Safe Withdrawal Rate (SWR) of 2.75%–3.0% (33x–36x expenses) across a 3-Bucket model (Cash 3y, Debt 7y, Equity 10y+).`,
    promptTemplate: 'Stress-test my retirement plan for a ₹1.5L/month lifestyle with 6.5% inflation and age 45 retirement target.',
    triggerKeywords: [
      'fire', 'retirement', 'safe withdrawal rate', 'swr', 
      'sequence of returns', 'pension', 'corpus longevity', 'probability of ruin'
    ],
  },
  {
    id: 'tax-optimize',
    command: '/tax-optimize',
    name: 'Tax Regime Optimizer',
    icon: 'receipt_long',
    category: 'Finance Act 2024 Statutory Engine',
    summary: 'Section 115BAC revised slabs vs. Old Regime with 80C, NPS & 24(b).',
    description: `Calculates exact direct tax liability under Union Budget Finance Act 2024–25 (AY 2025–26). 
Compares Section 115BAC revised slabs (₹3L–7L at 5%, ₹75,000 standard deduction, Section 87A rebate up to ₹7.75L gross salary) against Old Regime deductions (80C ₹1.5L, 80CCD(1B) NPS ₹50K, 24b Home Loan ₹2L). 
Computes the exact deduction break-even point.`,
    promptTemplate: 'Optimize my tax under Finance Act 2024 for ₹18L income comparing New vs Old Regime with 80C, NPS, and home loan.',
    triggerKeywords: [
      'tax regime', 'old vs new', 'section 115bac', '80c', 
      'nps deduction', 'standard deduction', 'tax optimize', 'finance act 2024'
    ],
  },
  {
    id: 'debt-avalanche',
    command: '/debt-avalanche',
    name: 'Accelerated Debt Payoff',
    icon: 'money_off',
    category: 'Debt Elimination Strategy',
    summary: 'Compare Debt Avalanche (highest APR) vs Snowball (lowest balance).',
    description: `Runs a month-by-month discrete debt payoff simulation across all user liabilities. 
Compares the mathematical Avalanche strategy (highest interest rate first) against the behavioral Snowball strategy (smallest balance first). 
Calculates exact rupee interest savings, debt-free date acceleration, and rollover payment streams.`,
    promptTemplate: 'Optimize debt payoff across my ₹35L home loan at 8.5%, ₹4L car loan at 9.2%, and ₹2L personal loan at 13.5%.',
    triggerKeywords: [
      'debt avalanche', 'debt snowball', 'pay off debt', 'debt free', 
      'accelerate loan', 'multiple loans', 'debt payoff'
    ],
  },
  {
    id: 'liquidity-runway',
    command: '/liquidity-runway',
    name: 'Liquidity & Runway Test',
    icon: 'water_drop',
    category: 'Emergency Buffer & Health',
    summary: 'Simulate 3, 6, and 12-month zero-income survival horizon.',
    description: `Tests financial resilience against sudden income disruption or medical shock. 
Evaluates monthly fixed commitments (needs + EMIs) against liquid assets, calculating total runway in months. 
Computes the 4-pillar financial health score (Emergency Fund, Expense Ratio, Savings Rate, Diversification) and generates liquidity buffer recommendations.`,
    promptTemplate: 'Analyze my emergency cash runway and 4-pillar health score if my primary income halts for 6 months.',
    triggerKeywords: [
      'liquidity', 'runway', 'emergency fund', 'cash buffer', 
      'income halt', 'job loss', 'financial health', 'zero income'
    ],
  },
  {
    id: 'allocation-audit',
    command: '/allocation-audit',
    name: 'Factor & Allocation Audit',
    icon: 'pie_chart',
    category: 'Asset Allocation & Drift',
    summary: 'Audit portfolio asset drift, expense ratios & equity/debt/gold factor tilts.',
    description: `Analyzes live MongoDB holdings against benchmark asset allocation models (e.g., 60/20/20 Equity/Debt/Gold or Age-based Glidepath). 
Connects with real-time AMFI mutual fund NAVs and Yahoo quotes to quantify portfolio drift, expense ratio fee drag over 10–25 years, and suggests tax-efficient rebalancing corridors.`,
    promptTemplate: 'Audit my investment portfolio allocation, calculate expense ratio fee drag, and recommend rebalancing corridors.',
    triggerKeywords: [
      'allocation audit', 'asset allocation', 'portfolio drift', 'rebalance', 
      'expense ratio', 'glidepath', 'factor tilt', 'weighting'
    ],
  },
  {
    id: 'due-diligence',
    command: '/due-diligence',
    name: 'Institutional Due Diligence',
    icon: 'assignment',
    category: 'Equity & Fund Research',
    summary: 'Deep multi-factor dossier evaluating valuation, financials & risk flags.',
    description: `Generates an institutional-grade research dossier on any target stock, mutual fund, or asset class. 
Evaluates valuation multiples (P/E, P/B), operating margins, debt-to-equity leverage, 3Y/5Y rolling alpha/beta, Sharpe and Sortino ratios, and risk flags. 
Synthesizes verified web filings, live quotes, and statutory disclosures into a clear investment verdict.`,
    promptTemplate: 'Conduct institutional due diligence on HDFC Bank comparing valuation, loan book quality, and sector headwinds.',
    triggerKeywords: [
      'due diligence', 'stock research', 'equity analysis', 'fund review', 
      'dossier', 'thesis', 'investment report', 'fundamental analysis'
    ],
  },
];

/**
 * Find matching skills based on input query
 * @param {string} query - Search string typed after '/'
 * @returns {Array} Filtered skills
 */
export function searchSkills(query = '') {
  const clean = String(query || '').replace(/^\//, '').trim().toLowerCase();
  if (!clean) return RESEARCH_SKILLS;
  return RESEARCH_SKILLS.filter(s => 
    s.id.toLowerCase().includes(clean) ||
    s.name.toLowerCase().includes(clean) ||
    s.summary.toLowerCase().includes(clean) ||
    s.category.toLowerCase().includes(clean) ||
    s.triggerKeywords.some(kw => kw.includes(clean))
  );
}

/**
 * Get skill by exact id or command
 * @param {string} idOrCommand 
 * @returns {object|null}
 */
export function getSkill(idOrCommand) {
  if (!idOrCommand) return null;
  const clean = String(idOrCommand).replace(/^\//, '').toLowerCase();
  return RESEARCH_SKILLS.find(s => s.id === clean || s.command === `/${clean}`) || null;
}

/**
 * Match a plain-English query to a research skill (Autonomous trigger mode)
 * @param {string} text 
 * @returns {object|null}
 */
export function matchQueryToSkill(text) {
  if (!text || typeof text !== 'string') return null;
  const lower = text.toLowerCase();
  
  for (const skill of RESEARCH_SKILLS) {
    for (const kw of skill.triggerKeywords) {
      if (lower.includes(kw)) {
        return skill;
      }
    }
  }
  return null;
}
