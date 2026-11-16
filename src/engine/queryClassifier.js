/**
 * FinPilot AI — Query Classifier
 * 
 * Determines whether a query is:
 * 1. SIMPLE: Direct factual lookup (Knowledge Engine or Market Intelligence). Requires NO workflow plan.
 * 2. COMPLEX: Requires calculations, data collection, and multi-step tool execution.
 */

import { createLogger } from './logger.js';
import { matchQueryToSkill, getSkill } from './researchSkillsRegistry.js';

const log = createLogger('QueryClassifier');

// ─── Regex Patterns for Value Extraction ───
const PATTERNS = {
  currency: /(?:(?:₹|rs\.?|rupees?)\s*)?([\d,]+(?:\.\d+)?)(?:\s*(k|lakh|cr|m|b|l)\b)?/i,
  percentage: /([\d.]+)\s*%/i,
  duration: /([\d.]+)\s*(?:years?|yrs?|months?)/i,
  age: /(?:age|at)\s*(\d{2})/i,
};

export function parseCurrency(str) {
  if (!str) return null;
  const s = String(str);
  let numStr = s.replace(/[,₹a-z\s]/gi, '').trim();
  let multiplier = 1;
  const lower = s.toLowerCase();
  if (lower.includes('k')) multiplier = 1000;
  if (lower.includes('lakh') || lower.includes('l')) multiplier = 100000;
  if (lower.includes('cr')) multiplier = 10000000;
  
  const num = parseFloat(numStr);
  return isNaN(num) ? null : num * multiplier;
}

// ─── Intent Definitions ───
const INTENTS = {
  // SIMPLE INTENTS
  TICKER_LOOKUP: {
    keywords: ['ticker', 'symbol', 'stock code', 'share price of'],
    type: 'SIMPLE',
    tool: 'knowledge-engine',
  },
  CONCEPT_LOOKUP: {
    keywords: ['what is', 'explain', 'meaning of', 'define', 'kya hai'],
    type: 'SIMPLE',
    tool: 'knowledge-engine',
  },
  MARKET_DATA: {
    keywords: ['returns of', 'inflation', 'nifty', 'sensex', 'sector', 'compare'],
    type: 'SIMPLE',
    tool: 'market-intelligence',
  },

  // COMPLEX INTENTS
  TAX_PLANNING: {
    keywords: ['tax', 'old regime', 'new regime', '80c', 'deduction', 'save tax'],
    type: 'COMPLEX',
    primaryTool: 'tax-planner',
  },
  RETIREMENT: {
    keywords: ['retire', 'pension', 'fire', 'corpus'],
    type: 'COMPLEX',
    primaryTool: 'retirement-planner',
  },
  SIP_CALCULATOR: {
    keywords: ['sip', 'grow to', 'future value', 'investing monthly', 'invest monthly'],
    type: 'COMPLEX',
    primaryTool: 'sip-planner',
  },
  EMI_CALCULATOR: {
    keywords: ['emi', 'loan', 'mortgage', 'interest rate'],
    type: 'COMPLEX',
    primaryTool: 'emi-calculator',
  },
  GOAL_PLANNING: {
    keywords: ['goal', 'buy a house', 'buy a car', 'wedding', 'child education', 'save for'],
    type: 'COMPLEX',
    primaryTool: 'goal-planner',
  },
  PORTFOLIO_ANALYSIS: {
    keywords: ['portfolio', 'diversification', 'holdings', 'asset allocation'],
    type: 'COMPLEX',
    primaryTool: 'portfolio-analyzer',
  },
  HEALTH_CHECK: {
    keywords: ['financial health', 'health score', 'doing well financially', 'emergency fund check'],
    type: 'COMPLEX',
    primaryTool: 'health-engine',
  },
  BUDGETING: {
    keywords: ['budget', 'spending', '50/30/20', 'expenses', 'saving enough'],
    type: 'COMPLEX',
    primaryTool: 'budget-analyzer',
  },
  CASH_FLOW: {
    keywords: ['cash flow', 'surplus', 'deficit', 'running out of money'],
    type: 'COMPLEX',
    primaryTool: 'cash-flow-analyzer',
  },
  INSURANCE: {
    keywords: ['insurance', 'life cover', 'term plan', 'health cover', 'hlv', 'premium'],
    type: 'COMPLEX',
    primaryTool: 'insurance-analyzer',
  },
};

