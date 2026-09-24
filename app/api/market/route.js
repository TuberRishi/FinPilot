import { NextResponse } from 'next/server';
import { execSync } from 'child_process';
import path from 'path';

let cachedMarketData = null;
let lastFetchTime = 0;

/**
 * GET /api/market
 * 
 * Fetches LIVE market data using Python yfinance.
 * All data is real — zero mock/hardcoded values.
 * 
 * - First load: fetches fresh data via yfinance
 * - Subsequent loads: returns cache (5 min TTL)
 * - ?refresh=true: forces a fresh fetch (for the refresh button)
 */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const forceRefresh = searchParams.get('refresh') === 'true';
  const now = Date.now();

  // Return cache if within 5 minutes and refresh not forced
  if (!forceRefresh && cachedMarketData && now - lastFetchTime < 300000) {
    return NextResponse.json({ data: cachedMarketData, cached: true });
  }

  try {
    // Call Python yfinance script
    const scriptPath = path.join(process.cwd(), 'scripts', 'fetch_market.py');
    const output = execSync(`python "${scriptPath}"`, {
      timeout: 15000,
      encoding: 'utf-8',
    }).trim();

    const raw = JSON.parse(output);

    cachedMarketData = {
      nifty: {
        label: 'NIFTY 50',
        value: formatPrice(raw.nifty?.price),
        change: formatChange(raw.nifty?.changePct),
        up: (raw.nifty?.changePct ?? 0) >= 0,
      },
      sensex: {
        label: 'SENSEX',
        value: formatPrice(raw.sensex?.price),
        change: formatChange(raw.sensex?.changePct),
        up: (raw.sensex?.changePct ?? 0) >= 0,
      },
      gold: {
        label: 'USD/INR',
        value: formatPrice(raw.usdinr?.price, '₹'),
        change: formatChange(raw.usdinr?.changePct),
        up: (raw.usdinr?.changePct ?? 0) >= 0,
      },
      updatedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    };
    lastFetchTime = now;

    return NextResponse.json({ data: cachedMarketData, cached: false });
  } catch (error) {
    console.error('[Market API] yfinance fetch failed:', error.message);
    return NextResponse.json({
      data: cachedMarketData || {
        nifty: { label: 'NIFTY 50', value: 'Unavailable', change: 'N/A', up: true },
        sensex: { label: 'SENSEX', value: 'Unavailable', change: 'N/A', up: true },
        gold: { label: 'USD/INR', value: 'Unavailable', change: 'N/A', up: true },
        updatedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      },
      cached: true,
      error: true,
    });
  }
}

function formatPrice(price, prefix = '') {
  if (price == null) return 'Unavailable';
  return `${prefix}${price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

function formatChange(changePct) {
  if (changePct == null) return 'N/A';
  return `${changePct >= 0 ? '+' : ''}${changePct.toFixed(2)}%`;
}
