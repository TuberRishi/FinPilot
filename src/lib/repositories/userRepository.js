/**
 * FinPilot AI — User Repository
 * 
 * CRUD operations for the `users` collection.
 * Stores persistent user profiles (financial data, preferences, goals).
 * 
 * Schema:
 * {
 *   userId: string,          // Unique identifier (simple string for now, auth ID later)
 *   profile: {
 *     age: number,
 *     occupation: string,
 *     city: string,
 *     monthlyIncome: number,
 *     monthlyExpenses: number,
 *     monthlySavings: number,
 *     monthlyEMIs: number,
 *     monthlyInvestments: number,
 *     emergencyFund: number,
 *     hasInsurance: boolean,
 *     goals: Array,
 *   },
 *   createdAt: Date,
 *   updatedAt: Date,
 * }
 */

import { getDb } from '../mongodb.js';

const COLLECTION = 'users';

// Default profile — mirrors the existing `defaultProfile` from insights.js
const DEFAULT_PROFILE = {
  age: 28,
  occupation: 'Salaried',
  city: 'Mumbai',
  monthlyIncome: 85000,
  monthlyExpenses: 45000,
  monthlySavings: 15000,
  monthlyEMIs: 12000,
  monthlyInvestments: 10000,
  monthlySurplus: 3000,
  emergencyFund: 180000,
  emergencyMonths: 4,
  savingsRate: 17.6,
  debtRatio: 14.1,
  hasInsurance: true,
  goals: [
    { name: 'Emergency Fund', target: 510000, current: 180000, priority: 'High' },
    { name: 'House Down Payment', target: 2000000, current: 350000, priority: 'Medium' },
    { name: 'Retirement Corpus', target: 50000000, current: 800000, priority: 'Long-term' },
  ],
};

/**
 * Find a user by ID, or create one with defaults if not found.
 * @param {string} userId
 * @returns {Promise<object>} The user document
 */
export async function findOrCreateUser(userId) {
  const db = await getDb();
  const collection = db.collection(COLLECTION);

  const result = await collection.findOneAndUpdate(
    { userId },
    {
      $setOnInsert: {
        userId,
        profile: { ...DEFAULT_PROFILE },
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    },
    {
      upsert: true,
      returnDocument: 'after',
    }
  );

  return result;
}

/**
 * Get user profile by ID
 * @param {string} userId
 * @returns {Promise<object|null>}
 */
export async function getUserProfile(userId) {
  const db = await getDb();
  return db.collection(COLLECTION).findOne({ userId });
}

/**
 * Update specific profile fields (partial update via $set)
 * @param {string} userId
 * @param {object} updates - Partial profile fields to update
 * @returns {Promise<object>} Updated user document
 */
export async function updateUserProfile(userId, updates) {
  const db = await getDb();

  // Build $set with profile-prefixed keys for nested update
  const setOps = {};
  for (const [key, value] of Object.entries(updates)) {
    setOps[`profile.${key}`] = value;
  }
  setOps.updatedAt = new Date();

  const result = await db.collection(COLLECTION).findOneAndUpdate(
    { userId },
    { $set: setOps },
    { returnDocument: 'after' }
  );

  return result;
}

/**
 * Delete a user (for testing/cleanup)
 * @param {string} userId
 */
export async function deleteUser(userId) {
  const db = await getDb();
  return db.collection(COLLECTION).deleteOne({ userId });
}
