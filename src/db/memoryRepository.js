/**
 * FinPilot AI — Memory Repository (ChatGPT-Style Long-Term Memory)
 * 
 * Stores and manages a structured user memory document that persists
 * across chat sessions. This is the "notepad" that the AI uses to
 * remember key facts about the user's financial life.
 * 
 * Inspired by ChatGPT's memory system:
 * - Stored as a single document with categorized sections
 * - Injected into the AI system prompt on every invocation
 * - Updated automatically when new financial facts are mentioned in chat
 * - User can view and edit the memory summary on the Settings page
 * 
 * Collection: user_memory
 * Schema:
 * {
 *   userId: 'master_user',
 *   sections: {
 *     overview: string,           // Name, age, profession, life stage
 *     income_and_expenses: string, // Salary, freelance income, EMIs, rent
 *     financial_goals: string,     // What they're saving for
 *     investments: string,         // Current portfolio, SIPs, insurance
 *     tax_situation: string,       // Tax regime, deductions, HRA
 *     preferences: string,         // Risk tolerance, preferred instruments
 *     life_events: string,         // Marriage plans, job changes, etc.
 *   },
 *   lastUpdated: Date,
 *   createdAt: Date,
 *   updateHistory: [{ date: Date, action: string, section: string }],
 * }
 */

import { getDb } from '../lib/mongodb.js';
import { MASTER_USER_ID } from './userRepository.js';

const COLLECTION = 'user_memory';

// ─── Default Memory (seeded on first run) ───
export const DEFAULT_MEMORY = {
  userId: MASTER_USER_ID,
  sections: {
    overview: '',
    income_and_expenses: '',
    financial_goals: '',
    investments: '',
    tax_situation: '',
    preferences: '',
    life_events: '',
  },
  lastUpdated: new Date(),
  createdAt: new Date(),
  updateHistory: [],
};

// ─── Sample Realistic Memory for Instant Testability ───
export const SAMPLE_REALISTIC_MEMORY = {
  overview: 'Alex Johnson, 28-year-old Senior Software Engineer based in Bengaluru. Pragmatic investor aiming for financial independence with disciplined cash flows.',
  income_and_expenses: 'Monthly take-home salary is ₹1,20,000. Fixed monthly living expenses and rent are ₹45,000. Discretionary spending ~₹15,000. Maintains minimum ₹1.5L liquid emergency cash.',
  financial_goals: 'Primary milestone: Saving ₹25 Lakhs for home down payment in 3 years. Secondary goal: Annual family vacation (₹2.5L budget). Long-term FIRE target ₹3.5 Crore by age 45.',
  investments: 'Active monthly SIP of ₹35,000 split across Nifty 50 Index Fund, Flexi Cap, and Emergency Liquid Fund. Portfolio allocation target: 70% equity, 30% debt and cash.',
  tax_situation: 'Opted for Section 115BAC Revised New Tax Regime (salaried ₹75,000 standard deduction). Prioritizes tax-efficient equity compounding.',
  preferences: 'Moderate risk tolerance. Strongly prefers low-cost index funds and systematic step-up investing over speculative derivatives or day trading.',
  life_events: 'Planning home purchase within 36 months. Keeping 6-month living runway strictly liquid.',
};

// ─── Section labels for display ───
export const MEMORY_SECTION_LABELS = {
  overview: 'Overview',
  income_and_expenses: 'Income & Expenses',
  financial_goals: 'Financial Goals',
  investments: 'Investments & Portfolio',
  tax_situation: 'Tax Situation',
  preferences: 'Preferences & Risk Profile',
  life_events: 'Life Events & Plans',
};

/**
 * Ensure the memory document exists.
 * Creates with empty sections if it doesn't exist.
 */
export async function ensureMemoryDocument() {
  const db = await getDb();
  const collection = db.collection(COLLECTION);

  await collection.createIndex({ userId: 1 }, { unique: true });

  const existing = await collection.findOne({ userId: MASTER_USER_ID });
  if (!existing) {
    await collection.insertOne({ ...DEFAULT_MEMORY });
    console.log('[MemoryRepo] ✓ User memory document initialized.');
  }
}

