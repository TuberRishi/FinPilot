'use client';

// Icons: Material Symbols Outlined (Stitch design system)
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { useEffect, useState } from 'react';

const typeOptions = ['Equity MF', 'Debt MF', 'Gold Bond', 'Debt', 'Stocks', 'PPF', 'FD', 'Other'];

const allocationColors = [
  '#8781ff', '#3edeb2', '#ffb785', '#918fa1', '#c4c0ff', '#00c297', '#db761f', '#e4e1ee',
];

function formatINR(num) {
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(1)}Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`;
  if (num >= 1000) return `₹${(num / 1000).toFixed(0)}K`;
  return `₹${num}`;
}

export default function PortfolioPage() {
  const [holdings, setHoldings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDrift, setShowDrift] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newHolding, setNewHolding] = useState({ name: '', type: 'Equity MF', invested: '', current: '' });

  useEffect(() => { fetchHoldings(); }, []);

  const fetchHoldings = async () => {
    try {
      const res = await fetch('/api/portfolio');
      const data = await res.json();
      setHoldings(data.holdings || []);
    } catch (err) { console.error('Failed to fetch portfolio:', err); }
    finally { setLoading(false); }
  };

  const handleAddHolding = async () => {
    if (!newHolding.name || !newHolding.invested) return;
    setSaving(true);
    try {
      const invested = Number(newHolding.invested);
      const current = Number(newHolding.current || newHolding.invested);
      const returnPct = invested > 0 ? Number(((current - invested) / invested * 100).toFixed(1)) : 0;
      const res = await fetch('/api/portfolio', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newHolding, invested, current, returnPct }),
      });
      const data = await res.json();
      if (data.holding) {
        setHoldings(prev => [data.holding, ...prev]);
        setShowModal(false);
        setNewHolding({ name: '', type: 'Equity MF', invested: '', current: '' });
      }
    } catch (err) { console.error('Failed to add holding:', err); }
    finally { setSaving(false); }
  };

  const handleDeleteHolding = async (holdingId) => {
    try {
      await fetch('/api/portfolio', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ holdingId }) });
      setHoldings(prev => prev.filter(h => h.holdingId !== holdingId));
    } catch (err) { console.error('Failed to delete holding:', err); }
  };

  const totalInvested = holdings.reduce((s, h) => s + (h.invested || 0), 0);
  const totalCurrent = holdings.reduce((s, h) => s + (h.current || 0), 0);
  const totalReturn = totalInvested > 0 ? ((totalCurrent - totalInvested) / totalInvested * 100).toFixed(1) : '0.0';

  const allocationMap = {};
  holdings.forEach(h => { const k = h.type || 'Other'; allocationMap[k] = (allocationMap[k] || 0) + (h.current || 0); });
  const allocation = Object.entries(allocationMap).map(([name, value], i) => ({
    name, value: totalCurrent > 0 ? Math.round(value / totalCurrent * 100) : 0,
    color: allocationColors[i % allocationColors.length],
  }));

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: 'var(--text-tertiary)', gap: 12 }}>
        <span className="material-symbols-outlined animate-spin" style={{ fontSize: 20 }}>progress_activity</span>
        <span className="text-body-md">Loading your portfolio...</span>
      </div>
    );
  }

  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
      {/* ─── Header ─── */}
      <div className="portfolio-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
          <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-sm)', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>pie_chart</span>
          </div>
          <div>
            <h1 className="text-headline-lg" style={{ letterSpacing: '-0.01em' }}>Portfolio Intelligence</h1>
            <p className="text-body-sm" style={{ color: 'var(--text-tertiary)' }}>Asset allocation, returns, and risk analysis</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
          <button onClick={() => setShowDrift(true)} className="btn-ghost" style={{ padding: '8px 16px' }}>Analyze Drift</button>
          <button onClick={() => setShowModal(true)} className="btn-primary" style={{ padding: '8px 16px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span> Add Holding
          </button>
        </div>
      </div>

      {holdings.length === 0 ? (
        <div className="card" style={{ padding: '48px 32px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 36 }}>📊</span>
          <h3 className="text-headline-sm" style={{ fontWeight: 600 }}>No holdings yet</h3>
          <p className="text-body-sm" style={{ color: 'var(--text-tertiary)', maxWidth: 400 }}>
            Add your investments — mutual funds, stocks, bonds, gold — to get an intelligent analysis of your portfolio.
          </p>
          <button onClick={() => setShowModal(true)} className="btn-primary" style={{ marginTop: 8, padding: '8px 20px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span> Add First Holding
          </button>
        </div>
      ) : (
        <>
          {/* ─── Overview Stats ─── */}
          <div className="portfolio-stat-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-md)' }}>
            {[
              { label: 'Total Invested', value: formatINR(totalInvested) },
              { label: 'Current Value', value: formatINR(totalCurrent) },
              { label: 'Overall Return (XIRR)', value: `${Number(totalReturn) >= 0 ? '+' : ''}${totalReturn}%`, color: Number(totalReturn) >= 0 ? 'var(--secondary)' : 'var(--danger)' },
            ].map(stat => (
              <div key={stat.label} className="stat-card" style={{ padding: 'var(--space-md)' }}>
                <p className="text-label-sm" style={{ color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{stat.label}</p>
                <p className="text-headline-md" style={{ fontWeight: 600, color: stat.color || 'var(--text-primary)' }}>{stat.value}</p>
              </div>
            ))}
          </div>

          {/* ─── AI Diagnostic Banner (Stitch exact) ─── */}
          <div className="card" style={{
            padding: '12px 16px',
            background: 'var(--bg-container-low, #1b1b24)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 'var(--radius-xs)',
                background: 'rgba(196, 192, 255, 0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--primary)', flexShrink: 0,
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>auto_awesome</span>
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                  <span className="text-label-sm" style={{ color: 'var(--primary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    AI Diagnostic
                  </span>
                  <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--primary)' }} />
                  <span className="text-label-sm" style={{ color: Number(totalReturn) >= 0 ? 'var(--secondary)' : 'var(--warning)' }}>
                    {Number(totalReturn) >= 0 ? `+${totalReturn}% Net Alpha` : 'Rebalance Recommended'}
                  </span>
                </div>
                <p className="text-body-sm" style={{ color: 'var(--text-primary)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  Asset allocation aligned with Moderate Growth profile
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowDrift(true)}
              className="btn-ghost"
              style={{ padding: '6px 10px', fontSize: 12, whiteSpace: 'nowrap', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 4 }}
            >
              <span>View Drift</span>
              <span className="material-symbols-outlined" style={{ fontSize: 14 }}>chevron_right</span>
            </button>
          </div>

          {/* ─── Charts Row ─── */}
          <div className="resp-grid-split" style={{ display: 'grid', gridTemplateColumns: allocation.length > 0 ? '1fr 1.5fr' : '1fr', gap: 'var(--space-md)' }}>
            {allocation.length > 0 && (
              <div className="card" style={{ padding: 'var(--space-md)' }}>
                <h3 className="text-headline-sm" style={{ fontWeight: 600, marginBottom: 'var(--space-md)' }}>Asset Allocation</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={allocation} dataKey="value" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} strokeWidth={0}>
                      {allocation.map((entry, i) => (<Cell key={i} fill={entry.color} />))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)', justifyContent: 'center', marginTop: 'var(--space-sm)' }}>
                  {allocation.map(a => (
                    <div key={a.name} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ width: 8, height: 8, borderRadius: 'var(--radius-xs)', background: a.color }} />
                      <span className="text-body-sm" style={{ color: 'var(--text-secondary)' }}>{a.name} {a.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="card" style={{ padding: 'var(--space-md)' }}>
              <h3 className="text-headline-sm" style={{ fontWeight: 600, marginBottom: 'var(--space-md)' }}>Holdings Performance</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                {holdings.slice(0, 6).map((h, i) => (
                  <div key={h.holdingId || i} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '8px 12px', borderRadius: 'var(--radius-xs)', background: 'var(--bg-elevated)',
                  }}>
                    <div>
                      <p className="text-label-md" style={{ fontWeight: 500, marginBottom: 2 }}>{h.name}</p>
                      <p className="text-body-sm" style={{ color: 'var(--text-tertiary)' }}>{h.type}</p>
                    </div>
                    <span className="text-label-md" style={{
                      fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4,
                      color: (h.returnPct || 0) >= 0 ? 'var(--secondary)' : 'var(--danger)',
                    }}>
                      {(h.returnPct || 0) >= 0 ? <span className="material-symbols-outlined" style={{ fontSize: 14 }}>trending_up</span> : <span className="material-symbols-outlined" style={{ fontSize: 14 }}>trending_down</span>}
                      {(h.returnPct || 0) >= 0 ? '+' : ''}{h.returnPct || 0}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ─── Holdings ─── */}
          <div className="card" style={{ padding: 'var(--space-md)', overflow: 'hidden' }}>
            <h3 className="text-headline-sm" style={{ fontWeight: 600, marginBottom: 'var(--space-md)' }}>All Holdings</h3>
            
            {/* Mobile Holdings Card List (Stitch exact) */}
            <div className="portfolio-mobile-holdings mobile-only" style={{ display: 'none', flexDirection: 'column', gap: 8 }}>
              {holdings.map((h, i) => {
                const icon = h.type?.includes('Gold') ? 'shield_moon' :
                             h.type?.includes('Debt') || h.type?.includes('FD') ? 'account_balance' :
                             h.type?.includes('PPF') ? 'savings' : 'show_chart';
                const isPositive = (h.returnPct || 0) >= 0;
                return (
                  <div key={h.holdingId || i} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '12px 14px', borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-elevated)', gap: 12,
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      <div style={{
                        width: 36, height: 36, borderRadius: 'var(--radius-xs)',
                        background: 'var(--bg-container-lowest, #0e0d16)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: isPositive ? 'var(--primary)' : 'var(--warning)', flexShrink: 0,
                      }}>
                        <span className="material-symbols-outlined" style={{ fontSize: 18 }}>{icon}</span>
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <p className="text-label-md" style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 2 }}>{h.name}</p>
                        <p className="text-body-sm" style={{ color: 'var(--text-tertiary)', fontSize: 12 }}>{h.type} · Invested {formatINR(h.invested)}</p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                      <div style={{ textAlign: 'right' }}>
                        <p className="text-label-md" style={{ fontWeight: 600 }}>{formatINR(h.current)}</p>
                        <span className="text-label-sm" style={{
                          display: 'inline-flex', alignItems: 'center', gap: 2,
                          color: isPositive ? 'var(--secondary)' : 'var(--danger)', fontWeight: 600,
                        }}>
                          {isPositive ? '+' : ''}{h.returnPct || 0}%
                        </span>
                      </div>
                      <button
                        onClick={() => handleDeleteHolding(h.holdingId)}
                        title="Remove"
                        style={{
                          color: 'var(--text-tertiary)', padding: 4, borderRadius: 'var(--radius-xs)',
                          opacity: 0.6, background: 'none', border: 'none', cursor: 'pointer',
                        }}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>close</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table View */}
            <div className="desktop-only" style={{ overflowX: 'auto', width: '100%' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    {['Name', 'Type', 'Invested', 'Current', 'Return', ''].map(h => (
                      <th key={h} className="text-label-sm" style={{
                        textAlign: 'left', padding: '10px 12px',
                        color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 500,
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {holdings.map((h, i) => (
                    <tr key={h.holdingId || i} style={{ borderBottom: '1px solid var(--border-subtle)', transition: 'background var(--transition-fast)' }}>
                      <td className="text-label-md" style={{ padding: '10px 12px', fontWeight: 500 }}>{h.name}</td>
                      <td style={{ padding: '10px 12px' }}>
                        <span className="badge">{h.type}</span>
                      </td>
                      <td className="text-body-sm" style={{ padding: '10px 12px', color: 'var(--text-secondary)' }}>{formatINR(h.invested)}</td>
                      <td className="text-label-md" style={{ padding: '10px 12px', fontWeight: 500 }}>{formatINR(h.current)}</td>
                      <td style={{ padding: '10px 12px' }}>
                        <span className="text-label-md" style={{
                          display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 500,
                          color: (h.returnPct || 0) >= 0 ? 'var(--secondary)' : 'var(--danger)',
                        }}>
                          {(h.returnPct || 0) >= 0 ? <span className="material-symbols-outlined" style={{ fontSize: 14 }}>trending_up</span> : <span className="material-symbols-outlined" style={{ fontSize: 14 }}>trending_down</span>}
                          {(h.returnPct || 0) >= 0 ? '+' : ''}{h.returnPct || 0}%
                        </span>
                      </td>
                      <td style={{ padding: '10px 8px' }}>
                        <button onClick={() => handleDeleteHolding(h.holdingId)} title="Remove"
                          style={{ color: 'var(--text-tertiary)', padding: 4, borderRadius: 'var(--radius-xs)', opacity: 0.5, transition: 'all var(--transition-fast)' }}
                          onMouseOver={e => { e.currentTarget.style.color = 'var(--danger)'; e.currentTarget.style.opacity = '1'; }}
                          onMouseOut={e => { e.currentTarget.style.color = 'var(--text-tertiary)'; e.currentTarget.style.opacity = '0.5'; }}>
                          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>close</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ marginTop: 'var(--space-md)', paddingTop: 'var(--space-sm)', borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span className="text-body-sm" style={{ color: 'var(--text-tertiary)' }}>{holdings.length} position{holdings.length !== 1 ? 's' : ''} tracked</span>
              <span className="text-body-sm" style={{ color: 'var(--text-tertiary)' }}>Last synced: just now</span>
            </div>
          </div>
        </>
      )}

      {/* ─── Add Holding Modal ─── */}
      {showModal && (
        <div onClick={() => setShowModal(false)} style={{ position: 'fixed', inset: 0, zIndex: 9998, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="modal-card" onClick={e => e.stopPropagation()} style={{ width: 440, maxWidth: '90vw', maxHeight: '90vh', overflowY: 'auto', background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', boxShadow: '0 24px 64px rgba(0,0,0,0.5)', padding: 'var(--space-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
              <h3 className="text-headline-sm" style={{ fontWeight: 600 }}>Add Holding</h3>
              <button onClick={() => setShowModal(false)} style={{ color: 'var(--text-tertiary)', padding: 4 }}><span className="material-symbols-outlined" style={{ fontSize: 18 }}>close</span></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                <label className="label">Investment Name</label>
                <input className="input" type="text" placeholder="e.g. Nifty 50 Index Fund" value={newHolding.name} onChange={e => setNewHolding({ ...newHolding, name: e.target.value })} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                <label className="label">Type</label>
                <select className="input" value={newHolding.type} onChange={e => setNewHolding({ ...newHolding, type: e.target.value })}>
                  {typeOptions.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="resp-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                  <label className="label">Amount Invested (₹)</label>
                  <input className="input" type="number" placeholder="e.g. 500000" value={newHolding.invested} onChange={e => setNewHolding({ ...newHolding, invested: e.target.value })} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                  <label className="label">Current Value (₹)</label>
                  <input className="input" type="number" placeholder="e.g. 585000" value={newHolding.current} onChange={e => setNewHolding({ ...newHolding, current: e.target.value })} />
                </div>
              </div>
              <button onClick={handleAddHolding} disabled={saving || !newHolding.name || !newHolding.invested} className="btn-primary"
                style={{ width: '100%', justifyContent: 'center', padding: '10px', opacity: (saving || !newHolding.name || !newHolding.invested) ? 0.5 : 1, cursor: (saving || !newHolding.name || !newHolding.invested) ? 'not-allowed' : 'pointer' }}>
                {saving ? <><span className="material-symbols-outlined animate-spin" style={{ fontSize: 16 }}>progress_activity</span> Adding...</> : <><span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span> Add Holding</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Drift Analysis Modal ─── */}
      {showDrift && (
        <div onClick={() => setShowDrift(false)} style={{ position: 'fixed', inset: 0, zIndex: 9998, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="modal-card" onClick={e => e.stopPropagation()} style={{ width: 520, maxWidth: '90vw', maxHeight: '90vh', overflowY: 'auto', background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', boxShadow: '0 24px 64px rgba(0,0,0,0.5)', padding: 'var(--space-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
              <h3 className="text-headline-sm" style={{ fontWeight: 600 }}>Drift Analysis</h3>
              <button onClick={() => setShowDrift(false)} style={{ color: 'var(--text-tertiary)', padding: 4 }}><span className="material-symbols-outlined" style={{ fontSize: 18 }}>close</span></button>
            </div>
            <p className="text-body-sm" style={{ color: 'var(--text-tertiary)', marginBottom: 'var(--space-md)' }}>Comparing your current allocation against recommended targets.</p>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  {['Asset Class', 'Current %', 'Target %', 'Drift'].map(h => (
                    <th key={h} className="text-label-sm" style={{ textAlign: 'left', padding: '8px 10px', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(() => {
                  const targets = { 'Equity MF': 40, 'Debt MF': 20, 'Gold Bond': 10, 'Stocks': 15, 'PPF': 5, 'FD': 5, 'Debt': 5, 'Other': 0 };
                  const totalCur = holdings.reduce((s, h) => s + (h.current || 0), 0);
                  const typeMap = {};
                  holdings.forEach(h => { const k = h.type || 'Other'; typeMap[k] = (typeMap[k] || 0) + (h.current || 0); });
                  return Object.entries(targets).filter(([k]) => typeMap[k] || targets[k] > 0).map(([type, target]) => {
                    const current = totalCur > 0 ? Math.round((typeMap[type] || 0) / totalCur * 100) : 0;
                    const drift = current - target;
                    return (
                      <tr key={type} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td className="text-label-md" style={{ padding: '8px 10px', fontWeight: 500 }}>{type}</td>
                        <td className="text-body-sm" style={{ padding: '8px 10px' }}>{current}%</td>
                        <td className="text-body-sm" style={{ padding: '8px 10px' }}>{target}%</td>
                        <td className="text-label-md" style={{ padding: '8px 10px', fontWeight: 500, color: drift > 0 ? 'var(--secondary)' : drift < 0 ? 'var(--danger)' : 'var(--text-tertiary)' }}>
                          {drift > 0 ? '+' : ''}{drift}%
                        </td>
                      </tr>
                    );
                  });
                })()}
              </tbody>
            </table>
            <div style={{ marginTop: 'var(--space-md)', padding: '10px 14px', borderRadius: 'var(--radius-xs)', background: 'rgba(135, 129, 255, 0.08)', border: '1px solid rgba(135, 129, 255, 0.2)' }}>
              <p className="text-body-sm" style={{ color: 'var(--text-secondary)', margin: 0 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 14, verticalAlign: 'middle', marginRight: 4 }}>lightbulb</span>
                Consider rebalancing by shifting over-allocated classes towards under-allocated ones to maintain your target risk profile.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
