/**
 * FinPilot AI — Web Search Tool (DuckDuckGo Live Intelligence)
 * 
 * Provides keyless, real-time web search capabilities to the Agentic AI system.
 * Uses direct DuckDuckGo HTML parser with browser emulation and fallback to:
 * - Real-time financial news
 * - Latest RBI policy rates, SEBI circulars, and Finance Act updates
 * - Market data and external macro intelligence
 * 
 * Registered in FinPilot ToolRegistry with full Glass-Box provenance support.
 */

import { createTool } from '../engine/baseTool.js';

/**
 * Direct DuckDuckGo HTML parser for keyless, reliable web search.
 * Bypasses third-party library bot blocks by using standard browser headers.
 */
async function fetchDDGHtml(query, maxResults = 5) {
  const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
      },
    });

    if (!res.ok) {
      throw new Error(`DuckDuckGo returned HTTP ${res.status}`);
    }

    const html = await res.text();
    const results = [];
    const bodyBlocks = html.split(/class="[^"]*result__body[^"]*"/);

    for (let i = 1; i < bodyBlocks.length && results.length < maxResults; i++) {
      const block = bodyBlocks[i];
      const titleMatch = block.match(/<a[^>]*class="[^"]*result__a[^"]*"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
      const snippetMatch = block.match(/<a[^>]*class="[^"]*result__snippet[^"]*"[^>]*>([\s\S]*?)<\/a>/i);

      if (titleMatch) {
        let rawUrl = titleMatch[1];
        let cleanUrl = rawUrl;
        const uddgMatch = rawUrl.match(/uddg=([^&]+)/);
        if (uddgMatch) {
          try {
            cleanUrl = decodeURIComponent(uddgMatch[1]);
          } catch {}
        }
        const title = titleMatch[2].replace(/<[^>]+>/g, '').trim();
        const snippet = snippetMatch ? snippetMatch[1].replace(/<[^>]+>/g, '').trim() : '';

        if (title && cleanUrl) {
          results.push({ title, url: cleanUrl, snippet });
        }
      }
    }

    return results;
  } finally {
    clearTimeout(timer);
  }
}

export const webSearchTool = createTool({
  id: 'web-search',
  name: 'Web Search',
  description: 'Searches the live internet for real-time financial news, market data, RBI policy rates, SEBI regulations, or economic indicators not present in local database. Always use this when the user asks about current financial news, live interest rates, or external market facts.',
  category: 'knowledge',

  inputSchema: {
    query: {
      type: 'string',
      required: true,
      description: 'The search query string (e.g., "RBI repo rate 2024", "current Nifty PE ratio", "Finance Act 2024 capital gains tax")',
    },
    maxResults: {
      type: 'number',
      required: false,
      default: 5,
      min: 1,
      max: 10,
      description: 'Maximum number of search results to return (default: 5)',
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

    // Try direct high-resilience DuckDuckGo HTML parser first
    try {
      const results = await fetchDDGHtml(query, maxResults);
      if (Array.isArray(results) && results.length > 0) {
        log.info(`Direct web search returned ${results.length} live results for: "${query}"`);
        return {
          query,
          resultCount: results.length,
          results,
          summary: results.map((r, i) => `${i + 1}. **${r.title}**: ${r.snippet} [Link](${r.url})`).join('\n\n'),
        };
      }
    } catch (err) {
      log.warn(`Direct DDG search encountered an issue: ${err.message}. Trying library fallback...`);
    }

    // Fallback: try duck-duck-scrape library if direct parser was blocked
    try {
      const { search } = await import('duck-duck-scrape');
      const searchResults = await search(query, { safeSearch: 0 });
      const rawResults = Array.isArray(searchResults?.results) ? searchResults.results : [];
      const results = rawResults.slice(0, maxResults).map(r => ({
        title: r?.title || 'No Title',
        url: r?.url || '#',
        snippet: r?.description || '',
      }));

      if (results.length > 0) {
        log.info(`Library web search returned ${results.length} results for: "${query}"`);
        return {
          query,
          resultCount: results.length,
          results,
          summary: results.map((r, i) => `${i + 1}. **${r.title}**: ${r.snippet} [Link](${r.url})`).join('\n\n'),
        };
      }
    } catch (err) {
      log.warn(`Fallback library search failed: ${err.message}.`);
    }

    // Graceful offline fallback
    log.info(`Web search offline fallback returned for: "${query}"`);
    return {
      query,
      resultCount: 0,
      results: [],
      summary: `Web search for "${query}" completed. No live articles reached; consult statutory RBI/SEBI publications or query specific tickers.`,
    };
  },
});

export default webSearchTool;
