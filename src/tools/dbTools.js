/**
 * FinPilot AI — Live Database Tools (MCP Bridge)
 * 
 * These tools give the LangGraph AI agent DIRECT, REAL-TIME access to the 
 * user's financial data in MongoDB. Instead of relying on stale context or
 * prompt-stuffed data, the agent calls these tools on-demand to get the
 * exact current state.
 * 
 * Architecture:
 *   User asks "How can I achieve my goals?"
 *     → Agent calls get_user_goals({ status: 'ACTIVE' })
 *     → Tool queries MongoDB in real-time
 *     → Agent receives exact active goals with progress data
 *     → Agent gives grounded, accurate advice
 * 
 * These tools are READ-ONLY. The agent cannot modify user data directly.
 * Data mutations happen through the frontend UI and API routes.
 */

import { createTool } from '../engine/baseTool.js';
import { getProfileSummary } from '../db/userRepository.js';
import { getGoals, getGoalsSummary } from '../db/goalRepository.js';
import { getHoldings, getPortfolioSummary } from '../db/portfolioRepository.js';

// ─── Tool 1: Get User Profile ───
export const getUserProfileTool = createTool({
  id: 'get-user-profile',
  name: 'Get User Profile',
  description: 'Retrieves the user\'s current financial profile: name, age, profession, monthly income, monthly expenses, savings rate, risk tolerance, and tax regime. Use this when you need personal context for financial calculations.',
  category: 'database',

  inputSchema: {},

  execute: async (_input, log) => {
    log.info('Fetching user profile from database...');
    const profile = await getProfileSummary();
    log.info(`Profile loaded: ${profile.name}, Income: ₹${profile.monthlyIncome?.toLocaleString('en-IN')}`);
    return profile;
  },
});

// ─── Tool 2: Get User Goals ───
export const getUserGoalsTool = createTool({
  id: 'get-user-goals',
  name: 'Get User Goals',
  description: 'Retrieves the user\'s financial goals from the database. Can filter by status (ACTIVE, COMPLETED, PAUSED). Use this when the user asks about their goals, progress, or what they\'re saving for. Returns goal names, target amounts, current progress, and deadlines.',
  category: 'database',

  inputSchema: {
    status: {
      type: 'string',
      required: false,
      enum: ['ACTIVE', 'COMPLETED', 'PAUSED'],
      description: 'Filter goals by status. Omit to get all goals.',
    },
    summary_only: {
      type: 'boolean',
      required: false,
      default: false,
      description: 'If true, returns a compact summary (counts, totals) instead of full goal list. Use for overview queries.',
    },
  },

  execute: async (input, log) => {
    const { status, summary_only } = input;

    if (summary_only) {
      log.info('Fetching goals summary...');
      const summary = await getGoalsSummary();
      log.info(`Goals summary: ${summary.activeCount} active, ${summary.completedCount} completed`);
      return summary;
    }

    log.info(`Fetching goals${status ? ` with status: ${status}` : ' (all)'}...`);
    const goals = await getGoals(status ? { status } : {});
    log.info(`Found ${goals.length} goals.`);

    return {
      count: goals.length,
      goals: goals.map(g => ({
        goalId: g.goalId,
        name: g.name,
        emoji: g.emoji,
        target: g.target,
        current: g.current,
        progressPercent: g.target > 0 ? Math.round((g.current / g.target) * 100) : 0,
        monthlyReq: g.monthlyReq,
        deadline: g.deadline,
        status: g.status,
        completedAt: g.completedAt,
      })),
    };
  },
});

// ─── Tool 3: Get User Portfolio ───
export const getUserPortfolioTool = createTool({
  id: 'get-user-portfolio',
  name: 'Get User Portfolio',
  description: 'Retrieves the user\'s investment portfolio from the database. Returns all holdings with their types (Equity MF, Debt MF, Gold, etc.), invested amounts, current values, and returns. Also provides overall portfolio allocation breakdown. Use when the user asks about their investments, asset allocation, or net worth.',
  category: 'database',

  inputSchema: {
    summary_only: {
      type: 'boolean',
      required: false,
      default: false,
      description: 'If true, returns a summary with totals and allocation instead of individual holdings.',
    },
    type: {
      type: 'string',
      required: false,
      description: 'Filter holdings by type (e.g., "Equity MF", "Debt MF", "Gold Bond").',
    },
  },

  execute: async (input, log) => {
    const { summary_only, type } = input;

    if (summary_only) {
      log.info('Fetching portfolio summary...');
      const summary = await getPortfolioSummary();
      log.info(`Portfolio: ${summary.holdingCount} holdings, Net Worth: ₹${summary.totalCurrentValue?.toLocaleString('en-IN')}`);
      return summary;
    }

    log.info(`Fetching portfolio holdings${type ? ` of type: ${type}` : ''}...`);
    const holdings = await getHoldings(type ? { type } : {});
    log.info(`Found ${holdings.length} holdings.`);

    const totalInvested = holdings.reduce((sum, h) => sum + h.invested, 0);
    const totalCurrent = holdings.reduce((sum, h) => sum + h.current, 0);

    return {
      count: holdings.length,
      totalInvested,
      totalCurrentValue: totalCurrent,
      netProfitLoss: totalCurrent - totalInvested,
      holdings: holdings.map(h => ({
        holdingId: h.holdingId,
        name: h.name,
        type: h.type,
        invested: h.invested,
        current: h.current,
        returnPct: h.returnPct,
      })),
    };
  },
});

