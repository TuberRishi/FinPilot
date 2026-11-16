/**
 * FinPilot AI — Web Search Tool (DuckDuckGo)
 * 
 * Provides live web search capabilities to the Agentic AI system.
 * Uses DuckDuckGo (completely free, no API key required) for:
 * - Real-time financial news
 * - Market data lookups
 * - General financial knowledge queries
 * 
 * This tool is registered alongside the 14 financial modules so the
 * LangGraph orchestrator can dynamically decide when to search the web.
 */

import { createTool } from '../engine/baseTool.js';

export const webSearchTool = createTool({
  id: 'web-search',
  name: 'Web Search',
  description: 'Searches the internet using DuckDuckGo for real-time financial news, market data, stock prices, economic indicators, or any factual information not available in the local knowledge base. Use this when the user asks about current events, live prices, or recent policy changes.',
  category: 'knowledge',

  inputSchema: {
    query: {
      type: 'string',
      required: true,
      description: 'The search query string (e.g., "Nifty 50 today", "RBI repo rate 2026")',
    },
    maxResults: {
      type: 'number',
      required: false,
      default: 5,
      min: 1,
      max: 10,
      description: 'Maximum number of search results to return',
    },
  },

  execute: async (input, log) => {
    const raw = input || {};
    const query = String(raw.query || '').trim();
    const maxResults = Math.min(10, Math.max(1, Number(raw.maxResults) || 5));

    if (!query) {
      return {
        query: '',
        resultCount: 0,
        results: [],
        summary: 'No search query was provided.',
      };
    }
    
    try {
      // Dynamic import to avoid issues if package isn't installed yet
      const { search } = await import('duck-duck-scrape');
      
      const searchResults = await search(query, { safeSearch: 0 });
      const rawResults = Array.isArray(searchResults?.results) ? searchResults.results : [];
      const results = rawResults.slice(0, maxResults).map(r => ({
        title: r?.title || 'No Title',
        url: r?.url || '#',
        snippet: r?.description || '',
      }));

      log.info(`Web search returned ${results.length} results for: "${query}"`);

      return {
        query,
        resultCount: results.length,
        results,
        summary: results.map((r, i) => `${i + 1}. **${r.title}**: ${r.snippet}`).join('\n'),
      };
    } catch (err) {
      log.warn(`DuckDuckGo search failed: ${err.message}. Returning fallback.`);
      return {
        query,
        resultCount: 0,
        results: [],
        summary: `Web search is temporarily unavailable. The query was: "${query}". Please try again later or rephrase your question.`,
      };
    }
  },
});

export default webSearchTool;
