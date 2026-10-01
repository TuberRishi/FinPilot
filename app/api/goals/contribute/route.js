import { NextResponse } from 'next/server';
import {
  recordGoalContribution,
  getGoalById,
  ensureGoalIndexes,
} from '../../../../src/db/goalRepository.js';

/**
 * POST /api/goals/contribute
 * 
 * Records a financial contribution to a specific goal.
 * Atomically updates the goal's current amount and appends
 * to the contribution ledger. Automatically completes the
 * goal if the target is reached.
 * 
 * Body: { goalId, amount, note?, source? }
 * Returns: { goal, milestoneReached }
 */

let indexesCreated = false;

async function ensureIndexes() {
  if (indexesCreated) return;
  await ensureGoalIndexes();
  indexesCreated = true;
}

export async function POST(req) {
  try {
    await ensureIndexes();

    const body = await req.json();
    const { goalId, amount, note, source } = body;

    if (!goalId) {
      return NextResponse.json(
        { error: 'goalId is required' },
        { status: 400 }
      );
    }

    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) {
      return NextResponse.json(
        { error: 'amount must be a positive number' },
        { status: 400 }
      );
    }

    // Verify goal exists
    const existing = await getGoalById(goalId);
    if (!existing) {
      return NextResponse.json(
        { error: 'Goal not found' },
        { status: 404 }
      );
    }

    // Record the contribution
    const result = await recordGoalContribution(goalId, {
      amount: numAmount,
      note: note || '',
      source: source || 'manual',
    });

    if (!result) {
      return NextResponse.json(
        { error: 'Failed to record contribution' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      goal: result.goal,
      milestoneReached: result.milestoneReached,
      message: result.milestoneReached
        ? `Congratulations! "${existing.name}" has been completed!`
        : `Successfully added ₹${numAmount.toLocaleString('en-IN')} to "${existing.name}"`,
    }, { status: 200 });
  } catch (error) {
    console.error('[API] Goals Contribute Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
