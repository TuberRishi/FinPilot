import { NextResponse } from 'next/server';
import {
  executePortfolioSIPRun,
  ensurePortfolioIndexes,
} from '../../../../src/db/portfolioRepository.js';

/**
 * POST /api/portfolio/sip-run
 *
 * Executes a batch monthly SIP run across all holdings with monthlySIP > 0.
 * Each qualifying holding receives a BUY transaction equal to its
 * configured monthlySIP amount.
 *
 * Returns: { processedCount, totalAllocated, holdingsUpdated, runDate }
 */

let indexesCreated = false;

async function ensureIndexes() {
  if (indexesCreated) return;
  await ensurePortfolioIndexes();
  indexesCreated = true;
}

export async function POST() {
  try {
    await ensureIndexes();

    const result = await executePortfolioSIPRun();

    return NextResponse.json({
      ...result,
      message: result.processedCount > 0
        ? `Portfolio SIP processed: ₹${result.totalAllocated.toLocaleString('en-IN')} allocated across ${result.processedCount} holding${result.processedCount !== 1 ? 's' : ''}.`
        : 'No holdings with monthly SIP configured. Set SIP amounts on holdings first.',
    }, { status: 200 });
  } catch (error) {
    console.error('[API] Portfolio SIP Run Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
