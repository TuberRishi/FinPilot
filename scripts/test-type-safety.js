/**
 * Automated Stress Test for Type Safety, Tool Resilience & Error Guards
 * 
 * Verifies that:
 * 1. normalizeContentToString & extractTitle handle all edge cases (blocks, arrays, nulls, objects).
 * 2. All 17+ registered tools safely handle empty or malformed inputs without crashing the process.
 * 3. Query classifier and session repository handle non-string inputs safely.
 */

import { normalizeContentToString, extractTitle } from '../src/engine/langGraphOrchestrator.js';
import { registry } from '../src/tools/index.js';
import { classifyQuery, parseCurrency } from '../src/engine/queryClassifier.js';
import { generateSessionTitle } from '../src/db/sessionRepository.js';
import { closeDb } from '../src/lib/mongodb.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    passed++;
    console.log(`  ✓ ${message}`);
  } else {
    failed++;
    console.error(`  ✗ FAIL: ${message}`);
  }
}

console.log('\n=== 1. Testing normalizeContentToString & extractTitle ===');

try {
  // Test primitives
  assert(normalizeContentToString('') === '', 'Empty string returns empty string');
  assert(normalizeContentToString('Hello World') === 'Hello World', 'Primitive string passes through unchanged');
  assert(normalizeContentToString(null) === '', 'null safely returns empty string');
  assert(normalizeContentToString(undefined) === '', 'undefined safely returns empty string');
  assert(normalizeContentToString(12345) === '12345', 'Number converts safely to string');

  // Test LangChain content block arrays (the exact Gemini production crash case)
  const geminiBlocks = [{ type: 'text', text: 'Financial health analysis complete.' }];
  assert(
    normalizeContentToString(geminiBlocks) === 'Financial health analysis complete.',
    'Gemini [{ type: "text", text: "..." }] block array correctly extracted'
  );

  const mixedBlocks = [
    { type: 'text', text: 'Header text: ' },
    { content: 'Body content ' },
    'Raw string item ',
    { message: 'Footer message' }
  ];
  assert(
    normalizeContentToString(mixedBlocks).includes('Header text:') &&
    normalizeContentToString(mixedBlocks).includes('Footer message'),
    'Multi-element mixed block array extracts all text components cleanly'
  );

  // Test extractTitle with array (THE ORIGINAL CRASH VECTOR)
  const titleFromArray = extractTitle([
    { type: 'text', text: '### Comprehensive Portfolio Rebalancing\nHere is your full breakdown...' }
  ]);
  assert(
    titleFromArray === 'Comprehensive Portfolio Rebalancing',
    'extractTitle safely extracts title from Gemini content block array'
  );

  const titleFromBold = extractTitle('**Tax Optimization Strategies**\nHere are three actionable deductions...');
  assert(
    titleFromBold === 'Tax Optimization Strategies',
    'extractTitle safely extracts bold title'
  );

  const titleFromNull = extractTitle(null);
  assert(
    titleFromNull === 'Financial Analysis Report',
    'extractTitle returns default fallback on null'
  );

  const titleFromObject = extractTitle({ custom: 'data' });
  assert(
    typeof titleFromObject === 'string' && titleFromObject.length > 0,
    'extractTitle returns string on arbitrary object'
  );
} catch (e) {
  failed++;
  console.error('Fatal crash during title/normalization tests:', e);
}

console.log('\n=== 2. Testing Query Classifier & Session Title Safety ===');

try {
  assert(typeof classifyQuery(null) === 'object', 'classifyQuery handles null input without throwing');
  assert(typeof classifyQuery(12345) === 'object', 'classifyQuery handles number input without throwing');
  assert(typeof classifyQuery({ text: 'buy stock' }) === 'object', 'classifyQuery handles object input');

  assert(parseCurrency(null) === null, 'parseCurrency handles null');
  assert(parseCurrency(undefined) === null, 'parseCurrency handles undefined');
  assert(parseCurrency(50000) === 50000, 'parseCurrency handles raw number');

  assert(generateSessionTitle(null) === 'New Chat', 'generateSessionTitle handles null');
  assert(generateSessionTitle(12345) === '12345', 'generateSessionTitle handles number');
  assert(
    generateSessionTitle([{ text: 'My retirement plan' }]).includes('retirement'),
    'generateSessionTitle handles block array'
  );
} catch (e) {
  failed++;
  console.error('Fatal crash during query classifier tests:', e);
}

