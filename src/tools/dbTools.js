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
import { getGoals, getGoalsSummary, getGoalById, recordGoalContribution } from '../db/goalRepository.js';
import { getHoldings, getPortfolioSummary, getHoldingById, recordTrade } from '../db/portfolioRepository.js';
import { calculateHealthScore } from '../lib/finance/healthScore.js';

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
  description: 'Calculates and returns the user\'s current financial health metrics using the unified 4-pillar health engine (Emergency Fund, Expense Ratio, Savings Rate, Diversification). Returns a 0-100 score with detailed breakdown. Use when the user asks about their financial health, wellness, or overall financial standing.',
  category: 'database',

  inputSchema: {},

  execute: async (_input, log) => {
    log.info('Calculating financial health from shared SSOT engine...');

    const result = await calculateHealthScore();

    log.info(`Health Score: ${result.healthScore}/100 (${result.label})`);
    return {
      healthScore: result.healthScore,
      healthGrade: result.label,
      status: result.status,
      pillars: result.metrics.map(m => ({
        label: m.label,
        current: m.current,
        recommended: m.recommended,
        score: m.score,
        status: m.status,
        detail: m.detail,
      })),
      scoreHistory: result.scoreHistory,
    };
  },
});

// ─── Tool 5: Contribute to Goal ───
export const contributeToGoalTool = createTool({
  id: 'contribute-to-goal',
  name: 'Contribute to Goal',
  description: 'Records a financial contribution (deposit) to a specific goal. The goal can be identified by name or goalId. This tool WRITES to the database — it increments the goal\'s saved amount and logs the transaction. Use when the user says things like "add ₹10,000 to my Emergency Fund", "put ₹25,000 toward my home goal", or "allocate my bonus across goals". Returns the updated goal and whether the milestone was reached.',
  category: 'database',

  inputSchema: {
    goalNameOrId: {
      type: 'string',
      required: true,
      description: 'The goal name (e.g., "Emergency Fund", "Dream Home") or goalId. Matched case-insensitively against existing goal names.',
    },
    amount: {
      type: 'number',
      required: true,
      min: 1,
      description: 'Amount in ₹ to contribute to the goal. Must be a positive number.',
    },
    note: {
      type: 'string',
      required: false,
      default: '',
      description: 'Optional note describing the source of the contribution (e.g., "Performance Bonus", "March Salary").',
    },
  },

  execute: async (input, log) => {
    const { goalNameOrId, amount, note } = input;

    log.info(`Attempting to contribute ₹${amount} to goal: "${goalNameOrId}"`);

    // First, try to find the goal by exact goalId
    let goal = goalNameOrId ? await getGoalById(String(goalNameOrId)) : null;

    // If not found by ID, search by name (case-insensitive)
    if (!goal) {
      const allGoals = await getGoals();
      const searchLower = String(goalNameOrId || '').toLowerCase().trim();
      
      if (searchLower) {
        goal = allGoals.find(g => (g.name || '').toLowerCase().trim() === searchLower);

        // Fuzzy fallback: partial match
        if (!goal) {
          goal = allGoals.find(g => {
            const gName = (g.name || '').toLowerCase();
            return gName.includes(searchLower) || searchLower.includes(gName);
          });
        }
      }
    }

    if (!goal) {
      log.warn(`Goal "${goalNameOrId}" not found.`);
      const allGoals = await getGoals();
      return {
        success: false,
        error: `Goal "${goalNameOrId || 'unspecified'}" not found. Available goals: ${allGoals.map(g => g.name || 'Unnamed').join(', ')}`,
      };
    }

    if (goal.status === 'COMPLETED') {
      log.info(`Goal "${goal.name}" is already completed.`);
      return {
        success: false,
        error: `Goal "${goal.name}" is already completed. No further contributions needed.`,
        goal: { name: goal.name, current: goal.current, target: goal.target },
      };
    }

    // Record the contribution
    const result = await recordGoalContribution(goal.goalId, {
      amount: Number(amount),
      note: note || 'AI Copilot allocation',
      source: 'ai_copilot',
    });

    if (!result) {
      return { success: false, error: 'Failed to record contribution. Database error.' };
    }

    const updatedGoal = result.goal;
    const progressPercent = updatedGoal.target > 0 ? Math.round((updatedGoal.current / updatedGoal.target) * 100) : 0;

    log.info(`✓ Contributed ₹${amount} to "${goal.name}". Progress: ${progressPercent}%. Milestone: ${result.milestoneReached}`);

    return {
      success: true,
      milestoneReached: result.milestoneReached,
      goal: {
        name: updatedGoal.name,
        goalId: updatedGoal.goalId,
        current: updatedGoal.current,
        target: updatedGoal.target,
        progressPercent,
        status: updatedGoal.status,
        remaining: Math.max(0, updatedGoal.target - updatedGoal.current),
      },
      transaction: {
        amount: Number(amount),
        note: note || 'AI Copilot allocation',
        source: 'ai_copilot',
      },
      message: result.milestoneReached
        ? `🎉 Milestone reached! "${goal.name}" is now COMPLETED at ${progressPercent}%.`
        : `Successfully contributed ₹${Number(amount).toLocaleString('en-IN')} to "${goal.name}". Progress: ${progressPercent}% (₹${Math.max(0, updatedGoal.target - updatedGoal.current).toLocaleString('en-IN')} remaining).`,
    };
  },
});

