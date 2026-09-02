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

export function runMonteCarloRipple(graph, shockNode, meanMagnitude, stdDev, iterations = 1000, maxHops = 3, decayRange = [0.5, 0.8]) {
    let samples = {}; // nodeId -> array of impact values

    graph.nodes.forEach(node => {
        samples[node] = [];
    });

    for (let i = 0; i < iterations; i++) {
        let magnitude = sampleNormal(meanMagnitude, stdDev);
        let decayFactor = sampleUniform(decayRange[0], decayRange[1]);

        let impact = propagate(graph, shockNode, magnitude, maxHops, decayFactor, true);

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

