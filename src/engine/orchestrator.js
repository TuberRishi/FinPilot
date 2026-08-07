/**
 * FinPilot AI — Master Orchestrator
 * 
 * The entry point for the Agentic AI Pipeline.
 * 1. Classifies the incoming query (Simple vs Complex).
 * 2. If Simple -> Directly invokes Knowledge/Market tool and returns.
 * 3. If Complex -> Generates an Execution Plan.
 * 4. If Plan is missing data -> Returns a 'question' state back to the UI.
 * 5. If Plan is ready -> Executes the DAG of tools and composes a final report.
 */

import { createLogger } from './logger.js';
import { registry } from './toolRegistry.js';
import { classifyQuery } from './queryClassifier.js';
import { createExecutionPlan } from './executionPlanner.js';
import { composeDecisionReport } from './decisionComposer.js';

const log = createLogger('Orchestrator');

/**
 * Process a user message in a stateful workflow session.
 * @param {string|object} input - Text query OR answer object { field, value }
 * @param {object} currentState - The current workflow state (null if starting new)
 * @returns {Promise<object>} { type: 'question'|'report'|'error', state, response }
 */
export async function processMessage(input, currentState = null) {
  try {
    let state = currentState || {
      id: `session_${Date.now()}`,
      status: 'NEW',
      classification: null,
      plan: null,
      context: {},
      results: {},
    };

    // ─── Phase 1: Handle Input ───
    if (typeof input === 'string') {
      // It's a new query
      state.classification = classifyQuery(input);
      state.context = { ...state.context, ...state.classification.extractedParams };
    } else if (typeof input === 'object' && input.field) {
      // It's an answer to a missing field question
      state.context[input.field] = input.value;
      // We also need to map this generic value back to 'amount' or 'years' if applicable
      // so if the user changes mind, the context holds it.
    } else {
      throw new Error('Invalid input format to Orchestrator');
    }

    // ─── Phase 2: Handle SIMPLE Queries ───
    if (state.classification.type === 'SIMPLE') {
      log.info(`Executing SIMPLE query via tool: ${state.classification.suggestedTool}`);
      const toolId = state.classification.suggestedTool;
      const toolInput = { query: state.classification.originalQuery };
      
      const result = await registry.invoke(toolId, toolInput);
      
      if (!result.success) {
        throw new Error(`Tool execution failed: ${toolId} - ${result.error?.message || 'Unknown error'}`);
      }

      return {
        type: 'report',
        state, 
        response: {
          title: 'Instant Answer',
          isSimple: true,
          data: result.data,
          summary: generateSimpleSummary(result.data),
        }
      };
    }

    // ─── Phase 3: Handle COMPLEX Queries (Planning) ───
    state.plan = createExecutionPlan(state.classification, state.context);
    state.context = state.plan.context; // Update with mapped context

    // ─── Phase 4: Handle Missing Data (Interactive Loop) ───
    if (!state.plan.isReady) {
      const nextMissing = state.plan.missingFields[0];
      state.status = 'AWAITING_INPUT';
      
      // We generate a human-friendly question
      let questionText = `Could you provide your ${nextMissing.description || nextMissing.field}?`;
      
      return {
        type: 'question',
        state,
        response: {
          question: questionText,
          field: nextMissing.field,
          fieldType: nextMissing.type,
          progress: {
            missingCount: state.plan.missingFields.length,
            planName: state.plan.planName,
          }
        }
      };
    }

    // ─── Phase 5: Execution ───
    state.status = 'EXECUTING';
    log.info(`Starting execution of plan: ${state.plan.planName}`);
    
    const executionResults = {};
    for (const step of state.plan.steps) {
      // Build input for this tool based on current context
      const toolInput = { ...state.context };
      
      // If step explicitly requests context overrides
      if (typeof step.inputsFrom === 'object') {
        Object.assign(toolInput, step.inputsFrom);
      }

      const result = await registry.invoke(step.tool, toolInput);
      
      if (!result.success) {
        throw new Error(`Tool execution failed: ${step.tool} - ${result.error.message}`);
      }
      
      executionResults[step.tool] = result.data;
    }
    
    state.results = executionResults;
    state.status = 'COMPLETED';

    // ─── Phase 6: Decision Composition ───
    // We compose the raw tool outputs into a human-readable UI report format
    const finalReport = composeDecisionReport(state.classification.intent, state.results, state.context);

    return {
      type: 'report',
      state,
      response: finalReport,
    };

  } catch (error) {
    log.error('ORCHESTRATOR_ERROR', error.message, { stack: error.stack });
    return {
      type: 'error',
      state: currentState,
      response: { message: error.message }
    };
  }
}

/**
 * Generate a quick text summary for simple queries
 */
function generateSimpleSummary(data) {
  if (data.type === 'ticker' && data.found) {
    return `${data.companyName} trades on ${data.exchange} under the ticker symbol **${data.ticker}**.`;
  }
  if (data.type === 'concept' && data.found) {
    return `**${data.term}**: ${data.definition}`;
  }
  if (data.type === 'comparison' || data.type === 'benchmarks') {
    return `Here is the requested market data. Historical Nifty 50 CAGR is around 12-14%.`;
  }
  return 'Here is what I found based on your query.';
}

export default { processMessage };
