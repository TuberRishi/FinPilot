/**
 * FinPilot AI — Intent Analyzer
 * Enhanced intent detection that extracts:
 * - Workflow type (goal-planning, simulation, portfolio, health, knowledge)
 * - Goal type (house, car, retirement, education, etc.)
 * - Numeric values (amounts, years, percentages)
 * - Scenario type for simulations
 * - Confidence level
 */

// ─── Goal Type Definitions ───
export const goalTypes = {
  house:       { label: 'House',           icon: '🏠', defaultAmount: 3000000,  defaultYears: 7,  category: 'Asset' },
  car:         { label: 'Car',             icon: '🚗', defaultAmount: 1000000,  defaultYears: 3,  category: 'Asset' },
  land:        { label: 'Land',            icon: '🏞️', defaultAmount: 2000000,  defaultYears: 5,  category: 'Asset' },
  retirement:  { label: 'Retirement',      icon: '🏖️', defaultAmount: 30000000, defaultYears: 25, category: 'Wealth' },
  freedom:     { label: 'Financial Freedom',icon: '💎', defaultAmount: 50000000, defaultYears: 20, category: 'Wealth' },
  emergency:   { label: 'Emergency Fund',  icon: '🛡️', defaultAmount: 300000,   defaultYears: 1,  category: 'Wealth' },
  wealth:      { label: 'Wealth Creation', icon: '💰', defaultAmount: 10000000, defaultYears: 15, category: 'Wealth' },
  education:   { label: 'Higher Education',icon: '🎓', defaultAmount: 2500000,  defaultYears: 5,  category: 'Life' },
  wedding:     { label: 'Wedding',         icon: '💒', defaultAmount: 2000000,  defaultYears: 3,  category: 'Life' },
  vacation:    { label: 'Vacation',        icon: '✈️', defaultAmount: 500000,   defaultYears: 2,  category: 'Life' },
  business:    { label: 'Business Capital',icon: '🏢', defaultAmount: 5000000,  defaultYears: 5,  category: 'Life' },
  custom:      { label: 'Custom Goal',     icon: '🎯', defaultAmount: 1000000,  defaultYears: 5,  category: 'Custom' },
};

// ─── Simulation Scenario Types ───
export const scenarioTypes = {
  increaseSIP:    { label: 'Increase SIP',         description: 'Impact of increasing monthly SIP amount' },
  decreaseSIP:    { label: 'Decrease SIP',          description: 'Impact of reducing monthly SIP amount' },
  changeDuration: { label: 'Change Duration',       description: 'Impact of extending or shortening investment period' },
  changeReturn:   { label: 'Change Expected Return', description: 'Impact of different return assumptions' },
  lumpSum:        { label: 'Lump Sum Investment',   description: 'Impact of one-time investment alongside SIP' },
  comparePlans:   { label: 'Compare Plans',         description: 'Side-by-side comparison of two investment strategies' },
  delayStart:     { label: 'Delay Start',           description: 'Cost of delaying investment by N years' },
};

// ─── Intent Patterns (enhanced) ───
const intentRules = [
  // Goal Planning — specific goals first
  { intent: 'goal-planning', goalType: 'house',      triggers: ['buy a house', 'house', 'home', 'flat', 'apartment', 'property', 'down payment'] },
  { intent: 'goal-planning', goalType: 'car',         triggers: ['buy a car', 'car', 'vehicle', 'automobile'] },
  { intent: 'goal-planning', goalType: 'land',        triggers: ['buy land', 'plot', 'land'] },
  { intent: 'goal-planning', goalType: 'retirement',  triggers: ['retire', 'retirement', 'retire at', 'pension'] },
  { intent: 'goal-planning', goalType: 'freedom',     triggers: ['financial freedom', 'fire', 'financially free', 'financially independent'] },
  { intent: 'goal-planning', goalType: 'emergency',   triggers: ['emergency fund', 'rainy day', 'safety net'] },
  { intent: 'goal-planning', goalType: 'education',   triggers: ['education', 'master', 'mba', 'college', 'study abroad', 'degree', 'school'] },
  { intent: 'goal-planning', goalType: 'wedding',     triggers: ['wedding', 'marriage', 'shaadi'] },
  { intent: 'goal-planning', goalType: 'vacation',    triggers: ['vacation', 'trip', 'travel', 'holiday'] },
  { intent: 'goal-planning', goalType: 'business',    triggers: ['business', 'startup', 'start a company', 'entrepreneurship'] },
  { intent: 'goal-planning', goalType: 'wealth',      triggers: ['crore', 'wealth', 'rich', 'net worth'] },
  // Generic goal
  { intent: 'goal-planning', goalType: null,           triggers: ['goal', 'plan', 'save for', 'achieve', 'target', 'i want', 'want to'] },

  // Investment Simulation
  { intent: 'simulation', scenario: 'increaseSIP',    triggers: ['increase sip', 'increase my sip', 'raise sip', 'more sip'] },
  { intent: 'simulation', scenario: 'decreaseSIP',    triggers: ['decrease sip', 'reduce sip', 'lower sip', 'less sip'] },
  { intent: 'simulation', scenario: 'comparePlans',   triggers: ['compare', 'vs', 'versus', 'or', 'which is better'] },
  { intent: 'simulation', scenario: 'lumpSum',        triggers: ['lump sum', 'one time', 'one-time', 'bulk invest'] },
  { intent: 'simulation', scenario: 'delayStart',     triggers: ['delay', 'wait', 'start later', 'postpone'] },
  { intent: 'simulation', scenario: null,              triggers: ['sip', 'invest', 'what will', 'what if', 'grow', 'compound', 'returns', 'become'] },

  // Portfolio Analysis
  { intent: 'portfolio', triggers: ['portfolio', 'holdings', 'diversif', 'allocation', 'concentrated', 'stocks', 'mutual fund portfolio'] },

  // Financial Health
  { intent: 'health', triggers: ['health', 'financial situation', 'score', 'wellness', 'assess', 'financial health'] },

  // Knowledge
  { intent: 'knowledge', triggers: ['what is', 'explain', 'meaning', 'how does', 'tell me about', 'difference between', 'kya hai', 'define'] },
];

