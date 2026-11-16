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
import { generateSessionTitle } from '../src/lib/repositories/sessionRepository.js';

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

console.log('\n========================================');
console.log(`Results: ${passed} passed, ${failed} failed`);
console.log('========================================\n');

if (failed > 0) {
  process.exit(1);
} else {
  console.log('All safety assertions passed with 0 crashes!');
  process.exit(0);
}
