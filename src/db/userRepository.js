/**
 * FinPilot AI — User Repository (Single-User Mode)
 * 
 * Manages the master user profile in MongoDB.
 * In single-user mode, all operations default to MASTER_USER_ID.
 * 
 * Auto-seeds a default profile on first run so the app works
 * out of the box without any onboarding or registration.
 * 
 * Collection: users
 * Schema:
 * {
 *   userId: 'master_user',
 *   name: string,
 *   email: string,
 *   age: number,
 *   profession: string,
 *   monthlyIncome: number,
 *   monthlyExpenses: number,
 *   riskTolerance: 'conservative' | 'moderate' | 'aggressive',
 *   taxRegime: 'old' | 'new',
 *   currency: 'INR',
 *   cashBalance: number,
 *   createdAt: Date,
 *   updatedAt: Date,
 * }
 */

import { getDb } from '../lib/mongodb.js';

export const MASTER_USER_ID = 'master_user';

const COLLECTION = 'users';

// ─── Default Profile (seeded on first run) ───
export const DEFAULT_PROFILE = {
  userId: MASTER_USER_ID,
  name: 'User',
  email: 'user@finpilot.local',
  age: 25,
  profession: 'Professional',
  monthlyIncome: 50000,
  monthlyExpenses: 30000,
  riskTolerance: 'moderate',
  taxRegime: 'new',
  currency: 'INR',
  cashBalance: 150000, // Starting liquid bank balance
  hasCompletedOnboarding: true,
  createdAt: new Date(),
  updatedAt: new Date(),
};

/**
 * Ensure the master user profile exists in the database.
 * Creates the profile with defaults if it doesn't exist.
 * Called once on app startup or first DB access.
 */
export async function ensureMasterUser() {
  const db = await getDb();
  const collection = db.collection(COLLECTION);

  // Create indexes
  await collection.createIndex({ userId: 1 }, { unique: true });

  // Check if master user exists
  const existing = await collection.findOne({ userId: MASTER_USER_ID });
  if (!existing) {
    await collection.insertOne({ ...DEFAULT_PROFILE });
    console.log('[UserRepo] ✓ Master user profile seeded with defaults.');
  }

  return existing || DEFAULT_PROFILE;
}

/**
 * Get the master user profile
 * @returns {Promise<object>} The user profile document
 */
export async function getUserProfile() {
  const db = await getDb();
  const profile = await db.collection(COLLECTION).findOne(
    { userId: MASTER_USER_ID },
    { projection: { _id: 0 } }
  );

  if (!profile) {
    // Auto-seed if somehow missing
    return ensureMasterUser();
  }

  return profile;
}

/**
 * Update the master user profile
 * @param {object} updates - Partial profile updates
 * @returns {Promise<object>} Updated profile document
 */
export async function updateUserProfile(updates) {
  const db = await getDb();

  // Never allow changing the userId
  delete updates.userId;
  delete updates._id;

  const result = await db.collection(COLLECTION).findOneAndUpdate(
    { userId: MASTER_USER_ID },
    { $set: { ...updates, updatedAt: new Date() } },
    { returnDocument: 'after', projection: { _id: 0 } }
  );

  return result;
}

/**
 * Get a compact profile summary for the AI system prompt.
 * Returns only the fields the AI needs for context.
 * @returns {Promise<object>} Compact profile summary
 */
export async function getProfileSummary() {
  const profile = await getUserProfile();
  return {
    name: profile.name,
    age: profile.age,
    profession: profile.profession,
    monthlyIncome: profile.monthlyIncome,
    monthlyExpenses: profile.monthlyExpenses,
    monthlySavings: profile.monthlyIncome - profile.monthlyExpenses,
    savingsRate: Math.round(((profile.monthlyIncome - profile.monthlyExpenses) / profile.monthlyIncome) * 100),
    riskTolerance: profile.riskTolerance,
    taxRegime: profile.taxRegime,
    currency: profile.currency,
    cashBalance: profile.cashBalance ?? 150000,
  };
}

/**
 * Atomically adjust the master user's cash balance.
 * @param {number} amount - Positive number
 * @param {'CREDIT'|'DEBIT'} action - Direction of adjustment
 * @returns {Promise<number>} Updated cash balance
 */
export async function adjustCashBalance(amount, action) {
  const db = await getDb();
  const delta = action === 'CREDIT' ? Math.abs(amount) : -Math.abs(amount);

  const result = await db.collection(COLLECTION).findOneAndUpdate(
    { userId: MASTER_USER_ID },
    {
      $inc: { cashBalance: delta },
      $set: { updatedAt: new Date() },
    },
    { returnDocument: 'after', projection: { _id: 0 } }
  );

  return result?.cashBalance ?? 0;
}

// ─── Default Export (backward compat for Phase 6 auth routes) ───
// The auth routes use `new UserRepository()` with `.connect()` and `.collection`.
// This class wraps the same MongoDB connection for that pattern.
class UserRepository {
  constructor() {
    this.collection = null;
  }

  async connect() {
    const db = await getDb();
    this.collection = db.collection(COLLECTION);
    return this;
  }
}

export default UserRepository;
