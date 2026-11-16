'use client';

import { useState } from 'react';

// Fixed coordinates on an 880 x 520 SVG coordinate space
const NODE_COORDINATES = {
  // Layer 1: Macro Roots
  repo_rate: { x: 80, y: 75, label: 'RBI Repo Rate', type: 'macro', icon: 'account_balance' },
  crude_oil: { x: 80, y: 195, label: 'Crude Oil', type: 'macro', icon: 'oil_barrel' },
  usd_inr: { x: 80, y: 315, label: 'USD/INR Forex', type: 'macro', icon: 'currency_exchange' },
  fii_flows: { x: 80, y: 435, label: 'FII Equity Flows', type: 'macro', icon: 'trending_up' },

  // Layer 2: Core Sectors
  banking: { x: 300, y: 80, label: 'Nifty Bank', type: 'sector', icon: 'domain' },
  auto: { x: 300, y: 190, label: 'Nifty Auto', type: 'sector', icon: 'directions_car' },
  energy: { x: 300, y: 290, label: 'Nifty Energy', type: 'sector', icon: 'bolt' },
  it: { x: 300, y: 390, label: 'Nifty IT', type: 'sector', icon: 'laptop_mac' },
  fmcg: { x: 300, y: 470, label: 'Nifty FMCG', type: 'sector', icon: 'shopping_cart' },

  // Layer 3: Downstream Sectors
  nbfc: { x: 520, y: 90, label: 'NBFC Credit', type: 'sector', icon: 'payments' },
  realty: { x: 520, y: 220, label: 'Nifty Realty', type: 'sector', icon: 'apartment' },
  metals: { x: 520, y: 370, label: 'Nifty Metals', type: 'sector', icon: 'hardware' },
};

// Graph Edges from causalGraph.json
const GRAPH_EDGES = [
  { from: 'repo_rate', to: 'banking', weight: 0.8 },
  { from: 'repo_rate', to: 'realty', weight: -0.8 },
  { from: 'repo_rate', to: 'auto', weight: -0.6 },
  { from: 'repo_rate', to: 'nbfc', weight: -0.7 },
  { from: 'crude_oil', to: 'energy', weight: 0.7 },
  { from: 'crude_oil', to: 'fmcg', weight: -0.6 },
  { from: 'crude_oil', to: 'auto', weight: -0.5 },
  { from: 'crude_oil', to: 'metals', weight: 0.4 },
  { from: 'usd_inr', to: 'it', weight: 0.8 },
  { from: 'usd_inr', to: 'energy', weight: -0.4 },
  { from: 'usd_inr', to: 'fii_flows', weight: -0.5 },
  { from: 'fii_flows', to: 'banking', weight: 0.7 },
  { from: 'fii_flows', to: 'it', weight: 0.5 },
  { from: 'banking', to: 'nbfc', weight: 0.8 },
  { from: 'banking', to: 'realty', weight: 0.6 },
  { from: 'auto', to: 'metals', weight: 0.6 },
  { from: 'realty', to: 'metals', weight: 0.5 },
];

/**
 * CausalRippleMap — Interactive SVG Directed Acyclic Graph (DAG)
 * Displays 1,000-run Monte Carlo shockwave propagation across Indian macro & market sectors.
 */
