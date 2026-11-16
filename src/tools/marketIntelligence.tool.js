/**
 * FinPilot AI — Market Intelligence Tool
 * 
 * Provides market benchmark data, asset class comparisons, and historical returns.
 * This serves as the reference data layer that other tools use for context.
 * 
 * Data is curated for Indian markets with some global benchmarks.
 */

import { createTool } from '../engine/baseTool.js';
import { fetchLiveQuote, fetchMutualFundNav } from '../lib/finance/liveMarketClient.js';

// ─── Historical Benchmark Data (curated, approximate) ───
const BENCHMARKS = {
  'nifty50': {
    name: 'Nifty 50',
    type: 'Equity Index',
    returns: { '1y': 14.5, '3y': 12.8, '5y': 15.2, '10y': 12.4, '15y': 13.1 },
    risk: 'High',
    volatility: '15-20%',
  },
  'sensex': {
    name: 'BSE Sensex',
    type: 'Equity Index',
    returns: { '1y': 14.0, '3y': 12.5, '5y': 14.8, '10y': 12.1, '15y': 12.8 },
    risk: 'High',
    volatility: '15-20%',
  },
  'niftyNext50': {
    name: 'Nifty Next 50',
    type: 'Equity Index',
    returns: { '1y': 16.0, '3y': 14.2, '5y': 16.5, '10y': 13.8, '15y': 14.5 },
    risk: 'High',
    volatility: '18-25%',
  },
  'niftyMidcap150': {
    name: 'Nifty Midcap 150',
    type: 'Equity Index',
    returns: { '1y': 20.0, '3y': 18.5, '5y': 18.0, '10y': 15.2, '15y': 15.8 },
    risk: 'Very High',
    volatility: '20-30%',
  },
  'niftySmallcap250': {
    name: 'Nifty Smallcap 250',
    type: 'Equity Index',
    returns: { '1y': 22.0, '3y': 20.0, '5y': 19.5, '10y': 14.0, '15y': 14.5 },
    risk: 'Very High',
    volatility: '25-35%',
  },
  'ppf': {
    name: 'PPF (Public Provident Fund)',
    type: 'Government Savings',
    returns: { '1y': 7.1, '3y': 7.1, '5y': 7.3, '10y': 7.8, '15y': 8.0 },
    risk: 'Zero (Sovereign)',
    volatility: '0%',
  },
  'fd': {
    name: 'Bank Fixed Deposit',
    type: 'Bank Deposit',
    returns: { '1y': 7.0, '3y': 6.5, '5y': 6.8, '10y': 7.0, '15y': 7.2 },
    risk: 'Very Low',
    volatility: '0%',
  },
  'gold': {
    name: 'Gold (India)',
    type: 'Commodity',
    returns: { '1y': 18.0, '3y': 15.5, '5y': 13.0, '10y': 10.5, '15y': 11.0 },
    risk: 'Moderate',
    volatility: '10-15%',
  },
  'realEstate': {
    name: 'Real Estate (India Avg)',
    type: 'Real Estate',
    returns: { '1y': 5.0, '3y': 6.0, '5y': 7.0, '10y': 8.0, '15y': 9.0 },
    risk: 'Moderate-High',
    volatility: '5-15%',
  },
  'debtFund': {
    name: 'Debt Mutual Fund (Avg)',
    type: 'Debt Fund',
    returns: { '1y': 7.5, '3y': 6.8, '5y': 7.0, '10y': 7.5, '15y': 7.8 },
    risk: 'Low',
    volatility: '2-5%',
  },
  'epf': {
    name: 'EPF (Employee Provident Fund)',
    type: 'Government Savings',
    returns: { '1y': 8.25, '3y': 8.2, '5y': 8.3, '10y': 8.5, '15y': 8.6 },
    risk: 'Zero (Sovereign)',
    volatility: '0%',
  },
  'nps': {
    name: 'NPS (Equity - Tier 1)',
    type: 'Pension Fund',
    returns: { '1y': 12.0, '3y': 11.5, '5y': 12.0, '10y': 11.0, '15y': 11.5 },
    risk: 'Moderate-High',
    volatility: '10-18%',
  },
  'inflation': {
    name: 'CPI Inflation (India)',
    type: 'Economic Indicator',
    returns: { '1y': 5.0, '3y': 5.5, '5y': 5.8, '10y': 5.5, '15y': 6.0 },
    risk: 'N/A',
    volatility: 'N/A',
  },
};

