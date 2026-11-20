/**
 * FinPilot AI — Causal Ripple Simulator Tool (PCRE)
 * 
 * Runs a Monte Carlo simulation over an explicit causal graph of Indian
 * macroeconomic factors and market sectors, then returns structured
 * statistics so the LLM explanation layer can produce a plain-language,
 * portfolio-personalized explanation for the user.
 * 
 * Based on the PCRE (Probabilistic Causal Ripple Explainer) research spec.
 * See PCRE_Research_Spec.md for full methodology and rationale.
 * 
 * Locked defaults (from the research spec — do not change):
 *   - 1000 Monte Carlo iterations
 *   - maxHops = 3
 *   - decayRange = [0.5, 0.8]
 *   - affectedThreshold = 0.05
 */

import { createTool } from '../engine/baseTool.js';
import { runMonteCarloRipple } from '../lib/pcre/monteCarloSimulation.js';
import { propagate } from '../lib/pcre/ripplePropagation.js';
import fs from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

// ─── Load the causal graph at module init ───
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const causalGraphPath = path.join(__dirname, '..', 'lib', 'pcre', 'causalGraph.json');
const causalGraph = JSON.parse(fs.readFileSync(causalGraphPath, 'utf8'));

// Valid shock nodes the AI can target
const VALID_SHOCK_NODES = causalGraph.nodes;
const MACRO_NODES = ['repo_rate', 'usd_inr', 'crude_oil', 'fii_flows'];
const SECTOR_NODES = VALID_SHOCK_NODES.filter(n => !MACRO_NODES.includes(n));

// Human-readable labels for better LLM output
const NODE_LABELS = {
  repo_rate: 'RBI Repo Rate',
  usd_inr: 'USD/INR Exchange Rate',
  crude_oil: 'Crude Oil Price',
  fii_flows: 'FII Equity Flows',
  banking: 'Banking Sector (Nifty Bank)',
  nbfc: 'NBFC Sector',
  auto: 'Auto Sector (Nifty Auto)',
  realty: 'Realty Sector (Nifty Realty)',
  it: 'IT Sector (Nifty IT)',
  fmcg: 'FMCG Sector (Nifty FMCG)',
  energy: 'Energy Sector (Nifty Energy)',
  metals: 'Metals Sector (Nifty Metal)',
};

