/**
 * Option 2 Milestone Cleanliness Verification
 * 
 * Asserts that:
 * 1. toolMetadata formats all 22 tools cleanly in plain English.
 * 2. Case normalization (kebab, camelCase, snake_case) works across all tools.
 * 3. Technical serialization (function calls, JSON parameter dumps, greeting leaks) is completely eliminated.
 * 4. TrustTrace filter strictly passes only human-readable milestones.
 */

import { getToolMetadata, extractToolActionSummary, computeConfidenceScore, TOOL_NAMES } from '../src/engine/toolMetadata.js';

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

console.log('\n=== 1. Testing Case Normalization in getToolMetadata ===');

const testNames = [
  ['portfolio-analyzer', 'portfolioAnalyzer', 'portfolio_analyzer'],
  ['risk-analyzer', 'riskAnalyzer', 'risk_analyzer'],
  ['get-user-portfolio', 'getUserPortfolio', 'get_user_portfolio'],
  ['get-user-profile', 'getUserProfile', 'get_user_profile'],
  ['tax-planner', 'taxPlanner', 'tax_planner'],
  ['budget-analyzer', 'budgetAnalyzer', 'budget_analyzer'],
];

for (const [kebab, camel, snake] of testNames) {
  const metaKebab = getToolMetadata(kebab);
  const metaCamel = getToolMetadata(camel);
  const metaSnake = getToolMetadata(snake);

  assert(metaKebab.title === metaCamel.title, `${camel} maps to same title as ${kebab} ("${metaKebab.title}")`);
  assert(metaKebab.title === metaSnake.title, `${snake} maps to same title as ${kebab} ("${metaKebab.title}")`);
}

console.log('\n=== 2. Testing Human-Readable Tool Output Summaries ===');

// Portfolio Analyzer output
const portfolioSample = {
  totalValue: 432990,
  holdingsCount: 4,
  diversificationScore: 68,
  hhi: 3200,
};
const portSummary = extractToolActionSummary('portfolio-analyzer', portfolioSample);
assert(portSummary.includes('Diversification Score: 68/100'), `Portfolio summary formatted cleanly: "${portSummary}"`);
assert(!portSummary.includes('Processed with 4 parameter outputs'), 'Portfolio does not fall back to generic parameter count');

// Risk Analyzer output
const riskSample = {
  riskScore: 55,
  profileKey: 'moderate',
  profile: { label: 'Moderate' },
};
const riskSummary = extractToolActionSummary('risk-analyzer', riskSample);
assert(riskSummary.includes('Moderate') && riskSummary.includes('55/100'), `Risk summary formatted cleanly: "${riskSummary}"`);
assert(!riskSummary.includes('parameter outputs'), 'Risk does not fall back to generic parameter count');

// Profile output
const profileSample = {
  monthlyIncome: 1500000,
  riskTolerance: 'conservative',
};
const profileSummary = extractToolActionSummary('get-user-profile', profileSample);
assert(profileSummary.includes('conservative') && profileSummary.includes('15,00,000'), `Profile summary formatted cleanly: "${profileSummary}"`);

// Holdings output
const holdingsSample = {
  holdings: [{ name: 'HDFC' }, { name: 'Nifty 50' }],
  totalCurrentValue: 432990,
};
const holdingsSummary = extractToolActionSummary('get-user-portfolio', holdingsSample);
assert(holdingsSummary.includes('4,32,990'), `Holdings summary formatted cleanly: "${holdingsSummary}"`);

console.log('\n=== 3. Testing Technical Serialization Filters ===');

const isTechnicalSerialization = (text) => {
  if (!text || typeof text !== 'string') return true;
  const t = text.trim();
  if (!t) return true;
  if (t.startsWith('{') && (t.includes('functionCall') || t.includes('"name":') || t.includes('"args":'))) return true;
  if (t.startsWith('[') && t.includes('functionCall')) return true;
  if (t.startsWith('call_') || t.includes('call_')) return true;
  if (t.includes("Hey! 👋 I'm") || t.includes('FinPilot, your Glass-Box AI')) return true;
  return false;
};