// ─── Sector Data ───
const SECTORS = {
  it: { name: 'Information Technology', niftyIndex: 'Nifty IT', pe: 28, avgReturn5y: 18 },
  banking: { name: 'Banking & Financial Services', niftyIndex: 'Nifty Bank', pe: 16, avgReturn5y: 14 },
  pharma: { name: 'Pharmaceuticals', niftyIndex: 'Nifty Pharma', pe: 32, avgReturn5y: 12 },
  fmcg: { name: 'FMCG (Consumer Goods)', niftyIndex: 'Nifty FMCG', pe: 42, avgReturn5y: 10 },
  auto: { name: 'Automobile', niftyIndex: 'Nifty Auto', pe: 24, avgReturn5y: 16 },
  energy: { name: 'Energy & Oil', niftyIndex: 'Nifty Energy', pe: 12, avgReturn5y: 15 },
  metal: { name: 'Metals & Mining', niftyIndex: 'Nifty Metal', pe: 10, avgReturn5y: 20 },
  realty: { name: 'Real Estate', niftyIndex: 'Nifty Realty', pe: 35, avgReturn5y: 25 },
  infra: { name: 'Infrastructure', niftyIndex: 'Nifty Infra', pe: 22, avgReturn5y: 18 },
  media: { name: 'Media & Entertainment', niftyIndex: 'Nifty Media', pe: 20, avgReturn5y: 8 },
};

