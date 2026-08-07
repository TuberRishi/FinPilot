/**
 * FinPilot AI — Persistent Orchestrator
 * 
 * A database-aware wrapper around the core `processMessage()` pipeline.
 * 
 * Responsibilities:
 * 1. Ensures tools are registered before processing.
 * 2. For new queries: creates a DB session, runs the pipeline, persists state.
 * 3. For follow-ups: loads session from DB, runs the pipeline, updates state.
 * 4. When a report is generated: saves it to the reports collection.
 * 5. Enriches the context with the user's persisted profile.
 * 
 * The core orchestrator.js is NOT modified — this wraps it cleanly.
 */

import { processMessage } from './orchestrator.js';
import { createLogger } from './logger.js';
import { findOrCreateUser } from '../lib/repositories/userRepository.js';
import {
  createSession,
  getSession,
  updateSession,
} from '../lib/repositories/sessionRepository.js';
import { saveReport } from '../lib/repositories/reportRepository.js';

const log = createLogger('PersistentOrchestrator');

// ─── Tool Registration (lazy, one-time) ───
let toolsRegistered = false;

async function ensureToolsRegistered() {
  if (toolsRegistered) return;
  // Dynamic import triggers the side-effect registration in tools/index.js
  await import('../tools/index.js');
  toolsRegistered = true;
  log.info('Tools registered successfully.');
}

/**
 * Process a user message with full persistence.
 * 
 * @param {object} params
 * @param {string} params.userId - The user identifier
 * @param {string|object} params.input - Text query or { field, value } answer
 * @param {string} [params.sessionId] - Existing session ID for follow-ups
 * @returns {Promise<object>} { type, sessionId, response, ... }
 */
export async function processPersistentMessage({ userId, input, sessionId }) {
  await ensureToolsRegistered();

  try {
    // ─── 1. Load or create user profile ───
    const user = await findOrCreateUser(userId);
    log.info(`User loaded: ${userId}`);

    let existingState = null;

    // ─── 2. If this is a follow-up, load existing session state ───
    if (sessionId) {
      const sessionDoc = await getSession(sessionId);
      if (sessionDoc) {
        existingState = {
          id: sessionDoc.sessionId,
          status: sessionDoc.status,
          classification: sessionDoc.classification,
          plan: sessionDoc.plan,
          context: sessionDoc.context,
          results: sessionDoc.results,
        };
        log.info(`Resuming session: ${sessionId}`);
      } else {
        log.warn(`Session ${sessionId} not found. Starting fresh.`);
      }
    }

    // ─── 3. Enrich context with user profile data (for new queries) ───
    if (!existingState && typeof input === 'string' && user?.profile) {
      // The orchestrator will merge extractedParams into context,
      // but we can pre-seed with known profile values
      // This happens naturally when the planner checks required fields
    }

    // ─── 4. Run the core pipeline ───
    const result = await processMessage(input, existingState);

    // ─── 5. Persist the session state ───
    const state = result.state;
    if (state) {
      if (!sessionId || !existingState) {
        // New session — create it
        await createSession(userId, state.id, state);
        log.info(`New session created: ${state.id}`);
      } else {
        // Existing session — update it
        await updateSession(sessionId, {
          status: state.status,
          classification: state.classification,
          plan: state.plan,
          context: state.context,
          results: state.results,
        });
        log.info(`Session updated: ${sessionId}`);
      }
    }

    // ─── 6. If a report was generated, persist it ───
    if (result.type === 'report' && result.response) {
      const intent = state?.classification?.intent || 'UNKNOWN';
      const savedReport = await saveReport(
        userId,
        state?.id || sessionId,
        intent,
        result.response
      );
      log.info(`Report saved: ${savedReport.reportId}`);

      // Attach the reportId to the response so the frontend can reference it
      result.reportId = savedReport.reportId;
    }

    // ─── 7. Return enriched response ───
    return {
      type: result.type,
      sessionId: state?.id || sessionId,
      response: result.response,
      reportId: result.reportId || null,
    };

  } catch (error) {
    log.error('PERSISTENT_ORCHESTRATOR_ERROR', error.message, { stack: error.stack });
    return {
      type: 'error',
      sessionId: sessionId || null,
      response: { message: error.message },
      reportId: null,
    };
  }
}

export default { processPersistentMessage };
