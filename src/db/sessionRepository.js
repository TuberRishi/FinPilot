/**
 * FinPilot AI — Session Repository
 * 
 * CRUD operations for the `sessions` collection.
 * Stores conversational sessions with full message history.
 * 
 * Schema:
 * {
 *   sessionId: string,
 *   userId: string,
 *   title: string,              // Auto-generated from first user message
 *   status: 'ACTIVE' | 'COMPLETED',
 *   messages: Array<{           // Full conversation history
 *     role: 'user' | 'system',
 *     text: string,
 *     toolsUsed?: Array,
 *     timestamp: Date,
 *   }>,
 *   originalQuery: string,
 *   createdAt: Date,
 *   updatedAt: Date,
 * }
 */

import { getDb } from '../lib/mongodb.js';

const COLLECTION = 'sessions';

/**
 * Create a new chat session
 * @param {string} userId
 * @param {string} sessionId - Generated externally (e.g., `sess_<timestamp>`)
 * @param {object} [initialState] - Optional initial state overrides
 * @returns {Promise<object>} The inserted session document
 */
export async function createSession(userId, sessionId, initialState = {}) {
  const db = await getDb();

  const doc = {
    sessionId,
    userId,
    title: initialState.title || 'New Chat',
    status: initialState.status || 'ACTIVE',
    messages: initialState.messages || [],
    originalQuery: initialState.originalQuery || '',
    classification: initialState.classification || null,
    plan: initialState.plan || null,
    context: initialState.context || {},
    results: initialState.results || {},
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  await db.collection(COLLECTION).insertOne(doc);
  return doc;
}

/**
 * Get a session by its ID (without full messages for list views)
 * @param {string} sessionId
 * @returns {Promise<object|null>}
 */
export async function getSession(sessionId) {
  const db = await getDb();
  return db.collection(COLLECTION).findOne({ sessionId });
}

/**
 * Get a session with its full message history
 * @param {string} sessionId
 * @returns {Promise<object|null>}
 */
export async function getSessionWithMessages(sessionId) {
  const db = await getDb();
  return db.collection(COLLECTION).findOne(
    { sessionId },
    { projection: { _id: 0 } }
  );
}

/**
 * Append a message to a session's message history
 * @param {string} sessionId
 * @param {object} message - { role, text, toolsUsed?, uiComponent? }
 * @param {object} [extraUpdates] - Additional fields to update (e.g., title)
 * @returns {Promise<object>} Updated session
 */
export async function appendMessage(sessionId, message, extraUpdates = {}) {
  const db = await getDb();

  const msg = {
    ...message,
    timestamp: new Date(),
  };

  const setOps = { updatedAt: new Date(), ...extraUpdates };

  const result = await db.collection(COLLECTION).findOneAndUpdate(
    { sessionId },
    {
      $push: { messages: msg },
      $set: setOps,
    },
    { returnDocument: 'after' }
  );

  return result;
}

/**
 * Update a session's state
 * @param {string} sessionId
 * @param {object} updates - Partial state updates
 * @returns {Promise<object>} Updated session document
 */
export async function updateSession(sessionId, updates) {
  const db = await getDb();

  const setOps = { ...updates, updatedAt: new Date() };

  const result = await db.collection(COLLECTION).findOneAndUpdate(
    { sessionId },
    { $set: setOps },
    { returnDocument: 'after' }
  );

  return result;
}

/**
 * List recent sessions for a user (lightweight — no full messages)
 * @param {string} userId
 * @param {number} limit - Max number of sessions to return
 * @returns {Promise<Array>}
 */
export async function listUserSessions(userId, limit = 20) {
  const db = await getDb();
  return db.collection(COLLECTION)
    .find({ userId })
    .sort({ updatedAt: -1 })
    .limit(limit)
    .project({
      sessionId: 1,
      title: 1,
      status: 1,
      originalQuery: 1,
      createdAt: 1,
      updatedAt: 1,
      _id: 0,
    })
    .toArray();
}

/**
 * Delete a session
 * @param {string} sessionId
 */
export async function deleteSession(sessionId) {
  const db = await getDb();
  return db.collection(COLLECTION).deleteOne({ sessionId });
}

/**
 * Delete all sessions for a user (cleanup)
 * @param {string} userId
 */
export async function deleteUserSessions(userId) {
  const db = await getDb();
  return db.collection(COLLECTION).deleteMany({ userId });
}

/**
 * Generate a short title from the first user message (max 50 chars)
 * @param {string} text - The user's first message
 * @returns {string}
 */
export function generateSessionTitle(text) {
  if (!text) return 'New Chat';
  let str = '';
  if (typeof text === 'string') {
    str = text;
  } else if (Array.isArray(text)) {
    str = text.map(b => (typeof b === 'string' ? b : b?.text || b?.content || '')).join(' ');
  } else {
    str = String(text || '');
  }
  const cleaned = str.replace(/[\n\r]+/g, ' ').trim();
  if (!cleaned) return 'New Chat';
  return cleaned.length > 50 ? cleaned.slice(0, 47) + '...' : cleaned;
}
