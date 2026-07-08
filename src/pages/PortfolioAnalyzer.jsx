import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { analyzePortfolio, formatINR, formatINRFull } from '../data/calculators';
import { samplePortfolio, sectorColors } from '../data/samplePortfolio';
import { AlertTriangle, CheckCircle2, TrendingUp, TrendingDown, PlusCircle, Trash2, HelpCircle, ArrowRight } from 'lucide-react';

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const d = payload[0];
    return (
      <div className="custom-tooltip">
        <div className="label">{d.name}</div>
        <div className="value">{formatINR(d.value)} ({d.payload.percentage}%)</div>
      </div>
    );
  }
  return null;
};

export default function PortfolioAnalyzer() {
  const [holdings, setHoldings] = useState(samplePortfolio);
  const [showAdd, setShowAdd] = useState(false);
  const [newHolding, setNewHolding] = useState({ name: '', sector: 'IT', type: 'Equity', value: '' });

  const analysis = useMemo(() => analyzePortfolio(holdings), [holdings]);

  const removeHolding = (id) => {
    setHoldings(h => h.filter(x => x.id !== id));
  };

  const addHolding = () => {
    if (!newHolding.name || !newHolding.value) return;
    setHoldings(h => [...h, {
      id: Date.now(),
      name: newHolding.name,
      sector: newHolding.sector,
      type: newHolding.type,
      value: Number(newHolding.value),
      quantity: 0,
      buyPrice: 0,
      currentPrice: 0,
    }]);
    setNewHolding({ name: '', sector: 'IT', type: 'Equity', value: '' });
    setShowAdd(false);
  };

  const scoreColor = analysis.diversificationScore >= 70 ? 'var(--success)' : analysis.diversificationScore >= 45 ? 'var(--warning)' : 'var(--danger)';
  const scoreLabel = analysis.diversificationScore >= 70 ? 'Well Diversified' : analysis.diversificationScore >= 45 ? 'Moderate' : 'Concentrated';

  return (
    <div>
      <div className="page-header">
        <h1>Portfolio Intelligence</h1>
        <p>Understand your portfolio quality. Every recommendation is explainable — click "Why?" to see the reasoning.</p>
      </div>

      {/* Score & Pie */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
        {/* Diversification Score */}
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Diversification Score</div>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: '3.5rem', fontWeight: 800, color: scoreColor }}>{analysis.diversificationScore}</div>
          <div style={{ fontSize: '0.9rem', color: scoreColor, fontWeight: 600 }}>{scoreLabel}</div>
          <div style={{ marginTop: '12px', fontSize: '0.82rem', color: 'var(--text-tertiary)' }}>
            Total Value: <strong style={{ color: 'var(--text)' }}>{formatINR(analysis.totalValue)}</strong>
          </div>
        </div>

        {/* Sector Pie */}
        <div className="card">
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Sector Allocation</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <ResponsiveContainer width="55%" height={200}>
              <PieChart>
                <Pie
                  data={analysis.sectorAllocation}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                  nameKey="sector"
                  stroke="none"
                >
                  {analysis.sectorAllocation.map((entry, i) => (
                    <Cell key={i} fill={sectorColors[entry.sector] || `hsl(${i * 45}, 60%, 50%)`} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.78rem' }}>
              {analysis.sectorAllocation.map((s, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: sectorColors[s.sector] || `hsl(${i * 45}, 60%, 50%)`, flexShrink: 0 }} />
                  <span style={{ color: 'var(--text-secondary)' }}>{s.sector} ({s.percentage}%)</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Risks & Suggestions */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
        {/* Risks */}
        <div className="card">
          <h3 className="heading-sm" style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle size={18} color="var(--warning)" /> Concentration Risks
          </h3>
          {analysis.risks.length === 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)' }}>
              <CheckCircle2 size={16} /> No major concentration risks found
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {analysis.risks.map((risk, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', padding: '8px 12px', background: 'hsla(40, 95%, 55%, 0.08)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <AlertTriangle size={14} color="var(--warning)" style={{ flexShrink: 0, marginTop: 2 }} /> {risk}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Suggestions */}
        <div className="card">
          <h3 className="heading-sm" style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={18} color="var(--accent)" /> Suggestions
          </h3>
          {analysis.suggestions.length === 0 ? (
            <div style={{ color: 'var(--success)', fontSize: '0.9rem' }}>Your portfolio looks well-balanced! 🎉</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {analysis.suggestions.map((sug, i) => (
                <div key={i} style={{ padding: '10px 12px', background: 'hsla(170, 75%, 45%, 0.08)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                    <TrendingUp size={14} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span style={{ flex: 1 }}>{sug}</span>
                  </div>
                  <details style={{ marginTop: 6, marginLeft: 22 }}>
                    <summary style={{ cursor: 'pointer', fontSize: '0.78rem', color: 'var(--primary-light)', display: 'flex', alignItems: 'center', gap: 4 }}><HelpCircle size={12} /> Why?</summary>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)', marginTop: 4, lineHeight: 1.6 }}>
                      • Diversification reduces overall portfolio risk<br/>
                      • Balanced allocation improves risk-adjusted returns<br/>
                      • Reduces exposure to sector-specific downturns
                    </div>
                  </details>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Holdings table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', borderBottom: '1px solid var(--border)' }}>
          <h3 className="heading-sm">Holdings</h3>
          <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(!showAdd)}>
            <PlusCircle size={16} /> Add Holding
          </button>
        </div>

        {showAdd && (
          <div style={{ display: 'flex', gap: '12px', padding: '16px 24px', borderBottom: '1px solid var(--border)', background: 'var(--surface-2)', flexWrap: 'wrap' }}>
            <input
              className="input"
              placeholder="Name"
              value={newHolding.name}
              onChange={(e) => setNewHolding(h => ({ ...h, name: e.target.value }))}
              style={{ flex: '2 1 150px' }}
            />
            <select
              className="input"
              value={newHolding.sector}
              onChange={(e) => setNewHolding(h => ({ ...h, sector: e.target.value }))}
              style={{ flex: '1 1 100px' }}
            >
              {Object.keys(sectorColors).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select
              className="input"
              value={newHolding.type}
              onChange={(e) => setNewHolding(h => ({ ...h, type: e.target.value }))}
              style={{ flex: '1 1 100px' }}
            >
              <option>Equity</option>
              <option>Mutual Fund</option>
              <option>Gold</option>
              <option>Debt</option>
            </select>
            <input
              className="input"
              type="number"
              placeholder="Value (₹)"
              value={newHolding.value}
              onChange={(e) => setNewHolding(h => ({ ...h, value: e.target.value }))}
              style={{ flex: '1 1 120px' }}
            />
            <button className="btn btn-primary btn-sm" onClick={addHolding}>Add</button>
          </div>
        )}

        <table className="portfolio-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Sector</th>
              <th style={{ textAlign: 'right' }}>Value</th>
              <th style={{ textAlign: 'right' }}>Allocation</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {holdings.map(h => (
              <tr key={h.id}>
                <td style={{ fontWeight: 600 }}>{h.name}</td>
                <td><span className="tag">{h.type}</span></td>
                <td>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: sectorColors[h.sector] || 'var(--text-tertiary)' }}></span>
                    {h.sector}
                  </span>
                </td>
                <td style={{ textAlign: 'right', fontWeight: 600 }}>{formatINRFull(h.value)}</td>
                <td style={{ textAlign: 'right', color: 'var(--text-secondary)' }}>{Math.round(h.value / analysis.totalValue * 100)}%</td>
                <td style={{ textAlign: 'right' }}>
                  <button className="btn-ghost" onClick={() => removeHolding(h.id)} style={{ color: 'var(--text-tertiary)', padding: '4px' }}>
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Ask FinPilot CTA */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, background: 'var(--gradient-card)', marginTop: 24 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: 4 }}>Want deeper analysis?</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Ask FinPilot to run a full Portfolio Intelligence workflow with recommendations.</div>
        </div>
        <Link to="/dashboard/workspace" className="btn btn-primary btn-sm">
          Ask FinPilot <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}
