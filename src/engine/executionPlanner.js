/**
 * FinPilot AI — Execution Planner
 * 
 * Generates an execution plan for COMPLEX queries.
 * An execution plan defines:
 * 1. The data required from the user before execution can begin.
 * 2. The sequence of tool calls (DAG) to generate the final report.
 */

import { createLogger } from './logger.js';
import { registry } from './toolRegistry.js';

const log = createLogger('ExecutionPlanner');

// ─── Pre-defined Workflow Templates ───
// For now, these are static templates. In Phase 5 (LLM), an LLM will generate these dynamically.

const WORKFLOWS = {
  TAX_PLANNING: {
    name: 'Comprehensive Tax Planning',
    steps: [
      { id: 'step1', tool: 'tax-planner', inputsFrom: 'context' },
    ],
  },
  RETIREMENT: {
    name: 'Retirement & FIRE Planning',
    steps: [
      { id: 'step1', tool: 'retirement-planner', inputsFrom: 'context' },
      { id: 'step2', tool: 'market-intelligence', inputsFrom: { type: 'inflation' } },
    ],
  },
  SIP_CALCULATOR: {
    name: 'Investment Growth Projection',
    steps: [
      { id: 'step1', tool: 'sip-planner', inputsFrom: 'context' },
    ],
  },
  EMI_CALCULATOR: {
    name: 'Loan Affordability Analysis',
    steps: [
      { id: 'step1', tool: 'emi-calculator', inputsFrom: 'context' },
    ],
  },
  GOAL_PLANNING: {
    name: 'Financial Goal Mapping',
    steps: [
      { id: 'step1', tool: 'goal-planner', inputsFrom: 'context' },
    ],
  },
  PORTFOLIO_ANALYSIS: {
    name: 'Portfolio Health Check',
    steps: [
      { id: 'step1', tool: 'portfolio-analyzer', inputsFrom: 'context' },
    ],
  },
  HEALTH_CHECK: {
    name: 'Comprehensive Financial Health',
    steps: [
      { id: 'step1', tool: 'health-engine', inputsFrom: 'context' },
    ],
  },
  BUDGETING: {
    name: '50/30/20 Budget Optimization',
    steps: [
      { id: 'step1', tool: 'budget-analyzer', inputsFrom: 'context' },
    ],
  },
  CASH_FLOW: {
    name: 'Cash Flow Sustainability',
    steps: [
      { id: 'step1', tool: 'cash-flow-analyzer', inputsFrom: 'context' },
    ],
  },
  INSURANCE: {
    name: 'Insurance Gap Analysis',
    steps: [
      { id: 'step1', tool: 'insurance-analyzer', inputsFrom: 'context' },
    ],
  },
  UNKNOWN: {
    name: 'Fallback Single-Tool Execution',
    steps: [],
  }
};

/**
 * Generate an execution plan based on the classified intent
 * @param {object} classification - The result from classifyQuery()
 * @returns {object} The execution plan { missingFields, steps, isReady }
 */
export function createExecutionPlan(classification, currentContext = {}) {
  log.time('createExecutionPlan');
  
  const intentName = classification.intent;
  const template = WORKFLOWS[intentName] || WORKFLOWS.UNKNOWN;
  
  // If unknown, we just use the suggested primary tool
  if (intentName === 'UNKNOWN' && classification.suggestedTool) {
    template.steps = [{ id: 'step1', tool: classification.suggestedTool, inputsFrom: 'context' }];
  }

  // Determine what data is required based on the tools in the plan
  const requiredInputs = {};
  
  for (const step of template.steps) {
    const tool = registry.getTool(step.tool);
    if (tool && tool.inputSchema) {
      for (const [field, config] of Object.entries(tool.inputSchema)) {
        if (config.required) {
          requiredInputs[field] = {
            type: config.type,
            description: config.description,
          };
        }
      }
    }
  }

  // Merge extracted params from the query into the current context
  const mergedContext = { ...currentContext, ...classification.extractedParams };

  // Check what is missing
  const missingFields = [];
  for (const field of Object.keys(requiredInputs)) {
    if (mergedContext[field] === undefined || mergedContext[field] === null) {
      // Map extracted values to required fields if they match types conceptually
      // E.g., if we extracted 'amount', and the tool needs 'monthlyAmount', map it.
      let mapped = false;
      if (field === 'monthlyAmount' || field === 'principal' || field === 'targetAmount' || field === 'annualIncome') {
        if (mergedContext.amount !== undefined) {
          mergedContext[field] = mergedContext.amount;
          mapped = true;
        }
      }
      if (field === 'years' && mergedContext.years !== undefined) {
        mergedContext[field] = mergedContext.years;
        mapped = true;
      }
      if (field === 'annualRate' && mergedContext.rate !== undefined) {
        mergedContext[field] = mergedContext.rate;
        mapped = true;
      }

      if (!mapped) {
        missingFields.push({
          field,
          ...requiredInputs[field],
        });
      }
    }
  }

  const plan = {
    planName: template.name,
    steps: template.steps,
    missingFields,
    isReady: missingFields.length === 0,
    context: mergedContext,
  };

  log.info(`Generated plan for ${intentName}. Ready: ${plan.isReady}. Missing fields: ${missingFields.length}`);
  
  return plan;
}

export default { createExecutionPlan };
