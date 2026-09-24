'use client';

import Link from 'next/link';
// Icons: Material Symbols Outlined (Stitch design system)
import { useEffect, useState, useMemo } from 'react';
import GoalIcon, { GOAL_ICON_OPTIONS } from '../../../components/common/GoalIcon';

function formatINR(num) {
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(1)}Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`;
  if (num >= 1000) return `₹${(num / 1000).toFixed(0)}K`;
  return `₹${num}`;
}

export default function GoalsPage() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('all');
  const [newGoal, setNewGoal] = useState({
    name: '', emoji: 'track_changes', target: '', current: '', monthlyReq: '', deadline: '',
  });

  useEffect(() => { fetchGoals(); }, []);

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
    } catch (err) {
      console.error('Failed to delete goal:', err);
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
  const completed = goals.filter(g => g.target > 0 && g.current >= g.target).length;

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
            <h1 className="text-headline-lg" style={{ letterSpacing: '-0.01em' }}>Financial Goals</h1>
            <p className="text-body-sm" style={{ color: 'var(--text-tertiary)' }}>Track your progress towards financial milestones</p>
          </div>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary" style={{ padding: '8px 16px' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span> Add Goal
        </button>
      </div>

      {/* ─── Metric Row ─── */}
      <div className="resp-grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-md)' }}>
        {[
          { label: 'Total Allocation', value: formatINR(totalAllocation) },
          { label: 'Monthly Run-Rate', value: formatINR(totalMonthly) + '/mo' },
          { label: 'Avg Fulfillment', value: `${avgFulfillment}%` },
          { label: 'Milestones Reached', value: `${completed} / ${goals.length}` },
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
          { key: 'completed', label: `Completed (${completed})` },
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
          <span style={{ fontSize: 36 }}>🎯</span>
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

              {/* Monthly SIP */}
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
              {isComplete && (
                <div style={{
                  padding: '8px 12px', borderRadius: 'var(--radius-xs)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  fontSize: 12, fontWeight: 500, color: 'var(--secondary)',
                  background: 'rgba(62, 222, 178, 0.08)',
                }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>verified</span>
                  Goal Achieved!
                </div>
              )}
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