// ─── Tool 4: Get Financial Health Score ───
export const getFinancialHealthTool = createTool({
  id: 'get-financial-health',
  name: 'Get Financial Health',
  description: 'Calculates and returns the user\'s current financial health metrics by combining their profile and portfolio data. Returns: savings rate, debt-to-income ratio, estimated emergency fund coverage, net worth, and an overall health score (0-100). Use when the user asks about their financial health, wellness, or overall financial standing.',
  category: 'database',

  inputSchema: {},

  execute: async (_input, log) => {
    log.info('Calculating financial health from live data...');

    const [profile, portfolio, goalsSummary] = await Promise.all([
      getProfileSummary(),
      getPortfolioSummary(),
      getGoalsSummary(),
    ]);

    const { monthlyIncome, monthlyExpenses, monthlySavings, savingsRate } = profile;
    const { totalCurrentValue, holdingCount } = portfolio;

    // Emergency fund coverage (months)
    const emergencyFundMonths = monthlyExpenses > 0
      ? Math.round((totalCurrentValue * 0.1) / monthlyExpenses * 10) / 10  // Assume 10% of portfolio is liquid
      : 0;

    // Debt-to-income (simplified — based on expense ratio as proxy)
    const debtToIncomeRatio = monthlyIncome > 0
      ? Math.round((monthlyExpenses / monthlyIncome) * 100)
      : 100;

    // Health score calculation (0-100)
    let healthScore = 0;

    // Savings rate component (0-30 points)
    if (savingsRate >= 30) healthScore += 30;
    else if (savingsRate >= 20) healthScore += 22;
    else if (savingsRate >= 10) healthScore += 15;
    else healthScore += Math.max(0, savingsRate);

    // DTI component (0-25 points): lower DTI is better
    if (debtToIncomeRatio <= 30) healthScore += 25;
    else if (debtToIncomeRatio <= 50) healthScore += 18;
    else if (debtToIncomeRatio <= 70) healthScore += 10;
    else healthScore += 5;

    // Portfolio diversification (0-20 points)
    const assetTypes = Object.keys(portfolio.allocationByType || {}).length;
    healthScore += Math.min(20, assetTypes * 5);

    // Goal progress (0-15 points)
    if (goalsSummary.progressPercent >= 50) healthScore += 15;
    else if (goalsSummary.progressPercent >= 25) healthScore += 10;
    else if (goalsSummary.activeCount > 0) healthScore += 5;

    // Emergency fund (0-10 points)
    if (emergencyFundMonths >= 6) healthScore += 10;
    else if (emergencyFundMonths >= 3) healthScore += 7;
    else if (emergencyFundMonths >= 1) healthScore += 3;

    healthScore = Math.min(100, healthScore);

    const result = {
      healthScore,
      healthGrade: healthScore >= 80 ? 'Excellent' : healthScore >= 60 ? 'Good' : healthScore >= 40 ? 'Needs Work' : 'Critical',
      savingsRate: `${savingsRate}%`,
      monthlySavings,
      debtToIncomeRatio: `${debtToIncomeRatio}%`,
      netWorth: totalCurrentValue,
      emergencyFundMonths,
      portfolioHoldings: holdingCount,
      activeGoals: goalsSummary.activeCount,
      completedGoals: goalsSummary.completedCount,
      goalProgress: `${goalsSummary.progressPercent}%`,
    };

    log.info(`Health Score: ${healthScore}/100 (${result.healthGrade})`);
    return result;
  },
});

// Export all DB tools as an array for easy registration
export const dbTools = [
  getUserProfileTool,
  getUserGoalsTool,
  getUserPortfolioTool,
  getFinancialHealthTool,
];

export default dbTools;
