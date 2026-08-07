/**
 * FinPilot AI — Report Repository
 * 
 * CRUD operations for the `reports` collection.
 * Stores finalized Decision Composer reports for the user's history.
 * 
 * Schema:
 * {
 *   reportId: string,
 *   userId: string,
 *   sessionId: string,        // Links back to the session that produced it
 *   intent: string,           // e.g. 'TAX_PLANNING', 'RETIREMENT'
 *   report: object,           // Full report from DecisionComposer
 *   createdAt: Date,
 * }
 */

import { getDb } from '../mongodb.js';

const COLLECTION = 'reports';

/**
 * Save a completed report
 * @param {string} userId
 * @param {string} sessionId
 * @param {string} intent - The classified intent
 * @param {object} report - Full report from DecisionComposer
 * @returns {Promise<object>} The inserted report document
 */
export async function saveReport(userId, sessionId, intent, report) {
  const db = await getDb();

  const doc = {
    reportId: `rpt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    userId,
    sessionId,
    intent,
    title: report.title || 'Analysis Report',
    type: report.type || 'general',
    report,
    createdAt: new Date(),
  };

  await db.collection(COLLECTION).insertOne(doc);
  return doc;
}

/**
 * Get a single report by its ID
 * @param {string} reportId
 * @returns {Promise<object|null>}
 */
export async function getReport(reportId) {
  const db = await getDb();
  return db.collection(COLLECTION).findOne({ reportId });
}

/**
 * List recent reports for a user
 * @param {string} userId
 * @param {number} limit
 * @returns {Promise<Array>}
 */
export async function listUserReports(userId, limit = 20) {
  const db = await getDb();
  return db.collection(COLLECTION)
    .find({ userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .project({
      reportId: 1,
      intent: 1,
      title: 1,
      type: 1,
      createdAt: 1,
      _id: 0,
    })
    .toArray();
}

/**
 * Delete a report
 * @param {string} reportId
 */
export async function deleteReport(reportId) {
  const db = await getDb();
  return db.collection(COLLECTION).deleteOne({ reportId });
}

/**
 * Delete all reports for a user (cleanup)
 * @param {string} userId
 */
export async function deleteUserReports(userId) {
  const db = await getDb();
  return db.collection(COLLECTION).deleteMany({ userId });
}
