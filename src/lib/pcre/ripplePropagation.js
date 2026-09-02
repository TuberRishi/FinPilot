/**
 * Deterministic Ripple Propagation (BFS + Decay)
 */
export function propagate(graph, shockNode, magnitude, maxHops = 3, decayFactor = 0.7, useFireProbability = false) {
    let impact = { [shockNode]: magnitude };
    let frontier = [[shockNode, magnitude]];
    let visited = new Set([shockNode]);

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
    return impact;
}

