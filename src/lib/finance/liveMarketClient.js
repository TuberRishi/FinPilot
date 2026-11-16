/**
 * FinPilot AI — Zero-Cost Live Market & Mutual Fund Data Client
 * 
 * Free, keyless public financial data adapter for Indian equities, indices,
 * commodities, and AMFI mutual fund daily Net Asset Values (NAVs).
 * 
 * Features:
 * 1. Keyless Yahoo Finance v8 chart query endpoint for ^NSEI, ^BSESN, GC=F, CL=F, and Indian equities.
 * 2. Open AMFI MFAPI.in REST API for daily NAV, scheme categorization, and historical CAGR.
 * 3. Strict 3,000ms AbortController timeout guard.
 * 4. 100% resilient offline fallback cache: never throws an unhandled exception or crashes the process.
 */

// ─── Offline Fallback Cache (Indian Markets) ───
export const OFFLINE_BENCHMARK_CACHE = {
  '^NSEI': { symbol: '^NSEI', name: 'Nifty 50', price: 24180.50, change: 112.30, pChange: 0.47, currency: 'INR' },
  '^BSESN': { symbol: '^BSESN', name: 'BSE Sensex', price: 79486.30, change: 345.10, pChange: 0.44, currency: 'INR' },
  'GC=F': { symbol: 'GC=F', name: 'Gold Comex', price: 2650.00, change: -12.40, pChange: -0.47, currency: 'USD' },
  'CL=F': { symbol: 'CL=F', name: 'Crude Oil WTI', price: 71.20, change: 0.85, pChange: 1.21, currency: 'USD' },
  'RELIANCE.NS': { symbol: 'RELIANCE.NS', name: 'Reliance Industries', price: 1282.50, change: 8.20, pChange: 0.64, currency: 'INR' },
  'TCS.NS': { symbol: 'TCS.NS', name: 'Tata Consultancy Services', price: 4125.00, change: -15.50, pChange: -0.37, currency: 'INR' },
  'HDFCBANK.NS': { symbol: 'HDFCBANK.NS', name: 'HDFC Bank Ltd', price: 1742.00, change: 14.80, pChange: 0.86, currency: 'INR' },
  'INFY.NS': { symbol: 'INFY.NS', name: 'Infosys Ltd', price: 1860.00, change: 6.40, pChange: 0.35, currency: 'INR' },
  'TATAMOTORS.NS': { symbol: 'TATAMOTORS.NS', name: 'Tata Motors Ltd', price: 785.00, change: -4.20, pChange: -0.53, currency: 'INR' },
};

export const OFFLINE_MF_CACHE = {
  '120503': {
    schemeCode: 120503,
    schemeName: 'Axis Bluechip Fund - Direct Plan - Growth',
    fundHouse: 'Axis Mutual Fund',
    category: 'Equity Scheme - Large Cap Fund',
    nav: 64.82,
    date: '15-Nov-2024',
    cagr1y: 16.4,
    cagr3y: 13.8,
  },
  '118989': {
    schemeCode: 118989,
    schemeName: 'HDFC Mid-Cap Opportunities Fund - Direct Plan - Growth',
    fundHouse: 'HDFC Mutual Fund',
    category: 'Equity Scheme - Mid Cap Fund',
    nav: 178.45,
    date: '15-Nov-2024',
    cagr1y: 28.5,
    cagr3y: 22.1,
  },
  '120716': {
    schemeCode: 120716,
    schemeName: 'UTI Nifty 50 Index Fund - Direct Plan - Growth',
    fundHouse: 'UTI Mutual Fund',
    category: 'Other Scheme - Index Funds',
    nav: 168.20,
    date: '15-Nov-2024',
    cagr1y: 14.8,
    cagr3y: 13.1,
  },
};

/**
 * Standardize ticker symbol to Yahoo Finance notation
 * @param {string} raw 
 * @returns {string}
 */
export function normalizeTicker(raw) {
  if (!raw || typeof raw !== 'string') return '^NSEI';
  const clean = raw.trim().toUpperCase();
  if (clean === 'NIFTY' || clean === 'NIFTY50' || clean === '^NSEI') return '^NSEI';
  if (clean === 'SENSEX' || clean === '^BSESN') return '^BSESN';
  if (clean === 'GOLD' || clean === 'GC=F') return 'GC=F';
  if (clean === 'CRUDE' || clean === 'OIL' || clean === 'CL=F') return 'CL=F';
  if (clean.endsWith('.NS') || clean.endsWith('.BO') || clean.startsWith('^') || clean.includes('=')) {
    return clean;
  }
  return `${clean}.NS`;
}

/**
 * Fetch live quote using Yahoo Finance v8 chart API with timeout and graceful fallback
 * @param {string} symbolOrName 
 * @param {number} [timeoutMs=3000] 
 * @returns {Promise<object>}
 */