/**
 * Classify a natural language query
 * @param {string} query 
 * @returns {object} Classification result { type, intent, extractedParams, suggestedTool }
 */
export function classifyQuery(query) {
  log.time('classifyQuery');
  const safeQuery = String(query || '').trim();
  const q = safeQuery.toLowerCase();

  // 1. Extract values
  const extractedParams = {};
  const currMatch = safeQuery.match(PATTERNS.currency);
  if (currMatch) extractedParams.amount = parseCurrency(currMatch[0]);

  const pctMatch = safeQuery.match(PATTERNS.percentage);
  if (pctMatch) extractedParams.rate = parseFloat(pctMatch[1]);

  const durMatch = safeQuery.match(PATTERNS.duration);
  if (durMatch) extractedParams.years = parseFloat(durMatch[1]);

  const ageMatch = safeQuery.match(PATTERNS.age);
  if (ageMatch) extractedParams.age = parseInt(ageMatch[1]);

  // 1.5 Check for explicit Slash Command or Autonomous Research Skill Match
  const slashMatch = safeQuery.match(/^\/([a-z0-9_-]+)/i);
  const explicitSkill = slashMatch ? getSkill(slashMatch[1]) : null;
  const isSimpleLookup = q.startsWith('what is') || q.startsWith('define ') || q.startsWith('meaning of');
  const autoSkill = (!explicitSkill && !isSimpleLookup) ? matchQueryToSkill(safeQuery) : null;
  const matchedSkill = explicitSkill || autoSkill;

  if (matchedSkill) {
    const result = {
      originalQuery: query,
      intent: `SKILL_${matchedSkill.id.toUpperCase().replace(/-/g, '_')}`,
      type: 'COMPLEX',
      isResearchSkill: true,
      researchSkill: matchedSkill,
      suggestedTool: matchedSkill.id === 'counterfactual' ? 'scenario-simulator' :
                     matchedSkill.id === 'stress-test' ? 'causal-ripple-simulator' :
                     matchedSkill.id === 'tax-optimize' ? 'tax-planner' :
                     matchedSkill.id === 'debt-avalanche' ? 'emi-calculator' :
                     matchedSkill.id === 'fire-sim' ? 'retirement-planner' : 'cash-flow-analyzer',
      extractedParams,
      confidence: 100,
    };
    log.info(`Query classified as RESEARCH SKILL: ${matchedSkill.id} (${explicitSkill ? 'explicit' : 'autonomous'})`);
    return result;
  }

  // 2. Identify Intent by scoring keywords
  let bestIntent = null;
  let highestScore = 0;

  for (const [intentName, config] of Object.entries(INTENTS)) {
    let score = 0;
    for (const kw of config.keywords) {
      if (q.includes(kw)) {
        score += kw.length; // Longer keyword match = higher confidence
      }
    }

    if (score > highestScore) {
      highestScore = score;
      bestIntent = { name: intentName, ...config };
    }
  }

  log.debug('Classification Complete', { bestIntent: bestIntent?.name, highestScore });

  // Fallback if no clear intent
  if (!bestIntent) {
    // If it looks like a question, default to knowledge lookup
    if (q.startsWith('what') || q.startsWith('how') || q.endsWith('?')) {
      bestIntent = {
        name: 'GENERAL_QUESTION',
        type: 'SIMPLE',
        tool: 'knowledge-engine',
      };
    } else {
      bestIntent = {
        name: 'UNKNOWN',
        type: 'COMPLEX', // Default to complex so planner can try to figure it out or ask for clarification
        primaryTool: null,
      };
    }
  }

  const result = {
    originalQuery: query,
    intent: bestIntent.name,
    type: bestIntent.type, // 'SIMPLE' or 'COMPLEX'
    suggestedTool: bestIntent.type === 'SIMPLE' ? bestIntent.tool : bestIntent.primaryTool,
    extractedParams,
    confidence: highestScore,
  };

  log.info(`Query classified as ${result.type}: ${result.intent}`);
  return result;
}

export default { classifyQuery };