console.log('\n=== 3. Testing All Registered Tools Against Stress Inputs ===');

const allTools = registry.listTools();
console.log(`Testing ${allTools.length} registered tools with empty & malformed inputs...`);

for (const toolMeta of allTools) {
  try {
    const resEmpty = await registry.invoke(toolMeta.id, {});
    assert(
      resEmpty && typeof resEmpty === 'object' && ('success' in resEmpty),
      `Tool "${toolMeta.id}" handled empty input {} without throwing (success=${resEmpty.success})`
    );

    const resMalformed = await registry.invoke(toolMeta.id, {
      income: 'invalid_string',
      monthlyIncome: 'invalid_string',
      expenses: 'not_an_array',
      amount: 'abc',
      portfolio: null,
      query: 9999,
      shockNode: 'invalid_node',
      shockDirection: 'invalid_dir'
    });
    assert(
      resMalformed && typeof resMalformed === 'object' && ('success' in resMalformed),
      `Tool "${toolMeta.id}" handled malformed inputs without throwing (success=${resMalformed.success})`
    );
  } catch (err) {
    failed++;
    console.error(`  ✗ UNCAUGHT EXCEPTION in tool "${toolMeta.id}":`, err.message);
  }
}

console.log('\n=== 4. Testing Tool Metadata & Calibrated Confidence Scoring ===');

try {
  const {
    computeConfidenceScore,
    mapHoldingToSector,
    extractToolActionSummary,
    getToolMetadata,
    TOOL_NAMES,
  } = await import('../src/engine/toolMetadata.js');

  // Test 1: Baseline minimum boundary clamp [30, 98]
  const lowConfidence = computeConfidenceScore({
    toolsUsed: [{ tool: 'webSearch' }],
    responseText: 'Roughly estimate assuming default tax bracket and emergency fund need',
  });
  assert(lowConfidence.score >= 30, `Score is >= 30 (got ${lowConfidence.score})`);
  assert(lowConfidence.score <= 98, `Score is <= 98 (got ${lowConfidence.score})`);
  assert(lowConfidence.tier === 'Preliminary', `Low score classifies as Preliminary (got ${lowConfidence.tier})`);
  assert(lowConfidence.deductions.length >= 2, 'Deductions array contains explicit penalty reasons');

  // Test 2: Maximum ceiling boundary clamp [30, 98]
  const highConfidence = computeConfidenceScore({
    toolsUsed: [
      { tool: TOOL_NAMES.PORTFOLIO },
      { tool: TOOL_NAMES.PROFILE },
      { tool: TOOL_NAMES.GOALS },
      { tool: TOOL_NAMES.HEALTH },
      { tool: TOOL_NAMES.CAUSAL_RIPPLE },
      { tool: TOOL_NAMES.EMI_CALC },
    ],
    responseText: 'Exact figures based on verified bank and portfolio balances without approximations.',
  });
  assert(highConfidence.score <= 98, `High score is clamped at <= 98 (got ${highConfidence.score})`);
  assert(highConfidence.score >= 80, `High score is >= 80 (got ${highConfidence.score})`);
  assert(highConfidence.tier === 'High', `High score classifies as High (got ${highConfidence.tier})`);
  assert(highConfidence.factors.length >= 5, 'Factors array contains data sufficiency reasons');

  // Test 3: Tax deduction rule (-15 pts)
  const taxDefaultConf = computeConfidenceScore({
    toolsUsed: [{ tool: TOOL_NAMES.TAX_PLANNER }],
    responseText: 'Calculating under the default tax regime',
  });
  assert(
    taxDefaultConf.deductions.some(d => d.includes('-15%')),
    'Default tax slab applies -15% deduction'
  );

  // Test 4: Holding sector mapping
  assert(mapHoldingToSector('Tata Motors Ltd', 'Stocks') === 'auto', 'Tata Motors maps to auto');
  assert(mapHoldingToSector('HDFC Bank', 'Stocks') === 'banking', 'HDFC Bank maps to banking');
  assert(mapHoldingToSector('Reliance Industries', 'Stocks') === 'energy', 'Reliance maps to energy');
  assert(mapHoldingToSector('Infosys Tech', 'Stocks') === 'it', 'Infosys maps to it');
  assert(mapHoldingToSector('Tata Steel', 'Stocks') === 'metals', 'Tata Steel maps to metals');

  // Test 5: Tool action summary extraction
  const portfolioSummary = extractToolActionSummary(TOOL_NAMES.PORTFOLIO, {
    holdings: [{ name: 'HDFC' }],
    totalCurrentValue: 250000,
  });
  assert(portfolioSummary.includes('₹2,50,000'), 'Portfolio summary extracts formatted currency');

  const meta = getToolMetadata('unknownCustomTool');
  assert(meta.title === 'Unknown Custom Tool', 'Fallback metadata formats title properly');
} catch (e) {
  failed++;
  console.error('Fatal crash during confidence engine tests:', e);
}

