'use client';

import { PieChart as PieChartIcon, TrendingUp, TrendingDown, BarChart3, ShieldCheck, Plus, X, Loader2 } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const typeOptions = ['Equity MF', 'Debt MF', 'Gold Bond', 'Debt', 'Stocks', 'PPF', 'FD', 'Other'];

// Colors for pie chart allocation
const allocationColors = [
  'hsl(250, 80%, 65%)', 'hsl(170, 75%, 50%)', 'hsl(40, 95%, 55%)',
  'hsl(220, 15%, 45%)', 'hsl(330, 70%, 55%)', 'hsl(200, 75%, 55%)',
  'hsl(290, 65%, 60%)', 'hsl(15, 80%, 55%)',
];

function formatINR(num) {
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(1)}Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`;
  if (num >= 1000) return `₹${(num / 1000).toFixed(0)}K`;
  return `₹${num}`;
}

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'var(--bg-elevated)', padding: '10px 14px',
        borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)',
        fontSize: '0.82rem',
      }}>
        <p style={{ fontWeight: 600 }}>{payload[0].payload.month || payload[0].name}</p>
        <p style={{ color: payload[0].value >= 0 ? 'var(--success)' : 'var(--danger)' }}>
          {payload[0].value >= 0 ? '+' : ''}{typeof payload[0].value === 'number' ? payload[0].value.toFixed(1) : payload[0].value}%
        </p>
      </div>
    );
  }
  return null;
};

export default function PortfolioPage() {
  const [mounted, setMounted] = useState(false);
  const [holdings, setHoldings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newHolding, setNewHolding] = useState({
    name: '', type: 'Equity MF', invested: '', current: '',
  });

  useEffect(() => {
    setMounted(true);
    fetchHoldings();
  }, []);

  const fetchHoldings = async () => {
    try {
      const res = await fetch('/api/portfolio');
      const data = await res.json();
      setHoldings(data.holdings || []);
    } catch (err) {
      console.error('Failed to fetch portfolio:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddHolding = async () => {
    if (!newHolding.name || !newHolding.invested) return;
    setSaving(true);
    try {
      const invested = Number(newHolding.invested);
      const current = Number(newHolding.current || newHolding.invested);
      const returnPct = invested > 0 ? Number(((current - invested) / invested * 100).toFixed(1)) : 0;

      const res = await fetch('/api/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newHolding, invested, current, returnPct }),
      });
      const data = await res.json();
      if (data.holding) {
        setHoldings(prev => [data.holding, ...prev]);
        setShowModal(false);
        setNewHolding({ name: '', type: 'Equity MF', invested: '', current: '' });
      }
    } catch (err) {
      console.error('Failed to add holding:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteHolding = async (holdingId) => {
    try {
      await fetch('/api/portfolio', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ holdingId }),
      });
      setHoldings(prev => prev.filter(h => h.holdingId !== holdingId));
    } catch (err) {
      console.error('Failed to delete holding:', err);
    }
  };

  // Compute derived data
  const totalInvested = holdings.reduce((s, h) => s + (h.invested || 0), 0);
  const totalCurrent = holdings.reduce((s, h) => s + (h.current || 0), 0);
  const totalReturn = totalInvested > 0 ? ((totalCurrent - totalInvested) / totalInvested * 100).toFixed(1) : '0.0';

  // Allocation by type for pie chart
  const allocationMap = {};
  holdings.forEach(h => {
    const key = h.type || 'Other';
    allocationMap[key] = (allocationMap[key] || 0) + (h.current || 0);
  });
  const allocation = Object.entries(allocationMap).map(([name, value], i) => ({
    name, value: totalCurrent > 0 ? Math.round(value / totalCurrent * 100) : 0,
    color: allocationColors[i % allocationColors.length],
  }));

  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '60vh', color: 'var(--text-tertiary)', gap: '12px',
      }}>
        <Loader2 size={24} className="animate-spin" />
        <span>Loading your portfolio...</span>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '12px',
            background: 'var(--primary-soft)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', color: 'var(--primary)',
          }}>
            <PieChartIcon size={20} />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>Portfolio Intelligence</h2>
            <p style={{ margin: 0, color: 'var(--text-tertiary)', fontSize: '0.85rem' }}>Asset allocation, returns, and risk analysis</p>
          </div>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary" style={{ padding: '10px 20px', fontSize: '0.85rem' }}>
          <Plus size={16} /> Add Holding
        </button>
      </div>

      {/* Empty State */}
      {holdings.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel"
          style={{
            padding: '60px 40px', textAlign: 'center',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px',
          }}
        >
          <div style={{ fontSize: '3rem' }}>📊</div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>No holdings yet</h3>
          <p style={{ color: 'var(--text-tertiary)', fontSize: '0.9rem', maxWidth: '400px' }}>
            Add your investments — mutual funds, stocks, bonds, gold — to get an intelligent analysis of your portfolio.
          </p>
          <button onClick={() => setShowModal(true)} className="btn-primary" style={{ marginTop: '8px', padding: '12px 28px' }}>
            <Plus size={16} /> Add First Holding
          </button>
        </motion.div>
      )}

      {/* Content (only if holdings exist) */}
      {holdings.length > 0 && (
        <>
          {/* Overview Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
            {[
              { label: 'Total Invested', value: formatINR(totalInvested), icon: BarChart3, color: 'var(--text-primary)' },
              { label: 'Current Value', value: formatINR(totalCurrent), icon: TrendingUp, color: 'var(--success)' },
              { label: 'Overall Return', value: `${Number(totalReturn) >= 0 ? '+' : ''}${totalReturn}%`, icon: ShieldCheck, color: 'var(--primary)' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="stat-card"
              >
                <div style={{
                  width: '36px', height: '36px', borderRadius: '10px', marginBottom: '12px',
                  background: `${stat.color}15`, display: 'flex',
                  alignItems: 'center', justifyContent: 'center', color: stat.color,
                }}>
                  <stat.icon size={18} />
                </div>
                <p style={{ color: 'var(--text-tertiary)', fontSize: '0.78rem', marginBottom: '4px' }}>{stat.label}</p>
                <p style={{ fontSize: '1.4rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: stat.color }}>{stat.value}</p>
              </motion.div>
            ))}
          </div>

          {/* Charts Row */}
          <div style={{ display: 'grid', gridTemplateColumns: allocation.length > 0 ? '1fr 1.5fr' : '1fr', gap: '20px', marginBottom: '24px' }}>
            {/* Pie Chart */}
            {allocation.length > 0 && (
              <div className="glass-panel" style={{ padding: '24px' }}>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '16px' }}>Asset Allocation</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={allocation} dataKey="value" cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} strokeWidth={0}>
                      {allocation.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center', marginTop: '8px' }}>
                  {allocation.map(a => (
                    <div key={a.name} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem' }}>
                      <div style={{ width: '10px', height: '10px', borderRadius: '3px', background: a.color }} />
                      <span style={{ color: 'var(--text-secondary)' }}>{a.name} {a.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Returns Summary */}
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '16px' }}>Holdings Performance</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {holdings.slice(0, 6).map((h, i) => (
                  <div key={h.holdingId || i} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '10px 14px', borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-elevated)',
                  }}>
                    <div>
                      <p style={{ fontSize: '0.85rem', fontWeight: 500, marginBottom: '2px' }}>{h.name}</p>
                      <p style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>{h.type}</p>
                    </div>
                    <span style={{
                      fontSize: '0.85rem', fontWeight: 600,
                      color: (h.returnPct || 0) >= 0 ? 'var(--success)' : 'var(--danger)',
                      display: 'flex', alignItems: 'center', gap: '4px',
                    }}>
                      {(h.returnPct || 0) >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                      {(h.returnPct || 0) >= 0 ? '+' : ''}{h.returnPct || 0}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Holdings Table */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '16px' }}>All Holdings</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border-strong)' }}>
                    {['Name', 'Type', 'Invested', 'Current', 'Return', ''].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {holdings.map((h, i) => (
                    <tr key={h.holdingId || i} style={{
                      borderBottom: '1px solid var(--border-subtle)',
                      transition: 'background var(--transition-fast)',
                    }}>
                      <td style={{ padding: '14px 16px', fontWeight: 500 }}>{h.name}</td>
                      <td style={{ padding: '14px 16px', color: 'var(--text-tertiary)' }}>
                        <span style={{
                          padding: '3px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem',
                          background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
                        }}>{h.type}</span>
                      </td>
                      <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>{formatINR(h.invested)}</td>
                      <td style={{ padding: '14px 16px', fontWeight: 600 }}>{formatINR(h.current)}</td>
                      <td style={{ padding: '14px 16px' }}>
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: '4px',
                          color: (h.returnPct || 0) >= 0 ? 'var(--success)' : 'var(--danger)', fontWeight: 600,
                        }}>
                          {(h.returnPct || 0) >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                          {(h.returnPct || 0) >= 0 ? '+' : ''}{h.returnPct || 0}%
                        </span>
                      </td>
                      <td style={{ padding: '14px 8px' }}>
                        <button
                          onClick={() => handleDeleteHolding(h.holdingId)}
                          title="Remove"
                          style={{ color: 'var(--text-tertiary)', padding: '4px', borderRadius: '6px', opacity: 0.5, transition: 'all var(--transition-fast)' }}
                          onMouseOver={e => { e.currentTarget.style.color = 'var(--danger)'; e.currentTarget.style.opacity = '1'; }}
                          onMouseOut={e => { e.currentTarget.style.color = 'var(--text-tertiary)'; e.currentTarget.style.opacity = '0.5'; }}
                        >
                          <X size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ── Add Holding Modal ── */}
      <AnimatePresence>
        {showModal && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              style={{
                position: 'fixed', inset: 0, zIndex: 9998,
                background: 'hsla(0, 0%, 0%, 0.5)', backdropFilter: 'blur(4px)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={e => e.stopPropagation()}
              style={{
                width: '440px', maxWidth: '90vw', maxHeight: '90vh', overflowY: 'auto',
                zIndex: 9999,
                background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-strong)',
                boxShadow: '0 24px 80px hsla(0, 0%, 0%, 0.5)', padding: '28px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600, margin: 0 }}>Add Holding</h3>
                <button onClick={() => setShowModal(false)} style={{ color: 'var(--text-tertiary)', padding: '4px' }}>
                  <X size={18} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={modalLabelStyle}>Investment Name</label>
                  <input
                    type="text" placeholder="e.g. Nifty 50 Index Fund"
                    value={newHolding.name} onChange={e => setNewHolding({ ...newHolding, name: e.target.value })}
                    style={modalInputStyle}
                  />
                </div>

                <div>
                  <label style={modalLabelStyle}>Type</label>
                  <select
                    value={newHolding.type} onChange={e => setNewHolding({ ...newHolding, type: e.target.value })}
                    style={modalInputStyle}
                  >
                    {typeOptions.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={modalLabelStyle}>Amount Invested (₹)</label>
                    <input
                      type="number" placeholder="e.g. 500000"
                      value={newHolding.invested} onChange={e => setNewHolding({ ...newHolding, invested: e.target.value })}
                      style={modalInputStyle}
                    />
                  </div>
                  <div>
                    <label style={modalLabelStyle}>Current Value (₹)</label>
                    <input
                      type="number" placeholder="e.g. 585000"
                      value={newHolding.current} onChange={e => setNewHolding({ ...newHolding, current: e.target.value })}
                      style={modalInputStyle}
                    />
                  </div>
                </div>

                <button
                  onClick={handleAddHolding}
                  disabled={saving || !newHolding.name || !newHolding.invested}
                  style={{
                    padding: '14px', borderRadius: 'var(--radius-md)',
                    background: (saving || !newHolding.name || !newHolding.invested) ? 'var(--bg-elevated)' : 'var(--primary)',
                    color: (saving || !newHolding.name || !newHolding.invested) ? 'var(--text-tertiary)' : 'white',
                    fontWeight: 600, fontSize: '0.9rem',
                    cursor: (saving || !newHolding.name || !newHolding.invested) ? 'not-allowed' : 'pointer',
                    transition: 'all var(--transition-fast)',
                    boxShadow: (saving || !newHolding.name || !newHolding.invested) ? 'none' : 'var(--shadow-glow-primary)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                  }}
                >
                  {saving ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
                  {saving ? 'Adding...' : 'Add Holding'}
                </button>
              </div>
            </motion.div>
            </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const modalLabelStyle = {
  display: 'block', fontSize: '0.78rem', fontWeight: 600,
  color: 'var(--text-secondary)', marginBottom: '6px',
  textTransform: 'uppercase', letterSpacing: '0.04em',
};

const modalInputStyle = {
  width: '100%', padding: '11px 14px', borderRadius: 'var(--radius-md)',
  background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
  color: 'var(--text-primary)', fontSize: '0.88rem', outline: 'none',
};
