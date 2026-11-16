/**
 * FinPilot AI — Memory Engine (ChatGPT-Style Fact Extraction)
 * 
 * This engine handles two critical functions:
 * 
 * 1. PROMPT INJECTION: Formats the user's long-term memory into a markdown
 *    block that gets prepended to the AI's system prompt on every turn.
 * 
 * 2. FACT EXTRACTION: After each AI conversation turn, evaluates if the user
 *    revealed any new financial facts worth remembering. Uses a lightweight
 *    LLM call to extract and categorize facts, then updates the memory store.
 * 
 * Architecture:
 *   Chat Message → AI Response → Memory Engine (background) → MongoDB
 *                                   ↓
 *                         "Did user mention income/age/goals?"
 *                                   ↓
 *                         If yes → Update user_memory section
 * 
 * This is inspired by ChatGPT's memory system:
 * - A persistent "notepad" of structured facts
 * - Updated automatically from conversation context
 * - Injected into every prompt for personalization
 * - User can view and edit it on the Settings page
 */

import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { getMemoryAsPromptBlock, updateMemorySections, getMemory } from '../db/memoryRepository.js';
import { createLogger } from './logger.js';

const log = createLogger('MemoryEngine');

// ─── Extraction Prompt ───
// This prompt is used by a SEPARATE lightweight LLM call to evaluate
// whether a chat exchange contains new financial facts worth storing.
const EXTRACTION_PROMPT = `You are a memory extraction system for a personal financial assistant called FinPilot.

Your job: Analyze the user's latest message and the AI's response. Determine if any NEW, IMPORTANT financial facts were revealed that should be remembered across sessions.

## What to extract:
- Personal info: name, age, profession, family situation
- Income details: salary, freelance income, bonuses, increments
- Expense details: rent, EMIs, insurance premiums, monthly spending
- Financial goals: saving targets, house/car/education/wedding plans
- Investment details: SIPs, mutual funds, stocks, FDs, PPF amounts
- Tax details: regime choice, HRA, 80C usage, deductions
- Risk preferences: conservative/moderate/aggressive
- Life events: job change, marriage, child birth, retirement timeline

## What NOT to extract:
- Generic financial questions without personal context
- Hypothetical scenarios ("what if I had...")
- Greetings, small talk, or thank you messages
- Information already stored in memory (check existing memory)

## Rules:
1. Only extract CONCRETE FACTS, not vague statements
2. Update existing facts if the new information supersedes old data
3. Return EMPTY if no new facts are found (this is common and expected)
4. Be conservative — only store things the user clearly stated about themselves

## Output Format:
Return a JSON object. Use ONLY these section keys:
- overview, income_and_expenses, financial_goals, investments, tax_situation, preferences, life_events

For each section with new info, provide the COMPLETE updated text for that section (merge with existing).
If a section has no updates, DO NOT include it.

Return {} (empty object) if there's nothing new to remember.

IMPORTANT: Return ONLY valid JSON. No markdown, no code blocks, no explanation.`;

/**
 * Get the memory prompt block for injection into the AI system prompt.
 * @returns {Promise<string>} Formatted markdown block or empty string
 */
export async function getMemoryPromptBlock() {
  try {
    const block = await getMemoryAsPromptBlock();
    if (block) {
      log.debug(`Memory prompt block loaded (${block.length} chars)`);
    }
    return block;
  } catch (error) {
    log.error('MEMORY_LOAD_ERROR', `Failed to load memory: ${error.message}`);
    return '';  // Don't break the AI if memory fails
  }
}

/**
 * Extract and save new financial facts from a chat exchange.
 * This runs in the BACKGROUND after each AI response.
 * 
 * @param {string} userMessage - What the user said
 * @param {string} aiResponse - What the AI responded
 */
