'use client';

import Link from 'next/link';
// Icons: Material Symbols Outlined (Stitch design system)
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { useEffect, useState, useMemo, useCallback } from 'react';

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

function formatINRFull(num) {
  return '₹' + Number(num || 0).toLocaleString('en-IN');
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' });
}

const SOURCE_LABELS = {
  manual: 'Manual',
  sip_run: 'SIP',
  ai_copilot: 'AI',
  rebalance: 'Rebalance',
};

const SOURCE_COLORS = {
  manual: 'var(--primary)',
  sip_run: 'var(--secondary)',
  ai_copilot: 'var(--tertiary)',
  rebalance: '#c4c0ff',
};

export default function PortfolioPage() {
  const [holdings, setHoldings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState(null);

  // Modals & drawers
  const [showAddModal, setShowAddModal] = useState(false);
  const [showTradeModal, setShowTradeModal] = useState(null);    // holdingId or null
  const [showRebalance, setShowRebalance] = useState(false);
  const [showSIPConfirm, setShowSIPConfirm] = useState(false);
  const [showHistory, setShowHistory] = useState(null);           // holdingId or null

  // Form states
  const [saving, setSaving] = useState(false);
  const [newHolding, setNewHolding] = useState({
    name: '', type: 'Equity MF', invested: '', current: '', monthlySIP: '', targetPct: '',
  });

  // Trade modal
  const [tradeType, setTradeType] = useState('BUY');
  const [tradeAmount, setTradeAmount] = useState('');
  const [tradeNote, setTradeNote] = useState('');
  const [trading, setTrading] = useState(false);

  // SIP run
  const [sipRunning, setSipRunning] = useState(false);
  const [sipResult, setSipResult] = useState(null);

  // Rebalance
  const [rebalancePlan, setRebalancePlan] = useState(null);
  const [rebalancing, setRebalancing] = useState(false);
  const [rebalanceExecuted, setRebalanceExecuted] = useState(false);

  // Transaction history
  const [txHistory, setTxHistory] = useState([]);
  const [txLoading, setTxLoading] = useState(false);

  // Celebration & Toast
  const [celebration, setCelebration] = useState(null);
  const [toast, setToast] = useState(null);

  // Live price sync state
  const [syncingPrices, setSyncingPrices] = useState(false);
  const [benchmark, setBenchmark] = useState({ symbol: '^NSEI', name: 'Nifty 50', price: 24180.5, pChange: 0.47 });

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  useEffect(() => { fetchHoldings(); fetchProfile(); }, []);

  // ── Data Fetching ──
  const fetchHoldings = async () => {
    try {
      const res = await fetch('/api/portfolio');
      const data = await res.json();
      setHoldings(data.holdings || []);
    } catch (err) { console.error('Failed to fetch portfolio:', err); }
    finally { setLoading(false); }
  };

  const handleSyncLivePrices = async () => {
    setSyncingPrices(true);
    showToast('Syncing quotes from Yahoo Finance & AMFI NAVs...', 'info');
    try {
      const res = await fetch('/api/portfolio/sync-prices', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        if (data.benchmark) setBenchmark(data.benchmark);
        await fetchHoldings();
        showToast(`Synced ${data.updatedCount} live asset prices!`);
      } else {
        showToast(data.error || 'Failed to sync prices', 'error');
      }
    } catch {
      showToast('Network error while syncing market prices', 'error');
    } finally {
      setSyncingPrices(false);
    }
  };

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/profile');
      const data = await res.json();
      if (data?.profile) setProfileData(data.profile);
    } catch (err) { console.error('Failed to fetch profile:', err); }
  };

  // ── Add Holding ──
  const handleAddHolding = async () => {
    if (!newHolding.name || !newHolding.invested) return;
    setSaving(true);
    try {
      const invested = Number(newHolding.invested);
      const current = Number(newHolding.current || newHolding.invested);
      const returnPct = invested > 0 ? Number(((current - invested) / invested * 100).toFixed(1)) : 0;
      const res = await fetch('/api/portfolio', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newHolding, invested, current, returnPct,
          monthlySIP: Number(newHolding.monthlySIP || 0),
          targetPct: Number(newHolding.targetPct || 0),
        }),
      });
      const data = await res.json();
      if (data.holding) {
        setHoldings(prev => [data.holding, ...prev]);
        setShowAddModal(false);
        setNewHolding({ name: '', type: 'Equity MF', invested: '', current: '', monthlySIP: '', targetPct: '' });
      }
    } catch (err) { console.error('Failed to add holding:', err); }
    finally { setSaving(false); }
  };

  // ── Delete Holding ──
  const handleDeleteHolding = async (holdingId) => {
    try {
      await fetch('/api/portfolio', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ holdingId }) });
      setHoldings(prev => prev.filter(h => h.holdingId !== holdingId));
    } catch (err) { console.error('Failed to delete holding:', err); }
  };

  // ── Trade (Buy/Sell) ──
  const handleTrade = async () => {
    const numAmount = Number(tradeAmount);
    if (!numAmount || numAmount <= 0 || !showTradeModal) return;
    setTrading(true);
    try {
      const res = await fetch('/api/portfolio/trade', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          holdingId: showTradeModal,
          type: tradeType,
          amount: numAmount,
          note: tradeNote || '',
          source: 'manual',
        }),
      });
      const data = await res.json();
      if (data.holding) {
        setHoldings(prev => prev.map(h => h.holdingId === showTradeModal ? data.holding : h));
        setShowTradeModal(null);
        setTradeAmount('');
        setTradeNote('');
        if (tradeType === 'SELL' && data.profitBooked && data.profitBooked > 0) {
          setCelebration(`Profit booked: ${formatINRFull(data.profitBooked)}`);
          setTimeout(() => setCelebration(null), 3500);
        }
      }
    } catch (err) { console.error('Trade failed:', err); }
    finally { setTrading(false); }
  };

  // ── Portfolio SIP Run ──
  const handleSIPRun = async () => {
    setSipRunning(true);
    try {
      const res = await fetch('/api/portfolio/sip-run', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      setSipResult(data);
      if (data.processedCount > 0) {
        await fetchHoldings();
        setCelebration(`SIP processed: ${formatINRFull(data.totalAllocated)} across ${data.processedCount} holding${data.processedCount !== 1 ? 's' : ''}`);
        setTimeout(() => setCelebration(null), 4000);
      }
    } catch (err) { console.error('SIP run failed:', err); }
    finally { setSipRunning(false); setShowSIPConfirm(false); }
  };

  // ── Rebalance ──
  const fetchRebalancePlan = async () => {
    setRebalancing(true);
    setRebalanceExecuted(false);
    try {
      const res = await fetch('/api/portfolio/rebalance', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preview: true }),
      });
      const data = await res.json();
      setRebalancePlan(data);
    } catch (err) { console.error('Rebalance preview failed:', err); }
    finally { setRebalancing(false); }
  };

  const handleExecuteRebalance = async () => {
    if (!rebalancePlan?.orders?.length) return;
    setRebalancing(true);
    try {
      const res = await fetch('/api/portfolio/rebalance', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preview: false, orders: rebalancePlan.orders }),
      });
      const data = await res.json();
      if (data.executed > 0) {
        setRebalanceExecuted(true);
        await fetchHoldings();
        setCelebration(`Rebalance executed: ${data.executed} trade${data.executed !== 1 ? 's' : ''} applied`);
        setTimeout(() => setCelebration(null), 4000);
      }
    } catch (err) { console.error('Rebalance execution failed:', err); }
    finally { setRebalancing(false); }
  };

  // ── Transaction History ──
  const fetchTxHistory = async (holdingId) => {
    setTxLoading(true);
    try {
      const res = await fetch(`/api/portfolio/trade?holdingId=${holdingId}`);
      const data = await res.json();
      setTxHistory(data.transactions || []);
    } catch (err) { console.error('Tx history failed:', err); }
    finally { setTxLoading(false); }
  };

  const openHistory = (holdingId) => {
    setShowHistory(holdingId);
    fetchTxHistory(holdingId);
  };

  // ── Computed Values ──
  const totalInvested = holdings.reduce((s, h) => s + (h.invested || 0), 0);
  const totalCurrent = holdings.reduce((s, h) => s + (h.current || 0), 0);
  const totalReturn = totalInvested > 0 ? ((totalCurrent - totalInvested) / totalInvested * 100).toFixed(1) : '0.0';

  const sipHoldings = useMemo(() => holdings.filter(h => (h.monthlySIP || 0) > 0), [holdings]);
  const totalMonthlySIP = useMemo(() => sipHoldings.reduce((s, h) => s + h.monthlySIP, 0), [sipHoldings]);

  // Budget collision detection
  const cashBalance = profileData?.cashBalance ?? 0;
  const monthlyIncome = profileData?.monthlyIncome ?? 0;
  const monthlyExpenses = profileData?.monthlyExpenses ?? 0;
  const monthlySurplus = monthlyIncome - monthlyExpenses;
  const isBudgetOvercommitted = totalMonthlySIP > 0 && monthlySurplus > 0 && totalMonthlySIP > monthlySurplus;

  const allocationMap = {};
  holdings.forEach(h => { const k = h.type || 'Other'; allocationMap[k] = (allocationMap[k] || 0) + (h.current || 0); });
  const allocation = Object.entries(allocationMap).map(([name, value], i) => ({
    name, value: totalCurrent > 0 ? Math.round(value / totalCurrent * 100) : 0,
    color: allocationColors[i % allocationColors.length],
  }));

  const sectorExposure = useMemo(() => {
    const total = holdings.reduce((s, h) => s + (h.current || 0), 0);
    if (total === 0) return [];

    const sectors = {
      'Banking & Financials': { current: 0, color: '#8781ff' },
      'Technology & IT': { current: 0, color: '#3edeb2' },
      'Energy & Oil': { current: 0, color: '#ffb785' },
      'Auto & Mobility': { current: 0, color: '#db761f' },
      'Debt & Liquid': { current: 0, color: '#c4c0ff' },
      'Gold & Commodities': { current: 0, color: '#facc15' },
    };

    holdings.forEach(h => {
      const n = (h.name || '').toLowerCase();
      const t = (h.type || '').toLowerCase();
      const val = h.current || 0;

      if (n.includes('hdfc') || n.includes('bank') || n.includes('icici') || n.includes('axis')) {
        sectors['Banking & Financials'].current += val;
      } else if (n.includes('tcs') || n.includes('infy') || n.includes('tech') || n.includes('infosys')) {
        sectors['Technology & IT'].current += val;
      } else if (n.includes('reliance') || n.includes('oil') || n.includes('energy')) {
        sectors['Energy & Oil'].current += val;
      } else if (n.includes('tata motor') || n.includes('auto') || n.includes('maruti')) {
        sectors['Auto & Mobility'].current += val;
      } else if (t.includes('gold') || n.includes('gold')) {
        sectors['Gold & Commodities'].current += val;
      } else if (t.includes('debt') || t.includes('ppf') || t.includes('fd') || t.includes('liquid')) {
        sectors['Debt & Liquid'].current += val;
      } else {
        sectors['Banking & Financials'].current += val;
      }
    });

    return Object.entries(sectors)
      .map(([name, data]) => ({
        name,
        amount: data.current,
        pct: total > 0 ? Math.round((data.current / total) * 100) : 0,
        color: data.color,
      }))
      .filter(s => s.amount > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [holdings]);

  const tradeHolding = useMemo(
    () => holdings.find(h => h.holdingId === showTradeModal),
    [holdings, showTradeModal]
  );

  const historyHolding = useMemo(
    () => holdings.find(h => h.holdingId === showHistory),
    [holdings, showHistory]
  );

  // ── Loading ──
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

      {/* ── Celebration Toast ── */}
      {celebration && (
        <div style={{
          position: 'fixed', top: 24, left: '50%', transform: 'translateX(-50%)', zIndex: 10000,
          padding: '12px 24px', borderRadius: 'var(--radius-md)',
          background: 'linear-gradient(135deg, rgba(62,222,178,0.2), rgba(135,129,255,0.2))',
          border: '1px solid rgba(62,222,178,0.4)',
          backdropFilter: 'blur(12px)', color: 'var(--text-primary)',
          fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8,
          animation: 'fadeInDown 0.3s ease',
        }}>
          <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--secondary)' }}>check_circle</span>
          {celebration}
        </div>
      )}

      {/* ─── Header ─── */}
      <div className="portfolio-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
          <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-sm)', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>pie_chart</span>
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h1 className="text-headline-lg" style={{ letterSpacing: '-0.01em', margin: 0 }}>Portfolio Intelligence</h1>
              <span style={{
                fontSize: 10,
                padding: '2px 8px',
                borderRadius: 9999,
                background: 'rgba(62, 222, 178, 0.12)',
                border: '1px solid rgba(62, 222, 178, 0.3)',
                color: 'var(--secondary)',
                fontFamily: 'var(--font-mono)',
                fontWeight: 600,
              }}>
                BETA PREVIEW • LIVE DATA
              </span>
            </div>
            <p className="text-body-sm" style={{ color: 'var(--text-tertiary)', margin: '4px 0 0' }}>
              Live price synchronization, dynamic target rebalancing, and PCRE causal sector exposure
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
          <button
            onClick={handleSyncLivePrices}
            disabled={syncingPrices}
            className="btn-ghost"
            style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <span className={`material-symbols-outlined ${syncingPrices ? 'animate-spin' : ''}`} style={{ fontSize: 16 }}>
              {syncingPrices ? 'progress_activity' : 'sync'}
            </span>
            {syncingPrices ? 'Syncing...' : 'Sync Live Prices'}
          </button>
          {sipHoldings.length > 0 && (
            <button onClick={() => setShowSIPConfirm(true)} className="btn-ghost" style={{ padding: '8px 16px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>bolt</span> Process SIP
            </button>
          )}
          <button onClick={() => { setShowRebalance(true); fetchRebalancePlan(); }} className="btn-ghost" style={{ padding: '8px 16px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>balance</span> Rebalance
          </button>
          <button onClick={() => setShowAddModal(true)} className="btn-primary" style={{ padding: '8px 16px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span> Add Holding
          </button>
        </div>
      </div>

      {/* ─── Budget Collision Banner ─── */}
      {isBudgetOvercommitted && (
        <div style={{
          padding: '12px 16px', borderRadius: 'var(--radius-sm)',
          background: 'rgba(255, 183, 133, 0.1)', border: '1px solid rgba(255, 183, 133, 0.3)',
          display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 13,
        }}>
          <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--tertiary)', flexShrink: 0, marginTop: 1 }}>warning</span>
          <div>
            <strong style={{ color: 'var(--tertiary)' }}>Monthly Budget Overcommitted</strong>
            <span style={{ color: 'var(--text-secondary)' }}> — Your portfolio SIPs ({formatINR(totalMonthlySIP)}/mo) exceed your disposable surplus ({formatINR(monthlySurplus)}/mo) by {formatINR(totalMonthlySIP - monthlySurplus)}. Consider adjusting SIP amounts.</span>
          </div>
        </div>
      )}

      {/* ─── Available Cash Banner ─── */}
      {profileData && (
        <div style={{
          padding: '8px 16px', borderRadius: 'var(--radius-sm)',
          background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--secondary)' }}>account_balance</span>
            <span style={{ color: 'var(--text-secondary)' }}>Available Bank Balance</span>
          </div>
          <span style={{ fontWeight: 600, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>{formatINRFull(cashBalance)}</span>
        </div>
      )}

      {holdings.length === 0 ? (
        <div className="card" style={{ padding: '48px 32px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-sm)', background: 'rgba(135,129,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 24, color: 'var(--primary)' }}>pie_chart</span>
          </div>
          <h3 className="text-headline-sm" style={{ fontWeight: 600 }}>No holdings yet</h3>
          <p className="text-body-sm" style={{ color: 'var(--text-tertiary)', maxWidth: 400 }}>
            Add your investments — mutual funds, stocks, bonds, gold — to get an intelligent analysis of your portfolio.
          </p>
          <button onClick={() => setShowAddModal(true)} className="btn-primary" style={{ marginTop: 8, padding: '8px 20px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span> Add First Holding
          </button>
        </div>
      ) : (
        <>
          {/* ─── Overview Stats ─── */}
          <div className="portfolio-stat-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-md)' }}>
            {[
              { label: 'Total Invested', value: formatINR(totalInvested), icon: 'account_balance_wallet', iconBg: 'rgba(135,129,255,0.12)', iconColor: 'var(--primary)' },
              { label: 'Current Value', value: formatINR(totalCurrent), icon: 'trending_up', iconBg: 'rgba(62,222,178,0.12)', iconColor: 'var(--secondary)' },
              { label: 'Overall Return', value: `${Number(totalReturn) >= 0 ? '+' : ''}${totalReturn}%`, color: Number(totalReturn) >= 0 ? 'var(--secondary)' : 'var(--danger)', icon: 'show_chart', iconBg: Number(totalReturn) >= 0 ? 'rgba(62,222,178,0.12)' : 'rgba(255,100,100,0.12)', iconColor: Number(totalReturn) >= 0 ? 'var(--secondary)' : 'var(--danger)' },
              { label: 'Monthly SIP', value: totalMonthlySIP > 0 ? formatINR(totalMonthlySIP) : '—', icon: 'event_repeat', iconBg: 'rgba(255,183,133,0.12)', iconColor: 'var(--tertiary)' },
            ].map(stat => (
              <div key={stat.label} className="stat-card" style={{ padding: 'var(--space-md)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 'var(--radius-xs)', background: stat.iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 16, color: stat.iconColor }}>{stat.icon}</span>
                  </div>
                </div>
                <p className="text-label-sm" style={{ color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{stat.label}</p>
                <p className="text-headline-md" style={{ fontWeight: 600, color: stat.color || 'var(--text-primary)' }}>{stat.value}</p>
              </div>
            ))}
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
                    cursor: 'pointer', transition: 'all var(--transition-fast)',
                  }}
                  onClick={() => { setShowTradeModal(h.holdingId); setTradeType('BUY'); }}
                  >
                    <div>
                      <p className="text-label-md" style={{ fontWeight: 500, marginBottom: 2 }}>{h.name}</p>
                      <p className="text-body-sm" style={{ color: 'var(--text-tertiary)' }}>{h.type}{h.monthlySIP > 0 ? ` · SIP ${formatINR(h.monthlySIP)}` : ''}</p>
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

          {/* ─── Macro Sector Exposure & PCRE Causal Links Card ─── */}
          <div className="card" style={{ padding: 'var(--space-md)', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 20, color: 'var(--primary)' }}>hub</span>
                <div>
                  <h3 className="text-label-md" style={{ fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
                    Macro Sector Exposure &amp; PCRE Causal Links
                  </h3>
                  <span className="text-body-sm" style={{ color: 'var(--text-tertiary)', fontSize: 11 }}>
                    Maps portfolio holdings across 6 macroeconomic sectors for systemic shockwave simulation
                  </span>
                </div>
              </div>

              {/* Benchmark Pill + AI Stress Test Link */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <div style={{
                  padding: '4px 10px', borderRadius: 'var(--radius-xs)',
                  background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
                  display: 'flex', alignItems: 'center', gap: 6, fontSize: 12,
                }}>
                  <span style={{ color: 'var(--text-tertiary)' }}>NSE Benchmark:</span>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Nifty 50</span>
                  <span style={{ color: (benchmark?.pChange ?? 0.47) >= 0 ? 'var(--secondary)' : 'var(--danger)', fontWeight: 600 }}>
                    {(benchmark?.pChange ?? 0.47) >= 0 ? '+' : ''}{benchmark?.pChange ?? 0.47}%
                  </span>
                </div>
                <Link
                  href={`/dashboard/workspace?query=${encodeURIComponent(`/causal-shock Simulate crude oil and repo rate shocks on my portfolio across Energy and Banking sectors`)}`}
                  className="btn-primary"
                  style={{
                    padding: '6px 12px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6, textDecoration: 'none',
                  }}
                  title="Run multi-hop shockwave propagation in the AI Workspace"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 14 }}>psychology</span>
                  <span>Stress Test in AI Workspace</span>
                  <span className="material-symbols-outlined" style={{ fontSize: 13 }}>arrow_forward</span>
                </Link>
              </div>
            </div>

            {/* Sector Progress Bars */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              {sectorExposure.map(s => (
                <div key={s.name} style={{ background: 'var(--bg-elevated)', padding: '10px 12px', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{s.name}</span>
                    <span style={{ fontWeight: 600, color: s.color }}>{s.pct}%</span>
                  </div>
                  <div className="progress-track" style={{ height: 4 }}>
                    <div style={{ width: `${s.pct}%`, height: '100%', background: s.color, borderRadius: 'var(--radius-full)' }} />
                  </div>
                  <span style={{ fontSize: 10, color: 'var(--text-tertiary)', marginTop: 4, display: 'block' }}>
                    {formatINR(s.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* ─── Holdings Table ─── */}
          <div className="card" style={{ padding: 'var(--space-md)', overflow: 'hidden' }}>
            <h3 className="text-headline-sm" style={{ fontWeight: 600, marginBottom: 'var(--space-md)' }}>All Holdings</h3>

            {/* Mobile Card List */}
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, cursor: 'pointer', flex: 1 }}
                      onClick={() => { setShowTradeModal(h.holdingId); setTradeType('BUY'); }}>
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
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <button onClick={() => openHistory(h.holdingId)} title="History"
                          style={{ color: 'var(--text-tertiary)', padding: 2, borderRadius: 'var(--radius-xs)', background: 'none', border: 'none', cursor: 'pointer' }}>
                          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>history</span>
                        </button>
                        <button onClick={() => handleDeleteHolding(h.holdingId)} title="Remove"
                          style={{ color: 'var(--text-tertiary)', padding: 2, borderRadius: 'var(--radius-xs)', opacity: 0.6, background: 'none', border: 'none', cursor: 'pointer' }}>
                          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>close</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="desktop-only" style={{ overflowX: 'auto', width: '100%' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    {['Name', 'Type', 'Invested', 'Current', 'Return', 'SIP/mo', ''].map(h => (
                      <th key={h} className="text-label-sm" style={{
                        textAlign: 'left', padding: '10px 12px',
                        color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 500,
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {holdings.map((h, i) => (
                    <tr key={h.holdingId || i} style={{ borderBottom: '1px solid var(--border-subtle)', transition: 'background var(--transition-fast)', cursor: 'pointer' }}
                      onClick={() => { setShowTradeModal(h.holdingId); setTradeType('BUY'); }}>
                      <td className="text-label-md" style={{ padding: '10px 12px', fontWeight: 500 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span>{h.name}</span>
                          {h.priceTag && (
                            <span style={{
                              fontSize: 10,
                              padding: '1px 6px',
                              borderRadius: 'var(--radius-xs)',
                              background: h.priceTag.startsWith('Live') || h.priceTag.startsWith('^') || h.priceTag.includes('AMFI') || h.priceTag.endsWith('.NS')
                                ? 'rgba(62, 222, 178, 0.12)'
                                : 'var(--bg-elevated)',
                              color: h.priceTag.startsWith('Live') || h.priceTag.startsWith('^') || h.priceTag.includes('AMFI') || h.priceTag.endsWith('.NS')
                                ? 'var(--secondary)'
                                : 'var(--text-tertiary)',
                              fontFamily: 'var(--font-mono)',
                              fontWeight: 500,
                            }}>
                              {h.priceTag}
                            </span>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: '10px 12px' }}><span className="badge">{h.type}</span></td>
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
                      <td className="text-body-sm" style={{ padding: '10px 12px', color: 'var(--text-secondary)' }}>
                        {h.monthlySIP > 0 ? formatINR(h.monthlySIP) : '—'}
                      </td>
                      <td style={{ padding: '10px 8px' }} onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <button onClick={() => openHistory(h.holdingId)} title="Transaction History"
                            style={{ color: 'var(--text-tertiary)', padding: 4, borderRadius: 'var(--radius-xs)', opacity: 0.6, transition: 'all var(--transition-fast)', background: 'none', border: 'none', cursor: 'pointer' }}
                            onMouseOver={e => { e.currentTarget.style.color = 'var(--primary)'; e.currentTarget.style.opacity = '1'; }}
                            onMouseOut={e => { e.currentTarget.style.color = 'var(--text-tertiary)'; e.currentTarget.style.opacity = '0.6'; }}>
                            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>history</span>
                          </button>
                          <button onClick={() => handleDeleteHolding(h.holdingId)} title="Remove"
                            style={{ color: 'var(--text-tertiary)', padding: 4, borderRadius: 'var(--radius-xs)', opacity: 0.5, transition: 'all var(--transition-fast)', background: 'none', border: 'none', cursor: 'pointer' }}
                            onMouseOver={e => { e.currentTarget.style.color = 'var(--danger)'; e.currentTarget.style.opacity = '1'; }}
                            onMouseOut={e => { e.currentTarget.style.color = 'var(--text-tertiary)'; e.currentTarget.style.opacity = '0.5'; }}>
                            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>close</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ marginTop: 'var(--space-md)', paddingTop: 'var(--space-sm)', borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span className="text-body-sm" style={{ color: 'var(--text-tertiary)' }}>{holdings.length} position{holdings.length !== 1 ? 's' : ''} tracked</span>
              <span className="text-body-sm" style={{ color: 'var(--text-tertiary)' }}>
                {totalMonthlySIP > 0 ? `Total SIP: ${formatINRFull(totalMonthlySIP)}/mo` : 'No SIP configured'}
              </span>
            </div>
          </div>
        </>
      )}

      {/* ═══ Add Holding Modal ═══ */}
      {showAddModal && (
        <div onClick={() => setShowAddModal(false)} style={{ position: 'fixed', inset: 0, zIndex: 9998, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="modal-card" onClick={e => e.stopPropagation()} style={{ width: 460, maxWidth: '90vw', maxHeight: '90vh', overflowY: 'auto', background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', boxShadow: '0 24px 64px rgba(0,0,0,0.5)', padding: 'var(--space-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
              <h3 className="text-headline-sm" style={{ fontWeight: 600 }}>Add Holding</h3>
              <button onClick={() => setShowAddModal(false)} style={{ color: 'var(--text-tertiary)', padding: 4, background: 'none', border: 'none', cursor: 'pointer' }}><span className="material-symbols-outlined" style={{ fontSize: 18 }}>close</span></button>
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
              <div className="resp-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                  <label className="label">Monthly SIP (₹)</label>
                  <input className="input" type="number" placeholder="e.g. 5000 (optional)" value={newHolding.monthlySIP} onChange={e => setNewHolding({ ...newHolding, monthlySIP: e.target.value })} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                  <label className="label">Target Allocation (%)</label>
                  <input className="input" type="number" placeholder="e.g. 40 (optional)" value={newHolding.targetPct} onChange={e => setNewHolding({ ...newHolding, targetPct: e.target.value })} />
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

      {/* ═══ Trade Modal (Buy / Sell) ═══ */}
      {showTradeModal && tradeHolding && (
        <div onClick={() => { setShowTradeModal(null); setTradeAmount(''); setTradeNote(''); }} style={{ position: 'fixed', inset: 0, zIndex: 9998, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="modal-card" onClick={e => e.stopPropagation()} style={{ width: 440, maxWidth: '90vw', maxHeight: '90vh', overflowY: 'auto', background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', boxShadow: '0 24px 64px rgba(0,0,0,0.5)', padding: 'var(--space-lg)' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
              <div>
                <h3 className="text-headline-sm" style={{ fontWeight: 600 }}>{tradeHolding.name}</h3>
                <p className="text-body-sm" style={{ color: 'var(--text-tertiary)' }}>
                  {tradeHolding.type} · Current: {formatINRFull(tradeHolding.current)}
                </p>
              </div>
              <button onClick={() => { setShowTradeModal(null); setTradeAmount(''); setTradeNote(''); }} style={{ color: 'var(--text-tertiary)', padding: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>close</span>
              </button>
            </div>

            {/* Buy/Sell Toggle */}
            <div style={{ display: 'flex', gap: 4, marginBottom: 'var(--space-md)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-sm)', padding: 4 }}>
              {['BUY', 'SELL'].map(t => (
                <button key={t} onClick={() => setTradeType(t)} style={{
                  flex: 1, padding: '8px 0', borderRadius: 'var(--radius-xs)', fontWeight: 600, fontSize: 13,
                  background: tradeType === t ? (t === 'BUY' ? 'var(--secondary)' : 'var(--danger)') : 'transparent',
                  color: tradeType === t ? 'var(--bg-base)' : 'var(--text-secondary)',
                  transition: 'all var(--transition-fast)', border: 'none', cursor: 'pointer',
                }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 14, verticalAlign: 'middle', marginRight: 4 }}>
                    {t === 'BUY' ? 'add_circle' : 'remove_circle'}
                  </span>
                  {t === 'BUY' ? 'Invest More' : 'Sell / Redeem'}
                </button>
              ))}
            </div>

            {/* Quick Amount Chips */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 'var(--space-md)', flexWrap: 'wrap' }}>
              {[5000, 10000, 25000, 50000].map(amt => (
                <button key={amt} onClick={() => setTradeAmount(String(amt))} style={{
                  padding: '6px 14px', borderRadius: 'var(--radius-sm)', fontSize: 12, fontWeight: 600,
                  background: Number(tradeAmount) === amt ? (tradeType === 'BUY' ? 'rgba(62,222,178,0.15)' : 'rgba(255,100,100,0.15)') : 'var(--bg-elevated)',
                  color: Number(tradeAmount) === amt ? (tradeType === 'BUY' ? 'var(--secondary)' : 'var(--danger)') : 'var(--text-secondary)',
                  border: Number(tradeAmount) === amt ? `1px solid ${tradeType === 'BUY' ? 'rgba(62,222,178,0.3)' : 'rgba(255,100,100,0.3)'}` : '1px solid var(--border-subtle)',
                  cursor: 'pointer', transition: 'all var(--transition-fast)',
                }}>
                  {tradeType === 'BUY' ? '+' : '-'}₹{(amt / 1000)}K
                </button>
              ))}
            </div>

            {/* Amount Input */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)', marginBottom: 'var(--space-md)' }}>
              <label className="label">{tradeType === 'BUY' ? 'Investment' : 'Redemption'} Amount (₹)</label>
              <input className="input" type="number" placeholder="Enter amount" value={tradeAmount}
                onChange={e => setTradeAmount(e.target.value)}
                style={{ fontSize: 16, fontWeight: 600 }} />
              {tradeType === 'SELL' && Number(tradeAmount) > (tradeHolding.current || 0) && (
                <p className="text-body-sm" style={{ color: 'var(--danger)', marginTop: 2 }}>
                  Exceeds current value ({formatINRFull(tradeHolding.current)})
                </p>
              )}
            </div>

            {/* Note */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)', marginBottom: 'var(--space-lg)' }}>
              <label className="label">Note (optional)</label>
              <input className="input" type="text" placeholder="e.g. Monthly top-up, Partial booking..."
                value={tradeNote} onChange={e => setTradeNote(e.target.value)} />
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
              <button onClick={() => openHistory(showTradeModal)} className="btn-ghost" style={{ padding: '10px 16px', flex: 0 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 14 }}>history</span> History
              </button>
              <button onClick={handleTrade}
                disabled={trading || !Number(tradeAmount) || Number(tradeAmount) <= 0 || (tradeType === 'SELL' && Number(tradeAmount) > (tradeHolding.current || 0))}
                className="btn-primary"
                style={{
                  flex: 1, justifyContent: 'center', padding: '10px',
                  background: tradeType === 'SELL' ? 'var(--danger)' : undefined,
                  opacity: (trading || !Number(tradeAmount) || Number(tradeAmount) <= 0) ? 0.5 : 1,
                  cursor: (trading || !Number(tradeAmount)) ? 'not-allowed' : 'pointer',
                }}>
                {trading
                  ? <><span className="material-symbols-outlined animate-spin" style={{ fontSize: 16 }}>progress_activity</span> Processing...</>
                  : <><span className="material-symbols-outlined" style={{ fontSize: 16 }}>{tradeType === 'BUY' ? 'add_circle' : 'remove_circle'}</span> {tradeType === 'BUY' ? 'Invest' : 'Sell'} {Number(tradeAmount) > 0 ? formatINRFull(Number(tradeAmount)) : ''}</>
                }
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ SIP Confirmation Dialog ═══ */}
      {showSIPConfirm && (
        <div onClick={() => setShowSIPConfirm(false)} style={{ position: 'fixed', inset: 0, zIndex: 9998, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="modal-card" onClick={e => e.stopPropagation()} style={{ width: 420, maxWidth: '90vw', background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', boxShadow: '0 24px 64px rgba(0,0,0,0.5)', padding: 'var(--space-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 'var(--space-md)' }}>
              <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-sm)', background: 'rgba(62,222,178,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--secondary)' }}>bolt</span>
              </div>
              <div>
                <h3 className="text-headline-sm" style={{ fontWeight: 600 }}>Process Monthly SIP</h3>
                <p className="text-body-sm" style={{ color: 'var(--text-tertiary)' }}>Total: {formatINRFull(totalMonthlySIP)} across {sipHoldings.length} holding{sipHoldings.length !== 1 ? 's' : ''}</p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 'var(--space-lg)', padding: '12px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-elevated)' }}>
              {sipHoldings.map(h => (
                <div key={h.holdingId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0' }}>
                  <span className="text-body-sm" style={{ color: 'var(--text-secondary)' }}>{h.name}</span>
                  <span className="text-label-sm" style={{ color: 'var(--secondary)', fontWeight: 600 }}>+{formatINRFull(h.monthlySIP)}</span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
              <button onClick={() => setShowSIPConfirm(false)} className="btn-ghost" style={{ flex: 1, padding: '10px', justifyContent: 'center' }}>Cancel</button>
              <button onClick={handleSIPRun} disabled={sipRunning} className="btn-primary" style={{ flex: 1, padding: '10px', justifyContent: 'center' }}>
                {sipRunning
                  ? <><span className="material-symbols-outlined animate-spin" style={{ fontSize: 16 }}>progress_activity</span> Processing...</>
                  : <><span className="material-symbols-outlined" style={{ fontSize: 16 }}>bolt</span> Run SIP</>
                }
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ Rebalance Modal ═══ */}
      {showRebalance && (
        <div onClick={() => { setShowRebalance(false); setRebalancePlan(null); setRebalanceExecuted(false); }} style={{ position: 'fixed', inset: 0, zIndex: 9998, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="modal-card" onClick={e => e.stopPropagation()} style={{ width: 560, maxWidth: '90vw', maxHeight: '90vh', overflowY: 'auto', background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', boxShadow: '0 24px 64px rgba(0,0,0,0.5)', padding: 'var(--space-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
              <div>
                <h3 className="text-headline-sm" style={{ fontWeight: 600 }}>Portfolio Rebalance</h3>
                <p className="text-body-sm" style={{ color: 'var(--text-tertiary)' }}>
                  {rebalanceExecuted ? 'Rebalance applied successfully' : 'Calculated buy/sell orders to match your target allocation'}
                </p>
              </div>
              <button onClick={() => { setShowRebalance(false); setRebalancePlan(null); setRebalanceExecuted(false); }} style={{ color: 'var(--text-tertiary)', padding: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>close</span>
              </button>
            </div>

            {rebalancing && !rebalancePlan ? (
              <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-tertiary)' }}>
                <span className="material-symbols-outlined animate-spin" style={{ fontSize: 20, display: 'block', margin: '0 auto 8px' }}>progress_activity</span>
                <span className="text-body-sm">Calculating optimal trades...</span>
              </div>
            ) : rebalancePlan ? (
              <>
                {/* Holdings breakdown table */}
                <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 'var(--space-md)' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      {['Holding', 'Current %', 'Target %', 'Action'].map(h => (
                        <th key={h} className="text-label-sm" style={{ textAlign: 'left', padding: '8px 10px', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 500 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(rebalancePlan.holdings || []).filter(h => h.targetPct > 0).map(h => (
                      <tr key={h.holdingId} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td className="text-label-md" style={{ padding: '8px 10px', fontWeight: 500 }}>{h.name}</td>
                        <td className="text-body-sm" style={{ padding: '8px 10px' }}>{h.currentPct}%</td>
                        <td className="text-body-sm" style={{ padding: '8px 10px' }}>{h.targetPct}%</td>
                        <td style={{ padding: '8px 10px' }}>
                          {h.action === 'BUY' ? (
                            <span className="text-label-sm" style={{ color: 'var(--secondary)', fontWeight: 600 }}>Buy +{formatINRFull(Math.abs(h.delta))}</span>
                          ) : h.action === 'SELL' ? (
                            <span className="text-label-sm" style={{ color: 'var(--danger)', fontWeight: 600 }}>Sell -{formatINRFull(Math.abs(h.delta))}</span>
                          ) : (
                            <span className="text-label-sm" style={{ color: 'var(--text-tertiary)' }}>Balanced</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {rebalancePlan.orders?.length > 0 && !rebalanceExecuted ? (
                  <>
                    <div style={{ padding: '10px 14px', borderRadius: 'var(--radius-xs)', background: 'rgba(135, 129, 255, 0.08)', border: '1px solid rgba(135, 129, 255, 0.2)', marginBottom: 'var(--space-md)' }}>
                      <p className="text-body-sm" style={{ color: 'var(--text-secondary)', margin: 0 }}>
                        <span className="material-symbols-outlined" style={{ fontSize: 14, verticalAlign: 'middle', marginRight: 4 }}>info</span>
                        {rebalancePlan.orders.length} trade{rebalancePlan.orders.length !== 1 ? 's' : ''} needed to reach your target allocation.
                      </p>
                    </div>
                    <button onClick={handleExecuteRebalance} disabled={rebalancing} className="btn-primary"
                      style={{ width: '100%', justifyContent: 'center', padding: '10px' }}>
                      {rebalancing
                        ? <><span className="material-symbols-outlined animate-spin" style={{ fontSize: 16 }}>progress_activity</span> Executing...</>
                        : <><span className="material-symbols-outlined" style={{ fontSize: 16 }}>bolt</span> Execute 1-Click Rebalance</>
                      }
                    </button>
                  </>
                ) : rebalanceExecuted ? (
                  <div style={{ padding: '14px', borderRadius: 'var(--radius-sm)', background: 'rgba(62,222,178,0.1)', border: '1px solid rgba(62,222,178,0.25)', textAlign: 'center' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 20, color: 'var(--secondary)', marginBottom: 4, display: 'block' }}>check_circle</span>
                    <p className="text-label-md" style={{ color: 'var(--secondary)', fontWeight: 600, margin: 0 }}>Rebalance applied successfully</p>
                  </div>
                ) : (
                  <div style={{ padding: '10px 14px', borderRadius: 'var(--radius-xs)', background: 'rgba(62,222,178,0.08)', border: '1px solid rgba(62,222,178,0.2)' }}>
                    <p className="text-body-sm" style={{ color: 'var(--text-secondary)', margin: 0 }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 14, verticalAlign: 'middle', marginRight: 4 }}>check_circle</span>
                      Portfolio is already balanced within tolerance. No trades needed.
                    </p>
                  </div>
                )}
              </>
            ) : null}
          </div>
        </div>
      )}

      {/* ═══ Transaction History Drawer ═══ */}
      {showHistory && (
        <div onClick={() => { setShowHistory(null); setTxHistory([]); }} style={{ position: 'fixed', inset: 0, zIndex: 9998, background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(3px)', display: 'flex', justifyContent: 'flex-end' }}>
          <div className="modal-card" onClick={e => e.stopPropagation()} style={{
            width: 380, maxWidth: '90vw', height: '100vh',
            background: 'var(--bg-card)', borderLeft: '1px solid var(--border-subtle)',
            padding: 'var(--space-lg)', overflowY: 'auto',
            animation: 'slideInRight 0.25s ease',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
              <div>
                <h3 className="text-headline-sm" style={{ fontWeight: 600 }}>Transaction History</h3>
                {historyHolding && (
                  <p className="text-body-sm" style={{ color: 'var(--text-tertiary)' }}>{historyHolding.name}</p>
                )}
              </div>
              <button onClick={() => { setShowHistory(null); setTxHistory([]); }} style={{ color: 'var(--text-tertiary)', padding: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>close</span>
              </button>
            </div>

            {txLoading ? (
              <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-tertiary)' }}>
                <span className="material-symbols-outlined animate-spin" style={{ fontSize: 18, display: 'block', margin: '0 auto 8px' }}>progress_activity</span>
                <span className="text-body-sm">Loading...</span>
              </div>
            ) : txHistory.length === 0 ? (
              <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-tertiary)' }}>
                <span className="material-symbols-outlined" style={{ fontSize: 28, opacity: 0.4, display: 'block', marginBottom: 8 }}>receipt_long</span>
                <span className="text-body-sm">No transactions yet</span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {txHistory.map(tx => {
                  const isBuy = tx.type === 'BUY';
                  return (
                    <div key={tx.txId} style={{
                      padding: '10px 12px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-elevated)',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 28, height: 28, borderRadius: 'var(--radius-xs)',
                          background: isBuy ? 'rgba(62,222,178,0.12)' : 'rgba(255,100,100,0.12)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          <span className="material-symbols-outlined" style={{ fontSize: 14, color: isBuy ? 'var(--secondary)' : 'var(--danger)' }}>
                            {isBuy ? 'add_circle' : 'remove_circle'}
                          </span>
                        </div>
                        <div>
                          <p className="text-label-sm" style={{ fontWeight: 600, marginBottom: 2, color: isBuy ? 'var(--secondary)' : 'var(--danger)' }}>
                            {isBuy ? '+' : '-'}{formatINRFull(tx.amount)}
                          </p>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span className="text-body-sm" style={{ color: 'var(--text-tertiary)', fontSize: 11 }}>
                              {formatDate(tx.date)}
                            </span>
                            <span style={{
                              fontSize: 10, fontWeight: 600, padding: '1px 6px', borderRadius: 'var(--radius-xs)',
                              background: `${SOURCE_COLORS[tx.source] || 'var(--text-tertiary)'}20`,
                              color: SOURCE_COLORS[tx.source] || 'var(--text-tertiary)',
                            }}>
                              {SOURCE_LABELS[tx.source] || tx.source}
                            </span>
                          </div>
                        </div>
                      </div>
                      {tx.note && (
                        <span className="text-body-sm" style={{ color: 'var(--text-tertiary)', fontSize: 11, maxWidth: 100, textAlign: 'right', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {tx.note}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
      {/* ─── Toast Feedback ─── */}
      {toast && (
        <div style={{
          position: 'fixed', bottom: 32, left: '50%', transform: 'translateX(-50%)',
          padding: '10px 20px', borderRadius: 'var(--radius-sm)',
          background: toast.type === 'error' ? 'var(--danger)' : toast.type === 'info' ? 'var(--bg-elevated)' : 'var(--secondary-container)',
          color: toast.type === 'error' ? '#fff' : toast.type === 'info' ? 'var(--text-primary)' : 'var(--on-secondary-container)',
          border: toast.type === 'info' ? '1px solid var(--border-subtle)' : 'none',
          display: 'flex', alignItems: 'center', gap: 8,
          fontFamily: 'var(--font-heading)', fontSize: 13, fontWeight: 500,
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)', zIndex: 99999,
        }}>
          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
            {toast.type === 'error' ? 'error' : toast.type === 'info' ? 'info' : 'check_circle'}
          </span>
          {toast.message}
        </div>
      )}
    </div>
  );
}
