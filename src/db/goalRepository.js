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
 *   createdAt: Date,
 *   updatedAt: Date,
 * }
 */

import { getDb } from '../lib/mongodb.js';
import { MASTER_USER_ID } from './userRepository.js';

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