export async function extractAndSaveMemory(userMessage, aiResponse) {
  try {
    const safeUserMessage = typeof userMessage === 'string' ? userMessage : String(userMessage || '');
    const safeAiResponse = typeof aiResponse === 'string' ? aiResponse : (Array.isArray(aiResponse) ? aiResponse.map(b => (b && typeof b === 'object' ? b.text || b.content || '' : String(b || ''))).join(' ') : String(aiResponse || ''));

    // Skip extraction for very short/simple messages
    if (!safeUserMessage || safeUserMessage.length < 15) {
      return;
    }

    // Skip messages that are unlikely to contain personal financial facts
    const skipPatterns = [
      /^(hi|hello|hey|thanks|thank you|ok|okay|yes|no|sure)/i,
      /^what (is|are|does)/i,  // Generic knowledge questions
      /^(explain|define|tell me about)/i,
    ];
    if (skipPatterns.some(p => p.test(safeUserMessage.trim()))) {
      return;
    }

    log.info('Running memory extraction...');

    // Get existing memory for context
    const existingMemory = await getMemory();
    const existingSections = existingMemory?.sections || {};

    // Build existing memory context string
    const existingContext = Object.entries(existingSections)
      .filter(([_, v]) => v && typeof v === 'string' && v.trim())
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n');

    // Use a lightweight LLM call for extraction
    const llm = new ChatGoogleGenerativeAI({
      model: 'gemini-3.6-flash',
      temperature: 0,
      maxOutputTokens: 1024,
      apiKey: process.env.GOOGLE_API_KEY,
    });

    const extractionInput = `## Existing Memory
${existingContext || '(empty — no facts stored yet)'}

## Latest Exchange
USER: ${safeUserMessage}
AI: ${safeAiResponse.substring(0, 1500)}

## Task
Extract any new financial facts from the above exchange. Return JSON only.`;

    const result = await llm.invoke([
      { role: 'system', content: EXTRACTION_PROMPT },
      { role: 'user', content: extractionInput },
    ]);

    // Handle array or object content safely
    let responseText = '';
    if (typeof result?.content === 'string') {
      responseText = result.content.trim();
    } else if (Array.isArray(result?.content)) {
      responseText = result.content
        .map(b => (b && typeof b === 'object' ? b.text || b.content || '' : String(b || '')))
        .filter(Boolean)
        .join('\n')
        .trim();
    } else if (result?.content && typeof result.content === 'object') {
      responseText = (result.content.text || result.content.content || JSON.stringify(result.content)).trim();
    }

    if (!responseText || responseText === '{}' || responseText === '{ }') {
      log.debug('No new facts to remember.');
      return;
    }

    // Parse the JSON response
    let updates;
    try {
      // Handle cases where the LLM wraps in markdown code blocks
      const cleaned = responseText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
      updates = JSON.parse(cleaned);
    } catch (parseError) {
      log.warn(`Memory extraction returned invalid JSON: ${responseText.substring(0, 200)}`);
      return;
    }

    // Validate that we got a non-empty object with valid keys
    const validKeys = ['overview', 'income_and_expenses', 'financial_goals', 'investments', 'tax_situation', 'preferences', 'life_events'];
    const filteredUpdates = {};
    if (updates && typeof updates === 'object') {
      for (const [key, value] of Object.entries(updates)) {
        if (validKeys.includes(key) && typeof value === 'string' && value.trim()) {
          filteredUpdates[key] = value.trim();
        }
      }
    }

    if (Object.keys(filteredUpdates).length === 0) {
      log.debug('Extraction produced no valid updates.');
      return;
    }

    // Save to MongoDB
    await updateMemorySections(filteredUpdates);
    log.info(`✓ Memory updated: sections [${Object.keys(filteredUpdates).join(', ')}]`);

  } catch (error) {
    // Memory extraction failure should NEVER crash the main chat flow
    log.error('MEMORY_EXTRACTION_ERROR', `Failed to extract memory: ${error.message}`);
  }
}

export default { getMemoryPromptBlock, extractAndSaveMemory };