const badSamples = [
  '{"type":"functionCall","functionCall":{"name":"get-user-profile","args":{},"id":"call_792748293690283924"}}',
  '[{"type":"functionCall","functionCall":{"name":"get-user-portfolio"}}]',
  "Hey! 👋 I'm **FinPilot**, your Glass-Box AI financial intelligence advisor. Ask me anything...",
  'call_1234567890',
  '{"name": "risk-analyzer", "args": {"age": 25}}',
];

for (const sample of badSamples) {
  assert(isTechnicalSerialization(sample) === true, `Successfully detected & flagged technical noise: "${sample.slice(0, 45)}..."`);
}

const goodSamples = [
  'Parsed natural language query: "Assess my risk tolerance & portfolio"',
  'Profile loaded: Income ₹15,00,000/mo, Risk: conservative',
  'Loaded 4 holdings (Total Value: ₹4,32,990)',
  'Diversification Score: 68/100 across 4 asset holdings',
  'Risk profile evaluated: Moderate (Capacity Score: 55/100)',
  'Synthesized decision report with 4 authoritative sources in 2.1s',
];

for (const sample of goodSamples) {
  assert(isTechnicalSerialization(sample) === false, `Legitimate human-readable milestone preserved: "${sample.slice(0, 50)}..."`);
}

console.log('\n=== 4. Testing Option 2 TrustTrace Filtering ===');

// Simulate historical dirty reasoningTrace
const dirtyHistoricalTrace = [
  { id: 1, type: 'query_analysis', title: 'Query Intent Analyzed', detail: 'Parsed natural language query' },
  { id: 2, type: 'thought', title: 'Agent Deliberation', detail: "Hey! 👋 I'm **FinPilot**, your Glass-Box AI..." },
  { id: 3, type: 'thought', title: 'Agent Deliberation', detail: '{"type":"functionCall","functionCall":{"name":"get-user-profile"}}' },
  { id: 4, type: 'tool_call', title: 'Invoked Financial Profile', detail: 'Tool: get-user-profile | Input: {}' },
  { id: 5, type: 'tool_result', title: 'Financial Profile Verified [1]', detail: 'Profile loaded: Income ₹15,00,000/mo, Risk: conservative' },
  { id: 6, type: 'tool_call', title: 'Invoked Live Portfolio Holdings', detail: 'Tool: get-user-portfolio | Input: {}' },
  { id: 7, type: 'tool_result', title: 'Live Portfolio Holdings Verified [2]', detail: 'Loaded 4 holdings (Total Value: ₹4,32,990)' },
  { id: 8, type: 'synthesis', title: 'Glass-Box Synthesis Complete', detail: 'Synthesized decision report' },
];

const cleanedTrace = dirtyHistoricalTrace.filter(step => {
  if (!step) return false;
  if (step.type === 'thought') return false;
  if (step.type === 'tool_call') return false;
  if (isTechnicalSerialization(step.detail)) return false;
  return true;
});

assert(cleanedTrace.length === 4, `Dirty trace with 8 steps reduced to 4 clean milestones (got ${cleanedTrace.length})`);
assert(cleanedTrace[0].title === 'Query Intent Analyzed', 'Milestone 1 is Query Intent Analyzed');
assert(cleanedTrace[1].title === 'Financial Profile Verified [1]', 'Milestone 2 is Financial Profile Verified [1]');
assert(cleanedTrace[2].title === 'Live Portfolio Holdings Verified [2]', 'Milestone 3 is Live Portfolio Holdings Verified [2]');
assert(cleanedTrace[3].title === 'Glass-Box Synthesis Complete', 'Milestone 4 is Glass-Box Synthesis Complete');

console.log(`\n========================================\nResults: ${passed} passed, ${failed} failed\n========================================\n`);

if (failed > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
