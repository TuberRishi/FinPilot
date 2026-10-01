/**
 * FinPilot AI — Portfolio Repository (Single-User Mode)
 * 
 * CRUD operations for the `portfolio` collection.
 * All operations default to MASTER_USER_ID.
 * 
 * Collection: portfolio
 * Schema:
 * {
 *   holdingId: string,
 *   userId: 'master_user',
 *   name: string,
 *   type: string,        // 'Equity MF', 'Debt MF', 'Gold Bond', 'Stocks', 'PPF', 'FD', etc.
 *   invested: number,
 *   current: number,
 *   returnPct: number,
 *   monthlySIP: number,  // optional recurring SIP amount for this holding
 *   targetPct: number,   // target allocation percentage (for rebalancing)
 *   transactions: Array<{ txId, type, amount, date, source, note }>,
 *   createdAt: Date,
 *   updatedAt: Date,
 * }
 */

import { getDb } from '../lib/mongodb.js';
import { MASTER_USER_ID, adjustCashBalance } from './userRepository.js';

const COLLECTION = 'portfolio';

/**
 * Ensure indexes exist on the portfolio collection.
 */
export async function ensurePortfolioIndexes() {
  const db = await getDb();
  const collection = db.collection(COLLECTION);
  await collection.createIndex({ userId: 1 });
  await collection.createIndex({ userId: 1, type: 1 });
}

/**
 * Get all holdings for the master user.
 * @param {object} [filters] - Optional filters
 * @param {string} [filters.type] - Filter by asset type
 * @returns {Promise<Array>} Array of holding documents
 */
export async function getHoldings(filters = {}) {
  const db = await getDb();
  const query = { userId: MASTER_USER_ID };

  if (filters.type) {
    query.type = filters.type;
  }

  return db.collection(COLLECTION)
    .find(query, { projection: { _id: 0 } })
    .sort({ createdAt: -1 })
    .toArray();
}

/**
 * Get a single holding by its ID.
 * @param {string} holdingId
 * @returns {Promise<object|null>}
 */
export async function getHoldingById(holdingId) {
  const db = await getDb();
  return db.collection(COLLECTION).findOne(
    { holdingId, userId: MASTER_USER_ID },
    { projection: { _id: 0 } }
  );
}

/**
 * Create a new holding.
 * Records the initial investment as a BUY transaction automatically.
 * @param {object} holdingData
 * @returns {Promise<object>} The created holding document
 */