// ─── Tool 6: Trade Portfolio Holding ───
export const tradePortfolioHoldingTool = createTool({
  id: 'trade-portfolio-holding',
  name: 'Trade Portfolio Holding',
  description: 'Executes a BUY (invest more) or SELL (redeem/book profit) trade on a specific portfolio holding. The holding can be identified by name or holdingId. This tool WRITES to the database — it updates the holding\'s invested/current amounts and logs the transaction. Use when the user says things like "invest ₹15,000 into Nifty 50", "buy ₹10,000 of gold", "sell half of my debt fund", or "redeem ₹5,000 from PPF". Returns the updated holding and profit booked (for sells).',
  category: 'database',

  inputSchema: {
    holdingNameOrId: {
      type: 'string',
      required: true,
      description: 'The holding name (e.g., "Nifty 50 Index Fund", "Sovereign Gold Bond") or holdingId. Matched case-insensitively against existing holding names.',
    },
    type: {
      type: 'string',
      required: true,
      enum: ['BUY', 'SELL'],
      description: 'Trade type: "BUY" to invest more, "SELL" to redeem/book profit.',
    },
    amount: {
      type: 'number',
      required: true,
      min: 1,
      description: 'Amount in ₹ to buy or sell. Must be a positive number.',
    },
    note: {
      type: 'string',
      required: false,
      default: '',
      description: 'Optional note describing the trade (e.g., "Bonus allocation", "Partial profit booking").',
    },
  },

  execute: async (input, log) => {
    const { holdingNameOrId, type, amount, note } = input;

    log.info(`Attempting to ${type} ₹${amount} on holding: "${holdingNameOrId}"`);

    // First, try to find by exact holdingId
    let holding = holdingNameOrId ? await getHoldingById(String(holdingNameOrId)) : null;

    // If not found by ID, search by name (case-insensitive)
    if (!holding) {
      const allHoldings = await getHoldings();
      const searchLower = String(holdingNameOrId || '').toLowerCase().trim();

      if (searchLower) {
        holding = allHoldings.find(h => (h.name || '').toLowerCase().trim() === searchLower);

        // Fuzzy fallback: partial match
        if (!holding) {
          holding = allHoldings.find(h => {
            const hName = (h.name || '').toLowerCase();
            return hName.includes(searchLower) || searchLower.includes(hName);
          });
        }
      }
    }

    if (!holding) {
      log.warn(`Holding "${holdingNameOrId}" not found.`);
      const allHoldings = await getHoldings();
      return {
        success: false,
        error: `Holding "${holdingNameOrId || 'unspecified'}" not found. Available holdings: ${allHoldings.map(h => h.name || 'Unnamed').join(', ')}`,
      };
    }

    const tradeType = String(type || 'BUY').toUpperCase();

    // For SELL, check sufficient balance
    if (tradeType === 'SELL' && Number(amount) > (holding.current || 0)) {
      return {
        success: false,
        error: `Insufficient balance for "${holding.name || 'Holding'}". Current value: ₹${(holding.current || 0).toLocaleString('en-IN')}. Requested sell: ₹${Number(amount).toLocaleString('en-IN')}.`,
      };
    }

    // Execute the trade
    const result = await recordTrade(holding.holdingId, {
      type: tradeType,
      amount: Number(amount),
      note: note || 'AI Copilot trade',
      source: 'ai_copilot',
    });

    if (!result) {
      return { success: false, error: 'Failed to execute trade. Database error.' };
    }

    const updatedHolding = result.holding;
    const returnPct = updatedHolding.returnPct || 0;

    log.info(`✓ ${type} ₹${amount} on "${holding.name}". New invested: ₹${updatedHolding.invested}, current: ₹${updatedHolding.current}`);

    return {
      success: true,
      holding: {
        name: updatedHolding.name,
        holdingId: updatedHolding.holdingId,
        type: updatedHolding.type,
        invested: updatedHolding.invested,
        current: updatedHolding.current,
        returnPct,
      },
      trade: {
        type: type.toUpperCase(),
        amount: Number(amount),
        note: note || 'AI Copilot trade',
        source: 'ai_copilot',
      },
      profitBooked: result.profitBooked || 0,
      message: type.toUpperCase() === 'BUY'
        ? `Successfully invested ₹${Number(amount).toLocaleString('en-IN')} into "${holding.name}". New total: ₹${updatedHolding.current.toLocaleString('en-IN')} (${returnPct >= 0 ? '+' : ''}${returnPct}%).`
        : `Successfully sold ₹${Number(amount).toLocaleString('en-IN')} from "${holding.name}".${result.profitBooked ? ` Profit booked: ₹${result.profitBooked.toLocaleString('en-IN')}.` : ''} Remaining: ₹${updatedHolding.current.toLocaleString('en-IN')}.`,
    };
  },
});

// Export all DB tools as an array for easy registration
export const dbTools = [
  getUserProfileTool,
  getUserGoalsTool,
  getUserPortfolioTool,
  getFinancialHealthTool,
  contributeToGoalTool,
  tradePortfolioHoldingTool,
];

export default dbTools;
