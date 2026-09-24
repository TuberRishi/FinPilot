import { NextResponse } from 'next/server';

let cachedMarketData = null;
let lastFetchTime = 0;

const defaultMarketData = {
  nifty: { label: 'NIFTY 50', value: '23,456.20', change: '+0.8%', up: true },
  sensex: { label: 'SENSEX', value: '76,543.85', change: '+0.6%', up: true },
  gold: { label: 'USD/INR', value: '₹83.25', change: '-0.2%', up: false },
  updatedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
};

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const forceRefresh = searchParams.get('refresh') === 'true';
  const now = Date.now();

  // Return cache if within 5 minutes and refresh not forced
  if (!forceRefresh && cachedMarketData && now - lastFetchTime < 300000) {
    return NextResponse.json({ data: cachedMarketData, cached: true });
  }

  try {
    const symbols = ['^NSEI', '^BSESN'];
    const results = await Promise.all(
      symbols.map(async (sym) => {
        const res = await fetch(
          `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?interval=1d&range=2d`,
          { headers: { 'User-Agent': 'Mozilla/5.0' }, next: { revalidate: 300 } }
        );
        if (!res.ok) throw new Error(`Yahoo API ${res.status}`);
        const json = await res.json();
        const meta = json?.chart?.result?.[0]?.meta;
        const price = meta?.regularMarketPrice || 0;
        const prevClose = meta?.chartPreviousClose || meta?.previousClose || price;
        const changePct = prevClose > 0 ? ((price - prevClose) / prevClose) * 100 : 0;
        return { symbol: sym, price, changePct };
      })
    );

    cachedMarketData = {
      nifty: {
        label: 'NIFTY 50',
        value: results[0]?.price?.toLocaleString('en-IN', { maximumFractionDigits: 2 }) || '23,456.20',
        change: `${results[0]?.changePct >= 0 ? '+' : ''}${results[0]?.changePct?.toFixed(2)}%`,
        up: results[0]?.changePct >= 0,
      },
      sensex: {
        label: 'SENSEX',
        value: results[1]?.price?.toLocaleString('en-IN', { maximumFractionDigits: 2 }) || '76,543.85',
        change: `${results[1]?.changePct >= 0 ? '+' : ''}${results[1]?.changePct?.toFixed(2)}%`,
        up: results[1]?.changePct >= 0,
      },
      gold: { label: 'USD/INR', value: '₹83.25', change: '-0.2%', up: false },
      updatedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    };
    lastFetchTime = now;

    return NextResponse.json({ data: cachedMarketData, cached: false });
  } catch (error) {
    // Fallback to previous cache or Stitch prototype defaults
    return NextResponse.json({
      data: cachedMarketData || defaultMarketData,
      cached: true,
      error: true,
    });
  }
}
