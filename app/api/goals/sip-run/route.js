import { NextResponse } from 'next/server';
import {
  executeMonthlySIPRun,
  ensureGoalIndexes,
} from '../../../../src/db/goalRepository.js';

/**
 * POST /api/goals/sip-run
 * 
 * Executes a batch monthly SIP run across all active goals.
 * Each goal with a monthlyReq > 0 receives an auto_sip contribution
 * equal to its configured monthly SIP amount. Goals that reach their
 * target are automatically marked COMPLETED.
 * 
 * Returns: { processedCount, totalAllocated, goalsUpdated, completedGoals, runDate }
 */

let indexesCreated = false;

async function ensureIndexes() {
  if (indexesCreated) return;
  await ensureGoalIndexes();
  indexesCreated = true;
}

export async function POST() {
  try {
    await ensureIndexes();

    const result = await executeMonthlySIPRun();

    return NextResponse.json({
      ...result,
      message: result.processedCount > 0
        ? `Monthly SIP processed: ₹${result.totalAllocated.toLocaleString('en-IN')} allocated across ${result.processedCount} goal${result.processedCount !== 1 ? 's' : ''}.`
        : 'No active goals with monthly SIP requirements found.',
    }, { status: 200 });
  } catch (error) {
    console.error('[API] Goals SIP Run Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
