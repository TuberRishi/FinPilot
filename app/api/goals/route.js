import { NextResponse } from 'next/server';
import {
  getGoals,
  createGoal,
  updateGoal,
  deleteGoal,
  ensureGoalIndexes,
} from '../../../src/db/goalRepository.js';

/**
 * GET /api/goals — Fetch all goals (single-user mode).
 * POST /api/goals — Create a new goal.
 * PUT /api/goals — Update an existing goal.
 * DELETE /api/goals — Delete a goal by goalId.
 */

let indexesCreated = false;

async function ensureIndexes() {
  if (indexesCreated) return;
  await ensureGoalIndexes();
  indexesCreated = true;
}

export async function GET(request) {
  try {
    await ensureIndexes();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    const goals = await getGoals(status ? { status } : {});
    return NextResponse.json({ goals }, { status: 200 });
  } catch (error) {
    console.error('[API] Goals GET Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await ensureIndexes();

    const body = await req.json();
    const { name, emoji, target, current, monthlyReq, deadline, color } = body;

    if (!name || !target) {
      return NextResponse.json({ error: 'Name and target are required' }, { status: 400 });
    }

    const goal = await createGoal({
      name, emoji, target, current, monthlyReq, deadline, color,
    });

    return NextResponse.json({ goal }, { status: 201 });
  } catch (error) {
    console.error('[API] Goals POST Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const body = await req.json();
    const { goalId, ...updates } = body;

    if (!goalId) {
      return NextResponse.json({ error: 'goalId is required' }, { status: 400 });
    }

    const updated = await updateGoal(goalId, updates);
    if (!updated) {
      return NextResponse.json({ error: 'Goal not found' }, { status: 404 });
    }

    return NextResponse.json({ goal: updated }, { status: 200 });
  } catch (error) {
    console.error('[API] Goals PUT Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const { goalId } = await req.json();
    if (!goalId) return NextResponse.json({ error: 'goalId required' }, { status: 400 });

    const deleted = await deleteGoal(goalId);
    return NextResponse.json({ success: deleted }, { status: deleted ? 200 : 404 });
  } catch (error) {
    console.error('[API] Goals DELETE Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