console.log('\n=== 5. Testing Zero-Cost Live Market & Mutual Fund Data Layer ===');

try {
  const { fetchLiveQuote, fetchMutualFundNav, normalizeTicker } = await import('../src/lib/finance/liveMarketClient.js');

  // Test ticker normalization
  assert(normalizeTicker('nifty') === '^NSEI', 'Ticker "nifty" normalizes to "^NSEI"');
  assert(normalizeTicker('sensex') === '^BSESN', 'Ticker "sensex" normalizes to "^BSESN"');
  assert(normalizeTicker('reliance') === 'RELIANCE.NS', 'Ticker "reliance" normalizes to "RELIANCE.NS"');

  // Test live/fallback quote retrieval
  const nseQuote = await fetchLiveQuote('^NSEI', 1500);
  assert(nseQuote && typeof nseQuote.price === 'number', 'Nifty quote returns numerical price');
  assert('isFallback' in nseQuote, 'Quote contains isFallback flag');

  const unknownQuote = await fetchLiveQuote('NON_EXISTENT_XYZ_TICKER', 1000);
  assert(unknownQuote && unknownQuote.price > 0, 'Unknown ticker returns fallback without throwing');
  assert(unknownQuote.isFallback === true, 'Unknown ticker is marked as fallback');

  // Test live/fallback mutual fund NAV
  const mfNav = await fetchMutualFundNav('120503', 1500);
  assert(mfNav && typeof mfNav.nav === 'number', 'Mutual fund NAV returns numerical nav');
  assert(mfNav.schemeName && typeof mfNav.schemeName === 'string', 'Mutual fund returns scheme name');

  // Test market-intelligence tool live mode
  const toolRes = await registry.invoke('market-intelligence', { type: 'live', symbol: '^NSEI' });
  assert(toolRes.success === true, 'Market intelligence tool executes live quote successfully');
  assert(toolRes.data && toolRes.data.type === 'live_quote', 'Market intelligence returns live_quote type');
} catch (e) {
  failed++;
  console.error('Fatal crash during live market client tests:', e);
}

console.log('\n=== 6. Testing Statutory Finance Act 2024–25 Tax Engine ===');

