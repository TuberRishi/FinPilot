/**
 * FinPilot AI — MongoDB Connection Singleton
 * 
 * Optimized for Next.js:
 * - In development, caches the client on `globalThis` to survive hot-reload.
 * - In production, uses standard connection pooling.
 * - 5,000ms server selection timeout guard (prevents 30s connection hangs).
 * - Exports `closeDb()` for clean CLI script and test termination.
 * 
 * Usage:
 *   import { getDb, closeDb } from '@/src/lib/mongodb';
 *   const db = await getDb();
 *   const users = db.collection('users');
 */

import { MongoClient } from 'mongodb';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/';
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || 'finpilot';

if (!process.env.MONGODB_URI) {
  console.warn('⚠️ MONGODB_URI not found in process.env, defaulting to mongodb://localhost:27017/');
}

const COMMON_CLIENT_OPTIONS = {
  serverSelectionTimeoutMS: 5000,
  connectTimeoutMS: 5000,
};

/** @type {MongoClient} */
let client;
/** @type {Promise<MongoClient>} */
let clientPromise;

if (process.env.NODE_ENV === 'development') {
  // In dev, use a global variable to preserve the client across hot-reloads
  if (!globalThis._mongoClientPromise) {
    client = new MongoClient(MONGODB_URI, {
      ...COMMON_CLIENT_OPTIONS,
      maxPoolSize: 10,
      minPoolSize: 2,
      maxIdleTimeMS: 60000,
    });
    globalThis._mongoClientPromise = client.connect();
  }
  clientPromise = globalThis._mongoClientPromise;
} else {
  // In production, create a fresh client
  client = new MongoClient(MONGODB_URI, {
    ...COMMON_CLIENT_OPTIONS,
    maxPoolSize: 20,
    minPoolSize: 5,
    maxIdleTimeMS: 120000,
  });
  clientPromise = client.connect();
}

/**
 * Get a connected database instance
 * @returns {Promise<import('mongodb').Db>}
 */
export async function getDb() {
  const connectedClient = await clientPromise;
  return connectedClient.db(MONGODB_DB_NAME);
}

/**
 * Get the raw MongoClient (for transactions, admin ops, etc.)
 * @returns {Promise<MongoClient>}
 */
export async function getClient() {
  return clientPromise;
}

/**
 * Safely disconnect and close the MongoDB client.
 * Essential for CLI scripts, test runners, and graceful termination.
 */
export async function closeDb() {
  try {
    if (client) {
      await client.close();
      client = null;
    }
    if (globalThis._mongoClientPromise) {
      const gClient = await globalThis._mongoClientPromise;
      if (gClient && typeof gClient.close === 'function') {
        await gClient.close();
      }
      delete globalThis._mongoClientPromise;
    }
    clientPromise = null;
  } catch (err) {
    console.warn('Error during MongoDB disconnect:', err.message);
  }
}

export default clientPromise;