export default function CausalRippleMap({ artifact }) {
  const [selectedNode, setSelectedNode] = useState(null);

  const shock = artifact?.shock || { node: 'crude_oil', label: 'Crude Oil', direction: 'increase', magnitude: 1.0 };
  const affectedSectors = artifact?.affectedSectors || [];
  const userHoldings = artifact?.userHoldings || [];

  // Map sector data for easy lookup
  const sectorMap = new Map();
  for (const s of affectedSectors) {
    sectorMap.set(s.sector, s);
  }

  const activeShockNode = shock.node || 'crude_oil';

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* ─── Control & Context Header ─── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8,
          padding: '10px 14px',
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              padding: '3px 8px',
              borderRadius: 6,
              background: 'rgba(245, 158, 11, 0.15)',
              border: '1px solid rgba(245, 158, 11, 0.4)',
              color: '#fbbf24',
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            SHOCK ORIGIN
          </span>
          <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-primary)' }}>
            {shock.label || activeShockNode} ({shock.direction === 'decrease' ? '▼ Drop' : '▲ Spike'})
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 11, color: 'var(--text-tertiary)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 8, height: 8, borderRadius: 9999, background: '#10b981' }} />
            Positive Gain
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 8, height: 8, borderRadius: 9999, background: '#ef4444' }} />
            Negative Downside
          </span>
          <span style={{ fontFamily: 'var(--font-mono)' }}>1,000 Monte Carlo Runs</span>
        </div>
      </div>

      {/* ─── Interactive SVG Canvas ─── */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '880 / 520',
          maxHeight: 520,
          background: 'radial-gradient(ellipse at 50% 50%, #151522 0%, #0c0c13 100%)',
          border: '1px solid var(--border-strong, rgba(99, 102, 241, 0.25))',
          borderRadius: 12,
          overflow: 'hidden',
          boxShadow: 'inset 0 0 30px rgba(0, 0, 0, 0.8)',
        }}
      >
        <svg
          viewBox="0 0 880 520"
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          <defs>
            {/* Arrow marker for positive impact */}
            <marker id="arrow-emerald" viewBox="0 0 10 10" refX="24" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 9 5 L 0 9 z" fill="#10b981" />
            </marker>
            {/* Arrow marker for negative impact */}
            <marker id="arrow-crimson" viewBox="0 0 10 10" refX="24" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 9 5 L 0 9 z" fill="#ef4444" />
            </marker>
            {/* Arrow marker for neutral / standard */}
            <marker id="arrow-neutral" viewBox="0 0 10 10" refX="24" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 9 5 L 0 9 z" fill="#64748b" />
            </marker>
          </defs>

          {/* ── Layer 1, 2, 3, 4 Column Labels ── */}
          <text x="80" y="30" textAnchor="middle" fill="#64748b" fontSize="10" fontWeight="700" letterSpacing="0.1em" fontFamily="var(--font-mono)">
            MACRO FACTORS
          </text>
          <text x="300" y="30" textAnchor="middle" fill="#64748b" fontSize="10" fontWeight="700" letterSpacing="0.1em" fontFamily="var(--font-mono)">
            CORE SECTORS
          </text>
          <text x="520" y="30" textAnchor="middle" fill="#64748b" fontSize="10" fontWeight="700" letterSpacing="0.1em" fontFamily="var(--font-mono)">
            DOWNSTREAM
          </text>
          <text x="775" y="30" textAnchor="middle" fill="#38bdf8" fontSize="10" fontWeight="700" letterSpacing="0.1em" fontFamily="var(--font-mono)">
            USER HOLDINGS
          </text>

          {/* ── Directed Edges ── */}
          {GRAPH_EDGES.map((edge, i) => {
            const src = NODE_COORDINATES[edge.from];
            const dst = NODE_COORDINATES[edge.to];
            if (!src || !dst) return null;

            const isShockEdge = edge.from === activeShockNode;
            const targetSector = sectorMap.get(edge.to);
            const isNegative = targetSector?.direction === 'negative' || edge.weight < 0;

            const strokeColor = isShockEdge
              ? isNegative ? '#ef4444' : '#10b981'
              : 'rgba(100, 116, 139, 0.25)';

            const marker = isShockEdge
              ? isNegative ? 'url(#arrow-crimson)' : 'url(#arrow-emerald)'
              : 'url(#arrow-neutral)';

            // Cubic bezier curve path
            const dx = dst.x - src.x;
            const pathData = `M ${src.x} ${src.y} C ${src.x + dx * 0.45} ${src.y}, ${src.x + dx * 0.55} ${dst.y}, ${dst.x} ${dst.y}`;

            return (
              <g key={`edge-${i}`}>
                <path
                  d={pathData}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={isShockEdge ? 2.5 : 1.2}
                  strokeDasharray={isShockEdge ? '6, 4' : 'none'}
                  markerEnd={marker}
                  style={isShockEdge ? { animation: 'dashAnimation 1.5s linear infinite' } : {}}
                />
              </g>
            );
          })}

          {/* ── Directed Edges to User Holdings ── */}
          {userHoldings.map((h, i) => {
            const parentKey = h.sector;
            const parentNode = NODE_COORDINATES[parentKey] || NODE_COORDINATES.banking;
            const hx = 760;
            const hy = 75 + i * 85;
            const isNegative = h.impactPct < 0;
            const strokeColor = isNegative ? 'rgba(239, 68, 68, 0.75)' : 'rgba(16, 185, 129, 0.75)';
            const marker = isNegative ? 'url(#arrow-crimson)' : 'url(#arrow-emerald)';
            const dx = hx - parentNode.x;
            const pathData = `M ${parentNode.x} ${parentNode.y} C ${parentNode.x + dx * 0.45} ${parentNode.y}, ${parentNode.x + dx * 0.55} ${hy}, ${hx} ${hy}`;

            return (
              <path
                key={`h-edge-${i}`}
                d={pathData}
                fill="none"
                stroke={strokeColor}
                strokeWidth="1.8"
                strokeDasharray="5, 3"
                markerEnd={marker}
                style={{ animation: 'dashAnimation 1.5s linear infinite' }}
              />
            );
          })}

          {/* ── Nodes ── */}
          {Object.entries(NODE_COORDINATES).map(([nodeKey, node]) => {
            const isShock = nodeKey === activeShockNode;
            const sectorData = sectorMap.get(nodeKey);
            const isPositive = sectorData?.direction === 'positive';
            const isNegative = sectorData?.direction === 'negative';

            const nodeBg = isShock
              ? '#f59e0b'
              : isPositive
              ? '#10b981'
              : isNegative
              ? '#ef4444'
              : '#1e293b';

            const strokeGlow = isShock
              ? 'rgba(245, 158, 11, 0.4)'
              : isPositive
              ? 'rgba(16, 185, 129, 0.4)'
              : isNegative
              ? 'rgba(239, 68, 68, 0.4)'
              : 'rgba(255, 255, 255, 0.08)';

            return (
              <g
                key={nodeKey}
                onClick={() => setSelectedNode({ key: nodeKey, ...node, data: sectorData })}
                style={{ cursor: 'pointer' }}
              >
                {/* Outer Glow Halo */}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="24"
                  fill="none"
                  stroke={strokeGlow}
                  strokeWidth="6"
                  opacity={isShock || sectorData ? 1 : 0.2}
                />

                {/* Inner Body Circle */}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="18"
                  fill="#0f172a"
                  stroke={nodeBg}
                  strokeWidth="2.5"
                />

                {/* Shock Pulse Ring */}
                {isShock && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="28"
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="1.5"
                    opacity="0.8"
                    style={{ animation: 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite' }}
                  />
                )}

                {/* Center Indicator */}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="4"
                  fill={nodeBg}
                />

                {/* Node Label Below */}
                <text
                  x={node.x}
                  y={node.y + 32}
                  textAnchor="middle"
                  fill="#f1f5f9"
                  fontSize="11"
                  fontWeight="600"
                >
                  {node.label}
                </text>

                {/* Impact Delta Pill (if affected) */}
                {sectorData && (
                  <text
                    x={node.x}
                    y={node.y - 28}
                    textAnchor="middle"
                    fill={isPositive ? '#34d399' : '#f87171'}
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="var(--font-mono)"
                  >
                    {isPositive ? '+' : ''}{sectorData.meanImpact}% ({sectorData.probabilityAffected}%)
                  </text>
                )}
              </g>
            );
          })}

          {/* ── User Holdings Leaf Nodes ── */}
          {userHoldings.map((h, i) => {
            const hx = 760;
            const hy = 75 + i * 85;
            const isPositive = h.impactPct >= 0;
            const badgeColor = isPositive ? '#34d399' : '#f87171';
            const borderColor = isPositive ? 'rgba(16, 185, 129, 0.45)' : 'rgba(239, 68, 68, 0.45)';
            const isSelected = selectedNode?.isHolding && selectedNode?.name === h.name;

            return (
              <g
                key={`h-node-${i}`}
                onClick={() => setSelectedNode({ isHolding: true, ...h })}
                style={{ cursor: 'pointer' }}
              >
                {/* Node Container Pill */}
                <rect
                  x={hx - 12}
                  y={hy - 18}
                  width="118"
                  height="36"
                  rx="8"
                  fill={isSelected ? '#1e293b' : '#0f172a'}
                  stroke={isSelected ? '#38bdf8' : borderColor}
                  strokeWidth={isSelected ? 2 : 1.2}
                />
                {/* Status Dot */}
                <circle
                  cx={hx - 2}
                  cy={hy}
                  r="4"
                  fill={badgeColor}
                />
                {/* Holding Name */}
                <text
                  x={hx + 8}
                  y={hy - 3}
                  fill="#f1f5f9"
                  fontSize="10"
                  fontWeight="600"
                >
                  {h.name.length > 13 ? h.name.slice(0, 11) + '..' : h.name}
                </text>
                {/* Holding Value & Delta */}
                <text
                  x={hx + 8}
                  y={hy + 10}
                  fill="#94a3b8"
                  fontSize="9"
                  fontFamily="var(--font-mono)"
                >
                  ₹{Math.round(h.currentValue / 1000)}k ({isPositive ? '+' : ''}{h.impactPct}%)
                </text>
              </g>
            );
          })}
        </svg>

        {/* Global Keyframes for SVG Edge Animations */}
        <style jsx>{`
          @keyframes dashAnimation {
            to {
              stroke-dashoffset: -20;
            }
          }
          @keyframes ping {
            75%, 100% {
              transform: scale(1.3);
              opacity: 0;
            }
          }
        `}</style>
      </div>

      {/* ─── Selected Node Inspection Drawer ─── */}
      {selectedNode && (
        <div
          style={{
            padding: 12,
            background: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
              <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--text-primary)' }}>
                {selectedNode.isHolding ? `Personal Asset: ${selectedNode.name}` : selectedNode.label}
              </span>
              <span style={{ fontSize: 10, color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>
                ({selectedNode.isHolding ? `Linked to ${selectedNode.sector}` : selectedNode.key})
              </span>
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
              {selectedNode.isHolding ? (
                <>
                  Portfolio Holding Value: <strong>₹{Number(selectedNode.currentValue || 0).toLocaleString('en-IN')}</strong> |{' '}
                  Shock Impact: <strong style={{ color: selectedNode.impactPct >= 0 ? '#34d399' : '#f87171' }}>{selectedNode.impactPct >= 0 ? '+' : ''}{selectedNode.impactPct}% (₹{selectedNode.valueDelta >= 0 ? '+' : ''}{Number(selectedNode.valueDelta || 0).toLocaleString('en-IN')})</strong> |{' '}
                  Elasticity Sensitivity: <strong>{selectedNode.probability}%</strong>
                </>
              ) : selectedNode.data ? (
                <>
                  Mean Impact: <strong style={{ color: selectedNode.data.direction === 'positive' ? '#34d399' : '#f87171' }}>{selectedNode.data.meanImpact}%</strong> |{' '}
                  Probability Affected: <strong>{selectedNode.data.probabilityAffected}%</strong> |{' '}
                  90% CI: [{selectedNode.data.p5}%, {selectedNode.data.p95}%]
                </>
              ) : selectedNode.key === activeShockNode ? (
                `Active shock origin node with magnitude ${shock.magnitude || 1.0}`
              ) : (
                'Non-sensitive to this specific shock pathway (below 5% propagation threshold).'
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSelectedNode(null)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-tertiary)',
              cursor: 'pointer',
              padding: 4,
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>close</span>
          </button>
        </div>
      )}
    </div>
  );
}