try {
  // Test Case 1: ₹7,00,000 Gross Salary (Zero Tax with Standard Deduction & 87A Rebate)
  const tax7L = await registry.invoke('tax-planner', { annualIncome: 700000 });
  assert(tax7L.success === true, 'Tax planner computes ₹7L income without throwing');
  assert(tax7L.data.newRegime.totalTax === 0, `₹7L gross salary has ₹0 tax under New Regime (got ₹${tax7L.data.newRegime.totalTax})`);

  // Test Case 2: ₹10,00,000 Gross Salary (₹44,200 New Regime Tax)
  const tax10L = await registry.invoke('tax-planner', { annualIncome: 1000000 });
  assert(tax10L.data.newRegime.totalTax === 44200, `₹10L gross salary has exact ₹44,200 tax under New Regime (got ₹${tax10L.data.newRegime.totalTax})`);

  // Test Case 3: ₹15,00,000 Gross Salary (₹1,30,000 New Regime Tax)
  const tax15L = await registry.invoke('tax-planner', { annualIncome: 1500000 });
  assert(tax15L.data.newRegime.totalTax === 130000, `₹15L gross salary has exact ₹1,30,000 tax under New Regime (got ₹${tax15L.data.newRegime.totalTax})`);

  // Test Case 4: ₹25,00,000 Gross Salary (₹4,34,200 New Regime Tax)
  const tax25L = await registry.invoke('tax-planner', { annualIncome: 2500000 });
  assert(tax25L.data.newRegime.totalTax === 434200, `₹25L gross salary has exact ₹4,34,200 tax under New Regime (got ₹${tax25L.data.newRegime.totalTax})`);
  assert(tax25L.data.statutoryReference.includes('Finance Act 2024'), 'Returns Finance Act 2024 statutory reference');
} catch (e) {
  failed++;
  console.error('Fatal crash during statutory tax engine tests:', e);
}

console.log('\n=== 7. Testing Deep Liquidity & Cash Flow Engine ===');

try {
  const { analyze503020Budget, projectCashFlowRunway } = await import('../src/lib/finance/liquidityEngine.js');

  // Test 50/30/20 Budget Analysis
  const budget = analyze503020Budget({
    monthlyIncome: 100000,
    expenses: [
      { category: 'rent', amount: 30000 },
      { category: 'groceries', amount: 15000 },
      { category: 'dining', amount: 15000 },
      { category: 'investments', amount: 25000 },
    ],
  });
  assert(budget.scoring.needs.amount === 45000, 'Needs sum to ₹45,000 (45%)');
  assert(budget.scoring.wants.amount === 15000, 'Wants sum to ₹15,000 (15%)');
  assert(budget.scoring.savings.amount === 25000, 'Savings sum to ₹25,000 (25%)');
  assert(budget.budgetScore >= 80, `Budget health score is healthy (got ${budget.budgetScore})`);

  // Test Cash Flow Runway Projection
  const runway = projectCashFlowRunway({
    monthlyIncome: 150000,
    fixedExpenses: 60000,
    variableExpenses: 30000,
    monthlyInvestments: 20000,
    liquidReserves: 540000,
    projectionMonths: 12,
  });
  assert(runway.monthlySurplus === 40000, 'Monthly surplus is ₹40,000');
  assert(runway.cashRunwayMonths === 6.0, `Cash runway correctly calculates 6.0 months (got ${runway.cashRunwayMonths})`);
  assert(runway.sustainability === 'Strong', `Sustainability is rated Strong (got ${runway.sustainability})`);
} catch (e) {
  failed++;
  console.error('Fatal crash during deep liquidity engine tests:', e);
}

console.log('\n=== 8. Testing Deep TVM Compounding Engine ===');

try {
  const { calculateSIP, calculateLoanEMI, calculateGoalSIP } = await import('../src/lib/finance/tvmEngine.js');

  // Test Zero-Return SIP boundary (r = 0%)
  const zeroSIP = calculateSIP({ monthlyAmount: 10000, years: 5, annualReturn: 0 });
  assert(zeroSIP.futureValue === 600000, `Zero-return SIP returns exact total invested (got ${zeroSIP.futureValue})`);
  assert(zeroSIP.wealthGained === 0, 'Wealth gained is 0 at 0% return');

  // Test Loan EMI (₹50L @ 8.5% for 20 years)
  const homeLoan = calculateLoanEMI({ principal: 5000000, annualRate: 8.5, years: 20 });
  assert(homeLoan.emi === 43391, `₹50L loan EMI is ₹43,391 (got ${homeLoan.emi})`);
  assert(homeLoan.yearlyData.length === 20, 'Generates 20-year amortization schedule');

  // Test Goal SIP Bridge
  const goal = calculateGoalSIP({ targetAmount: 10000000, years: 15, annualReturn: 12, inflationRate: 0 });
  assert(goal.requiredMonthlySIP > 18000 && goal.requiredMonthlySIP < 22000, `₹1 Cr goal required SIP is in expected range (got ${goal.requiredMonthlySIP})`);
} catch (e) {
  failed++;
  console.error('Fatal crash during deep TVM engine tests:', e);
}

