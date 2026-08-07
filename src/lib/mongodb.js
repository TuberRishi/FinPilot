/**
 * FinPilot AI — MongoDB Connection Singleton
 * 
 * Optimized for Next.js:
 * - In development, caches the client on `globalThis` to survive hot-reload.
 * - In production, uses standard connection pooling.
 * 
 * Usage:
 *   import { getDb } from '@/src/lib/mongodb';
 *   const db = await getDb();
 *   const users = db.collection('users');
 */

import { MongoClient } from 'mongodb';

const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || 'finpilot';

if (!MONGODB_URI) {
  throw new Error(
    '❌ MONGODB_URI is not defined. Please add it to your .env.local file.\n' +
    '   Example: MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/'
  );
}

/** @type {MongoClient} */
let client;
/** @type {Promise<MongoClient>} */
let clientPromise;

if (process.env.NODE_ENV === 'development') {
  // In dev, use a global variable to preserve the client across hot-reloads
  if (!globalThis._mongoClientPromise) {
    client = new MongoClient(MONGODB_URI, {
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

export default clientPromise;
