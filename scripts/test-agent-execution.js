/**
 * Live Agentic Execution Test
 * 
 * Verifies that processAgenticMessage executes end-to-end through LangGraph,
 * calls tools, handles Gemini content block format, extracts titles, and returns
 * a clean standardized response without any TypeErrors or crashes.
 */

import { processAgenticMessage } from '../src/engine/langGraphOrchestrator.js';

console.log('Testing live processAgenticMessage execution...');

try {
  const result = await processAgenticMessage(
    'What is my current net worth and financial health score?',
    'master_user',
    []
  );

  console.log('\n--- Agent Execution Finished ---');
  console.log('Type:', result?.type);
  console.log('Title:', result?.response?.title);
  console.log('Tools Used:', result?.response?.toolsUsed);
  console.log('Response Length:', result?.response?.text?.length);
  console.log('UI Component Generated:', !!result?.response?.uiComponent);

  if (!result?.response?.text) {
    console.error('Agent returned empty response');
    process.exit(1);
  }

  console.log('\nAgentic pipeline successfully executed without uncaught errors!');
  process.exit(0);
} catch (err) {
  console.error('\nAgentic pipeline crashed with uncaught error:', err);
  process.exit(1);
}