console.log('\n=== 9. Testing Research Skills Pipeline & Dual-Mode Activation ===');

try {
  const { simulateCounterfactualArbitrage, simulateDebtPayoff } = await import('../src/lib/finance/counterfactualEngine.js');

  // Test 1: Explicit Slash Command routing
  const explicitClass = classifyQuery('/counterfactual Prepay ₹45L loan vs invest');
  assert(explicitClass.isResearchSkill === true, 'Explicit "/counterfactual" classifies as research skill');
  assert(explicitClass.researchSkill.id === 'counterfactual', 'Identifies counterfactual skill id');
  assert(explicitClass.suggestedTool === 'scenario-simulator', 'Routes to scenario-simulator');

  // Test 2: Autonomous Semantic Triggering (without slash)
  const autoClass = classifyQuery('Should I prepay my ₹45L home loan or invest in Nifty 50?');
  assert(autoClass.isResearchSkill === true, 'Natural language prepay vs invest query autonomously matches research skill');
  assert(autoClass.researchSkill.id === 'counterfactual', 'Autonomously matches counterfactual skill id');

  // Test 3: Simple conceptual queries NOT hijacked
  const simpleClass = classifyQuery('What is an emergency fund?');
  assert(simpleClass.type === 'SIMPLE', 'Simple query "What is an emergency fund?" remains SIMPLE');
  assert(!simpleClass.isResearchSkill, 'Simple lookup does not hijack into research skill');

  // Test 4: Counterfactual Arbitrage Trajectory Calculation
  const cfResult = simulateCounterfactualArbitrage({
    loanPrincipal: 4500000,
    loanRate: 8.75,
    loanYears: 15,
    investmentReturn: 12,
    monthlySurplus: 15000,
  });
  assert(cfResult.debtFreeYearsPathA > 0, `Path A debt-free in ${cfResult.debtFreeYearsPathA} years`);
  assert(cfResult.crossoverYear >= 3 && cfResult.crossoverYear <= 12, `Crossover inflection point t* detected at Year ${cfResult.crossoverYear}`);
  assert(cfResult.yearlyComparison.length === 15, 'Generates 15-year net worth delta comparison');

  // Test 5: Debt Payoff Simulation (Avalanche vs Snowball)
  const debtResult = simulateDebtPayoff({
    debts: [
      { name: 'Home Loan', principal: 3500000, rate: 8.5 },
      { name: 'Car Loan', principal: 400000, rate: 9.2 },
      { name: 'Personal Loan', principal: 200000, rate: 13.5 },
    ],
    monthlyBudget: 60000,
  });
  assert(debtResult.avalanche.totalInterestPaid <= debtResult.snowball.totalInterestPaid, 'Avalanche interest is <= Snowball interest');
  assert(debtResult.interestSavedByAvalanche >= 0, `Avalanche saves ₹${debtResult.interestSavedByAvalanche} in interest`);
} catch (e) {
  failed++;
  console.error('Fatal crash during research skills pipeline tests:', e);
}

console.log('\n=== 10. Testing Preview Upgrades & Anti-Empty-Pen Resiliency ===');

