/**
 * FinPilot AI — Knowledge Engine Tool
 * 
 * Curated financial knowledge base for the Indian context.
 * Handles:
 * - Financial concept explanations (SIP, ELSS, NPS, PPF, etc.)
 * - Ticker symbol lookups
 * - Regulatory information (SEBI, RBI, EPFO)
 * - Quick factual answers
 * 
 * This is the tool that handles "simple" queries without needing a workflow plan.
 */

import { createTool } from '../engine/baseTool.js';

// ─── Knowledge Base ───
const KNOWLEDGE_BASE = {
  // Investment Products
  sip: {
    term: 'SIP (Systematic Investment Plan)',
    definition: 'A method of investing a fixed sum regularly in mutual funds. It averages out purchase cost over time (rupee-cost averaging) and benefits from compounding.',
    category: 'Investment',
    keyPoints: ['Minimum ₹500/month in most funds', 'Best for long-term wealth creation (5+ years)', 'Tax-saving ELSS SIPs qualify under Section 80C'],
  },
  elss: {
    term: 'ELSS (Equity Linked Savings Scheme)',
    definition: 'A type of equity mutual fund that offers tax deduction under Section 80C. It has the shortest lock-in period (3 years) among 80C instruments.',
    category: 'Investment',
    keyPoints: ['Tax deduction up to ₹1.5 lakh under 80C', '3-year lock-in (shortest among 80C options)', 'Equity-oriented: higher risk but potentially higher returns'],
  },
  nps: {
    term: 'NPS (National Pension System)',
    definition: 'A government-sponsored pension scheme managed by PFRDA. Offers additional ₹50,000 tax deduction under 80CCD(1B) over and above 80C.',
    category: 'Retirement',
    keyPoints: ['Additional ₹50,000 deduction under 80CCD(1B)', 'Lock-in until age 60', 'Must annuitize at least 40% of corpus at maturity', 'Low fund management charges'],
  },
  ppf: {
    term: 'PPF (Public Provident Fund)',
    definition: 'A government-backed savings scheme with 15-year lock-in. Interest is tax-free and qualifies for 80C deduction. Current rate: ~7.1% p.a.',
    category: 'Savings',
    keyPoints: ['EEE status (Exempt-Exempt-Exempt)', '15-year lock-in with partial withdrawal after 7 years', 'Maximum deposit: ₹1.5 lakh/year', 'Sovereign guarantee'],
  },
  fd: {
    term: 'FD (Fixed Deposit)',
    definition: 'A bank deposit with a fixed interest rate and tenure. Interest is taxable. Safe but returns often lag inflation.',
    category: 'Savings',
    keyPoints: ['DICGC insurance up to ₹5 lakh per bank', 'Interest is fully taxable', '5-year tax-saving FD qualifies under 80C', 'Pre-mature withdrawal attracts penalty'],
  },
  mutualFund: {
    term: 'Mutual Fund',
    definition: 'A professionally managed investment fund that pools money from multiple investors to buy a diversified portfolio of stocks, bonds, or other securities.',
    category: 'Investment',
    keyPoints: ['Regulated by SEBI', 'Types: Equity, Debt, Hybrid, Index, ELSS', 'Expense ratio affects returns', 'NAV-based pricing'],
  },
  indexFund: {
    term: 'Index Fund',
    definition: 'A mutual fund that passively tracks a market index (like Nifty 50 or Sensex). Lower expense ratio than active funds.',
    category: 'Investment',
    keyPoints: ['Low expense ratio (0.1-0.5%)', 'Returns mirror the index', 'Good for beginners and long-term investors', 'No fund manager bias'],
  },

  // Tax Concepts
  section80C: {
    term: 'Section 80C',
    definition: 'Income tax deduction of up to ₹1.5 lakh per year for investments in specified instruments like PPF, ELSS, NPS, LIC, NSC, SSY, etc.',
    category: 'Tax',
    keyPoints: ['Maximum deduction: ₹1,50,000', 'Available only under Old Tax Regime', 'Includes EPF employer contribution', 'Children tuition fees also qualify'],
  },
  newRegime: {
    term: 'New Tax Regime',
    definition: 'Simplified tax regime with lower rates but no major deductions (except standard deduction of ₹75,000). Default regime from FY 2024-25.',
    category: 'Tax',
    keyPoints: ['No 80C, 80D, HRA deductions', 'Standard deduction: ₹75,000', 'Rebate up to ₹12 lakh income (zero tax)', 'Better for those with few investments'],
  },
  ltcg: {
    term: 'LTCG (Long-Term Capital Gains)',
    definition: 'Tax on profits from selling equity investments held for over 1 year. Current rate: 12.5% on gains above ₹1.25 lakh per year.',
    category: 'Tax',
    keyPoints: ['Holding period: >12 months for equity', 'Exemption: First ₹1.25 lakh/year', 'Rate: 12.5% (from FY 2024-25)', 'No indexation benefit for equity'],
  },

  // Ratios & Metrics
  expenseRatio: {
    term: 'Expense Ratio',
    definition: 'Annual fee charged by a mutual fund as a percentage of assets under management (AUM). Lower is better.',
    category: 'Metrics',
    keyPoints: ['Direct plans have lower expense ratios than Regular', 'SEBI caps maximum expense ratio', 'Even 0.5% difference compounds significantly over 20+ years'],
  },
  sharpeRatio: {
    term: 'Sharpe Ratio',
    definition: 'A measure of risk-adjusted return. It tells you how much excess return you earn per unit of risk. Higher is better.',
    category: 'Metrics',
    keyPoints: ['> 1.0 is considered good', '> 2.0 is very good', 'Compares fund return to risk-free rate (like FD)', 'Useful for comparing funds with different risk levels'],
  },
  cagr: {
    term: 'CAGR (Compound Annual Growth Rate)',
    definition: 'The mean annual growth rate of an investment over a specified time period longer than one year. Smooths out volatility.',
    category: 'Metrics',
    keyPoints: ['Formula: (Ending/Beginning)^(1/years) - 1', 'Better than simple average for comparing returns', 'Nifty 50 historical CAGR: ~12-14% (15-year periods)'],
  },

  // Regulatory Bodies
  sebi: {
    term: 'SEBI (Securities and Exchange Board of India)',
    definition: 'The regulator for the securities market in India. Oversees stock exchanges, mutual funds, and market intermediaries.',
    category: 'Regulatory',
    keyPoints: ['Regulates mutual funds, brokers, and exchanges', 'Protects investor interests', 'Mandates disclosures and transparency'],
  },
  rbi: {
    term: 'RBI (Reserve Bank of India)',
    definition: 'India\'s central bank. Controls monetary policy, interest rates, bank regulation, and currency management.',
    category: 'Regulatory',
    keyPoints: ['Sets repo rate (affects loan/FD rates)', 'Regulates banks and NBFCs', 'Manages forex reserves', 'Issues currency'],
  },
  epfo: {
    term: 'EPFO (Employees\' Provident Fund Organisation)',
    definition: 'Government body managing the EPF (Employee Provident Fund) scheme for salaried employees.',
    category: 'Regulatory',
    keyPoints: ['12% of basic salary from employee + 12% from employer', 'Current interest rate: ~8.25%', 'Withdrawable after 58 or under specific conditions', 'EEE tax status'],
  },
};

