/**
 * FinPilot AI — Goal Repository (Single-User Mode)
 * 
 * CRUD operations for the `goals` collection.
 * All operations default to MASTER_USER_ID.
 * 
 * Collection: goals
 * Schema:
 * {
 *   goalId: string,
 *   userId: 'master_user',
 *   name: string,
 *   emoji: string,
 *   target: number,
 *   current: number,
 *   monthlyReq: number,
 *   deadline: string,
 *   color: string,
 *   status: 'ACTIVE' | 'COMPLETED' | 'PAUSED',
 *   completedAt: Date | null,
 *   contributions: Array<{ id, amount, note, source, date }>,
 *   createdAt: Date,
 *   updatedAt: Date,
 * }
 */

import { getDb } from '../lib/mongodb.js';
import { MASTER_USER_ID, adjustCashBalance } from './userRepository.js';

const COLLECTION = 'goals';

/**
 * Ensure indexes exist on the goals collection.
 * Called once during app initialization.
 */
export async function ensureGoalIndexes() {
  const db = await getDb();
  const collection = db.collection(COLLECTION);
  await collection.createIndex({ userId: 1, status: 1 });
  await collection.createIndex({ userId: 1, createdAt: -1 });
}

/**
 * Get all goals for the master user.
 * @param {object} [filters] - Optional filters
 * @param {string} [filters.status] - Filter by status ('ACTIVE', 'COMPLETED', 'PAUSED')
 * @returns {Promise<Array>} Array of goal documents
 */
export async function getGoals(filters = {}) {
  const db = await getDb();
  const query = { userId: MASTER_USER_ID };

  if (filters.status) {
    query.status = filters.status;
  }

  return db.collection(COLLECTION)
    .find(query, { projection: { _id: 0 } })
    .sort({ createdAt: -1 })
    .toArray();
}

/**
 * Get a single goal by its ID.
 * @param {string} goalId
 * @returns {Promise<object|null>}
 */
export async function getGoalById(goalId) {
  const db = await getDb();
  return db.collection(COLLECTION).findOne(
    { goalId, userId: MASTER_USER_ID },
    { projection: { _id: 0 } }
  );
}

/**
 * Create a new goal.
 * @param {object} goalData
 * @returns {Promise<object>} The created goal document
 */
