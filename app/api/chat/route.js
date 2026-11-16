import { NextResponse } from 'next/server';
import { processAgenticMessage } from '../../../src/engine/langGraphOrchestrator.js';
import { extractAndSaveMemory } from '../../../src/engine/memoryEngine.js';
import { ensureMasterUser, MASTER_USER_ID } from '../../../src/db/userRepository.js';
import { ensureMemoryDocument } from '../../../src/db/memoryRepository.js';
import {
  createSession,
  appendMessage,
  generateSessionTitle,
} from '../../../src/lib/repositories/sessionRepository.js';

/**
 * POST /api/chat
 * 
 * Main entry point for the FinPilot Agentic AI Pipeline.
 * Powered by LangGraph + Gemini with ChatGPT-style memory.
 * 
 * Now session-aware: persists full conversation history in MongoDB.
 * 
 * Flow:
 * 1. Ensure master user & memory document exist (auto-seed on first call)
 * 2. Create or continue a session
 * 3. Append the user's message to the session
 * 4. Process message through LangGraph (with memory-injected system prompt)
 * 5. Append the AI response to the session
 * 6. Trigger background memory extraction
 * 7. Return AI response + sessionId
 * 
 * Request Body:
 * {
 *   input: string,                // Required: the user's natural language query
 *   sessionId?: string,           // Optional: continue an existing session
 *   conversationHistory?: Array,  // Optional: previous messages for context
 * }
 * 
 * Response:
 * {
 *   type: 'report' | 'error',
 *   sessionId: string,            // The session this message belongs to
 *   response: {
 *     title: string,
 *     text: string,
 *     toolsUsed: Array,
 *     uiComponent?: object,
 *     timestamp: number,
 *   },
 * }
 */

// Track if we've initialized the DB on first call
let dbInitialized = false;

async function ensureDbInit() {
  if (dbInitialized) return;
  try {
    await ensureMasterUser();
    await ensureMemoryDocument();
    dbInitialized = true;
  } catch (error) {
    console.error('[Chat API] DB initialization failed:', error.message);
    // Don't block chat if DB init fails — tools will handle errors gracefully
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { input, sessionId: incomingSessionId, conversationHistory } = body;

    if (!input) {
      return NextResponse.json(
        { type: 'error', response: { message: 'Missing "input" in request body.' } },
        { status: 400 }
      );
    }

    // Ensure database is initialized on first call
    await ensureDbInit();

    // ── Session management ──
    let sessionId = incomingSessionId;
    const userInput = typeof input === 'string' ? input : JSON.stringify(input);

    // Create a new session if none provided
    if (!sessionId) {
      sessionId = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const title = generateSessionTitle(userInput);
      await createSession(MASTER_USER_ID, sessionId, {
        title,
        originalQuery: userInput,
      });
    }

    // Append the user's message to the session
    try {
      await appendMessage(sessionId, { role: 'user', text: userInput });
    } catch (err) {
      console.warn('[Chat API] Failed to save user message:', err.message);
    }

    // Process through the LangGraph Agentic Pipeline
    const result = await processAgenticMessage(
      userInput,
      conversationHistory || []
    );

    // Append the AI response to the session with full Glass-Box provenance
    const resp = result?.response || {};
    const aiText = resp.text || 'Processed successfully.';
    try {
      await appendMessage(sessionId, {
        role: 'system',
        text: aiText,
        title: resp.title || 'Financial Analysis',
        toolsUsed: resp.toolsUsed || [],
        sources: resp.sources || [],
        reasoningTrace: resp.reasoningTrace || [],
        confidence: resp.confidence || null,
        artifact: resp.artifact || null,
        durationMs: resp.durationMs || 0,
        uiComponent: resp.uiComponent || null,
      });
    } catch (err) {
      console.warn('[Chat API] Failed to save AI message:', err.message);
    }

    // Trigger background memory extraction (don't await — fire and forget)
    extractAndSaveMemory(userInput, aiText).catch(err => {
      console.error('[Chat API] Background memory extraction failed:', err.message);
    });

    // Return the result with the sessionId so frontend can continue this session
    return NextResponse.json({
      ...result,
      sessionId,
    });

  } catch (error) {
    console.error('API /api/chat Error:', error);
    return NextResponse.json(
      { type: 'error', response: { message: error.message } },
      { status: 500 }
    );
  }
}