// ─── Ticker Symbols (Indian Market) ───
const TICKER_DATABASE = {
  // Indian Stocks (NSE)
  'reliance': { ticker: 'RELIANCE.NS', name: 'Reliance Industries Ltd', exchange: 'NSE' },
  'tcs': { ticker: 'TCS.NS', name: 'Tata Consultancy Services Ltd', exchange: 'NSE' },
  'infosys': { ticker: 'INFY.NS', name: 'Infosys Ltd', exchange: 'NSE' },
  'hdfc bank': { ticker: 'HDFCBANK.NS', name: 'HDFC Bank Ltd', exchange: 'NSE' },
  'icici bank': { ticker: 'ICICIBANK.NS', name: 'ICICI Bank Ltd', exchange: 'NSE' },
  'sbi': { ticker: 'SBIN.NS', name: 'State Bank of India', exchange: 'NSE' },
  'wipro': { ticker: 'WIPRO.NS', name: 'Wipro Ltd', exchange: 'NSE' },
  'itc': { ticker: 'ITC.NS', name: 'ITC Ltd', exchange: 'NSE' },
  'bharti airtel': { ticker: 'BHARTIARTL.NS', name: 'Bharti Airtel Ltd', exchange: 'NSE' },
  'airtel': { ticker: 'BHARTIARTL.NS', name: 'Bharti Airtel Ltd', exchange: 'NSE' },
  'kotak': { ticker: 'KOTAKBANK.NS', name: 'Kotak Mahindra Bank Ltd', exchange: 'NSE' },
  'hul': { ticker: 'HINDUNILVR.NS', name: 'Hindustan Unilever Ltd', exchange: 'NSE' },
  'asian paints': { ticker: 'ASIANPAINT.NS', name: 'Asian Paints Ltd', exchange: 'NSE' },
  'bajaj finance': { ticker: 'BAJFINANCE.NS', name: 'Bajaj Finance Ltd', exchange: 'NSE' },
  'maruti': { ticker: 'MARUTI.NS', name: 'Maruti Suzuki India Ltd', exchange: 'NSE' },
  'tata motors': { ticker: 'TATAMOTORS.NS', name: 'Tata Motors Ltd', exchange: 'NSE' },
  'tata steel': { ticker: 'TATASTEEL.NS', name: 'Tata Steel Ltd', exchange: 'NSE' },
  'adani': { ticker: 'ADANIENT.NS', name: 'Adani Enterprises Ltd', exchange: 'NSE' },
  'sun pharma': { ticker: 'SUNPHARMA.NS', name: 'Sun Pharmaceutical Industries Ltd', exchange: 'NSE' },
  'larsen': { ticker: 'LT.NS', name: 'Larsen & Toubro Ltd', exchange: 'NSE' },
  'l&t': { ticker: 'LT.NS', name: 'Larsen & Toubro Ltd', exchange: 'NSE' },

  // US Stocks
  'apple': { ticker: 'AAPL', name: 'Apple Inc.', exchange: 'NASDAQ' },
  'google': { ticker: 'GOOGL', name: 'Alphabet Inc.', exchange: 'NASDAQ' },
  'alphabet': { ticker: 'GOOGL', name: 'Alphabet Inc.', exchange: 'NASDAQ' },
  'microsoft': { ticker: 'MSFT', name: 'Microsoft Corp.', exchange: 'NASDAQ' },
  'amazon': { ticker: 'AMZN', name: 'Amazon.com Inc.', exchange: 'NASDAQ' },
  'tesla': { ticker: 'TSLA', name: 'Tesla Inc.', exchange: 'NASDAQ' },
  'meta': { ticker: 'META', name: 'Meta Platforms Inc.', exchange: 'NASDAQ' },
  'facebook': { ticker: 'META', name: 'Meta Platforms Inc.', exchange: 'NASDAQ' },
  'nvidia': { ticker: 'NVDA', name: 'NVIDIA Corp.', exchange: 'NASDAQ' },
  'netflix': { ticker: 'NFLX', name: 'Netflix Inc.', exchange: 'NASDAQ' },

  // Indices
  'nifty': { ticker: '^NSEI', name: 'Nifty 50', exchange: 'NSE Index' },
  'nifty 50': { ticker: '^NSEI', name: 'Nifty 50', exchange: 'NSE Index' },
  'sensex': { ticker: '^BSESN', name: 'BSE Sensex', exchange: 'BSE Index' },
  'bank nifty': { ticker: '^NSEBANK', name: 'Nifty Bank', exchange: 'NSE Index' },
};