/**
 * Analyze user query and extract structured intent data
 * @param {string} query - Raw user input
 * @returns {object} { intent, goalType, scenarioType, extractedValues, confidence }
 */
export function analyzeIntent(query) {
  const q = query.toLowerCase().trim();

  // Extract numeric values
  const extractedValues = extractValues(q);

  // Match intent
  let bestMatch = null;
  let bestScore = 0;

  for (const rule of intentRules) {
    for (const trigger of rule.triggers) {
      if (q.includes(trigger)) {
        const score = trigger.length; // longer match = more specific
        if (score > bestScore) {
          bestScore = score;
          bestMatch = rule;
        }
      }
    }
  }

  if (!bestMatch) {
    return {
      intent: 'knowledge',
      goalType: null,
      scenarioType: null,
      extractedValues,
      confidence: 0.3,
    };
  }

  return {
    intent: bestMatch.intent,
    goalType: bestMatch.goalType || null,
    scenarioType: bestMatch.scenario || null,
    extractedValues,
    confidence: bestScore > 10 ? 0.9 : bestScore > 5 ? 0.7 : 0.5,
  };
}

/**
 * Extract numeric values from query text
 * Handles: ₹30 lakh, ₹5,000, 15 years, 50 (age), 12% etc.
 */
function extractValues(query) {
  const values = {};

  // Amount in lakhs/crores: "₹30 lakh", "30 lakh", "30L"
  const lakhMatch = query.match(/₹?\s?(\d+(?:\.\d+)?)\s*(?:lakh|lac|l)\b/i);
  if (lakhMatch) values.amount = parseFloat(lakhMatch[1]) * 100000;

  const croreMatch = query.match(/₹?\s?(\d+(?:\.\d+)?)\s*(?:crore|cr)\b/i);
  if (croreMatch) values.amount = parseFloat(croreMatch[1]) * 10000000;

  // Amount with comma formatting: "₹5,000", "₹15,000"
  if (!values.amount) {
    const rupeeMatch = query.match(/₹\s?(\d[\d,]*)/);
    if (rupeeMatch) values.amount = parseInt(rupeeMatch[1].replace(/,/g, ''));
  }

  // Plain number that looks like amount (>= 1000)
  if (!values.amount) {
    const numMatch = query.match(/(\d[\d,]+)(?:\s*(?:per month|monthly|\/month|\/mo|p\.?m\.?))?/i);
    if (numMatch) {
      const num = parseInt(numMatch[1].replace(/,/g, ''));
      if (num >= 1000) values.amount = num;
    }
  }

  // Years: "15 years", "in 10 years", "for 20 years"
  const yearsMatch = query.match(/(\d+)\s*(?:year|yr|yrs)/i);
  if (yearsMatch) values.years = parseInt(yearsMatch[1]);

  // Age: "at 50", "by age 60", "retire at 45"
  const ageMatch = query.match(/(?:at|by|age)\s+(\d{2})\b/i);
  if (ageMatch) {
    const age = parseInt(ageMatch[1]);
    if (age >= 25 && age <= 80) values.targetAge = age;
  }

  // Percentage: "12%", "at 15%"
  const pctMatch = query.match(/(\d+(?:\.\d+)?)\s*%/);
  if (pctMatch) values.rate = parseFloat(pctMatch[1]);

  // Monthly amount: "₹5,000 per month", "₹10,000/month"
  const monthlyMatch = query.match(/₹?\s?(\d[\d,]*)\s*(?:per month|monthly|\/month|\/mo|p\.?m\.?)/i);
  if (monthlyMatch) values.monthlyAmount = parseInt(monthlyMatch[1].replace(/,/g, ''));

  return values;
}

/**
 * Get human-readable label for an intent
 */
export function getIntentLabel(intent, goalType, scenarioType) {
  switch (intent) {
    case 'goal-planning':
      return goalType && goalTypes[goalType]
        ? `${goalTypes[goalType].label} Planning`
        : 'Financial Goal Planning';
    case 'simulation':
      return scenarioType && scenarioTypes[scenarioType]
        ? scenarioTypes[scenarioType].label
        : 'Investment Simulation';
    case 'portfolio': return 'Portfolio Analysis';
    case 'health': return 'Financial Health Assessment';
    case 'knowledge': return 'Financial Knowledge';
    default: return 'FinPilot Analysis';
  }
}
