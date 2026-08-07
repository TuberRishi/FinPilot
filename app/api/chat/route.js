import { NextResponse } from 'next/server';
import { processAgenticMessage } from '../../../src/engine/langGraphOrchestrator.js';
import { extractAndSaveMemory } from '../../../src/engine/memoryEngine.js';
import { ensureMasterUser } from '../../../src/db/userRepository.js';
import { ensureMemoryDocument } from '../../../src/db/memoryRepository.js';

/**
 * POST /api/chat
 * 
 * Main entry point for the FinPilot Agentic AI Pipeline.
 * Powered by LangGraph + Gemini with ChatGPT-style memory.
 * 
 * Flow:
 * 1. Ensure master user & memory document exist (auto-seed on first call)
 * 2. Process message through LangGraph (with memory-injected system prompt)
 * 3. Trigger background memory extraction from the conversation
 * 4. Return AI response
 * 
 * Request Body:
 * {
 *   input: string,                // Required: the user's natural language query
 *   conversationHistory?: Array,  // Optional: previous messages for context
 * }
 * 
 * Response:
 * {
 *   type: 'report' | 'error',
 *   response: {
 *     title: string,
 *     text: string,          // Full markdown response from the AI
 *     toolsUsed: Array,      // Tools that were invoked during processing
 *     uiComponent?: object,  // Interactive form schema (if requested by AI)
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
    const { input, conversationHistory } = body;

    if (!input) {
      return NextResponse.json(
        { type: 'error', response: { message: 'Missing "input" in request body.' } },
        { status: 400 }
      );
    }

    // Ensure database is initialized on first call
    await ensureDbInit();

    // Process through the LangGraph Agentic Pipeline
    const result = await processAgenticMessage(
      typeof input === 'string' ? input : JSON.stringify(input),
      conversationHistory || []
    );

    // Trigger background memory extraction (don't await — fire and forget)
    const aiResponseText = result?.response?.text || '';
    const userInput = typeof input === 'string' ? input : JSON.stringify(input);

    // Run memory extraction asynchronously so it doesn't delay the response
    extractAndSaveMemory(userInput, aiResponseText).catch(err => {
      console.error('[Chat API] Background memory extraction failed:', err.message);
    });

    return NextResponse.json(result);

  } catch (error) {
    console.error('API /api/chat Error:', error);
    return NextResponse.json(
      { type: 'error', response: { message: error.message } },
      { status: 500 }
    );
  }
}
