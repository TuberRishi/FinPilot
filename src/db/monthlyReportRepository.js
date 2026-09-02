/**
 * FinPilot AI — Monthly Report Repository
 * 
 * Stores AI-generated monthly financial summaries.
 * 
 * Collection: monthly_reports
 * Schema:
 * {
 *   reportId: string,
 *   userId: string,
 *   month: string,           // e.g. '2026-08'
 *   title: string,
 *   markdownContent: string, // Full AI-generated report in Markdown
 *   highlights: Array,       // Top news headlines from the month
 *   portfolioSnapshot: {
 *     totalInvested: number,
 *     currentValue: number,
 *     returnPercent: number,
 *   },
 *   goalsSnapshot: Array,
 *   createdAt: Date,
 * }
 */

import { getDb } from '../lib/mongodb.js';
import { MASTER_USER_ID } from './userRepository.js';

const COLLECTION = 'monthly_reports';

/**
 * Save a generated monthly report
 */
export async function saveMonthlyReport({
  month,
  title,
  markdownContent,
  highlights = [],
  portfolioSnapshot = {},
  goalsSnapshot = [],
}) {
  const db = await getDb();

  const doc = {
    reportId: `mrpt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    userId: MASTER_USER_ID,
    month,
    title,
    markdownContent,
    highlights,
    portfolioSnapshot,
    goalsSnapshot,
    createdAt: new Date(),
  };

  // Upsert: only one report per month
  await db.collection(COLLECTION).updateOne(
    { userId: MASTER_USER_ID, month },
    { $set: doc },
    { upsert: true }
  );

  return doc;
}

/**
 * Get a specific monthly report
 */
export async function getMonthlyReport(month) {
  const db = await getDb();
  return db.collection(COLLECTION).findOne({
    userId: MASTER_USER_ID,
    month,
  });
}

/**
 * List all monthly reports (newest first)
 */
export async function listMonthlyReports(limit = 12) {
  const db = await getDb();
  return db.collection(COLLECTION)
    .find({ userId: MASTER_USER_ID })
    .sort({ createdAt: -1 })
    .limit(limit)
    .project({
      reportId: 1,
      month: 1,
      title: 1,
      createdAt: 1,
      'portfolioSnapshot.returnPercent': 1,
      _id: 0,
    })
    .toArray();
}

/**
 * Get the latest monthly report
 */
export async function getLatestReport() {
  const db = await getDb();
  return db.collection(COLLECTION)
    .findOne(
      { userId: MASTER_USER_ID },
      { sort: { createdAt: -1 } }
    );
}