export const causalRippleSimulatorTool = createTool({
  id: 'causal-ripple-simulator',
  name: 'Causal Ripple Simulator',
  description: `Simulates how a macroeconomic or sector-level shock ripples through Indian financial markets using a probabilistic causal graph. Runs 1000 Monte Carlo iterations over a 12-node causal graph (4 macro factors: repo_rate, usd_inr, crude_oil, fii_flows; 8 sectors: banking, nbfc, auto, realty, it, fmcg, energy, metals). Returns per-sector probability of being affected, mean impact, and confidence intervals. Use when the user asks "what happens if oil prices rise?", "how does a rate hike affect my portfolio?", or any question about market shock propagation and causal effects.`,
  category: 'analysis',

  inputSchema: {
    shocks: {
      type: 'array',
      required: false,
      description: 'Optional array of simultaneous shocks: [{ node: string, direction: "increase"|"decrease", magnitude?: number }]. Overrides single shockNode if provided.',
    },
    shockNode: {
      type: 'string',
      required: false,
      enum: VALID_SHOCK_NODES,
      description: 'The node where the shock originates. One of: repo_rate, usd_inr, crude_oil, fii_flows, banking, nbfc, auto, realty, it, fmcg, energy, metals.',
    },
    shockDirection: {
      type: 'string',
      required: false,
      enum: ['increase', 'decrease'],
      description: 'Direction of the shock — "increase" or "decrease".',
    },
    magnitude: {
      type: 'number',
      required: false,
      default: 1.0,
      min: 0.1,
      max: 3.0,
      description: 'Shock magnitude (default 1.0). Higher values represent more severe shocks.',
    },
  },

  execute: (input, log) => {
    const raw = input || {};
    let shockVector = [];

    if (Array.isArray(raw.shocks) && raw.shocks.length > 0) {
      shockVector = raw.shocks.map(s => {
        const node = s.node || 'crude_oil';
        const direction = String(s.direction || (s.magnitude !== undefined && s.magnitude < 0 ? 'decrease' : 'increase')).toLowerCase();
        const mag = Math.abs(Number(s.magnitude) !== undefined && !isNaN(Number(s.magnitude)) ? Number(s.magnitude) : 1.0);
        const signed = direction === 'decrease' ? -mag : mag;
        return {
          node,
          direction,
          magnitude: mag,
          signedMagnitude: signed,
          label: NODE_LABELS[node] || node,
        };
      });
    } else {
      const shockNode = raw.shockNode || 'crude_oil';
      const shockDirection = String(raw.shockDirection || 'increase').toLowerCase();
      const magnitudeNum = Number(raw.magnitude) || 1.0;
      const signedMagnitude = shockDirection === 'decrease' ? -Math.abs(magnitudeNum) : Math.abs(magnitudeNum);
      shockVector = [{
        node: shockNode,
        direction: shockDirection,
        magnitude: magnitudeNum,
        signedMagnitude,
        label: NODE_LABELS[shockNode] || shockNode,
      }];
    }

    const shockNodeNames = shockVector.map(s => s.node);
    const isMultiShock = shockVector.length > 1;

    log.info(`Running PCRE simulation: ${shockVector.map(s => `${s.node} ${s.direction} (mag=${s.magnitude})`).join(', ')}`);

    // Prepare shock definitions for Monte Carlo
    const shockDefs = shockVector.map(s => ({
      node: s.node,
      magnitude: s.signedMagnitude,
      stdDev: 0.3, // Locked from spec
    }));

    // ─── Monte Carlo simulation (Condition B from the spec) ───
    const mcStats = runMonteCarloRipple(
      causalGraph,
      shockDefs,
      undefined,
      0.3,
      1000,  // iterations — locked
      3,     // maxHops — locked
      [0.5, 0.8] // decayRange — locked
    );

    // ─── Deterministic propagation (Condition A — for reference) ───
    const detShocks = shockVector.map(s => ({
      node: s.node,
      magnitude: s.signedMagnitude,
    }));
    const deterministicImpact = propagate(
      causalGraph,
      detShocks,
      undefined,
      3,    // maxHops
      0.65, // mean decay
      false // no fire probability for deterministic
    );

    // ─── Build the affected sectors report ───
    // Filter out the shocked nodes themselves
    const affectedSectors = [];
    for (const node of causalGraph.nodes) {
      if (shockNodeNames.includes(node)) continue;

      const stats = mcStats[node];
      if (stats && stats.probabilityAffected > 0.05) { // Only include meaningfully affected nodes
        affectedSectors.push({
          sector: node,
          label: NODE_LABELS[node] || node,
          isMacro: MACRO_NODES.includes(node),
          probabilityAffected: Math.round(stats.probabilityAffected * 1000) / 10, // e.g., 85.3%
          meanImpact: Math.round(stats.meanImpact * 1000) / 1000,
          p5: Math.round(stats.p5 * 1000) / 1000,
          p95: Math.round(stats.p95 * 1000) / 1000,
          deterministicImpact: Math.round((deterministicImpact[node] || 0) * 1000) / 1000,
          direction: stats.meanImpact > 0 ? 'positive' : stats.meanImpact < 0 ? 'negative' : 'neutral',
        });
      }
    }

    // Sort by probability of being affected (descending)
    affectedSectors.sort((a, b) => b.probabilityAffected - a.probabilityAffected);

    log.info(`Simulation complete. ${affectedSectors.length} sectors affected.`);

    const primaryShock = shockVector[0];
    const shockSummaryDesc = isMultiShock
      ? `Simultaneous macro shocks in [${shockVector.map(s => `${s.label} (${s.direction} ${s.magnitude})`).join(', ')}]`
      : `A ${primaryShock.direction} in ${primaryShock.label} (magnitude ${primaryShock.magnitude})`;

    return {
      shock: isMultiShock ? {
        shocks: shockVector.map(s => ({
          node: s.node,
          label: s.label,
          direction: s.direction,
          magnitude: s.magnitude,
        })),
        isMultiShock: true,
      } : {
        node: primaryShock.node,
        label: primaryShock.label,
        direction: primaryShock.direction,
        magnitude: primaryShock.magnitude,
      },
      simulation: {
        method: 'Monte Carlo',
        iterations: 1000,
        maxHops: 3,
        decayRange: [0.5, 0.8],
        graphNodes: causalGraph.nodes.length,
        graphEdges: causalGraph.edges.length,
      },
      affectedSectors,
      summary: `${shockSummaryDesc} propagates to ${affectedSectors.length} sectors across up to 3 hops. ${affectedSectors.filter(s => s.probabilityAffected >= 50).length} sectors have >50% probability of meaningful impact.`,
      disclaimer: 'This is a proof-of-concept simulation with hand-assigned causal weights based on domain knowledge and NSE sectoral-linkage literature. It is not a financial prediction. Edge weights are not learned from historical data.',
    };
  },
});
