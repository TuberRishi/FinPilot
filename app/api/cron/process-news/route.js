import { NextResponse } from 'next/server';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { runMonteCarloRipple } from '../../../../src/lib/pcre/monteCarloSimulation.js';
import { createNotification } from '../../../../src/db/notificationRepository.js';
import { getHoldings } from '../../../../src/db/portfolioRepository.js';
import fs from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

/**
 * POST /api/cron/process-news
 * 
 * Simulates a daily news processing pipeline:
 * 1. Fetches mock financial headlines (replaceable with a real News API later)
 * 2. Uses Gemini to extract the causal "shock node" + direction from each headline
 * 3. Runs the PCRE causal-ripple simulator to calculate sector impact
 * 4. Cross-references with the user's portfolio to determine personal relevance
 * 5. Creates a notification if the impact is significant
 * 
 * Designed to be triggered by a cron service (Vercel Cron, external scheduler)
 * or manually via POST request during testing.
 */

// Load causal graph
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const causalGraphPath = path.resolve(__dirname, '../../../../src/lib/pcre/causalGraph.json');
const causalGraph = JSON.parse(fs.readFileSync(causalGraphPath, 'utf8'));

const VALID_NODES = causalGraph.nodes;

const NODE_LABELS = {
  repo_rate: 'RBI Repo Rate',
  usd_inr: 'USD/INR Exchange Rate',
  crude_oil: 'Crude Oil Price',
  fii_flows: 'FII Equity Flows',
  banking: 'Banking Sector',
  nbfc: 'NBFC Sector',
  auto: 'Auto Sector',
  realty: 'Realty Sector',
  it: 'IT Sector',
  fmcg: 'FMCG Sector',
  energy: 'Energy Sector',
  metals: 'Metals Sector',
};

// ─── Mock Headlines (replace with real News API in production) ───
const MOCK_HEADLINES = [
  "RBI unexpectedly raises repo rate by 25 basis points to combat inflation",
  "Crude oil surges past $95 per barrel on OPEC production cuts",
  "FII outflows hit ₹15,000 crore this month as US bond yields rise",
  "USD/INR breaches 84 mark as dollar strengthens globally",
  "Major banking reform: RBI relaxes lending norms for priority sector",
  "Auto sector sees 20% spike in EV demand driven by new subsidies",
  "IT sector faces headwinds as US tech spending slows amid recession fears",
  "Gold prices surge as geopolitical tensions in Middle East escalate",
  "Government announces infrastructure push — ₹2 lakh crore for roads and railways",
  "FMCG companies face margin pressure as palm oil prices climb 15%",
];