try {
  const { DEFAULT_PROFILE } = await import('../src/db/userRepository.js');
  assert(DEFAULT_PROFILE.currency === 'INR', 'DEFAULT_PROFILE specifies INR currency');
  assert(DEFAULT_PROFILE.cashBalance === 150000, 'DEFAULT_PROFILE specifies ₹150,000 liquid cash balance');
  assert(DEFAULT_PROFILE.taxRegime === 'new', 'DEFAULT_PROFILE specifies Section 115BAC new tax regime');

  const { DEFAULT_MEMORY, SAMPLE_REALISTIC_MEMORY } = await import('../src/db/memoryRepository.js');
  assert(typeof DEFAULT_MEMORY.sections === 'object', 'DEFAULT_MEMORY defines structured sections object');
  assert(typeof SAMPLE_REALISTIC_MEMORY.overview === 'string' && SAMPLE_REALISTIC_MEMORY.overview.length > 10, 'SAMPLE_REALISTIC_MEMORY provides rich overview');
  assert(typeof SAMPLE_REALISTIC_MEMORY.income_and_expenses === 'string', 'SAMPLE_REALISTIC_MEMORY provides income and expenses');

  const { generateBaselineDossier } = await import('../src/db/monthlyReportRepository.js');
  const baseline = await generateBaselineDossier('2026-11');
  assert(baseline.month === '2026-11', 'Baseline dossier targets requested month');
  assert(typeof baseline.markdownContent === 'string' && baseline.markdownContent.includes('Monthly Financial Intelligence Dossier'), 'Baseline dossier contains full markdown structure');
  assert(Array.isArray(baseline.highlights) && baseline.highlights.length > 0, 'Baseline dossier generates key telemetry highlights');

  const { fetchLiveQuote, OFFLINE_BENCHMARK_CACHE } = await import('../src/lib/finance/liveMarketClient.js');
  const quote = await fetchLiveQuote('^NSEI', 500);
  assert(quote.symbol === '^NSEI', 'Live quote fetches or falls back cleanly for ^NSEI benchmark');
  assert(typeof quote.price === 'number' && quote.price > 10000, 'Benchmark price is a realistic numerical index value');
} catch (e) {
  failed++;
  console.error('Fatal crash during preview upgrade tests:', e);
}

console.log('\n=== 11. Testing Consolidated Tool Engines & Transparent Legacy Aliases ===');

try {
  // Test direct consolidated TVM engine invocation
  const tvmSip = await registry.invoke('tvm-engine', { action: 'sip', monthlyInvestment: 10000, tenureYears: 10, interestRate: 12 });
  assert(tvmSip.success === true, 'tvm-engine executes SIP action successfully');
  assert(tvmSip.data && tvmSip.data.futureValue > 2000000, 'tvm-engine calculates realistic SIP futureValue');

  // Test transparent legacy alias 'sip-planner'
  const aliasSip = await registry.invoke('sip-planner', { monthlyInvestment: 10000, tenureYears: 10, interestRate: 12 });
  assert(aliasSip.success === true, 'Legacy alias "sip-planner" executes successfully');
  assert(aliasSip.data.futureValue === tvmSip.data.futureValue, 'Legacy alias "sip-planner" returns exact same futureValue as tvm-engine');

  // Test legacy alias 'emi-calculator'
  const aliasEmi = await registry.invoke('emi-calculator', { loanAmount: 4500000, interestRate: 8.75, tenureYears: 15 });
  assert(aliasEmi.success === true, 'Legacy alias "emi-calculator" executes successfully');
  assert(aliasEmi.data && aliasEmi.data.emi > 40000, 'Legacy alias "emi-calculator" returns realistic monthly EMI');

  // Test legacy alias 'goal-planner'
  const aliasGoal = await registry.invoke('goal-planner', { targetAmount: 5000000, tenureYears: 10, interestRate: 12, inflationRate: 6 });
  assert(aliasGoal.success === true, 'Legacy alias "goal-planner" executes successfully');
  assert(aliasGoal.data && aliasGoal.data.requiredMonthlySIP > 0, 'Legacy alias "goal-planner" returns requiredMonthlySIP');

  // Test legacy alias 'budget-analyzer'
  const aliasBudget = await registry.invoke('budget-analyzer', { monthlyIncome: 80000 });
  assert(aliasBudget.success === true, 'Legacy alias "budget-analyzer" executes successfully');
  assert(aliasBudget.data && aliasBudget.data.action === 'budget', 'budget-analyzer resolves to liquidity-engine budget action');

  // Test legacy alias 'cash-flow-analyzer'
  const aliasCashFlow = await registry.invoke('cash-flow-analyzer', { monthlyIncome: 80000, fixedExpenses: 30000, variableExpenses: 20000, liquidReserves: 300000 });
  assert(aliasCashFlow.success === true, 'Legacy alias "cash-flow-analyzer" executes successfully');
  assert(aliasCashFlow.data && aliasCashFlow.data.cashRunwayMonths === 6, 'cash-flow-analyzer calculates 6 months cash runway');

  // Test direct consolidated counterfactual-engine invocation
  const cfEngine = await registry.invoke('counterfactual-engine', { loanPrincipal: 4500000, loanRate: 8.75, loanYears: 15, monthlySurplus: 15000 });
  assert(cfEngine.success === true, 'counterfactual-engine executes arbitrage action successfully');
  assert(cfEngine.data && cfEngine.data.winningPath, 'counterfactual-engine returns winningPath');
  assert(cfEngine.data && cfEngine.data.crossoverYear, 'counterfactual-engine returns crossoverYear inflection point');
} catch (e) {
  failed++;
  console.error('Fatal crash during consolidated tool & alias tests:', e);
}