export async function createGoal(goalData) {
  const db = await getDb();

  const goal = {
    goalId: 'goal_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    userId: MASTER_USER_ID,
    name: goalData.name,
    emoji: goalData.emoji || 'track_changes',
    target: Number(goalData.target),
    current: Number(goalData.current || 0),
    monthlyReq: Number(goalData.monthlyReq || 0),
    deadline: goalData.deadline || '',
    color: goalData.color || 'var(--primary)',
    status: goalData.status || 'ACTIVE',
    completedAt: null,
    contributions: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  await db.collection(COLLECTION).insertOne(goal);
  return goal;
}

/**
 * Update an existing goal.
 * @param {string} goalId
 * @param {object} updates - Partial updates
 * @returns {Promise<object|null>} Updated goal or null
 */
export async function updateGoal(goalId, updates) {
  const db = await getDb();

  // Prevent changing userId or goalId
  delete updates.userId;
  delete updates.goalId;
  delete updates._id;

  // If marking as completed, set completedAt timestamp
  if (updates.status === 'COMPLETED' && !updates.completedAt) {
    updates.completedAt = new Date();
  }

  const result = await db.collection(COLLECTION).findOneAndUpdate(
    { goalId, userId: MASTER_USER_ID },
    { $set: { ...updates, updatedAt: new Date() } },
    { returnDocument: 'after', projection: { _id: 0 } }
  );

  return result;
}

/**
 * Delete a goal.
 * @param {string} goalId
 * @returns {Promise<boolean>} True if deleted
 */
export async function deleteGoal(goalId) {
  const db = await getDb();
  const result = await db.collection(COLLECTION).deleteOne({
    goalId,
    userId: MASTER_USER_ID,
  });
  return result.deletedCount > 0;
}

/**
 * Record a contribution to a goal.
 * Atomically increments `current` and pushes to the `contributions` ledger.
 * Automatically marks the goal as COMPLETED when current >= target.
 * 
 * @param {string} goalId
 * @param {object} contribution
 * @param {number} contribution.amount - Positive number to add
 * @param {string} [contribution.note] - User-facing note (e.g. "March Salary")
 * @param {string} [contribution.source] - 'manual' | 'auto_sip' | 'ai_copilot'
 * @returns {Promise<{ goal: object, milestoneReached: boolean }>}
 */
export async function recordGoalContribution(goalId, { amount, note = '', source = 'manual' }) {
  const db = await getDb();
  const collection = db.collection(COLLECTION);

  // Fetch goal first to check target threshold
  const goal = await collection.findOne(
    { goalId, userId: MASTER_USER_ID },
    { projection: { _id: 0 } }
  );
  if (!goal) return null;

  const contributionEntry = {
    id: 'contrib_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    amount: Number(amount),
    note,
    source,
    date: new Date(),
  };

  const newCurrent = (goal.current || 0) + Number(amount);
  const milestoneReached = goal.target > 0 && newCurrent >= goal.target;

  // Build the update operation
  const updateOps = {
    $inc: { current: Number(amount) },
    $set: { updatedAt: new Date() },
    $push: {
      contributions: {
        $each: [contributionEntry],
        $slice: -50, // Keep only the last 50 contributions
      },
    },
  };

  // Auto-complete if target reached
  if (milestoneReached && goal.status !== 'COMPLETED') {
    updateOps.$set.status = 'COMPLETED';
    updateOps.$set.completedAt = new Date();
  }

  const result = await collection.findOneAndUpdate(
    { goalId, userId: MASTER_USER_ID },
    updateOps,
    { returnDocument: 'after', projection: { _id: 0 } }
  );

  // Debit cash balance for goal contribution
  await adjustCashBalance(Number(amount), 'DEBIT');

  return { goal: result, milestoneReached };
}

/**
 * Get contribution history for a specific goal.
 * @param {string} goalId
 * @param {number} [limit=20] - Max contributions to return
 * @returns {Promise<Array>} Array of contribution entries (newest first)
 */
export async function getGoalContributions(goalId, limit = 20) {
  const goal = await getGoalById(goalId);
  if (!goal) return [];

  const contributions = goal.contributions || [];
  // Return newest first, limited
  return contributions.slice(-limit).reverse();
}

/**
 * Execute a monthly SIP run across all active goals.
 * Distributes each goal's monthlyReq as an auto_sip contribution.
 * 
 * @returns {Promise<object>} Run summary with breakdown
 */
export async function executeMonthlySIPRun() {
  const db = await getDb();
  const collection = db.collection(COLLECTION);

  // Fetch all active goals with a monthly SIP requirement
  const activeGoals = await collection.find({
    userId: MASTER_USER_ID,
    status: 'ACTIVE',
    monthlyReq: { $gt: 0 },
  }, { projection: { _id: 0 } }).toArray();

  if (activeGoals.length === 0) {
    return { processedCount: 0, totalAllocated: 0, goalsUpdated: [], completedGoals: [] };
  }

  const goalsUpdated = [];
  const completedGoals = [];
  let totalAllocated = 0;

  for (const goal of activeGoals) {
    const amount = goal.monthlyReq;
    const result = await recordGoalContribution(goal.goalId, {
      amount,
      note: 'Monthly SIP — Auto',
      source: 'auto_sip',
    });

    if (result) {
      totalAllocated += amount;
      goalsUpdated.push({
        goalId: goal.goalId,
        name: goal.name,
        allocated: amount,
        newCurrent: result.goal.current,
        progressPercent: goal.target > 0 ? Math.round((result.goal.current / goal.target) * 100) : 0,
      });

      if (result.milestoneReached) {
        completedGoals.push({ goalId: goal.goalId, name: goal.name });
      }
    }
  }

  return {
    processedCount: goalsUpdated.length,
    totalAllocated,
    goalsUpdated,
    completedGoals,
    runDate: new Date(),
  };
}

/**
 * Get a summary of goals for the AI agent.
 * Returns counts and highlights without full data.
 * @returns {Promise<object>} Goal summary
 */
export async function getGoalsSummary() {
  const db = await getDb();
  const collection = db.collection(COLLECTION);

  const [active, completed, all] = await Promise.all([
    collection.countDocuments({ userId: MASTER_USER_ID, status: 'ACTIVE' }),
    collection.countDocuments({ userId: MASTER_USER_ID, status: 'COMPLETED' }),
    collection.find(
      { userId: MASTER_USER_ID, status: 'ACTIVE' },
      { projection: { _id: 0, name: 1, emoji: 1, target: 1, current: 1, deadline: 1 } }
    ).sort({ createdAt: -1 }).limit(5).toArray(),
  ]);

  const totalTarget = all.reduce((sum, g) => sum + g.target, 0);
  const totalCurrent = all.reduce((sum, g) => sum + g.current, 0);

  return {
    activeCount: active,
    completedCount: completed,
    totalTargetAmount: totalTarget,
    totalCurrentAmount: totalCurrent,
    progressPercent: totalTarget > 0 ? Math.round((totalCurrent / totalTarget) * 100) : 0,
    activeGoals: all,
  };
}
