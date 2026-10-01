import { NextResponse } from 'next/server';
import {
  getHoldings,
  createHolding,
  updateHolding,
  deleteHolding,
  ensurePortfolioIndexes,
} from '../../../src/db/portfolioRepository.js';

/**
 * GET /api/portfolio — Fetch all holdings (single-user mode).
 * POST /api/portfolio — Add a new holding.
 * PUT /api/portfolio — Update an existing holding.
 * DELETE /api/portfolio — Remove a holding by holdingId.
 */

let indexesCreated = false;

async function ensureIndexes() {
  if (indexesCreated) return;
  await ensurePortfolioIndexes();
  indexesCreated = true;
}

export async function GET(request) {
  try {
    await ensureIndexes();

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');

    const holdings = await getHoldings(type ? { type } : {});
    return NextResponse.json({ holdings }, { status: 200 });
  } catch (error) {
    console.error('[API] Portfolio GET Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await ensureIndexes();

    const body = await req.json();
    const { name, type, invested, current, returnPct, monthlySIP, targetPct } = body;

    if (!name || !invested) {
      return NextResponse.json({ error: 'Name and invested amount are required' }, { status: 400 });
    }

    const holding = await createHolding({
      name, type, invested, current, returnPct, monthlySIP, targetPct,
    });

    return NextResponse.json({ holding }, { status: 201 });
  } catch (error) {
    console.error('[API] Portfolio POST Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const body = await req.json();
    const { holdingId, ...updates } = body;

    if (!holdingId) {
      return NextResponse.json({ error: 'holdingId is required' }, { status: 400 });
    }

    const updated = await updateHolding(holdingId, updates);
    if (!updated) {
      return NextResponse.json({ error: 'Holding not found' }, { status: 404 });
    }

    return NextResponse.json({ holding: updated }, { status: 200 });
  } catch (error) {
    console.error('[API] Portfolio PUT Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const { holdingId } = await req.json();
    if (!holdingId) return NextResponse.json({ error: 'holdingId required' }, { status: 400 });

    const deleted = await deleteHolding(holdingId);
    return NextResponse.json({ success: deleted }, { status: deleted ? 200 : 404 });
  } catch (error) {
    console.error('[API] Portfolio DELETE Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
