'use client';

import { Target, Plus, TrendingUp, Calendar, X, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const emojiOptions = ['🏠', '🚗', '🛡️', '🎓', '✈️', '💍', '📱', '🎯'];
const colorOptions = [
  'var(--primary)', 'var(--accent)', 'var(--success)', 'var(--warning)',
  'hsl(330, 70%, 55%)', 'hsl(200, 75%, 55%)',
];

function formatINR(num) {
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(1)}Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`;
  if (num >= 1000) return `₹${(num / 1000).toFixed(0)}K`;
  return `₹${num}`;
}

export default function GoalsPage() {
  const [mounted, setMounted] = useState(false);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newGoal, setNewGoal] = useState({
    name: '', emoji: '🎯', target: '', current: '', monthlyReq: '', deadline: '', color: 'var(--primary)',
  });

  useEffect(() => {
    setMounted(true);
    fetchGoals();
  }, []);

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
        setNewGoal({ name: '', emoji: '🎯', target: '', current: '', monthlyReq: '', deadline: '', color: 'var(--primary)' });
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

  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '60vh', color: 'var(--text-tertiary)', gap: '12px',
      }}>
        <Loader2 size={24} className="animate-spin" />
        <span>Loading your goals...</span>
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
            background: 'var(--success-soft)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', color: 'var(--success)',
          }}>
            <Target size={20} />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>Financial Goals</h2>
            <p style={{ margin: 0, color: 'var(--text-tertiary)', fontSize: '0.85rem' }}>Track your progress towards financial milestones</p>
          </div>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn-primary"
          style={{ padding: '10px 20px', fontSize: '0.85rem' }}
        >
          <Plus size={16} /> Add Goal
        </button>
      </div>

      {/* Empty State */}
      {goals.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel"
          style={{
            padding: '60px 40px', textAlign: 'center',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px',
          }}
        >
          <div style={{ fontSize: '3rem' }}>🎯</div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>No goals yet</h3>
          <p style={{ color: 'var(--text-tertiary)', fontSize: '0.9rem', maxWidth: '400px' }}>
            Set your first financial goal — whether it&apos;s a dream home, emergency fund, or new car. FinPilot will help you track it.
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary"
            style={{ marginTop: '8px', padding: '12px 28px' }}
          >
            <Plus size={16} /> Create First Goal
          </button>
        </motion.div>
      )}

      {/* Goals Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px' }}>
        {goals.map((goal, i) => {
          const progress = goal.target > 0 ? Math.round((goal.current / goal.target) * 100) : 0;
          const isComplete = progress >= 100;
          return (
            <motion.div
              key={goal.goalId || i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="glass-panel"
              style={{ padding: '28px', position: 'relative' }}
            >
              {/* Delete button */}
              <button
                onClick={() => handleDeleteGoal(goal.goalId)}
                title="Delete goal"
                style={{
                  position: 'absolute', top: '12px', right: '12px',
                  padding: '4px', borderRadius: '6px', color: 'var(--text-tertiary)',
                  transition: 'all var(--transition-fast)', opacity: 0.5,
                }}
                onMouseOver={e => { e.currentTarget.style.color = 'var(--danger)'; e.currentTarget.style.opacity = '1'; }}
                onMouseOut={e => { e.currentTarget.style.color = 'var(--text-tertiary)'; e.currentTarget.style.opacity = '0.5'; }}
              >
                <X size={14} />
              </button>

              {/* Top */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '1.8rem' }}>{goal.emoji}</span>
                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600, margin: 0 }}>{goal.name}</h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', margin: 0, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Calendar size={12} /> {goal.deadline || 'No deadline'}
                    </p>
                  </div>
                </div>
                <span style={{
                  fontSize: '0.8rem', fontWeight: 600, padding: '4px 12px',
                  borderRadius: 'var(--radius-full)',
                  background: isComplete ? 'var(--success-soft)' : `${goal.color}15`,
                  color: isComplete ? 'var(--success)' : goal.color,
                }}>
                  {progress}%
                </span>
              </div>

              {/* Progress Bar */}
              <div className="progress-track" style={{ marginBottom: '20px' }}>
                <div className="progress-fill" style={{
                  width: mounted ? `${Math.min(progress, 100)}%` : '0%',
                  background: isComplete
                    ? 'var(--success)'
                    : `linear-gradient(90deg, ${goal.color}, var(--accent))`,
                  transition: 'width 1.2s var(--ease-out)',
                }} />
              </div>

              {/* Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: '4px' }}>Saved</p>
                  <p style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{formatINR(goal.current)}</p>
                </div>
                <div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: '4px' }}>Target</p>
                  <p style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{formatINR(goal.target)}</p>
                </div>
              </div>

              {/* Monthly SIP */}
              {!isComplete && goal.monthlyReq > 0 && (
                <div style={{
                  marginTop: '16px', padding: '12px 16px', borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                }}>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Monthly SIP needed</span>
                  <span style={{ fontSize: '0.95rem', fontWeight: 700, color: goal.color }}>
                    {formatINR(goal.monthlyReq)}/mo
                  </span>
                </div>
              )}
              {isComplete && (
                <div style={{
                  marginTop: '16px', padding: '12px 16px', borderRadius: 'var(--radius-md)',
                  background: 'var(--success-soft)', textAlign: 'center',
                  fontSize: '0.85rem', fontWeight: 600, color: 'var(--success)',
                }}>
                  ✅ Goal Achieved!
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* ── Add Goal Modal ── */}
      <AnimatePresence>
        {showModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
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
                width: '480px', maxWidth: '90vw', maxHeight: '90vh', overflowY: 'auto',
                zIndex: 9999,
                background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-strong)',
                boxShadow: '0 24px 80px hsla(0, 0%, 0%, 0.5)', padding: '28px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600, margin: 0 }}>Add New Goal</h3>
                <button onClick={() => setShowModal(false)} style={{ color: 'var(--text-tertiary)', padding: '4px' }}>
                  <X size={18} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {/* Goal Name */}
                <div>
                  <label style={modalLabelStyle}>Goal Name</label>
                  <input
                    type="text" placeholder="e.g. Dream Home"
                    value={newGoal.name} onChange={e => setNewGoal({ ...newGoal, name: e.target.value })}
                    style={modalInputStyle}
                  />
                </div>

                {/* Emoji Picker */}
                <div>
                  <label style={modalLabelStyle}>Icon</label>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {emojiOptions.map(e => (
                      <button key={e} onClick={() => setNewGoal({ ...newGoal, emoji: e })} style={{
                        width: '40px', height: '40px', borderRadius: 'var(--radius-md)',
                        fontSize: '1.2rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: newGoal.emoji === e ? 'var(--primary-soft)' : 'var(--bg-elevated)',
                        border: `1px solid ${newGoal.emoji === e ? 'var(--primary)' : 'var(--border-subtle)'}`,
                        cursor: 'pointer', transition: 'all var(--transition-fast)',
                      }}>
                        {e}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Target & Current */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={modalLabelStyle}>Target Amount (₹)</label>
                    <input
                      type="number" placeholder="e.g. 7500000"
                      value={newGoal.target} onChange={e => setNewGoal({ ...newGoal, target: e.target.value })}
                      style={modalInputStyle}
                    />
                  </div>
                  <div>
                    <label style={modalLabelStyle}>Already Saved (₹)</label>
                    <input
                      type="number" placeholder="e.g. 200000"
                      value={newGoal.current} onChange={e => setNewGoal({ ...newGoal, current: e.target.value })}
                      style={modalInputStyle}
                    />
                  </div>
                </div>

                {/* Monthly Req & Deadline */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={modalLabelStyle}>Monthly SIP (₹)</label>
                    <input
                      type="number" placeholder="e.g. 45000"
                      value={newGoal.monthlyReq} onChange={e => setNewGoal({ ...newGoal, monthlyReq: e.target.value })}
                      style={modalInputStyle}
                    />
                  </div>
                  <div>
                    <label style={modalLabelStyle}>Deadline</label>
                    <input
                      type="text" placeholder="e.g. Dec 2029"
                      value={newGoal.deadline} onChange={e => setNewGoal({ ...newGoal, deadline: e.target.value })}
                      style={modalInputStyle}
                    />
                  </div>
                </div>

                {/* Color */}
                <div>
                  <label style={modalLabelStyle}>Color</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {colorOptions.map(c => (
                      <button key={c} onClick={() => setNewGoal({ ...newGoal, color: c })} style={{
                        width: '32px', height: '32px', borderRadius: '50%',
                        background: c, border: newGoal.color === c ? '3px solid var(--text-primary)' : '2px solid transparent',
                        cursor: 'pointer', transition: 'all var(--transition-fast)',
                      }} />
                    ))}
                  </div>
                </div>

                {/* Submit */}
                <button
                  onClick={handleAddGoal}
                  disabled={saving || !newGoal.name || !newGoal.target}
                  style={{
                    padding: '14px', borderRadius: 'var(--radius-md)',
                    background: (saving || !newGoal.name || !newGoal.target) ? 'var(--bg-elevated)' : 'var(--primary)',
                    color: (saving || !newGoal.name || !newGoal.target) ? 'var(--text-tertiary)' : 'white',
                    fontWeight: 600, fontSize: '0.9rem', cursor: (saving || !newGoal.name || !newGoal.target) ? 'not-allowed' : 'pointer',
                    transition: 'all var(--transition-fast)',
                    boxShadow: (saving || !newGoal.name || !newGoal.target) ? 'none' : 'var(--shadow-glow-primary)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                  }}
                >
                  {saving ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
                  {saving ? 'Creating...' : 'Create Goal'}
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
