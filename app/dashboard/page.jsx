'use client';

import Link from 'next/link';
import { useEffect, useState, useCallback } from 'react';
import GoalIcon from '../../components/common/GoalIcon';

function formatINR(num) {
  if (num === null || num === undefined) return '—';
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(1)}Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`;
  return `₹${num.toLocaleString('en-IN')}`;
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export default function DashboardHome() {
  const [profile, setProfile] = useState(null);
  const [goals, setGoals] = useState(null);
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [market, setMarket] = useState(null);
  const [marketRefreshing, setMarketRefreshing] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch('/api/profile').then(r => r.json()).catch(() => null),
      fetch('/api/goals').then(r => r.json()).catch(() => null),
      fetch('/api/portfolio').then(r => r.json()).catch(() => null),
      fetch('/api/market').then(r => r.json()).catch(() => null),
    ]).then(([profileData, goalsData, portfolioData, marketData]) => {
      if (profileData?.profile) setProfile(profileData.profile);
      if (goalsData?.goals) setGoals(goalsData.goals);
      if (portfolioData?.holdings) setPortfolio(portfolioData.holdings);
      if (marketData?.data) setMarket(marketData.data);
    }).finally(() => setLoading(false));
  }, []);

  const handleRefreshMarket = useCallback(async () => {
    setMarketRefreshing(true);
    try {
      const res = await fetch('/api/market?refresh=true');
      const data = await res.json();
      if (data?.data) setMarket(data.data);
    } catch (e) {
      console.error('Failed to refresh market data:', e);
    }
    setMarketRefreshing(false);
  }, []);

  const monthlyIncome = profile?.monthlyIncome || 0;
  const monthlyExpenses = profile?.monthlyExpenses || 0;
  const monthlySavings = monthlyIncome - monthlyExpenses;
  const savingsRate = monthlyIncome > 0 ? Math.round((monthlySavings / monthlyIncome) * 100) : 0;
  const dtiRatio = monthlyIncome > 0 ? Math.round((monthlyExpenses / monthlyIncome) * 100) : 0;

  const totalInvested = (portfolio || []).reduce((sum, h) => sum + (h.invested || 0), 0);
  const totalCurrent = (portfolio || []).reduce((sum, h) => sum + (h.current || 0), 0);
  const cashBalance = profile?.cashBalance ?? 0;
  const netWorth = totalCurrent + cashBalance;
  const portfolioReturn = totalInvested > 0 ? Math.round(((totalCurrent - totalInvested) / totalInvested) * 1000) / 10 : 0;
  const activeGoals = (goals || []).filter(g => g.status === 'ACTIVE' || !g.status).length;
  const allGoals = (goals || []).length;

  const userName = profile?.name || 'Rishi';

  const statCards = [
    {
      label: 'Net Worth', value: formatINR(netWorth ?? 0),
      badge: `${portfolioReturn >= 0 ? '+' : ''}${portfolioReturn}%`,
      icon: 'account_balance_wallet', iconBg: 'rgba(135, 129, 255, 0.15)', iconColor: 'var(--primary)',
      positive: portfolioReturn >= 0,
    },
    {
      label: 'Monthly Savings', value: formatINR(monthlySavings ?? 0),
      badge: `${savingsRate}% rate`,
      icon: 'trending_up', iconBg: 'rgba(62, 222, 178, 0.15)', iconColor: 'var(--secondary)',
      positive: true,
    },
    {
      label: 'Active Goals', value: `${activeGoals}`,
      badge: `${allGoals} total`,
      icon: 'track_changes', iconBg: 'rgba(255, 183, 133, 0.15)', iconColor: 'var(--tertiary)',
      positive: true,
    },
    {
      label: 'Expense Ratio', value: `${dtiRatio}%`,
      badge: dtiRatio <= 50 ? 'Healthy' : 'High',
      icon: 'bar_chart', iconBg: 'rgba(135, 129, 255, 0.15)', iconColor: 'var(--primary)',
      positive: dtiRatio <= 50,
    },
  ];

  const quickActions = [
    { href: '/dashboard/health', icon: 'favorite', title: 'Financial Health', desc: 'Check your wellness score', iconBg: 'rgba(62, 222, 178, 0.1)', iconColor: 'var(--secondary)' },
    { href: '/dashboard/goals', icon: 'adjust', title: 'Goal Planner', desc: 'Track your financial goals', iconBg: 'rgba(0, 194, 151, 0.15)', iconColor: 'var(--secondary)' },
    { href: '/dashboard/portfolio', icon: 'pie_chart', title: 'Portfolio', desc: 'Analyze your investments', iconBg: 'rgba(135, 129, 255, 0.15)', iconColor: 'var(--primary)' },
    { href: '/dashboard/workspace', icon: 'psychology', title: 'AI Advisor', desc: 'Get personalized guidance', iconBg: 'rgba(255, 183, 133, 0.1)', iconColor: 'var(--tertiary, #ffb785)' },
  ];

  const activeGoalList = (goals || []).filter(g => g.status === 'ACTIVE' || !g.status).slice(0, 3);

  const displayGoals = activeGoalList;

  const marketItems = [
    { label: market?.nifty?.label || 'NIFTY 50', value: market?.nifty?.value || '—', change: market?.nifty?.change || '', up: market?.nifty?.up !== false },
    { label: market?.sensex?.label || 'SENSEX', value: market?.sensex?.value || '—', change: market?.sensex?.change || '', up: market?.sensex?.up !== false },
    { label: market?.gold?.label || 'USD/INR', value: market?.gold?.value || '—', change: market?.gold?.change || '', up: market?.gold?.up ?? true },
  ];

  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* ═══ 1. WELCOME BANNER (Stitch exact: text left, CTA far right) ═══ */}
      <div className="card dash-welcome" style={{ padding: 24, display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="text-label-sm" style={{ color: 'var(--tertiary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {getGreeting()}
          </span>
          <h1 className="text-headline-lg dash-welcome-title" style={{ color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
            Welcome back, {userName.split(' ')[0]} 👋
          </h1>
          <p className="text-body-md dash-welcome-desc" style={{ color: 'var(--text-secondary)' }}>
            {loading
              ? 'Loading your financial dashboard...'
              : `Your portfolio is worth ${formatINR(totalCurrent ?? 0)}. You have ${activeGoals} active goal${activeGoals !== 1 ? 's' : ''} in progress.`
            }
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
          <Link href="/dashboard/workspace" className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 16px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>auto_awesome</span>
            <span>Open AI Workspace</span>
          </Link>
        </div>
      </div>

      {/* ═══ 2. STAT CARDS (Stitch FinPilot Design System: Icon+Badge top, Value+Label bottom) ═══ */}
      <div className="dash-stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        {statCards.map((stat) => (
          <div key={stat.label} className="card dash-stat-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
            {/* Top row: Icon on left, Badge on right */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ width: 32, height: 32, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', background: stat.iconBg, color: stat.iconColor, flexShrink: 0 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>{stat.icon}</span>
              </div>
              <span className="dash-stat-badge" style={{
                display: 'inline-flex', alignItems: 'center', gap: 2,
                padding: '2px 7px', borderRadius: 4, fontSize: 11, fontWeight: 500,
                fontFamily: 'var(--font-heading)',
                background: stat.positive ? 'rgba(62, 222, 178, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                color: stat.positive ? 'var(--secondary)' : 'var(--danger)',
                border: `1px solid ${stat.positive ? 'rgba(62, 222, 178, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
                whiteSpace: 'nowrap',
              }}>
                {stat.positive && <span className="material-symbols-outlined" style={{ fontSize: 12 }}>trending_up</span>}
                {stat.badge}
              </span>
            </div>

            {/* Bottom block: Big Value + Label underneath */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span className="dash-stat-value text-headline-lg" style={{ fontWeight: 700, letterSpacing: '-0.01em', lineHeight: 1.2 }}>{stat.value}</span>
              <span className="dash-stat-label text-label-sm" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{stat.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* ═══ 3. TWO-COLUMN ROW (Stitch exact: 5:7 grid) ═══ */}
      <div className="dash-two-col" style={{ display: 'grid', gridTemplateColumns: '5fr 7fr', gap: 24, alignItems: 'start' }}>
        {/* Left Column: Quick Actions (5 cols) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h2 className="text-label-lg" style={{ fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0 2px' }}>Quick Actions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {quickActions.map((action) => (
              <Link key={action.title} href={action.href} className="card dash-quick-action" style={{
                padding: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                textDecoration: 'none', transition: 'all var(--transition-fast)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', background: action.iconBg, color: action.iconColor }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 20 }}>{action.icon}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span className="text-headline-sm" style={{ fontWeight: 500, lineHeight: 1 }}>{action.title}</span>
                    <span className="text-body-sm" style={{ color: 'var(--text-secondary)', marginTop: 4 }}>{action.desc}</span>
                  </div>
                </div>
                <span className="material-symbols-outlined" style={{ color: 'var(--text-tertiary)', fontSize: 20 }}>chevron_right</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Right Column: Goal Progress (7 cols) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 2px' }}>
            <h2 className="text-label-lg" style={{ fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Goal Progress</h2>
            <Link href="/dashboard/goals" className="text-label-sm" style={{ color: 'var(--primary)', transition: 'color var(--transition-fast)' }}>View All</Link>
          </div>
          <div className="card dash-goals-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 20 }}>
            {displayGoals.length > 0 ? displayGoals.map((goal, i) => {
              const progress = goal.target > 0 ? Math.min(100, Math.round((goal.current / goal.target) * 100)) : 0;
              const isComplete = progress >= 100;
              return (
                <div key={goal.goalId || i}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <GoalIcon icon={goal.emoji} size="sm" />
                        <span className="text-label-lg" style={{ fontWeight: 500 }}>{goal.name}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {isComplete ? (
                          <span className="text-label-md" style={{ color: 'var(--secondary)', fontFamily: 'var(--font-mono)', fontWeight: 500 }}>Completed ✓</span>
                        ) : (
                          <>
                            <span className="text-label-md" style={{ fontFamily: 'var(--font-mono)' }}>{formatINR(goal.current)}</span>
                            <span className="text-label-md" style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>/ {formatINR(goal.target)}</span>
                          </>
                        )}
                        <span className="text-label-md" style={{
                          fontFamily: 'var(--font-mono)', fontWeight: 600, marginLeft: 4,
                          color: progress >= 60 ? 'var(--secondary)' : 'var(--primary)',
                        }}>{progress}%</span>
                      </div>
                    </div>
                    {/* Stitch progress bar */}
                    <div style={{ width: '100%', height: 8, background: 'var(--bg-container)', borderRadius: 9999, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', borderRadius: 9999,
                        background: isComplete
                          ? 'var(--secondary)'
                          : 'linear-gradient(90deg, var(--primary-container, #8781ff), var(--secondary, #3edeb2))',
                        width: `${progress}%`, transition: 'width 0.5s ease-out',
                      }} />
                    </div>
                  </div>
                  {/* Divider between goals */}
                  {i < displayGoals.length - 1 && (
                    <div style={{ width: '100%', height: 1, background: 'var(--border-subtle)', marginTop: 20 }} />
                  )}
                </div>
              );
            }) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '24px 0' }}>
                <span className="material-symbols-outlined" style={{ fontSize: 36, color: 'var(--text-tertiary)' }}>flag</span>
                <span className="text-body-md" style={{ color: 'var(--text-secondary)', textAlign: 'center' }}>No active goals yet</span>
                <Link href="/dashboard/goals" className="btn-primary" style={{ padding: '8px 16px', fontSize: 13 }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span>
                  Create Your First Goal
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ═══ 4. MARKET SNAPSHOT (Stitch exact: monitoring icon, refresh button, 3 cols) ═══ */}
      <div className="card dash-market-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--text-secondary)' }}>monitoring</span>
            <span className="text-label-lg" style={{ fontWeight: 500 }}>Market Snapshot</span>
          </div>
          <button
            onClick={handleRefreshMarket}
            disabled={marketRefreshing}
            title="Refresh market data"
            style={{ padding: 4, borderRadius: 4, color: 'var(--text-secondary)', transition: 'all var(--transition-fast)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <span className={`material-symbols-outlined${marketRefreshing ? ' animate-spin' : ''}`} style={{ fontSize: 18 }}>refresh</span>
          </button>
        </div>
        <div className="dash-market-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, paddingTop: 4 }}>
          {marketItems.map((m, i) => (
            <div key={m.label} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              ...(i < 2 ? { paddingRight: 16, borderRight: '1px solid var(--border-subtle)' } : {}),
              ...(i > 0 ? { paddingLeft: 16 } : {}),
            }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span className="text-label-sm" style={{ color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: 'var(--font-mono)' }}>{m.label}</span>
                <span className="text-headline-md" style={{ fontWeight: 600, marginTop: 2, fontFamily: 'var(--font-mono)' }}>{m.value}</span>
              </div>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 2,
                padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 500,
                fontFamily: 'var(--font-heading)',
                background: m.up ? 'rgba(62, 222, 178, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                color: m.up ? 'var(--secondary)' : 'var(--danger)',
                border: `1px solid ${m.up ? 'rgba(62, 222, 178, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: 13 }}>{m.up ? 'arrow_drop_up' : 'arrow_drop_down'}</span>
                {m.change}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
