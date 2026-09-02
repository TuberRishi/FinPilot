import fs from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import { runMonteCarloRipple } from './monteCarloSimulation.js';
import { propagate } from './ripplePropagation.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const graph = JSON.parse(fs.readFileSync(path.join(__dirname, 'causalGraph.json'), 'utf8'));

// Study 1: Backtests (Historical)
// 1. repo_rate increase (+1.0)
// 2. fii_flows decrease (-1.0)
// 3. crude_oil decrease (-1.0)

const backtests = [
    { event: "Repo Rate Hike", node: "repo_rate", magnitude: 1.0, stdDev: 0.3 },
    { event: "FII Equity Outflow", node: "fii_flows", magnitude: -1.0, stdDev: 0.3 },
    { event: "Crude Oil Collapse", node: "crude_oil", magnitude: -1.0, stdDev: 0.3 }
];

console.log("=== STUDY 1: BACKTEST RESULTS ===");
for (let bt of backtests) {
    let result = runMonteCarloRipple(graph, bt.node, bt.magnitude, bt.stdDev, 1000);
    console.log(`\nEvent: ${bt.event} (Shock: ${bt.node} = ${bt.magnitude})`);

    // Flag sectors with probabilityAffected >= 0.5
    let flaggedSectors = [];
    for (let node of graph.nodes) {
        if (!['repo_rate', 'usd_inr', 'crude_oil', 'fii_flows'].includes(node)) {
            if (result[node].probabilityAffected >= 0.5) {
                flaggedSectors.push(`${node} (Mean Impact: ${result[node].meanImpact.toFixed(3)})`);
            }
        }
    }
    console.log(`Flagged Sectors (p >= 0.5): ${flaggedSectors.join(', ')}`);
}

// Study 2: Human Eval Scenarios (Deterministic vs Monte Carlo)
// 1. repo_rate increase (+1.0)
// 2. crude_oil increase (+1.2)
// 3. fii_flows decrease (-1.0)
// 4. usd_inr increase (+1.0)
// 5. banking decrease (-1.0)

const scenarios = [
    { name: "Scenario 1 (Interest Rate Hike)", node: "repo_rate", magnitude: 1.0, stdDev: 0.3 },
    { name: "Scenario 2 (Oil Price Spike)", node: "crude_oil", magnitude: 1.2, stdDev: 0.3 },
    { name: "Scenario 3 (Foreign Outflow)", node: "fii_flows", magnitude: -1.0, stdDev: 0.3 },
    { name: "Scenario 4 (Rupee Depreciation)", node: "usd_inr", magnitude: 1.0, stdDev: 0.3 },
    { name: "Scenario 5 (Banking Sector Shock)", node: "banking", magnitude: -1.0, stdDev: 0.3 }
];

console.log("\n\n=== STUDY 2: HUMAN EVALUATION SCENARIOS ===");
for (let sc of scenarios) {
    console.log(`\n--- ${sc.name} ---`);
    console.log(`Shock Node: ${sc.node}, Magnitude: ${sc.magnitude}`);

    // Condition A: Deterministic
    let detImpact = propagate(graph, sc.node, sc.magnitude, 3, 0.65, false); // mean decay ~0.65
    console.log("\n[Condition A] Deterministic Propagation (Mean Decay 0.65):");
    for (let node of graph.nodes) {
        if (!['repo_rate', 'usd_inr', 'crude_oil', 'fii_flows'].includes(node) && node !== sc.node) {
            if (Math.abs(detImpact[node] || 0) >= 0.05) {
                console.log(`  - ${node}: ${detImpact[node].toFixed(3)}`);
            }
        }
    }

    // Condition B: Monte Carlo
    let mcResult = runMonteCarloRipple(graph, sc.node, sc.magnitude, sc.stdDev, 1000);
    console.log("\n[Condition B] Monte Carlo Simulation (1000 runs):");
    let mcList = [];
    for (let node of graph.nodes) {
        if (!['repo_rate', 'usd_inr', 'crude_oil', 'fii_flows'].includes(node) && node !== sc.node) {
            if (mcResult[node].probabilityAffected > 0.05) {
                mcList.push(mcResult[node]);
                mcResult[node].name = node;
            }
        }
    }
    mcList.sort((a, b) => b.probabilityAffected - a.probabilityAffected);

    for (let item of mcList) {
        console.log(`  - ${item.name}: ${(item.probabilityAffected * 100).toFixed(1)}% prob, mean impact ${item.meanImpact.toFixed(3)}, range [${item.p5.toFixed(3)}, ${item.p95.toFixed(3)}]`);
    }
}
