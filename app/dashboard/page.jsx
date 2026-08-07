'use client';

import Link from 'next/link';
import { ArrowRight, Sparkles, Activity, Target, ShieldCheck, TrendingUp, Wallet, BarChart3, Clock, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';

function formatINR(num) {
  if (num === null || num === undefined) return '—';
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(1)}Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`;
  return `₹${num.toLocaleString('en-IN')}`;
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardHome() {
  const [mounted, setMounted] = useState(false);
  const [profile, setProfile] = useState(null);
  const [goals, setGoals] = useState(null);
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMounted(true);

    // Fetch live data from APIs in parallel
    Promise.all([
      fetch('/api/profile').then(r => r.json()).catch(() => null),
      fetch('/api/goals').then(r => r.json()).catch(() => null),
      fetch('/api/portfolio').then(r => r.json()).catch(() => null),
    ]).then(([profileData, goalsData, portfolioData]) => {
      if (profileData?.profile) setProfile(profileData.profile);
      if (goalsData?.goals) setGoals(goalsData.goals);
      if (portfolioData?.holdings) setPortfolio(portfolioData.holdings);
    }).finally(() => setLoading(false));
  }, []);

  // Compute live stats from real data
  const monthlyIncome = profile?.monthlyIncome || 0;
  const monthlyExpenses = profile?.monthlyExpenses || 0;
  const monthlySavings = monthlyIncome - monthlyExpenses;
  const savingsRate = monthlyIncome > 0 ? Math.round((monthlySavings / monthlyIncome) * 100) : 0;
  const dtiRatio = monthlyIncome > 0 ? Math.round((monthlyExpenses / monthlyIncome) * 100) : 0;

  const totalInvested = (portfolio || []).reduce((sum, h) => sum + (h.invested || 0), 0);
  const totalCurrent = (portfolio || []).reduce((sum, h) => sum + (h.current || 0), 0);
  const portfolioReturn = totalInvested > 0 ? Math.round(((totalCurrent - totalInvested) / totalInvested) * 1000) / 10 : 0;

  const activeGoals = (goals || []).filter(g => g.status === 'ACTIVE' || !g.status).length;

  const stats = [
    { label: 'Net Worth', value: formatINR(totalCurrent), change: `${portfolioReturn >= 0 ? '+' : ''}${portfolioReturn}%`, icon: Wallet, color: 'var(--primary)', positive: portfolioReturn >= 0 },
    { label: 'Monthly Savings', value: formatINR(monthlySavings), change: `${savingsRate}% rate`, icon: TrendingUp, color: 'var(--accent)', positive: savingsRate >= 20 },
    { label: 'Active Goals', value: `${activeGoals}`, change: `${(goals || []).length} total`, icon: Target, color: 'var(--success)', positive: true },
    { label: 'Debt-to-Income', value: `${dtiRatio}%`, change: dtiRatio <= 50 ? 'Healthy' : 'High', icon: BarChart3, color: dtiRatio <= 50 ? 'var(--success)' : 'var(--warning)', positive: dtiRatio <= 50 },
  ];

  const userName = profile?.name || 'there';

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '28px' }}>
      
      {/* Welcome Banner */}
      <div className="glass-panel" style={{ 
        padding: '36px 40px', position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(135deg, hsla(250, 60%, 15%, 0.8) 0%, hsla(230, 20%, 10%, 0.9) 100%)',
        opacity: mounted ? 1 : 0, animation: mounted ? 'fadeInUp 0.5s var(--ease-out) forwards' : 'none',
      }}>
        <div style={{ position: 'relative', zIndex: 1, maxWidth: '600px' }}>
          <p style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{getGreeting()}</p>
          <h2 style={{ fontSize: '1.75rem', marginBottom: '12px', fontWeight: 700 }}>Welcome back, {userName} 👋</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: '28px', lineHeight: 1.6 }}>
            {loading
              ? 'Loading your financial dashboard...'
              : totalCurrent > 0
                ? `Your portfolio is worth ${formatINR(totalCurrent)}. ${activeGoals > 0 ? `You have ${activeGoals} active goal${activeGoals > 1 ? 's' : ''} in progress.` : 'Set up your first financial goal to get started.'}`
                : 'Add your investments and goals to get personalized insights.'
            }
          </p>
          <Link href="/dashboard/workspace" className="btn-primary">
            <Sparkles size={18} /> Open AI Workspace
          </Link>
        </div>
        {/* Decorative gradient blob */}
        <div style={{
          position: 'absolute', right: '-8%', top: '-40%',
          width: '350px', height: '350px',
          background: 'var(--primary-glow)', filter: 'blur(80px)',
          borderRadius: '50%', zIndex: 0, opacity: 0.6,
        }} />
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
        {loading ? (
          <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px', color: 'var(--text-tertiary)', gap: '12px' }}>
            <Loader2 size={20} className="animate-spin" />
            Loading financial data...
          </div>
        ) : (
          stats.map((stat, i) => (
            <div key={stat.label} className="stat-card"
              style={{
                opacity: mounted ? 1 : 0,
                animation: mounted ? `fadeInUp 0.5s var(--ease-out) ${(i + 1) * 0.08}s forwards` : 'none',
              }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div style={{
                  width: '40px', height: '40px', borderRadius: '12px',
                  background: `${stat.color}15`, display: 'flex',
                  alignItems: 'center', justifyContent: 'center', color: stat.color,
                  border: `1px solid ${stat.color}25`,
                }}>
                  <stat.icon size={20} />
                </div>
                <span style={{
                  fontSize: '0.8rem', fontWeight: 600, padding: '4px 10px',
                  borderRadius: 'var(--radius-full)',
                  background: stat.positive ? 'var(--success-soft)' : 'var(--danger-soft)',
                  color: stat.positive ? 'var(--success)' : 'var(--danger)',
                }}>
                  {stat.change}
                </span>
              </div>
              <p style={{ color: 'var(--text-tertiary)', fontSize: '0.8rem', marginBottom: '4px', fontWeight: 500 }}>{stat.label}</p>
              <p style={{ fontSize: '1.5rem', fontWeight: 700, fontFamily: 'var(--font-display)' }}>{stat.value}</p>
            </div>
          ))
        )}
      </div>

      {/* Two Column: Quick Actions + Recent Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        
        {/* Quick Actions */}
        <div>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '16px', color: 'var(--text-secondary)' }}>Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { href: '/dashboard/health', icon: Activity, title: 'Financial Health', desc: 'Check your wellness score', color: 'var(--accent)' },
              { href: '/dashboard/goals', icon: Target, title: 'Goal Planner', desc: 'Track your financial goals', color: 'var(--success)' },
              { href: '/dashboard/portfolio', icon: ShieldCheck, title: 'Portfolio', desc: 'Analyze your investments', color: 'var(--primary)' },
            ].map((action, i) => (
              <Link key={action.title} href={action.href} className="glass-panel-sm" style={{
                padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px',
                textDecoration: 'none', transition: 'all var(--transition-fast)',
                opacity: mounted ? 1 : 0,
                animation: mounted ? `fadeInUp 0.4s var(--ease-out) ${0.3 + i * 0.08}s forwards` : 'none',
              }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
                  background: `${action.color}15`, display: 'flex',
                  alignItems: 'center', justifyContent: 'center', color: action.color,
                }}>
                  <action.icon size={18} />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '2px' }}>{action.title}</p>
                  <p style={{ color: 'var(--text-tertiary)', fontSize: '0.8rem' }}>{action.desc}</p>
                </div>
                <ArrowRight size={16} style={{ color: 'var(--text-tertiary)' }} />
              </Link>
            ))}
          </div>
        </div>

        {/* Goals Progress */}
        <div>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '16px', color: 'var(--text-secondary)' }}>Goal Progress</h3>
          <div className="glass-panel-sm" style={{ padding: '8px' }}>
            {loading ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px', color: 'var(--text-tertiary)', gap: '8px' }}>
                <Loader2 size={16} className="animate-spin" /> Loading goals...
              </div>
            ) : (goals || []).filter(g => g.status === 'ACTIVE' || !g.status).length === 0 ? (
              <div style={{ padding: '28px', textAlign: 'center', color: 'var(--text-tertiary)' }}>
                <Target size={24} style={{ margin: '0 auto 8px', opacity: 0.5 }} />
                <p style={{ fontSize: '0.85rem' }}>No active goals yet</p>
                <Link href="/dashboard/goals" style={{ fontSize: '0.8rem', color: 'var(--primary)', textDecoration: 'none' }}>
                  + Add your first goal
                </Link>
              </div>
            ) : (
              (goals || []).filter(g => g.status === 'ACTIVE' || !g.status).slice(0, 4).map((goal, i) => {
                const progress = goal.target > 0 ? Math.min(100, Math.round((goal.current / goal.target) * 100)) : 0;
                return (
                  <div key={goal.goalId || i} style={{
                    display: 'flex', alignItems: 'center', gap: '12px',
                    padding: '14px 16px', borderRadius: 'var(--radius-sm)',
                    opacity: mounted ? 1 : 0,
                    animation: mounted ? `fadeIn 0.4s var(--ease-out) ${0.4 + i * 0.08}s forwards` : 'none',
                  }}>
                    <span style={{ fontSize: '1.2rem' }}>{goal.emoji || '🎯'}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {goal.name}
                      </p>
                      <div style={{ background: 'var(--bg-elevated)', height: '6px', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{
                          width: `${progress}%`, height: '100%',
                          background: progress >= 80 ? 'var(--success)' : progress >= 40 ? 'var(--accent)' : 'var(--primary)',
                          borderRadius: '3px', transition: 'width 0.5s ease',
                        }} />
                      </div>
                    </div>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: progress >= 80 ? 'var(--success)' : 'var(--text-tertiary)', whiteSpace: 'nowrap' }}>
                      {progress}%
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
