import test from 'node:test';
import assert from 'node:assert';

// Import Phase 2 pipeline components
import { classifyQuery } from './src/engine/queryClassifier.js';
import { createExecutionPlan } from './src/engine/executionPlanner.js';
import { processMessage } from './src/engine/orchestrator.js';
import './src/tools/index.js'; // Registers all tools before tests run

test('Phase 2: Agentic Pipeline Validation', async (t) => {
  
  await t.test('Query Classifier: Simple Knowledge Query', () => {
    const result = classifyQuery('What is the ticker for Apple?');
    assert.strictEqual(result.type, 'SIMPLE');
    assert.strictEqual(result.suggestedTool, 'knowledge-engine');
  });

  await t.test('Query Classifier: Complex Tax Query with extraction', () => {
    const result = classifyQuery('I earn 15 lakh. Which tax regime is better?');
    assert.strictEqual(result.type, 'COMPLEX');
    assert.strictEqual(result.intent, 'TAX_PLANNING');
    assert.strictEqual(result.suggestedTool, 'tax-planner');
    assert.strictEqual(result.extractedParams.amount, 1500000); // 15 lakh extracted
  });

  await t.test('Execution Planner: Goal Planning Data Requirement', () => {
    const classification = {
      intent: 'GOAL_PLANNING',
      type: 'COMPLEX',
      extractedParams: { amount: 5000000, years: 10 }
    };
    
    const plan = createExecutionPlan(classification, {});
    
    // It should map amount to targetAmount, years to years
    assert.strictEqual(plan.context.targetAmount, 5000000);
    assert.strictEqual(plan.context.years, 10);
    
    // targetAmount and years are the only required fields for goal-planner
    assert.strictEqual(plan.isReady, true);
    assert.strictEqual(plan.missingFields.length, 0);
  });

  await t.test('Orchestrator: Simple Flow', async () => {
    // Tests end-to-end simple query execution
    const response = await processMessage('What is SIP?');
    assert.strictEqual(response.type, 'report');
    assert.strictEqual(response.response.isSimple, true);
    assert.ok(response.response.summary.includes('SIP'));
  });

  await t.test('Orchestrator: Complex Flow (Interactive Data Collection)', async () => {
    // 1. Initial Query (Missing data)
    let response = await processMessage('Calculate my EMI for a 2000000 loan');
    assert.strictEqual(response.type, 'question');
    assert.strictEqual(response.state.status, 'AWAITING_INPUT');
    assert.strictEqual(response.response.field, 'annualRate');
    
    // 2. Supply first missing data
    response = await processMessage({ field: 'annualRate', value: 8.5 }, response.state);
    assert.strictEqual(response.type, 'question');
    assert.strictEqual(response.response.field, 'years');

    // 3. Supply final missing data -> Should execute!
    response = await processMessage({ field: 'years', value: 20 }, response.state);
    
    if (response.type === 'error') {
      console.error('ORCHESTRATOR ERROR DURING TEST:', response.response.message);
    }
    
    assert.strictEqual(response.type, 'report');
    assert.strictEqual(response.response.title, 'Loan Amortization Analysis');
    assert.ok(response.response.calculations.find(c => c.label === 'Monthly EMI'));
  });
});