export const marketIntelligenceTool = createTool({
  id: 'market-intelligence',
  name: 'Market Intelligence',
  description: 'Provides benchmark market data: index returns, asset class comparisons, sector information, inflation rates, and historical performance data for Indian and global markets. Use for context and comparison in financial planning.',
  category: 'knowledge',

  inputSchema: {
    query: {
      type: 'string',
      required: false,
      default: '',
      description: 'Search query (e.g., "nifty returns", "compare equity vs gold", "tech sector")',
    },
    type: {
      type: 'string',
      required: false,
      default: 'benchmarks',
      enum: ['benchmarks', 'sectors', 'compare', 'inflation', 'live', 'mutual_fund'],
      description: 'Type of market data to retrieve',
    },
    symbol: {
      type: 'string',
      required: false,
      default: '',
      description: 'Stock or index symbol for live market quotes (e.g., "^NSEI", "RELIANCE", "TCS", "GC=F")',
    },
    schemeCode: {
      type: 'string',
      required: false,
      default: '',
      description: 'AMFI scheme code or fund search query (e.g., "120503", "Axis Bluechip")',
    },
    assetClasses: {
      type: 'array',
      required: false,
      default: [],
      description: 'Specific asset classes to compare (e.g., ["nifty50", "gold", "ppf"])',
    },
  },

  async execute(input, log) {
    const { query, type, assetClasses, symbol, schemeCode } = input || {};
    const q = String(query || '').toLowerCase().trim();
    const safeAssetClasses = Array.isArray(assetClasses) ? assetClasses : [];

    // ─── Live Market Quote (Primary Keyless Live Data) ───
    if (type === 'live' || Boolean(symbol) || q.startsWith('live ') || q.startsWith('quote ') || q === 'nifty' || q === 'sensex' || q === 'gold') {
      const target = symbol || (q.startsWith('live ') ? q.slice(5) : q.startsWith('quote ') ? q.slice(6) : q);
      const quote = await fetchLiveQuote(target || '^NSEI');
      return {
        type: 'live_quote',
        ...quote,
      };
    }

    // ─── Live Mutual Fund NAV (Open AMFI MFAPI.in) ───
    if (type === 'mutual_fund' || Boolean(schemeCode) || q.includes('mutual fund') || q.includes('nav of') || /^\d{5,6}$/.test(q)) {
      const target = schemeCode || (q.includes('nav of') ? q.replace(/.*nav of\s+/i, '') : q);
      const mf = await fetchMutualFundNav(target || '120503');
      return {
        type: 'mutual_fund_nav',
        ...mf,
      };
    }

    // ─── Compare specific asset classes ───
    if (type === 'compare' || safeAssetClasses.length > 0) {
      const toCompare = safeAssetClasses.length > 0
        ? safeAssetClasses
        : Object.keys(BENCHMARKS).slice(0, 5); // Default top 5

      const comparison = toCompare
        .filter(key => BENCHMARKS[key])
        .map(key => ({
          id: key,
          ...BENCHMARKS[key],
          realReturn5y: parseFloat((BENCHMARKS[key].returns['5y'] - BENCHMARKS.inflation.returns['5y']).toFixed(1)),
        }));

      return {
        type: 'comparison',
        assets: comparison,
        inflationRate: BENCHMARKS.inflation.returns['5y'],
        note: 'Returns are historical averages and may not predict future performance.',
      };
    }

    // ─── Sector data ───
    if (type === 'sectors' || q.includes('sector')) {
      const sectorKey = Object.keys(SECTORS).find(key =>
        q.includes(key) || q.includes(SECTORS[key].name.toLowerCase())
      );

      if (sectorKey) {
        return {
          type: 'sector',
          found: true,
          sector: SECTORS[sectorKey],
        };
      }

      return {
        type: 'sectors',
        found: true,
        sectors: Object.values(SECTORS),
      };
    }

    // ─── Inflation data ───
    if (type === 'inflation' || q.includes('inflation')) {
      return {
        type: 'inflation',
        current: BENCHMARKS.inflation.returns['1y'],
        historical: BENCHMARKS.inflation.returns,
        impact: {
          '10years': `₹1 lakh today = ₹${Math.round(100000 / Math.pow(1.06, 10)).toLocaleString('en-IN')} in purchasing power after 10 years at 6% inflation`,
          '20years': `₹1 lakh today = ₹${Math.round(100000 / Math.pow(1.06, 20)).toLocaleString('en-IN')} in purchasing power after 20 years at 6% inflation`,
        },
      };
    }

    // ─── Default: All benchmarks ───
    // Search for specific benchmark
    const matchedKey = Object.keys(BENCHMARKS).find(key =>
      q.includes(key.toLowerCase()) || q.includes(BENCHMARKS[key].name.toLowerCase())
    );

    if (matchedKey) {
      const benchmark = BENCHMARKS[matchedKey];
      return {
        type: 'benchmark',
        found: true,
        id: matchedKey,
        ...benchmark,
        realReturns: {
          '1y': parseFloat((benchmark.returns['1y'] - BENCHMARKS.inflation.returns['1y']).toFixed(1)),
          '5y': parseFloat((benchmark.returns['5y'] - BENCHMARKS.inflation.returns['5y']).toFixed(1)),
          '10y': parseFloat((benchmark.returns['10y'] - BENCHMARKS.inflation.returns['10y']).toFixed(1)),
        },
      };
    }

    // Return all benchmarks
    return {
      type: 'benchmarks',
      data: Object.entries(BENCHMARKS).map(([key, val]) => ({
        id: key,
        name: val.name,
        type: val.type,
        returns: val.returns,
        risk: val.risk,
      })),
      sectors: Object.values(SECTORS).map(s => ({ name: s.name, pe: s.pe, avgReturn5y: s.avgReturn5y })),
    };
  },
});

export default marketIntelligenceTool;