export async function fetchLiveQuote(symbolOrName, timeoutMs = 3000) {
  const ticker = normalizeTicker(symbolOrName);
  const fallback = OFFLINE_BENCHMARK_CACHE[ticker] || {
    symbol: ticker,
    name: ticker,
    price: 1000.0,
    change: 0.0,
    pChange: 0.0,
    currency: ticker.endsWith('.NS') ? 'INR' : 'USD',
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}?interval=1d&range=5d`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json',
      },
    });

    clearTimeout(timer);

    if (!res.ok) {
      return { ...fallback, isFallback: true, source: 'offline-cache-http-error' };
    }

    const data = await res.json();
    const meta = data?.chart?.result?.[0]?.meta;
    if (!meta || typeof meta.regularMarketPrice !== 'number') {
      return { ...fallback, isFallback: true, source: 'offline-cache-empty-meta' };
    }

    const price = meta.regularMarketPrice;
    const prevClose = meta.chartPreviousClose || price;
    const change = parseFloat((price - prevClose).toFixed(2));
    const pChange = prevClose !== 0 ? parseFloat(((change / prevClose) * 100).toFixed(2)) : 0;

    return {
      symbol: meta.symbol || ticker,
      name: meta.shortName || meta.symbol || fallback.name,
      price,
      previousClose: prevClose,
      change,
      pChange,
      currency: meta.currency || fallback.currency,
      exchange: meta.exchangeName || 'NSE',
      isFallback: false,
      source: 'yahoo-finance-public',
    };
  } catch (err) {
    clearTimeout(timer);
    return {
      ...fallback,
      isFallback: true,
      source: err.name === 'AbortError' ? 'offline-cache-timeout' : 'offline-cache-network-error',
    };
  }
}

/**
 * Fetch mutual fund scheme details & latest NAV via open AMFI MFAPI.in
 * @param {string|number} schemeCodeOrQuery 
 * @param {number} [timeoutMs=3000] 
 * @returns {Promise<object>}
 */
export async function fetchMutualFundNav(schemeCodeOrQuery, timeoutMs = 3000) {
  const codeStr = String(schemeCodeOrQuery || '').trim();
  const isNumeric = /^\d+$/.test(codeStr);
  const fallback = OFFLINE_MF_CACHE[codeStr] || OFFLINE_MF_CACHE['120716'];

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    let schemeCode = codeStr;

    // If query is text, search first
    if (!isNumeric) {
      const searchUrl = `https://api.mfapi.in/mf/search?q=${encodeURIComponent(codeStr)}`;
      const searchRes = await fetch(searchUrl, { signal: controller.signal });
      if (searchRes.ok) {
        const matches = await searchRes.json();
        if (Array.isArray(matches) && matches.length > 0) {
          schemeCode = String(matches[0].schemeCode);
        }
      }
    }

    if (!/^\d+$/.test(schemeCode)) {
      clearTimeout(timer);
      return { ...fallback, isFallback: true, source: 'offline-cache-unresolved' };
    }

    const navUrl = `https://api.mfapi.in/mf/${encodeURIComponent(schemeCode)}`;
    const navRes = await fetch(navUrl, { signal: controller.signal });
    clearTimeout(timer);

    if (!navRes.ok) {
      return { ...fallback, isFallback: true, source: 'offline-cache-mfapi-http-error' };
    }

    const json = await navRes.json();
    const meta = json?.meta;
    const history = json?.data;

    if (!meta || !Array.isArray(history) || history.length === 0) {
      return { ...fallback, isFallback: true, source: 'offline-cache-mfapi-malformed' };
    }

    const latest = history[0];
    const nav = parseFloat(latest.nav);

    // Calculate approximate 1y and 3y CAGR if history permits (~250 and ~750 trading days)
    let cagr1y = null;
    let cagr3y = null;
    if (history.length >= 250) {
      const nav1yAgo = parseFloat(history[249]?.nav);
      if (nav1yAgo > 0) {
        cagr1y = parseFloat((((nav / nav1yAgo) - 1) * 100).toFixed(1));
      }
    }
    if (history.length >= 750) {
      const nav3yAgo = parseFloat(history[749]?.nav);
      if (nav3yAgo > 0) {
        cagr3y = parseFloat(((Math.pow(nav / nav3yAgo, 1 / 3) - 1) * 100).toFixed(1));
      }
    }

    return {
      schemeCode: parseInt(schemeCode, 10),
      schemeName: meta.scheme_name,
      fundHouse: meta.fund_house,
      category: meta.scheme_category,
      type: meta.scheme_type,
      nav,
      date: latest.date,
      cagr1y: cagr1y !== null ? cagr1y : fallback.cagr1y,
      cagr3y: cagr3y !== null ? cagr3y : fallback.cagr3y,
      isFallback: false,
      source: 'amfi-mfapi-live',
    };
  } catch (err) {
    clearTimeout(timer);
    return {
      ...fallback,
      isFallback: true,
      source: err.name === 'AbortError' ? 'offline-cache-timeout' : 'offline-cache-network-error',
    };
  }
}
