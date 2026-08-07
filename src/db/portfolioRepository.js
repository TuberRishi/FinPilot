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
 *   createdAt: Date,
 *   updatedAt: Date,
 * }
 */

import { getDb } from '../lib/mongodb.js';
import { MASTER_USER_ID } from './userRepository.js';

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
 * Create a new holding.
 * @param {object} holdingData
 * @returns {Promise<object>} The created holding document
 */
export async function createHolding(holdingData) {
  const db = await getDb();

  const holding = {
    holdingId: 'holding_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    userId: MASTER_USER_ID,
    name: holdingData.name,
    type: holdingData.type || 'Equity MF',
    invested: Number(holdingData.invested),
    current: Number(holdingData.current || holdingData.invested),
    returnPct: Number(holdingData.returnPct || 0),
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
