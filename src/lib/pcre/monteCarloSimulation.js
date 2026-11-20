import { propagate } from "./ripplePropagation.js";

function sampleNormal(mean, stdDev) {
    let u = 1 - Math.random();
    let v = Math.random();
    let z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    return z * stdDev + mean;
}

function sampleUniform(min, max) {
    return Math.random() * (max - min) + min;
}

export function runMonteCarloRipple(graph, shockInput, meanMagnitude, stdDev, iterations = 1000, maxHops = 3, decayRange = [0.5, 0.8]) {
    let shockDefs = [];
    if (Array.isArray(shockInput)) {
        shockDefs = shockInput.map(s => ({
            node: s.node,
            meanMagnitude: s.magnitude !== undefined ? Number(s.magnitude) : (meanMagnitude !== undefined ? Number(meanMagnitude) : 1.0),
            stdDev: s.stdDev !== undefined ? Number(s.stdDev) : (stdDev !== undefined ? Number(stdDev) : 0.3)
        }));
    } else if (shockInput && typeof shockInput === 'object' && Array.isArray(shockInput.shocks)) {
        shockDefs = shockInput.shocks.map(s => ({
            node: s.node,
            meanMagnitude: s.magnitude !== undefined ? Number(s.magnitude) : (meanMagnitude !== undefined ? Number(meanMagnitude) : 1.0),
            stdDev: s.stdDev !== undefined ? Number(s.stdDev) : (stdDev !== undefined ? Number(stdDev) : 0.3)
        }));
    } else {
        shockDefs = [{
            node: shockInput,
            meanMagnitude: Number(meanMagnitude) || 0,
            stdDev: stdDev !== undefined ? Number(stdDev) : 0.3
        }];
    }

    let samples = {}; // nodeId -> array of impact values

    graph.nodes.forEach(node => {
        samples[node] = [];
    });

    for (let i = 0; i < iterations; i++) {
        let currentShocks = shockDefs.map(s => ({
            node: s.node,
            magnitude: sampleNormal(s.meanMagnitude, s.stdDev)
        }));
        let decayFactor = sampleUniform(decayRange[0], decayRange[1]);

        let impact = propagate(graph, currentShocks, undefined, maxHops, decayFactor, true);

        graph.nodes.forEach(node => {
            samples[node].push(impact[node] || 0);
        });
    }

    let nodeStats = {};

    // Calculate stats
    for (let node of graph.nodes) {
        let nodeSamples = samples[node].sort((a, b) => a - b); // Sort for percentiles

        let meanImpact = nodeSamples.reduce((sum, val) => sum + val, 0) / iterations;
        let p5 = nodeSamples[Math.floor(iterations * 0.05)];
        let p95 = nodeSamples[Math.floor(iterations * 0.95)];

        let affectedCount = nodeSamples.filter(val => Math.abs(val) >= 0.05).length;
        let probabilityAffected = affectedCount / iterations;

        nodeStats[node] = {
            meanImpact,
            p5,
            p95,
            probabilityAffected
        };
    }

    return nodeStats;
}

