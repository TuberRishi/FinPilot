import { NextResponse } from 'next/server';
import {
  recordTrade,
  getHoldingById,
  getHoldingTransactions,
  ensurePortfolioIndexes,
} from '../../../../src/db/portfolioRepository.js';

/**
 * POST /api/portfolio/trade
 *
 * Records a BUY or SELL trade on a specific holding.
 * Atomically updates the holding's invested/current amounts
 * and appends to the transaction ledger.
 *
 * Body: { holdingId, type: 'BUY'|'SELL', amount, note?, source? }
 * Returns: { holding, profitBooked? }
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
    const { holdingId, type, amount, note, source } = body;

    if (!holdingId) {
      return NextResponse.json(
        { error: 'holdingId is required' },
        { status: 400 }
      );
    }

    if (!type || !['BUY', 'SELL', 'buy', 'sell'].includes(type)) {
      return NextResponse.json(
        { error: 'type must be "BUY" or "SELL"' },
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

    // Verify holding exists
    const existing = await getHoldingById(holdingId);
    if (!existing) {
      return NextResponse.json(
        { error: 'Holding not found' },
        { status: 404 }
      );
    }

    // For SELL, verify sufficient balance
    if (type.toUpperCase() === 'SELL' && numAmount > (existing.current || 0)) {
      return NextResponse.json(
        { error: `Insufficient balance. Current value: ₹${(existing.current || 0).toLocaleString('en-IN')}` },
        { status: 400 }
      );
    }

    const result = await recordTrade(holdingId, {
      type: type.toUpperCase(),
      amount: numAmount,
      note: note || '',
      source: source || 'manual',
    });

    if (!result) {
      return NextResponse.json(
        { error: 'Failed to record trade' },
        { status: 500 }
      );
    }

    const actionWord = type.toUpperCase() === 'BUY' ? 'invested into' : 'sold from';
    return NextResponse.json({
      holding: result.holding,
      profitBooked: result.profitBooked,
      message: `Successfully ${actionWord} "${existing.name}": ₹${numAmount.toLocaleString('en-IN')}`,
    }, { status: 200 });
  } catch (error) {
    console.error('[API] Portfolio Trade Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/portfolio/trade?holdingId=...
 *
 * Retrieves the transaction history for a specific holding.
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const holdingId = searchParams.get('holdingId');

    if (!holdingId) {
      return NextResponse.json(
        { error: 'holdingId query param is required' },
        { status: 400 }
      );
    }

    const transactions = await getHoldingTransactions(holdingId, 50);
    return NextResponse.json({ transactions }, { status: 200 });
  } catch (error) {
    console.error('[API] Portfolio Transaction History Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