function getRandomHeadlines(count = 3) {
  const shuffled = [...MOCK_HEADLINES].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

// ─── Sector mapping for portfolio cross-reference ───
const HOLDING_TYPE_TO_SECTORS = {
  'Equity MF': ['banking', 'it', 'fmcg', 'auto', 'realty', 'energy', 'metals', 'nbfc'],
  'Debt MF': ['banking', 'nbfc'],
  'Gold Bond': ['metals'],
  'FD': ['banking'],
  'PPF': [],
  'NPS': ['banking', 'it', 'fmcg'],
  'Stocks': ['banking', 'it', 'fmcg', 'auto', 'realty', 'energy', 'metals', 'nbfc'],
};

export async function POST(request) {
  try {
    const headlines = getRandomHeadlines(3);
    const results = [];

    // Get user's portfolio for relevance checking
    const holdings = await getHoldings();
    const holdingTypes = holdings.map(h => h.type) || [];

    // Map holding types to relevant sectors
    const userRelevantSectors = new Set();
    for (const type of holdingTypes) {
      const sectors = HOLDING_TYPE_TO_SECTORS[type] || [];
      sectors.forEach(s => userRelevantSectors.add(s));
    }

    for (const headline of headlines) {
      // Step 1: Use Gemini to extract the shock from the headline
      const extraction = await extractShock(headline);

      if (!extraction || !VALID_NODES.includes(extraction.shockNode)) {
        results.push({ headline, status: 'skipped', reason: 'no valid shock extracted' });
        continue;
      }

      // Step 2: Run PCRE simulation
      const signedMagnitude = extraction.direction === 'decrease'
        ? -Math.abs(extraction.magnitude)
        : Math.abs(extraction.magnitude);

      const mcStats = runMonteCarloRipple(
        causalGraph,
        extraction.shockNode,
        signedMagnitude,
        0.3,        // stdDev
        1000,       // iterations
        3,          // maxHops
        [0.5, 0.8]  // decayRange
      );

      // Step 3: Find significantly affected sectors
      const affectedSectors = [];
      for (const node of VALID_NODES) {
        if (node === extraction.shockNode) continue;
        const stats = mcStats[node];
        if (stats.probabilityAffected > 0.3) {
          affectedSectors.push({
            sector: node,
            label: NODE_LABELS[node],
            probability: Math.round(stats.probabilityAffected * 100),
            meanImpact: Math.round(stats.meanImpact * 1000) / 1000,
            direction: stats.meanImpact > 0 ? 'positive' : 'negative',
          });
        }
      }

      // Step 4: Check portfolio relevance
      const relevantToUser = affectedSectors.some(s => userRelevantSectors.has(s.sector));
      const highImpactSectors = affectedSectors.filter(s => s.probability > 50);

      // Step 5: Create notification if significant
      if (highImpactSectors.length > 0 && relevantToUser) {
        const topSector = affectedSectors[0];
        const severity = highImpactSectors.length >= 3 ? 'high'
          : highImpactSectors.length >= 1 ? 'medium' : 'low';

        const impactSummary = affectedSectors
          .slice(0, 4)
          .map(s => `${s.label}: ${s.direction === 'positive' ? '📈' : '📉'} ${s.probability}% chance, ${s.meanImpact > 0 ? '+' : ''}${(s.meanImpact * 100).toFixed(1)}%`)
          .join('\n');

        const notif = await createNotification({
          type: 'macro-shock',
          title: `${extraction.direction === 'increase' ? '📈' : '📉'} ${NODE_LABELS[extraction.shockNode]} ${extraction.direction}`,
          message: `${headline}\n\n**Impact on your portfolio:**\n${impactSummary}`,
          severity,
          impactDetails: {
            shockNode: extraction.shockNode,
            shockDirection: extraction.direction,
            magnitude: extraction.magnitude,
            affectedSectors,
            portfolioRelevance: `Affects ${affectedSectors.filter(s => userRelevantSectors.has(s.sector)).length} of your invested sectors`,
          },
          sourceHeadline: headline,
        });

        results.push({ headline, status: 'notified', notificationId: notif.notificationId, severity });
      } else {
        results.push({ headline, status: 'below_threshold', affectedCount: affectedSectors.length, relevantToUser });
      }
    }

    return NextResponse.json({
      success: true,
      processedAt: new Date().toISOString(),
      headlinesProcessed: headlines.length,
      results,
    });

  } catch (error) {
    console.error('Error processing news:', error);
    return NextResponse.json(
      { error: 'Failed to process news', details: error.message },
      { status: 500 }
    );
  }
}

/**
 * Use Gemini to extract the causal shock from a news headline.
 * Returns { shockNode, direction, magnitude } or null.
 */
async function extractShock(headline) {
  try {
    const llm = new ChatGoogleGenerativeAI({
      model: 'gemini-3.6-flash',
      temperature: 0,
      maxOutputTokens: 256,
      apiKey: process.env.GOOGLE_API_KEY,
    });

    const systemPrompt = `You are a financial analyst. Given a news headline, extract the primary causal shock.

Return ONLY a JSON object with these fields:
- shockNode: one of [${VALID_NODES.join(', ')}]
- direction: "increase" or "decrease"
- magnitude: a number from 0.5 to 2.0 indicating severity (0.5 = mild, 1.0 = moderate, 2.0 = severe)

If the headline doesn't clearly map to any node, return {"shockNode": null}.

Examples:
"RBI hikes repo rate by 25 bps" → {"shockNode": "repo_rate", "direction": "increase", "magnitude": 1.0}
"Crude oil drops below $70" → {"shockNode": "crude_oil", "direction": "decrease", "magnitude": 1.2}
"FIIs pull out ₹10,000 crore" → {"shockNode": "fii_flows", "direction": "decrease", "magnitude": 1.5}`;

    const result = await llm.invoke([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: headline },
    ]);

    let text = '';
    if (typeof result?.content === 'string') {
      text = result.content;
    } else if (Array.isArray(result?.content)) {
      text = result.content
        .map(b => (b && typeof b === 'object' ? b.text || b.content || '' : String(b || '')))
        .filter(Boolean)
        .join('\n');
    } else if (result?.content && typeof result.content === 'object') {
      text = result.content.text || result.content.content || JSON.stringify(result.content);
    }

    const jsonMatch = text ? text.match(/\{[\s\S]*?\}/) : null;
    if (!jsonMatch) return null;

    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    console.error('Shock extraction failed for:', headline, error.message);
    return null;
  }
}
