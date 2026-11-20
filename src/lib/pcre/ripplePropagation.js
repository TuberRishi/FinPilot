/**
 * Deterministic / Probabilistic Ripple Propagation (BFS + Exponential Decay + Bounded Clipping)
 * Supports single shock node or multi-shock vectors.
 */
export function propagate(graph, shockInput, magnitude = 1.0, maxHops = 3, decayFactor = 0.7, useFireProbability = false, bounds = [-3.0, 3.0]) {
    let shocks = [];
    if (Array.isArray(shockInput)) {
        shocks = shockInput.map(s => ({
            node: s.node,
            magnitude: s.magnitude !== undefined ? Number(s.magnitude) : (magnitude !== undefined ? Number(magnitude) : 1.0)
        }));
    } else if (shockInput && typeof shockInput === 'object' && Array.isArray(shockInput.shocks)) {
        shocks = shockInput.shocks.map(s => ({
            node: s.node,
            magnitude: s.magnitude !== undefined ? Number(s.magnitude) : 1.0
        }));
    } else if (typeof shockInput === 'string') {
        shocks = [{ node: shockInput, magnitude: Number(magnitude) || 1.0 }];
    }

    let impact = {};
    let frontier = [];
    let visited = new Set();

    for (let shock of shocks) {
        impact[shock.node] = (impact[shock.node] || 0) + shock.magnitude;
        frontier.push([shock.node, shock.magnitude]);
        visited.add(shock.node);
    }

    for (let hop = 0; hop < maxHops; hop++) {
        let nextFrontier = [];
        for (let [node, signal] of frontier) {
            let outgoingEdges = graph.edges.filter(e => e.from === node);

            for (let edge of outgoingEdges) {
                if (useFireProbability) {
                    if (Math.random() > edge.fireProbability) {
                        continue;
                    }
                }

                let transmitted = signal * edge.weight * Math.pow(decayFactor, hop);

                if (Math.abs(transmitted) < 0.001) {
                    continue;
                }

                impact[edge.to] = (impact[edge.to] || 0) + transmitted;

                if (!visited.has(edge.to)) {
                    nextFrontier.push([edge.to, transmitted]);
                    visited.add(edge.to);
                }
            }
        }
        frontier = nextFrontier;
    }

    // Apply bounded clipping if specified
    if (Array.isArray(bounds) && bounds.length === 2) {
        const [minBound, maxBound] = bounds;
        for (let k in impact) {
            if (typeof impact[k] === 'number') {
                impact[k] = Math.max(minBound, Math.min(maxBound, impact[k]));
            }
        }
    }

    return impact;
}

