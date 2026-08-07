import test from 'node:test';
import assert from 'node:assert';
import { registry } from './src/tools/index.js';

test('Tool Registry Validation', async (t) => {
  await t.test('All 14 tools are registered', () => {
    assert.strictEqual(registry.getToolCount(), 14);
  });

  await t.test('SIP Planner execution', async () => {
    const result = await registry.invoke('sip-planner', {
      monthlyAmount: 10000,
      years: 10,
      annualReturn: 12
    });
    assert.strictEqual(result.success, true);
    assert.strictEqual(result.data.monthlyAmount, 10000);
    // FV of 10k/month at 12% for 10 years is approx 23.2 Lakhs
    assert.ok(result.data.futureValue > 2300000);
  });

  await t.test('Tax Planner execution (Old vs New Regime)', async () => {
    const result = await registry.invoke('tax-planner', {
      annualIncome: 1200000,
      section80C: 150000
    });
    assert.strictEqual(result.success, true);
    // New regime rebate is up to 12L, so tax should be 0 under new regime
    assert.strictEqual(result.data.newRegime.totalTax, 0);
    assert.strictEqual(result.data.recommendedRegime, 'New Regime');
  });

  await t.test('Knowledge Engine query', async () => {
    const result = await registry.invoke('knowledge-engine', {
      query: 'What is SIP?'
    });
    assert.strictEqual(result.success, true);
    assert.strictEqual(result.data.found, true);
    assert.strictEqual(result.data.term, 'SIP (Systematic Investment Plan)');
  });
});