/**
 * Get the full memory document.
 * @returns {Promise<object>} Memory document
 */
export async function getMemory() {
  const db = await getDb();
  const memory = await db.collection(COLLECTION).findOne(
    { userId: MASTER_USER_ID },
    { projection: { _id: 0 } }
  );

  if (!memory) {
    await ensureMemoryDocument();
    return { ...DEFAULT_MEMORY };
  }

  return memory;
}

/**
 * Get the memory formatted as a markdown string for the AI system prompt.
 * Only includes non-empty sections to save tokens.
 * @returns {Promise<string>} Formatted memory string
 */
export async function getMemoryAsPromptBlock() {
  const memory = await getMemory();
  const sections = memory.sections || {};

  const lines = [];
  for (const [key, label] of Object.entries(MEMORY_SECTION_LABELS)) {
    const content = sections[key];
    if (content && content.trim()) {
      lines.push(`### ${label}\n${content.trim()}`);
    }
  }

  if (lines.length === 0) {
    return '';  // No memory yet, don't inject anything
  }

  return `## What You Know About This User (Long-Term Memory)\n\n${lines.join('\n\n')}`;
}

/**
 * Update a specific memory section.
 * @param {string} sectionKey - One of the section keys (e.g., 'overview')
 * @param {string} content - New content for the section
 * @returns {Promise<object>} Updated memory document
 */
export async function updateMemorySection(sectionKey, content) {
  const db = await getDb();

  const validKeys = Object.keys(MEMORY_SECTION_LABELS);
  if (!validKeys.includes(sectionKey)) {
    throw new Error(`Invalid memory section: "${sectionKey}". Valid keys: ${validKeys.join(', ')}`);
  }

  const result = await db.collection(COLLECTION).findOneAndUpdate(
    { userId: MASTER_USER_ID },
    {
      $set: {
        [`sections.${sectionKey}`]: content,
        lastUpdated: new Date(),
      },
      $push: {
        updateHistory: {
          $each: [{ date: new Date(), action: 'UPDATE', section: sectionKey }],
          $slice: -50,  // Keep last 50 updates only
        },
      },
    },
    { returnDocument: 'after', projection: { _id: 0 }, upsert: true }
  );

  return result;
}

/**
 * Update multiple memory sections at once.
 * @param {object} updates - { sectionKey: newContent, ... }
 * @returns {Promise<object>} Updated memory document
 */
export async function updateMemorySections(updates) {
  const db = await getDb();
  const validKeys = Object.keys(MEMORY_SECTION_LABELS);

  const setOps = { lastUpdated: new Date() };
  const historyEntries = [];

  for (const [key, content] of Object.entries(updates)) {
    if (validKeys.includes(key)) {
      setOps[`sections.${key}`] = content;
      historyEntries.push({ date: new Date(), action: 'UPDATE', section: key });
    }
  }

  const result = await db.collection(COLLECTION).findOneAndUpdate(
    { userId: MASTER_USER_ID },
    {
      $set: setOps,
      $push: {
        updateHistory: {
          $each: historyEntries,
          $slice: -50,
        },
      },
    },
    { returnDocument: 'after', projection: { _id: 0 }, upsert: true }
  );

  return result;
}

/**
 * Clear a specific memory section.
 * @param {string} sectionKey
 */
export async function clearMemorySection(sectionKey) {
  return updateMemorySection(sectionKey, '');
}

/**
 * Clear all memory sections (full reset).
 */
export async function clearAllMemory() {
  const db = await getDb();
  const emptySections = {};
  for (const key of Object.keys(MEMORY_SECTION_LABELS)) {
    emptySections[key] = '';
  }

  await db.collection(COLLECTION).updateOne(
    { userId: MASTER_USER_ID },
    {
      $set: {
        sections: emptySections,
        lastUpdated: new Date(),
      },
      $push: {
        updateHistory: {
          $each: [{ date: new Date(), action: 'CLEAR_ALL', section: 'all' }],
          $slice: -50,
        },
      },
    }
  );
}