export const knowledgeEngineTool = createTool({
  id: 'knowledge-engine',
  name: 'Knowledge Engine',
  description: 'Answers financial knowledge questions: concept definitions (SIP, ELSS, NPS, PPF), ticker symbol lookups, regulatory info (SEBI, RBI, EPFO), and financial metrics explanations. This is the "fast path" tool for simple factual queries that don\'t need calculations.',
  category: 'knowledge',

  inputSchema: {
    query: {
      type: 'string',
      required: true,
      description: 'The user\'s question or search term',
    },
    type: {
      type: 'string',
      required: false,
      default: 'auto',
      enum: ['auto', 'concept', 'ticker', 'regulatory'],
      description: 'Type of knowledge lookup (default: auto-detect)',
    },
  },

  execute(input, log) {
    const { query, type } = input || {};
    const q = String(query || '').toLowerCase().trim();

    // ─── Ticker Lookup ───
    if (type === 'ticker' || q.includes('ticker') || q.includes('symbol') || q.includes('stock code')) {
      const searchTerm = q
        .replace(/ticker\s*(symbol)?(\s+of)?/i, '')
        .replace(/stock\s*code(\s+of)?/i, '')
        .replace(/what\s+is(\s+the)?/i, '')
        .replace(/symbol(\s+of)?/i, '')
        .trim();

      const match = TICKER_DATABASE[searchTerm];
      if (match) {
        return {
          type: 'ticker',
          found: true,
          ticker: match.ticker,
          companyName: match.name,
          exchange: match.exchange,
          searchTerm,
        };
      }

      // Fuzzy search
      const fuzzyMatches = Object.entries(TICKER_DATABASE)
        .filter(([key]) => key.includes(searchTerm) || searchTerm.includes(key))
        .map(([key, val]) => ({ searchKey: key, ...val }));

      if (fuzzyMatches.length > 0) {
        return {
          type: 'ticker',
          found: true,
          ticker: fuzzyMatches[0].ticker,
          companyName: fuzzyMatches[0].name,
          exchange: fuzzyMatches[0].exchange,
          searchTerm,
          alternativeMatches: fuzzyMatches.slice(1).map(m => ({ ticker: m.ticker, name: m.name })),
        };
      }

      return {
        type: 'ticker',
        found: false,
        searchTerm,
        message: `Ticker for "${searchTerm}" not found in local database. Try a web search for real-time data.`,
        suggestion: 'Use the market-intelligence tool or web search for stocks not in the local database.',
      };
    }

    // ─── Concept Lookup ───
    // Search in knowledge base
    const searchTerms = q
      .replace(/what\s+is(\s+a)?(\s+an)?/i, '')
      .replace(/explain/i, '')
      .replace(/tell\s+me\s+about/i, '')
      .replace(/meaning\s+of/i, '')
      .replace(/define/i, '')
      .replace(/how\s+does.*work/i, '')
      .replace(/kya\s+hai/i, '')
      .trim();

    // Direct key match
    const directMatch = KNOWLEDGE_BASE[searchTerms] || KNOWLEDGE_BASE[searchTerms.replace(/\s+/g, '')];
    if (directMatch) {
      return {
        type: 'concept',
        found: true,
        ...directMatch,
      };
    }

    // Search by term name
    for (const [key, entry] of Object.entries(KNOWLEDGE_BASE)) {
      if (entry.term.toLowerCase().includes(searchTerms) || searchTerms.includes(key)) {
        return {
          type: 'concept',
          found: true,
          ...entry,
        };
      }
    }

    // Search by category
    const categoryMatches = Object.values(KNOWLEDGE_BASE)
      .filter(entry =>
        entry.term.toLowerCase().includes(searchTerms) ||
        entry.definition.toLowerCase().includes(searchTerms) ||
        entry.category.toLowerCase().includes(searchTerms)
      );

    if (categoryMatches.length > 0) {
      return {
        type: 'concept',
        found: true,
        ...(categoryMatches.length === 1 ? categoryMatches[0] : {}),
        results: categoryMatches.map(m => ({
          term: m.term,
          definition: m.definition.substring(0, 150) + '...',
          category: m.category,
        })),
      };
    }

    // Not found
    log.warn(`Knowledge not found for query: "${query}"`);
    return {
      type: 'concept',
      found: false,
      searchTerm: searchTerms,
      message: `"${searchTerms}" not found in the knowledge base. This may require a web search for up-to-date information.`,
      availableCategories: [...new Set(Object.values(KNOWLEDGE_BASE).map(e => e.category))],
    };
  },
});

export default knowledgeEngineTool;