console.log('\n=== 12. Testing Code Review Remediation Enhancements ===');

try {
  const { computeConfidenceScore, TOOL_NAMES } = await import('../src/engine/toolMetadata.js');
  const { runMonteCarloFIRELongevity } = await import('../src/tools/retirementPlanner.tool.js');

  // 1. Confidence score bonus (+10 pts) for consolidated engines
  const tvmConf = computeConfidenceScore({
    toolsUsed: [{ tool: 'tvm-engine' }],
    responseText: 'Exact calculation computed',
  });
  assert(
    tvmConf.score === 50 && tvmConf.factors.some(f => f.includes('(+10%)')),
    'tvm-engine receives +10% calculation bonus in confidence scoring'
  );

  const liqConf = computeConfidenceScore({
    toolsUsed: [{ tool: 'liquidity-engine' }],
    responseText: 'Exact liquidity allocation computed',
  });
  assert(
    liqConf.score === 50 && liqConf.factors.some(f => f.includes('(+10%)')),
    'liquidity-engine receives +10% calculation bonus in confidence scoring'
  );

  const cfConf = computeConfidenceScore({
    toolsUsed: [{ tool: 'counterfactual-engine' }],
    responseText: 'Exact arbitrage crossover computed',
  });
  assert(
    cfConf.score === 50 && cfConf.factors.some(f => f.includes('(+10%)')),
    'counterfactual-engine receives +10% calculation bonus in confidence scoring'
  );

  // 2. Multi-factor PCRE simulation tests
  const multiShockRes = await registry.invoke('causal-ripple-simulator', {
    shocks: [
      { node: 'repo_rate', direction: 'increase', magnitude: 0.5 },
      { node: 'crude_oil', direction: 'increase', magnitude: 1.5 },
    ],
  });
  assert(multiShockRes.success === true, 'causal-ripple-simulator executes multi-factor shock vectors');
  assert(multiShockRes.data && multiShockRes.data.shock && multiShockRes.data.shock.isMultiShock === true, 'Multi-factor shock payload identifies isMultiShock: true');
  assert(Array.isArray(multiShockRes.data.affectedSectors) && multiShockRes.data.affectedSectors.length > 0, 'Multi-factor PCRE identifies affected sectors');
  const hasNanInPcre = multiShockRes.data.affectedSectors.some(
    s => isNaN(s.probabilityAffected) || isNaN(s.meanImpact) || isNaN(s.p5) || isNaN(s.p95)
  );
  assert(!hasNanInPcre, 'Multi-factor PCRE produces zero NaN values across all sector distributions');

  // Single shock backward compatibility
  const singleShockRes = await registry.invoke('causal-ripple-simulator', {
    shockNode: 'crude_oil',
    shockDirection: 'increase',
    magnitude: 1.0,
  });
  assert(singleShockRes.success === true, 'causal-ripple-simulator preserves backwards compatibility for single shock queries');
  assert(singleShockRes.data.shock.node === 'crude_oil', 'Single shock result returns matching shock node');

  // 3. 1,000-Run Monte Carlo FIRE Longevity Simulation tests
  const fireSimDirect = runMonteCarloFIRELongevity({
    corpus: 30000000,
    initialAnnualExpense: 900000,
    yearsInRetirement: 30,
    baseInflation: 6.5,
    inflationStdDev: 1.5,
    baseReturn: 10.0,
    returnStdDev: 4.0,
    swr: 3.0,
    iterations: 1000,
  });
  assert(fireSimDirect.iterations === 1000, 'runMonteCarloFIRELongevity executes 1,000 stochastic iterations');
  assert(fireSimDirect.survivalRate >= 0 && fireSimDirect.survivalRate <= 100, `Survival rate is valid percentage (${fireSimDirect.survivalRate}%)`);
  assert(typeof fireSimDirect.medianTerminalWealth === 'number' && !isNaN(fireSimDirect.medianTerminalWealth), 'Median terminal wealth is a valid number');
  assert(fireSimDirect.p5TerminalWealth >= 0, '5th percentile terminal wealth is non-negative');
  assert(fireSimDirect.p95TerminalWealth >= fireSimDirect.medianTerminalWealth, '95th percentile terminal wealth >= median');

  // Retirement planner tool invocation returning fireSimulation
  const retToolRes = await registry.invoke('retirement-planner', {
    currentAge: 35,
    retirementAge: 50,
    monthlyExpenses: 80000,
    currentSavings: 5000000,
    swr: 3.0,
  });
  assert(retToolRes.success === true, 'retirement-planner tool executes with FIRE Monte Carlo parameters');
  assert(retToolRes.data && retToolRes.data.fireSimulation, 'retirement-planner returns fireSimulation object');
  assert(retToolRes.data.fireSimulation.iterations === 1000, 'retirement-planner fireSimulation executed 1000 iterations');

  // 4. Counterfactual-engine artifact payload extraction tests
  const arbToolRes = await registry.invoke('counterfactual-engine', {
    action: 'arbitrage',
    loanPrincipal: 4500000,
    loanRate: 8.75,
    loanYears: 15,
    monthlySurplus: 15000,
  });
  assert(arbToolRes.success === true && arbToolRes.data.action === 'arbitrage', 'counterfactual-engine generates arbitrage dataset');
  assert(Array.isArray(arbToolRes.data.yearlyComparison) && arbToolRes.data.yearlyComparison.length > 0, 'counterfactual-engine arbitrage payload contains yearlyComparison array for side-canvas');

  const debtToolRes = await registry.invoke('counterfactual-engine', {
    action: 'debt_payoff',
    debts: [
      { name: 'Credit Card', balance: 50000, interestRate: 36, minPayment: 2500 },
      { name: 'Personal Loan', balance: 150000, interestRate: 14, minPayment: 4000 },
    ],
  });
  assert(debtToolRes.success === true && debtToolRes.data.action === 'debt_payoff', 'counterfactual-engine generates debt_payoff dataset');
  assert(debtToolRes.data.avalanche && debtToolRes.data.snowball, 'counterfactual-engine debt_payoff payload contains avalanche and snowball schedules');
} catch (e) {
  failed++;
  console.error('Fatal crash during remediation enhancement tests:', e);
}

console.log('\n========================================');
console.log(`Results: ${passed} passed, ${failed} failed`);
console.log('========================================\n');

try {
  await closeDb();
} catch {}

if (failed > 0) {
  process.exit(1);
} else {
  console.log('All safety assertions passed with 0 crashes!');
  process.exit(0);
}
