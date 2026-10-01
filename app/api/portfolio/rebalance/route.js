import { NextResponse } from 'next/server';
import {
  calculateRebalancePlan,
  executeRebalance,
  ensurePortfolioIndexes,
} from '../../../../src/db/portfolioRepository.js';

/**
 * POST /api/portfolio/rebalance
 *
 * Calculates OR executes a portfolio rebalance.
 *
 * Body:
 *   { preview: true }                → Returns the rebalance plan (buy/sell orders) without executing
 *   { preview: false, orders: [...] } → Executes the provided orders
 *   { customTargets: { holdingId: pct } } → Override target percentages for the preview
 *
 * Returns: Rebalance plan or execution result
 */

let indexesCreated = false;

async function ensureIndexes() {
  if (indexesCreated) return;
  await ensurePortfolioIndexes();
  indexesCreated = true;
}

export async function POST(req) {
  try {
    await ensureIndexes();

    const body = await req.json();
    const { preview = true, orders, customTargets } = body;

    // Preview mode: calculate the plan
    if (preview || !orders) {
      const plan = await calculateRebalancePlan(customTargets || {});
      return NextResponse.json({
        ...plan,
        message: plan.orders.length > 0
          ? `Rebalance plan: ${plan.orders.length} trade${plan.orders.length !== 1 ? 's' : ''} needed.`
          : 'Portfolio is already balanced within tolerance. No trades needed.',
      }, { status: 200 });
    }

    // Execution mode: apply the orders
    if (!Array.isArray(orders) || orders.length === 0) {
      return NextResponse.json(
        { error: 'orders array is required for execution' },
        { status: 400 }
      );
    }

    const result = await executeRebalance(orders);

    return NextResponse.json({
      ...result,
      message: result.executed > 0
        ? `Rebalance executed: ${result.executed} trade${result.executed !== 1 ? 's' : ''} applied.`
        : 'No trades were executed.',
    }, { status: 200 });
  } catch (error) {
    console.error('[API] Portfolio Rebalance Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