export async function createHolding(holdingData) {
  const db = await getDb();
  const invested = Number(holdingData.invested);
  const current = Number(holdingData.current || holdingData.invested);

  const initialTx = {
    txId: 'tx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    type: 'BUY',
    amount: invested,
    date: new Date(),
    source: 'manual',
    note: 'Initial investment',
  };

  const holding = {
    holdingId: 'holding_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    userId: MASTER_USER_ID,
    name: holdingData.name,
    type: holdingData.type || 'Equity MF',
    invested,
    current,
    returnPct: Number(holdingData.returnPct || 0),
    monthlySIP: Number(holdingData.monthlySIP || 0),
    targetPct: Number(holdingData.targetPct || 0),
    transactions: [initialTx],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  await db.collection(COLLECTION).insertOne(holding);
  return holding;
}

/**
 * Update an existing holding.
 * @param {string} holdingId
 * @param {object} updates
 * @returns {Promise<object|null>} Updated holding or null
 */
export async function updateHolding(holdingId, updates) {
  const db = await getDb();

  delete updates.userId;
  delete updates.holdingId;
  delete updates._id;

  const result = await db.collection(COLLECTION).findOneAndUpdate(
    { holdingId, userId: MASTER_USER_ID },
    { $set: { ...updates, updatedAt: new Date() } },
    { returnDocument: 'after', projection: { _id: 0 } }
  );

  return result;
}

/**
 * Delete a holding.
 * @param {string} holdingId
 * @returns {Promise<boolean>} True if deleted
 */
export async function deleteHolding(holdingId) {
  const db = await getDb();
  const result = await db.collection(COLLECTION).deleteOne({
    holdingId,
    userId: MASTER_USER_ID,
  });
  return result.deletedCount > 0;
}

// ─────────────────────────────────────────────────────────
// Dynamic Portfolio Engine — Transaction Ledger
// ─────────────────────────────────────────────────────────

/**
 * Record a trade (BUY or SELL) on a holding.
 * Atomically updates invested/current and appends to the transactions ledger.
 *
 * For BUY:  invested += amount, current += amount
 * For SELL: invested -= min(amount, invested), current -= min(amount, current)
 *
 * @param {string} holdingId
 * @param {object} trade
 * @param {string} trade.type - 'BUY' or 'SELL'
 * @param {number} trade.amount - Positive ₹ amount
 * @param {string} [trade.note] - User-facing note
 * @param {string} [trade.source] - 'manual' | 'sip_run' | 'ai_copilot' | 'rebalance'
 * @returns {Promise<{ holding: object, profitBooked?: number } | null>}
 */
export async function recordTrade(holdingId, { type, amount, note = '', source = 'manual' }) {
  const db = await getDb();
  const collection = db.collection(COLLECTION);

  const holding = await collection.findOne(
    { holdingId, userId: MASTER_USER_ID },
    { projection: { _id: 0 } }
  );
  if (!holding) return null;

  const numAmount = Math.abs(Number(amount));

  const txEntry = {
    txId: 'tx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    type: type.toUpperCase(),
    amount: numAmount,
    date: new Date(),
    source,
    note,
  };

  let updateOps;

  if (type.toUpperCase() === 'BUY') {
    // BUY: add to invested and current
    const newInvested = (holding.invested || 0) + numAmount;
    const newCurrent = (holding.current || 0) + numAmount;
    const newReturnPct = newInvested > 0
      ? Math.round(((newCurrent - newInvested) / newInvested) * 1000) / 10
      : 0;

    updateOps = {
      $set: {
        invested: newInvested,
        current: newCurrent,
        returnPct: newReturnPct,
        updatedAt: new Date(),
      },
      $push: {
        transactions: { $each: [txEntry], $slice: -100 },
      },
    };

    // Debit cash balance on BUY
    await adjustCashBalance(numAmount, 'DEBIT');
  } else if (type.toUpperCase() === 'SELL') {
    // SELL: reduce current (book profit/loss)
    const sellFromCurrent = Math.min(numAmount, holding.current || 0);
    // Proportionally reduce invested based on fraction of current sold
    const fraction = (holding.current || 0) > 0 ? sellFromCurrent / holding.current : 1;
    const investedReduction = Math.round(fraction * (holding.invested || 0));

    const newInvested = Math.max(0, (holding.invested || 0) - investedReduction);
    const newCurrent = Math.max(0, (holding.current || 0) - sellFromCurrent);
    const profitBooked = sellFromCurrent - investedReduction;
    const newReturnPct = newInvested > 0
      ? Math.round(((newCurrent - newInvested) / newInvested) * 1000) / 10
      : 0;

    updateOps = {
      $set: {
        invested: newInvested,
        current: newCurrent,
        returnPct: newReturnPct,
        updatedAt: new Date(),
      },
      $push: {
        transactions: { $each: [txEntry], $slice: -100 },
      },
    };

    const result = await collection.findOneAndUpdate(
      { holdingId, userId: MASTER_USER_ID },
      updateOps,
      { returnDocument: 'after', projection: { _id: 0 } }
    );

    // Credit cash balance on SELL
    await adjustCashBalance(sellFromCurrent, 'CREDIT');

    return { holding: result, profitBooked };
  }

  const result = await collection.findOneAndUpdate(
    { holdingId, userId: MASTER_USER_ID },
    updateOps,
    { returnDocument: 'after', projection: { _id: 0 } }
  );
  return { holding: result };
}

/**
 * Get transaction history for a specific holding.
 * @param {string} holdingId
 * @param {number} [limit=20]
 * @returns {Promise<Array>} Array of transaction entries (newest first)
 */
export async function getHoldingTransactions(holdingId, limit = 20) {
  const holding = await getHoldingById(holdingId);
  if (!holding) return [];
  const transactions = holding.transactions || [];
  return transactions.slice(-limit).reverse();
}

// ─────────────────────────────────────────────────────────
// Portfolio SIP Run (batch monthly top-ups)
// ─────────────────────────────────────────────────────────

/**
 * Execute a monthly SIP run across all holdings with monthlySIP > 0.
 * Each holding receives a BUY transaction equal to its monthlySIP.
 *
 * @returns {Promise<object>} Run summary
 */
export async function executePortfolioSIPRun() {
  const db = await getDb();
  const collection = db.collection(COLLECTION);

  const sipHoldings = await collection.find({
    userId: MASTER_USER_ID,
    monthlySIP: { $gt: 0 },
  }, { projection: { _id: 0 } }).toArray();

  if (sipHoldings.length === 0) {
    return { processedCount: 0, totalAllocated: 0, holdingsUpdated: [] };
  }

  const holdingsUpdated = [];
  let totalAllocated = 0;

  for (const h of sipHoldings) {
    const result = await recordTrade(h.holdingId, {
      type: 'BUY',
      amount: h.monthlySIP,
      note: 'Monthly SIP — Auto',
      source: 'sip_run',
    });

    if (result) {
      totalAllocated += h.monthlySIP;
      holdingsUpdated.push({
        holdingId: h.holdingId,
        name: h.name,
        type: h.type,
        allocated: h.monthlySIP,
        newInvested: result.holding.invested,
        newCurrent: result.holding.current,
      });
    }
  }

  return {
    processedCount: holdingsUpdated.length,
    totalAllocated,
    holdingsUpdated,
    runDate: new Date(),
  };
}

// ─────────────────────────────────────────────────────────
// Rebalance Engine
// ─────────────────────────────────────────────────────────

/**
 * Calculate a rebalance plan: what to buy/sell to reach target percentages.
 * Holdings without targetPct are left unchanged.
 *
 * @param {object} [customTargets] - Optional { holdingId: targetPct } overrides
 * @returns {Promise<object>} Rebalance plan
 */
export async function calculateRebalancePlan(customTargets = {}) {
  const holdings = await getHoldings();
  if (holdings.length === 0) {
    return { orders: [], totalRebalanceAmount: 0, holdings: [] };
  }

  const totalCurrent = holdings.reduce((sum, h) => sum + (h.current || 0), 0);
  if (totalCurrent <= 0) {
    return { orders: [], totalRebalanceAmount: 0, holdings: [] };
  }

  // Apply custom targets or use stored targetPct
  const withTargets = holdings.map(h => {
    const target = customTargets[h.holdingId] ?? h.targetPct ?? 0;
    const currentPct = Math.round((h.current / totalCurrent) * 100);
    const idealValue = Math.round((target / 100) * totalCurrent);
    const delta = idealValue - (h.current || 0);

    return {
      holdingId: h.holdingId,
      name: h.name,
      type: h.type,
      currentValue: h.current || 0,
      currentPct,
      targetPct: target,
      idealValue,
      delta,
      action: delta > 500 ? 'BUY' : delta < -500 ? 'SELL' : 'HOLD',
    };
  });

  // Only include actionable orders (ignore tiny drifts under ₹500)
  const orders = withTargets
    .filter(h => h.action !== 'HOLD' && h.targetPct > 0)
    .map(h => ({
      holdingId: h.holdingId,
      name: h.name,
      type: h.type,
      action: h.action,
      amount: Math.abs(h.delta),
      currentPct: h.currentPct,
      targetPct: h.targetPct,
    }));

  const totalRebalanceAmount = orders
    .filter(o => o.action === 'BUY')
    .reduce((sum, o) => sum + o.amount, 0);

  return {
    totalPortfolioValue: totalCurrent,
    totalRebalanceAmount,
    orders,
    holdings: withTargets,
  };
}

/**
 * Execute a rebalance: apply calculated buy/sell orders as atomic trades.
 *
 * @param {Array} orders - Array of { holdingId, action: 'BUY'|'SELL', amount }
 * @returns {Promise<object>} Execution result
 */
export async function executeRebalance(orders) {
  if (!Array.isArray(orders) || orders.length === 0) {
    return { executed: 0, trades: [] };
  }

  const trades = [];

  for (const order of orders) {
    if (!order.holdingId || !order.action || !order.amount) continue;
    if (order.amount < 100) continue; // Skip trivially small amounts

    const result = await recordTrade(order.holdingId, {
      type: order.action,
      amount: order.amount,
      note: 'Portfolio Rebalance — Auto',
      source: 'rebalance',
    });

    if (result) {
      trades.push({
        holdingId: order.holdingId,
        name: result.holding.name,
        action: order.action,
        amount: order.amount,
        newInvested: result.holding.invested,
        newCurrent: result.holding.current,
      });
    }
  }

  return {
    executed: trades.length,
    trades,
    executedAt: new Date(),
  };
}

/**
 * Get a portfolio summary for the AI agent.
 * Includes total invested, current value, net worth, and allocation by type.
 * @returns {Promise<object>} Portfolio summary
 */
export async function getPortfolioSummary() {
  const db = await getDb();
  const holdings = await db.collection(COLLECTION)
    .find({ userId: MASTER_USER_ID }, { projection: { _id: 0 } })
    .toArray();

  if (holdings.length === 0) {
    return {
      holdingCount: 0,
      totalInvested: 0,
      totalCurrentValue: 0,
      netProfitLoss: 0,
      overallReturnPct: 0,
      allocationByType: {},
      holdings: [],
    };
  }

  const totalInvested = holdings.reduce((sum, h) => sum + h.invested, 0);
  const totalCurrent = holdings.reduce((sum, h) => sum + h.current, 0);
  const netPL = totalCurrent - totalInvested;

  // Group by type
  const allocationByType = {};
  for (const h of holdings) {
    if (!allocationByType[h.type]) {
      allocationByType[h.type] = { invested: 0, current: 0, count: 0 };
    }
    allocationByType[h.type].invested += h.invested;
    allocationByType[h.type].current += h.current;
    allocationByType[h.type].count += 1;
  }

  // Compute percentage allocation
  for (const type of Object.keys(allocationByType)) {
    allocationByType[type].percentOfPortfolio = totalCurrent > 0
      ? Math.round((allocationByType[type].current / totalCurrent) * 100)
      : 0;
  }

  return {
    holdingCount: holdings.length,
    totalInvested,
    totalCurrentValue: totalCurrent,
    netProfitLoss: netPL,
    overallReturnPct: totalInvested > 0 ? Math.round((netPL / totalInvested) * 10000) / 100 : 0,
    allocationByType,
    holdings: holdings.map(h => ({
      name: h.name,
      type: h.type,
      invested: h.invested,
      current: h.current,
      returnPct: h.returnPct,
    })),
  };
}
