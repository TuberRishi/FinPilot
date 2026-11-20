'use client';

import Link from 'next/link';
// Icons: Material Symbols Outlined (Stitch design system)
import { useEffect, useState, useMemo, useCallback } from 'react';
import GoalIcon, { GOAL_ICON_OPTIONS } from '../../../components/common/GoalIcon';
import { calculateGoalSIP } from '../../../src/lib/finance/tvmEngine.js';

function formatINR(num) {
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(1)}Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`;
  if (num >= 1000) return `₹${(num / 1000).toFixed(0)}K`;
  return `₹${num}`;
}

function formatINRFull(num) {
  return '₹' + (num || 0).toLocaleString('en-IN');
}

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function computeGoalFeasibility(goal) {
  const current = Number(goal.current || 0);
  const target = Number(goal.target || 0);
  const monthly = Number(goal.monthlyReq || 0);
  const isComplete = target > 0 && current >= target;

  if (isComplete) {
    return { status: 'achieved', label: 'Achieved', color: 'var(--secondary)', note: 'Milestone 100% funded' };
  }

  const remaining = Math.max(0, target - current);
  if (monthly <= 0) {
    return { status: 'paused', label: 'No SIP', color: 'var(--text-tertiary)', note: 'Set monthly SIP to calculate runway' };
  }

  // Calculate projected months using TVM monthly compounding (12% CAGR)
  let monthsToComplete = 0;
  let balance = current;
  const rMonthly = 0.12 / 12;
  while (balance < target && monthsToComplete < 600) {
    balance = balance * (1 + rMonthly) + monthly;
    monthsToComplete++;
  }
  monthsToComplete = Math.max(1, monthsToComplete);

  const completionDate = new Date();
  completionDate.setMonth(completionDate.getMonth() + monthsToComplete);
  const completionStr = completionDate.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });

  if (!goal.deadline) {
    return {
      status: 'pacing',
      label: `Pacing (~${monthsToComplete} mo)`,
      color: 'var(--primary)',
      note: `At ₹${monthly.toLocaleString('en-IN')}/mo with 12% compounding, completes by ${completionStr}`,
      completionStr,
      monthsToComplete,
    };
  }

  const deadlineDate = new Date(goal.deadline);
  if (isNaN(deadlineDate.getTime())) {
    return {
      status: 'pacing',
      label: `Pacing (~${monthsToComplete} mo)`,
      color: 'var(--primary)',
      note: `At ₹${monthly.toLocaleString('en-IN')}/mo with 12% compounding, completes by ${completionStr}`,
      completionStr,
      monthsToComplete,
    };
  }

  const now = new Date();
  const monthsToDeadline = Math.max(1, Math.round((deadlineDate - now) / (1000 * 60 * 60 * 24 * 30.4)));
  const yearsToDeadline = Math.max(0.08, monthsToDeadline / 12);

  // Invoke Canonical SSOT TVM Solver factoring inflation & compounding
  const tvmResult = calculateGoalSIP({
    targetAmount: target,
    years: yearsToDeadline,
    annualReturn: 12,
    currentSavings: current,
    inflationRate: 6,
  });

  const requiredMonthly = tvmResult.requiredMonthlySIP;

  if (monthly >= requiredMonthly || monthsToComplete <= monthsToDeadline) {
    return {
      status: 'on_track',
      label: 'On Track',
      color: 'var(--secondary)',
      note: `Reaches target by ${completionStr} (${Math.max(0, monthsToDeadline - monthsToComplete)} mo buffer)`,
      completionStr,
      monthsToComplete,
      requiredMonthly,
    };
  } else {
    const deficit = Math.max(0, requiredMonthly - monthly);
    return {
      status: 'at_risk',
      label: 'At Risk',
      color: 'var(--warning)',
      note: `Misses deadline by ${monthsToComplete - monthsToDeadline} mo. Increase SIP by +₹${deficit.toLocaleString('en-IN')}/mo for ₹${tvmResult.inflatedTarget.toLocaleString('en-IN')} target.`,
      deficit,
      requiredMonthly,
      completionStr,
      monthsToComplete,
    };
  }
}

export default function GoalsPage() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('all');
  const [newGoal, setNewGoal] = useState({
    name: '', emoji: 'track_changes', target: '', current: '', monthlyReq: '', deadline: '',
  });

  // Contribute modal state
  const [contributeGoal, setContributeGoal] = useState(null);
  const [contributeAmount, setContributeAmount] = useState('');
  const [contributeNote, setContributeNote] = useState('');
  const [contributing, setContributing] = useState(false);
  const [contributeSuccess, setContributeSuccess] = useState(null);

  // SIP run state
  const [sipRunning, setSipRunning] = useState(false);
  const [sipResult, setSipResult] = useState(null);
  const [showSipConfirm, setShowSipConfirm] = useState(false);

  // History drawer
  const [historyGoal, setHistoryGoal] = useState(null);

  // Toast state
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  useEffect(() => { fetchGoals(); fetchProfile(); }, []);

  const fetchGoals = async () => {
    try {
      const res = await fetch('/api/goals');
      const data = await res.json();
      setGoals(data.goals || []);
    } catch (err) {
      console.error('Failed to fetch goals:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/profile');
      const data = await res.json();
      if (data?.profile) setProfileData(data.profile);
    } catch (err) { console.error('Failed to fetch profile:', err); }
  };

  const handleAddGoal = async () => {
    if (!newGoal.name || !newGoal.target) return;
    setSaving(true);
    try {
      const res = await fetch('/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newGoal),
      });
      const data = await res.json();
      if (data.goal) {
        setGoals(prev => [data.goal, ...prev]);
        setShowModal(false);
        setNewGoal({ name: '', emoji: 'track_changes', target: '', current: '', monthlyReq: '', deadline: '' });
        showToast(`"${data.goal.name}" created successfully`);
      }
    } catch (err) {
      console.error('Failed to add goal:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteGoal = async (goalId) => {
    try {
      await fetch('/api/goals', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goalId }),
      });
      setGoals(prev => prev.filter(g => g.goalId !== goalId));
      showToast('Goal deleted');
    } catch (err) {
      console.error('Failed to delete goal:', err);
    }
  };

  // ─── Contribute Handler ───
  const handleContribute = async () => {
    const amount = Number(contributeAmount);
    if (!contributeGoal || !amount || amount <= 0) return;
    setContributing(true);
    setContributeSuccess(null);
    try {
      const res = await fetch('/api/goals/contribute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goalId: contributeGoal.goalId,
          amount,
          note: contributeNote || '',
          source: 'manual',
        }),
      });
      const data = await res.json();
      if (data.goal) {
        // Update local state with the returned goal
        setGoals(prev => prev.map(g => g.goalId === data.goal.goalId ? data.goal : g));
        setContributeSuccess(data);
        if (data.milestoneReached) {
          showToast(`${contributeGoal.name} completed! Milestone reached!`, 'milestone');
        } else {
          showToast(`${formatINRFull(amount)} added to "${contributeGoal.name}"`);
        }
        // Reset form but keep modal open to show success
        setContributeAmount('');
        setContributeNote('');
      }
    } catch (err) {
      console.error('Failed to contribute:', err);
      showToast('Failed to record contribution', 'error');
    } finally {
      setContributing(false);
    }
  };

  // ─── SIP Run Handler ───
  const handleSIPRun = async () => {
    setSipRunning(true);
    setShowSipConfirm(false);
    try {
      const res = await fetch('/api/goals/sip-run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      setSipResult(data);
      // Refresh goals to get updated values
      await fetchGoals();
      if (data.processedCount > 0) {
        showToast(data.message || `SIP processed: ${formatINRFull(data.totalAllocated)} across ${data.processedCount} goals`);
      } else {
        showToast('No active goals with monthly SIP requirements', 'info');
      }
    } catch (err) {
      console.error('SIP run failed:', err);
      showToast('Monthly SIP run failed', 'error');
    } finally {
      setSipRunning(false);
    }
  };

  const filteredGoals = useMemo(() => {
    if (filter === 'completed') return goals.filter(g => g.target > 0 && g.current >= g.target);
    if (filter === 'active') return goals.filter(g => !g.target || g.current < g.target);
    return goals;
  }, [goals, filter]);

  // Metrics
  const totalAllocation = goals.reduce((s, g) => s + (g.target || 0), 0);
  const totalMonthly = goals.reduce((s, g) => s + (g.monthlyReq || 0), 0);
  const avgFulfillment = goals.length > 0
    ? Math.round(goals.reduce((s, g) => s + (g.target > 0 ? Math.min(100, (g.current / g.target) * 100) : 0), 0) / goals.length)
    : 0;
  const completedCount = goals.filter(g => g.target > 0 && g.current >= g.target).length;

  // SIP-eligible goals for confirm dialog
  const sipEligible = goals.filter(g => g.status !== 'COMPLETED' && g.monthlyReq > 0 && (!g.target || g.current < g.target));
  const totalSipOutflow = sipEligible.reduce((s, g) => s + (g.monthlyReq || 0), 0);

  // Budget collision detection
  const cashBalance = profileData?.cashBalance ?? 0;
  const monthlyIncome = profileData?.monthlyIncome ?? 0;
  const monthlyExpenses = profileData?.monthlyExpenses ?? 0;
  const monthlySurplus = monthlyIncome - monthlyExpenses;
  const isBudgetOvercommitted = totalMonthly > 0 && monthlySurplus > 0 && totalMonthly > monthlySurplus;

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: 'var(--text-tertiary)', gap: 12 }}>
        <span className="material-symbols-outlined animate-spin" style={{ fontSize: 20 }}>progress_activity</span>
        <span className="text-body-md">Loading your goals...</span>
      </div>
    );
  }

  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>

      {/* ─── Toast Notification ─── */}
      {toast && (
        <div style={{
          position: 'fixed', top: 20, right: 20, zIndex: 10000,
          padding: '12px 20px', borderRadius: 'var(--radius-sm)',
          background: toast.type === 'milestone' ? 'rgba(62, 222, 178, 0.15)'
            : toast.type === 'error' ? 'rgba(255, 90, 90, 0.15)'
            : 'rgba(135, 129, 255, 0.15)',
          border: `1px solid ${toast.type === 'milestone' ? 'rgba(62, 222, 178, 0.3)'
            : toast.type === 'error' ? 'rgba(255, 90, 90, 0.3)'
            : 'rgba(135, 129, 255, 0.3)'}`,
          backdropFilter: 'blur(12px)',
          display: 'flex', alignItems: 'center', gap: 10,
          animation: 'fadeInDown 0.3s ease-out',
          maxWidth: 400,
        }}>
          <span className="material-symbols-outlined" style={{
            fontSize: 18,
            color: toast.type === 'milestone' ? 'var(--secondary)'
              : toast.type === 'error' ? 'var(--danger, #ff5a5a)'
              : 'var(--primary)',
          }}>
            {toast.type === 'milestone' ? 'celebration' : toast.type === 'error' ? 'error' : 'check_circle'}
          </span>
          <span className="text-body-sm" style={{ color: 'var(--text-primary)' }}>{toast.message}</span>
        </div>
      )}

      {/* ─── Header ─── */}
      <div className="goals-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
          <div style={{
            width: 36, height: 36, borderRadius: 'var(--radius-sm)',
            background: 'var(--bg-elevated)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)',
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>track_changes</span>
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h1 className="text-headline-lg" style={{ letterSpacing: '-0.01em', margin: 0 }}>Financial Goals</h1>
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
              Dynamic milestone feasibility, systematic step-up allocations, and live balance-sheet ledgers
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
          {/* ─── Process Monthly SIP Button ─── */}
          {sipEligible.length > 0 && (
            <button
              onClick={() => setShowSipConfirm(true)}
              disabled={sipRunning}
              style={{
                padding: '8px 16px', borderRadius: 'var(--radius-sm)',
                background: 'rgba(62, 222, 178, 0.1)',
                border: '1px solid rgba(62, 222, 178, 0.25)',
                color: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: 6,
                fontFamily: 'var(--font-heading)', fontSize: 13, fontWeight: 600,
                cursor: sipRunning ? 'not-allowed' : 'pointer',
                opacity: sipRunning ? 0.6 : 1,
                transition: 'all var(--transition-fast)',
              }}
            >
              {sipRunning
                ? <><span className="material-symbols-outlined animate-spin" style={{ fontSize: 16 }}>progress_activity</span> Processing...</>
                : <><span className="material-symbols-outlined" style={{ fontSize: 16 }}>bolt</span> Process Monthly SIP</>
              }
            </button>
          )}
          <button onClick={() => setShowModal(true)} className="btn-primary" style={{ padding: '8px 16px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span> Add Goal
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
            <span style={{ color: 'var(--text-secondary)' }}> — Your goal SIPs ({formatINR(totalMonthly)}/mo) exceed your disposable surplus ({formatINR(monthlySurplus)}/mo) by {formatINR(totalMonthly - monthlySurplus)}. Consider adjusting goal timelines.</span>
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

      {/* ─── Metric Row ─── */}
      <div className="resp-grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-md)' }}>
        {[
          { label: 'Total Allocation', value: formatINR(totalAllocation) },
          { label: 'Monthly Run-Rate', value: formatINR(totalMonthly) + '/mo' },
          { label: 'Avg Fulfillment', value: `${avgFulfillment}%` },
          { label: 'Milestones Reached', value: `${completedCount} / ${goals.length}` },
        ].map(m => (
          <div key={m.label} className="stat-card" style={{ padding: 'var(--space-md)' }}>
            <p className="text-label-sm" style={{ color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{m.label}</p>
            <p className="text-headline-sm" style={{ fontWeight: 600 }}>{m.value}</p>
          </div>
        ))}
      </div>

      {/* ─── Filter Tabs ─── */}
      <div style={{ display: 'flex', gap: 'var(--space-xs)', overflowX: 'auto', paddingBottom: 4, scrollbarWidth: 'none' }}>
        {[
          { key: 'all', label: `All (${goals.length})` },
          { key: 'active', label: `In Progress (${goals.filter(g => !g.target || g.current < g.target).length})` },
          { key: 'completed', label: `Completed (${completedCount})` },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setFilter(t.key)}
            style={{
              padding: '6px 12px', borderRadius: 'var(--radius-xs)',
              background: filter === t.key ? 'var(--bg-elevated)' : 'transparent',
              border: filter === t.key ? '1px solid var(--border-subtle)' : '1px solid transparent',
              color: filter === t.key ? 'var(--text-primary)' : 'var(--text-tertiary)',
              fontFamily: 'var(--font-heading)', fontSize: 12, fontWeight: 500,
              cursor: 'pointer', transition: 'all var(--transition-fast)',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ─── Empty State ─── */}
      {filteredGoals.length === 0 && (
        <div className="card" style={{ padding: '48px 32px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 'var(--radius-sm)',
            background: 'rgba(135, 129, 255, 0.12)', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: 24, color: 'var(--primary)' }}>track_changes</span>
          </div>
          <h3 className="text-headline-sm" style={{ fontWeight: 600 }}>No goals yet</h3>
          <p className="text-body-sm" style={{ color: 'var(--text-tertiary)', maxWidth: 400 }}>
            Set your first financial goal — whether it&apos;s a dream home, emergency fund, or new car.
          </p>
          <button onClick={() => setShowModal(true)} className="btn-primary" style={{ marginTop: 8, padding: '8px 20px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span> Create First Goal
          </button>
        </div>
      )}

      {/* ─── Goals Grid ─── */}
      <div className="resp-grid-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-md)' }}>
        {filteredGoals.map((goal, i) => {
          const progress = goal.target > 0 ? Math.round((goal.current / goal.target) * 100) : 0;
          const isComplete = progress >= 100;
          const remaining = Math.max(0, (goal.target || 0) - (goal.current || 0));
          const lastContribution = (goal.contributions || []).slice(-1)[0];
          const feasibility = computeGoalFeasibility(goal);

          return (
            <div key={goal.goalId || i} className="card" style={{ padding: 'var(--space-md)', position: 'relative', display: 'flex', flexDirection: 'column', gap: 12 }}>
              {/* Delete */}
              <button
                onClick={() => handleDeleteGoal(goal.goalId)}
                title="Delete goal"
                style={{
                  position: 'absolute', top: 10, right: 10,
                  padding: 4, borderRadius: 'var(--radius-xs)', color: 'var(--text-tertiary)',
                  transition: 'all var(--transition-fast)', opacity: 0.5,
                }}
                onMouseOver={e => { e.currentTarget.style.color = 'var(--danger)'; e.currentTarget.style.opacity = '1'; }}
                onMouseOut={e => { e.currentTarget.style.color = 'var(--text-tertiary)'; e.currentTarget.style.opacity = '0.5'; }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 14 }}>close</span>
              </button>

              {/* Top */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                  <GoalIcon icon={goal.emoji} size="md" />
                  <div style={{ minWidth: 0 }}>
                    <h3 className="text-headline-sm" style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{goal.name}</h3>
                    <p className="text-body-sm" style={{ color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 12 }}>calendar_today</span> {goal.deadline || 'No deadline'}
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', flexShrink: 0, paddingRight: 24 }}>
                  <span className="text-label-md" style={{ fontWeight: 600, color: isComplete ? 'var(--secondary)' : 'var(--primary)' }}>
                    {progress}%
                  </span>
                  <span className="text-label-sm" style={{ fontSize: 11, color: isComplete ? 'var(--secondary)' : 'var(--text-tertiary)' }}>
                    {isComplete ? 'Achieved' : 'On track'}
                  </span>
                </div>
              </div>

              {/* Progress — Stitch dual-gradient */}
              <div className="progress-track">
                <div
                  style={{
                    width: `${Math.min(progress, 100)}%`, height: '100%',
                    borderRadius: 'var(--radius-full)',
                    background: isComplete
                      ? 'var(--secondary)'
                      : 'linear-gradient(90deg, var(--primary-container, #8781ff), var(--secondary, #3edeb2))',
                    transition: 'width 0.8s var(--ease-out)',
                  }}
                />
              </div>

              {/* Stats row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <p className="text-label-sm" style={{ color: 'var(--text-tertiary)', marginBottom: 2 }}>Saved</p>
                  <p className="text-headline-sm" style={{ fontWeight: 600 }}>{formatINR(goal.current)}</p>
                </div>
                <div>
                  <p className="text-label-sm" style={{ color: 'var(--text-tertiary)', marginBottom: 2 }}>Target</p>
                  <p className="text-headline-sm" style={{ fontWeight: 600 }}>{formatINR(goal.target)}</p>
                </div>
              </div>

              {/* Dynamic TVM Feasibility Row */}
              <div style={{
                padding: '8px 12px',
                borderRadius: 'var(--radius-xs)',
                background: 'var(--bg-elevated)',
                border: `1px solid ${feasibility.status === 'at_risk' ? 'rgba(245, 158, 11, 0.3)' : feasibility.status === 'on_track' ? 'rgba(62, 222, 178, 0.25)' : 'var(--border-subtle)'}`,
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="text-label-sm" style={{ color: 'var(--text-tertiary)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Milestone Feasibility
                  </span>
                  <span style={{
                    fontSize: 10,
                    fontWeight: 600,
                    padding: '2px 6px',
                    borderRadius: 'var(--radius-xs)',
                    color: feasibility.color,
                    background: feasibility.status === 'at_risk' ? 'rgba(245, 158, 11, 0.12)' : feasibility.status === 'on_track' ? 'rgba(62, 222, 178, 0.12)' : 'rgba(135, 129, 255, 0.12)',
                  }}>
                    {feasibility.label}
                  </span>
                </div>
                <p className="text-body-sm" style={{ color: 'var(--text-secondary)', margin: 0, fontSize: 12, lineHeight: 1.4 }}>
                  {feasibility.note}
                </p>
              </div>

              {/* Monthly SIP info */}
              {!isComplete && goal.monthlyReq > 0 && (
                <div style={{
                  padding: '8px 12px', borderRadius: 'var(--radius-xs)',
                  background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                }}>
                  <span className="text-body-sm" style={{ color: 'var(--text-secondary)' }}>Monthly SIP</span>
                  <span className="text-label-md" style={{ fontWeight: 500, color: 'var(--primary)' }}>
                    {formatINR(goal.monthlyReq)}/mo
                  </span>
                </div>
              )}

              {/* Last Contribution Badge */}
              {lastContribution && (
                <div style={{
                  padding: '6px 10px', borderRadius: 'var(--radius-xs)',
                  background: 'rgba(62, 222, 178, 0.06)',
                  border: '1px solid rgba(62, 222, 178, 0.12)',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  gap: 8,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 13, color: 'var(--secondary)' }}>
                      {lastContribution.source === 'auto_sip' ? 'autorenew' : lastContribution.source === 'ai_copilot' ? 'smart_toy' : 'add_circle'}
                    </span>
                    <span className="text-label-sm" style={{ color: 'var(--text-secondary)' }}>
                      +{formatINR(lastContribution.amount)}
                    </span>
                  </div>
                  <span className="text-label-sm" style={{ color: 'var(--text-tertiary)', fontSize: 10 }}>
                    {timeAgo(lastContribution.date)}
                  </span>
                </div>
              )}

              {/* ─── Action Buttons ─── */}
              {isComplete ? (
                <div style={{
                  padding: '8px 12px', borderRadius: 'var(--radius-xs)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  fontSize: 12, fontWeight: 500, color: 'var(--secondary)',
                  background: 'rgba(62, 222, 178, 0.08)',
                }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>verified</span>
                  Goal Achieved!
                </div>
              ) : (
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    onClick={() => {
                      setContributeGoal(goal);
                      setContributeAmount('');
                      setContributeNote('');
                      setContributeSuccess(null);
                    }}
                    style={{
                      flex: 1, padding: '8px 12px', borderRadius: 'var(--radius-xs)',
                      background: 'rgba(135, 129, 255, 0.1)', border: '1px solid rgba(135, 129, 255, 0.2)',
                      color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                      fontFamily: 'var(--font-heading)', fontSize: 12, fontWeight: 600,
                      cursor: 'pointer', transition: 'all var(--transition-fast)',
                    }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 14 }}>add</span>
                    Add Funds
                  </button>
                  {(goal.contributions || []).length > 0 && (
                    <button
                      onClick={() => setHistoryGoal(goal)}
                      title="View history"
                      style={{
                        padding: '8px 10px', borderRadius: 'var(--radius-xs)',
                        background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
                        color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: 14 }}>history</span>
                    </button>
                  )}
                </div>
              )}

              {/* AI Workspace Strategy Deep Link */}
              <Link
                href={`/dashboard/workspace?query=${encodeURIComponent(`/goal-strategy Evaluate timeline, shortfall, and asset allocation for goal "${goal.name}": Target ₹${goal.target}, Current ₹${goal.current}, Monthly SIP ₹${goal.monthlyReq}, Deadline ${goal.deadline || 'Flexible'}`)}`}
                style={{
                  padding: '7px 10px',
                  borderRadius: 'var(--radius-xs)',
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-secondary)',
                  fontSize: 11,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 4,
                  textDecoration: 'none',
                  transition: 'all var(--transition-fast)',
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 14, color: 'var(--primary)' }}>psychology</span>
                <span>Analyze Strategy in AI Workspace</span>
                <span className="material-symbols-outlined" style={{ fontSize: 13 }}>arrow_forward</span>
              </Link>
            </div>
          );
        })}
      </div>

      {/* ─── FinPilot Insight Banner (Stitch exact) ─── */}
      {goals.length > 0 && (
        <div className="card" style={{
          padding: 'var(--space-md)',
          background: 'var(--bg-container-low, #1b1b24)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-md)',
          display: 'flex', alignItems: 'flex-start', gap: 12,
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: 'var(--radius-xs)',
            background: 'rgba(196, 192, 255, 0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--primary)', flexShrink: 0, marginTop: 2,
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>auto_awesome</span>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span className="text-label-sm" style={{ color: 'var(--primary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                FinPilot Insight
              </span>
              <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--primary)' }} />
              <span className="text-label-sm" style={{ color: 'var(--text-tertiary)' }}>Optimization</span>
            </div>
            {(() => {
              const activeWithSIP = goals.find(g => (!g.target || g.current < g.target) && g.monthlyReq > 0) || goals[0];
              const boostAmount = activeWithSIP?.monthlyReq ? Math.max(1000, Math.round(activeWithSIP.monthlyReq * 0.15 / 500) * 500) : 2500;
              return (
                <p className="text-body-sm" style={{ color: 'var(--text-primary)', margin: 0 }}>
                  Increasing your <strong style={{ color: 'var(--primary-fixed, #e3dfff)' }}>{activeWithSIP?.name || 'Top Goal'} SIP</strong> by <strong style={{ color: 'var(--secondary)' }}>{formatINR(boostAmount)}/mo</strong> brings your estimated milestone completion forward by <span style={{ color: 'var(--secondary)', fontWeight: 600 }}>~5 to 7 months</span>.
                </p>
              );
            })()}
            <div style={{ marginTop: 8 }}>
              <Link
                href="/dashboard/workspace?q=How can I optimize my SIPs to reach my goals faster?"
                className="text-label-sm"
                style={{
                  color: 'var(--primary)', fontWeight: 600, display: 'inline-flex',
                  alignItems: 'center', gap: 4, textDecoration: 'none',
                }}
              >
                <span>Simulate in AI Workspace</span>
                <span className="material-symbols-outlined" style={{ fontSize: 14 }}>arrow_forward</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* ─── Contribute Funds Modal ─── */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      {contributeGoal && (
        <div
          onClick={() => { setContributeGoal(null); setContributeSuccess(null); }}
          style={{
            position: 'fixed', inset: 0, zIndex: 9998,
            background: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <div
            className="modal-card"
            onClick={e => e.stopPropagation()}
            style={{
              width: 440, maxWidth: '90vw', maxHeight: '90vh', overflowY: 'auto',
              background: 'var(--bg-card)', borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.5)', padding: 'var(--space-lg)',
            }}
          >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <GoalIcon icon={contributeGoal.emoji} size="sm" />
                <div>
                  <h3 className="text-headline-sm" style={{ fontWeight: 600 }}>Add Funds</h3>
                  <p className="text-label-sm" style={{ color: 'var(--text-tertiary)' }}>{contributeGoal.name}</p>
                </div>
              </div>
              <button onClick={() => { setContributeGoal(null); setContributeSuccess(null); }} style={{ color: 'var(--text-tertiary)', padding: 4 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>close</span>
              </button>
            </div>

            {/* Progress summary */}
            <div style={{
              padding: '12px 16px', borderRadius: 'var(--radius-sm)',
              background: 'var(--bg-elevated)', marginBottom: 'var(--space-md)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <div>
                <p className="text-label-sm" style={{ color: 'var(--text-tertiary)', marginBottom: 2 }}>Current Progress</p>
                <p className="text-headline-sm" style={{ fontWeight: 600 }}>
                  {formatINRFull(contributeGoal.current)} <span style={{ color: 'var(--text-tertiary)', fontWeight: 400, fontSize: 13 }}>/ {formatINRFull(contributeGoal.target)}</span>
                </p>
              </div>
              <div style={{
                padding: '4px 10px', borderRadius: 'var(--radius-xs)',
                background: 'rgba(135, 129, 255, 0.1)',
                color: 'var(--primary)', fontSize: 13, fontWeight: 600,
              }}>
                {contributeGoal.target > 0 ? Math.round((contributeGoal.current / contributeGoal.target) * 100) : 0}%
              </div>
            </div>

            {/* Milestone success state */}
            {contributeSuccess?.milestoneReached && (
              <div style={{
                padding: '16px', borderRadius: 'var(--radius-sm)',
                background: 'rgba(62, 222, 178, 0.08)', border: '1px solid rgba(62, 222, 178, 0.2)',
                marginBottom: 'var(--space-md)', textAlign: 'center',
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: 32, color: 'var(--secondary)', marginBottom: 8, display: 'block' }}>celebration</span>
                <p className="text-headline-sm" style={{ fontWeight: 600, color: 'var(--secondary)', marginBottom: 4 }}>Milestone Reached!</p>
                <p className="text-body-sm" style={{ color: 'var(--text-secondary)' }}>
                  {contributeGoal.name} has been marked as completed.
                </p>
              </div>
            )}

            {/* Quick amount chips */}
            <div style={{ marginBottom: 'var(--space-md)' }}>
              <p className="text-label-sm" style={{ color: 'var(--text-tertiary)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Quick Add</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {[1000, 5000, 10000, 25000].map(amt => {
                  const isSelected = Number(contributeAmount) === amt;
                  return (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setContributeAmount(String(amt))}
                      style={{
                        padding: '8px 14px', borderRadius: 'var(--radius-xs)',
                        background: isSelected ? 'rgba(135, 129, 255, 0.15)' : 'var(--bg-elevated)',
                        border: isSelected ? '1.5px solid var(--primary)' : '1px solid var(--border-subtle)',
                        color: isSelected ? 'var(--primary)' : 'var(--text-secondary)',
                        fontFamily: 'var(--font-heading)', fontSize: 13, fontWeight: 600,
                        cursor: 'pointer', transition: 'all var(--transition-fast)',
                      }}
                    >
                      +{formatINR(amt)}
                    </button>
                  );
                })}
                {/* Remaining gap chip */}
                {contributeGoal.target > contributeGoal.current && (
                  <button
                    type="button"
                    onClick={() => setContributeAmount(String(Math.max(0, contributeGoal.target - contributeGoal.current)))}
                    style={{
                      padding: '8px 14px', borderRadius: 'var(--radius-xs)',
                      background: 'rgba(62, 222, 178, 0.08)',
                      border: '1px solid rgba(62, 222, 178, 0.2)',
                      color: 'var(--secondary)',
                      fontFamily: 'var(--font-heading)', fontSize: 13, fontWeight: 600,
                      cursor: 'pointer', transition: 'all var(--transition-fast)',
                    }}
                  >
                    Complete ({formatINR(contributeGoal.target - contributeGoal.current)})
                  </button>
                )}
              </div>
            </div>

            {/* Custom amount */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)', marginBottom: 'var(--space-md)' }}>
              <label className="label">Amount (₹)</label>
              <input
                className="input"
                type="number"
                placeholder="Enter custom amount"
                value={contributeAmount}
                onChange={e => setContributeAmount(e.target.value)}
                min="1"
              />
              {contributeAmount && Number(contributeAmount) > 0 && contributeGoal.target > contributeGoal.current && (
                <p className="text-label-sm" style={{ color: 'var(--text-tertiary)', marginTop: 2 }}>
                  Remaining after: {formatINRFull(Math.max(0, (contributeGoal.target - contributeGoal.current) - Number(contributeAmount)))}
                </p>
              )}
            </div>

            {/* Note */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)', marginBottom: 'var(--space-lg)' }}>
              <label className="label">Note (optional)</label>
              <input
                className="input"
                type="text"
                placeholder="e.g. March Salary, Freelance Payment"
                value={contributeNote}
                onChange={e => setContributeNote(e.target.value)}
              />
            </div>

            {/* Submit */}
            <button
              onClick={handleContribute}
              disabled={contributing || !contributeAmount || Number(contributeAmount) <= 0}
              className="btn-primary"
              style={{
                width: '100%', justifyContent: 'center', padding: '10px',
                opacity: (contributing || !contributeAmount || Number(contributeAmount) <= 0) ? 0.5 : 1,
                cursor: (contributing || !contributeAmount || Number(contributeAmount) <= 0) ? 'not-allowed' : 'pointer',
              }}
            >
              {contributing
                ? <><span className="material-symbols-outlined animate-spin" style={{ fontSize: 16 }}>progress_activity</span> Processing...</>
                : <><span className="material-symbols-outlined" style={{ fontSize: 16 }}>savings</span> Add {contributeAmount ? formatINRFull(Number(contributeAmount)) : 'Funds'}</>
              }
            </button>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* ─── SIP Confirm Dialog ─── */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      {showSipConfirm && (
        <div
          onClick={() => setShowSipConfirm(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 9998,
            background: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <div
            className="modal-card"
            onClick={e => e.stopPropagation()}
            style={{
              width: 440, maxWidth: '90vw', maxHeight: '90vh', overflowY: 'auto',
              background: 'var(--bg-card)', borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.5)', padding: 'var(--space-lg)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 'var(--space-md)' }}>
              <div style={{
                width: 40, height: 40, borderRadius: 'var(--radius-sm)',
                background: 'rgba(62, 222, 178, 0.12)', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: 22, color: 'var(--secondary)' }}>bolt</span>
              </div>
              <div>
                <h3 className="text-headline-sm" style={{ fontWeight: 600 }}>Process Monthly SIP</h3>
                <p className="text-label-sm" style={{ color: 'var(--text-tertiary)' }}>
                  Total outflow: <strong style={{ color: 'var(--secondary)' }}>{formatINRFull(totalSipOutflow)}</strong>
                </p>
              </div>
            </div>

            <p className="text-body-sm" style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-md)' }}>
              This will allocate monthly SIP amounts across your active goals:
            </p>

            {/* Breakdown */}
            <div style={{
              borderRadius: 'var(--radius-sm)', background: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)', marginBottom: 'var(--space-lg)',
              overflow: 'hidden',
            }}>
              {sipEligible.map((g, i) => (
                <div
                  key={g.goalId}
                  style={{
                    padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    borderBottom: i < sipEligible.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <GoalIcon icon={g.emoji} size="xs" />
                    <span className="text-body-sm" style={{ color: 'var(--text-primary)' }}>{g.name}</span>
                  </div>
                  <span className="text-label-md" style={{ fontWeight: 600, color: 'var(--secondary)' }}>
                    +{formatINR(g.monthlyReq)}
                  </span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
              <button
                onClick={() => setShowSipConfirm(false)}
                style={{
                  flex: 1, padding: '10px', borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
                  color: 'var(--text-secondary)', fontFamily: 'var(--font-heading)',
                  fontSize: 13, fontWeight: 500, cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSIPRun}
                className="btn-primary"
                style={{ flex: 1, justifyContent: 'center', padding: '10px' }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>bolt</span>
                Process {formatINRFull(totalSipOutflow)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* ─── Contribution History Drawer ─── */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      {historyGoal && (
        <div
          onClick={() => setHistoryGoal(null)}
          style={{
            position: 'fixed', inset: 0, zIndex: 9998,
            background: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <div
            className="modal-card"
            onClick={e => e.stopPropagation()}
            style={{
              width: 440, maxWidth: '90vw', maxHeight: '80vh', overflowY: 'auto',
              background: 'var(--bg-card)', borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.5)', padding: 'var(--space-lg)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <GoalIcon icon={historyGoal.emoji} size="sm" />
                <div>
                  <h3 className="text-headline-sm" style={{ fontWeight: 600 }}>Contribution History</h3>
                  <p className="text-label-sm" style={{ color: 'var(--text-tertiary)' }}>{historyGoal.name}</p>
                </div>
              </div>
              <button onClick={() => setHistoryGoal(null)} style={{ color: 'var(--text-tertiary)', padding: 4 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>close</span>
              </button>
            </div>

            {(historyGoal.contributions || []).length === 0 ? (
              <p className="text-body-sm" style={{ color: 'var(--text-tertiary)', textAlign: 'center', padding: '24px 0' }}>
                No contributions recorded yet.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {[...(historyGoal.contributions || [])].reverse().map((c, i) => (
                  <div
                    key={c.id || i}
                    style={{
                      padding: '10px 14px', borderRadius: 'var(--radius-xs)',
                      background: i % 2 === 0 ? 'var(--bg-elevated)' : 'transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      <span className="material-symbols-outlined" style={{
                        fontSize: 16,
                        color: c.source === 'auto_sip' ? 'var(--secondary)' : c.source === 'ai_copilot' ? 'var(--tertiary, #ffb785)' : 'var(--primary)',
                      }}>
                        {c.source === 'auto_sip' ? 'autorenew' : c.source === 'ai_copilot' ? 'smart_toy' : 'person'}
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <p className="text-body-sm" style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                          +{formatINRFull(c.amount)}
                        </p>
                        {c.note && (
                          <p className="text-label-sm" style={{ color: 'var(--text-tertiary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {c.note}
                          </p>
                        )}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <p className="text-label-sm" style={{ color: 'var(--text-tertiary)', fontSize: 10 }}>
                        {c.date ? new Date(c.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' }) : ''}
                      </p>
                      <p className="text-label-sm" style={{
                        fontSize: 9, color: c.source === 'auto_sip' ? 'var(--secondary)' : c.source === 'ai_copilot' ? 'var(--tertiary, #ffb785)' : 'var(--primary)',
                        textTransform: 'uppercase', letterSpacing: '0.04em',
                      }}>
                        {c.source === 'auto_sip' ? 'SIP' : c.source === 'ai_copilot' ? 'AI' : 'Manual'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Total contributed summary */}
            {(historyGoal.contributions || []).length > 0 && (
              <div style={{
                marginTop: 'var(--space-md)', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                background: 'rgba(135, 129, 255, 0.06)', border: '1px solid rgba(135, 129, 255, 0.12)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <span className="text-label-sm" style={{ color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Total Contributed ({(historyGoal.contributions || []).length} entries)
                </span>
                <span className="text-label-md" style={{ fontWeight: 600, color: 'var(--primary)' }}>
                  {formatINRFull((historyGoal.contributions || []).reduce((s, c) => s + (c.amount || 0), 0))}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── Add Goal Modal ─── */}
      {showModal && (
        <div
          onClick={() => setShowModal(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 9998,
            background: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <div
            className="modal-card"
            onClick={e => e.stopPropagation()}
            style={{
              width: 480, maxWidth: '90vw', maxHeight: '90vh', overflowY: 'auto',
              background: 'var(--bg-card)', borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.5)', padding: 'var(--space-lg)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
              <h3 className="text-headline-sm" style={{ fontWeight: 600 }}>Add New Goal</h3>
              <button onClick={() => setShowModal(false)} style={{ color: 'var(--text-tertiary)', padding: 4 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>close</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                <label className="label">Goal Name</label>
                <input className="input" type="text" placeholder="e.g. Dream Home"
                  value={newGoal.name} onChange={e => setNewGoal({ ...newGoal, name: e.target.value })} />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                <label className="label">Icon / Category</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {GOAL_ICON_OPTIONS.map(opt => {
                    const isSelected = newGoal.emoji === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setNewGoal({ ...newGoal, emoji: opt.id })}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 6,
                          padding: '6px 10px', borderRadius: 8,
                          background: isSelected ? opt.bg : 'var(--bg-elevated)',
                          border: isSelected ? `1.5px solid ${opt.color}` : '1px solid var(--border-subtle)',
                          color: isSelected ? opt.color : 'var(--text-secondary)',
                          cursor: 'pointer', transition: 'all var(--transition-fast)',
                        }}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: 16, color: opt.color }}>
                          {opt.icon}
                        </span>
                        <span className="text-label-sm" style={{ fontWeight: 500 }}>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="resp-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                  <label className="label">Target Amount (₹)</label>
                  <input className="input" type="number" placeholder="e.g. 7500000"
                    value={newGoal.target} onChange={e => setNewGoal({ ...newGoal, target: e.target.value })} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                  <label className="label">Already Saved (₹)</label>
                  <input className="input" type="number" placeholder="e.g. 200000"
                    value={newGoal.current} onChange={e => setNewGoal({ ...newGoal, current: e.target.value })} />
                </div>
              </div>

              <div className="resp-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                  <label className="label">Monthly SIP (₹)</label>
                  <input className="input" type="number" placeholder="e.g. 45000"
                    value={newGoal.monthlyReq} onChange={e => setNewGoal({ ...newGoal, monthlyReq: e.target.value })} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                  <label className="label">Deadline</label>
                  <input className="input" type="text" placeholder="e.g. Dec 2029"
                    value={newGoal.deadline} onChange={e => setNewGoal({ ...newGoal, deadline: e.target.value })} />
                </div>
              </div>

              <button
                onClick={handleAddGoal}
                disabled={saving || !newGoal.name || !newGoal.target}
                className="btn-primary"
                style={{
                  width: '100%', justifyContent: 'center', padding: '10px',
                  opacity: (saving || !newGoal.name || !newGoal.target) ? 0.5 : 1,
                  cursor: (saving || !newGoal.name || !newGoal.target) ? 'not-allowed' : 'pointer',
                }}
              >
                {saving ? <><span className="material-symbols-outlined animate-spin" style={{ fontSize: 16 }}>progress_activity</span> Creating...</> : <><span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span> Create Goal</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
