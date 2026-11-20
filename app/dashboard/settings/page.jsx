'use client';

import { useState, useEffect } from 'react';

const riskOptions = ['Conservative', 'Moderate', 'Aggressive'];

function formatINR(num) {
  if (!num) return '0';
  return Number(num).toLocaleString('en-IN');
}

export default function SettingsPage() {
  const [profile, setProfile] = useState({
    name: 'User',
    email: 'user@finpilot.local',
    age: 28,
    profession: 'Software Engineer',
    riskTolerance: 'Moderate',
    taxRegime: 'new',
    income: 75000,
    expenses: 35000,
    cashBalance: 150000,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [memory, setMemory] = useState(null);
  const [memoryLoading, setMemoryLoading] = useState(false);

  // Edit Memory Modal State
  const [editSectionKey, setEditSectionKey] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [savingMemory, setSavingMemory] = useState(false);
  const [isDbOffline, setIsDbOffline] = useState(false);

  useEffect(() => {
    loadSettingsData();
  }, []);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const loadSettingsData = async () => {
    setLoading(true);
    try {
      const [profileRes, memoryRes] = await Promise.allSettled([
        fetch('/api/profile').then(r => r.json()),
        fetch('/api/memory').then(r => r.json()),
      ]);

      if (profileRes.status === 'fulfilled' && profileRes.value?.profile) {
        if (profileRes.value?.offline || memoryRes.value?.offline) {
          setIsDbOffline(true);
        } else {
          setIsDbOffline(false);
        }
        const p = profileRes.value.profile;
        setProfile({
          name: p.name || 'User',
          email: p.email || 'user@finpilot.local',
          age: p.age || 28,
          profession: p.profession || 'Professional',
          riskTolerance: p.riskTolerance ? (p.riskTolerance.charAt(0).toUpperCase() + p.riskTolerance.slice(1).toLowerCase()) : 'Moderate',
          taxRegime: p.taxRegime || 'new',
          income: p.monthlyIncome ?? 75000,
          expenses: p.monthlyExpenses ?? 35000,
          cashBalance: p.cashBalance ?? 150000,
        });
      }

      if (memoryRes.status === 'fulfilled' && memoryRes.value?.sections) {
        setMemory(memoryRes.value);
      } else {
        // Fallback default memory layout so the UI never spins indefinitely
        setMemory({
          sections: {
            overview: '',
            income_and_expenses: '',
            financial_goals: '',
            investments: '',
            tax_situation: '',
            preferences: '',
            life_events: '',
          },
          sectionLabels: {
            overview: 'Overview',
            income_and_expenses: 'Income & Expenses',
            financial_goals: 'Financial Goals',
            investments: 'Investments & Portfolio',
            tax_situation: 'Tax Situation',
            preferences: 'Preferences & Risk Profile',
            life_events: 'Life Events & Plans',
          },
        });
      }
    } catch (err) {
      console.error('Settings load error:', err);
      showToast('error', 'Using cached profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          updates: {
            name: profile.name || 'User',
            age: Number(profile.age) || 28,
            profession: profile.profession || 'Professional',
            riskTolerance: profile.riskTolerance ? String(profile.riskTolerance).toLowerCase() : 'moderate',
            taxRegime: profile.taxRegime || 'new',
            monthlyIncome: Number(profile.income) || 0,
            monthlyExpenses: Number(profile.expenses) || 0,
            cashBalance: Number(profile.cashBalance) || 0,
          },
        }),
      });
      const data = await res.json();
      if (data.profile) {
        setIsDbOffline(false);
        showToast('success', 'Profile & financial parameters updated successfully!');
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('finpilot:profile-updated', { detail: data.profile }));
        }
      } else {
        if (data.isDbOffline) {
          setIsDbOffline(true);
        }
        showToast('error', data.error || 'Failed to update profile');
      }
    } catch {
      showToast('error', 'Network error. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleSeedSampleMemory = async () => {
    setMemoryLoading(true);
    try {
      const res = await fetch('/api/memory', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'seed_sample' }),
      });
      const data = await res.json();
      if (data.success) {
        setMemory(prev => ({
          ...prev,
          sections: data.sections,
          lastUpdated: data.lastUpdated,
        }));
        showToast('success', 'Realistic AI memory profile seeded!');
      } else {
        showToast('error', data.error || 'Failed to seed memory');
      }
    } catch {
      showToast('error', 'Failed to seed sample memory');
    } finally {
      setMemoryLoading(false);
    }
  };

  const handleClearAllMemory = async () => {
    if (!window.confirm('Are you sure you want to clear all AI memory facts?')) return;
    setMemoryLoading(true);
    try {
      const res = await fetch('/api/memory', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'clear_all' }),
      });
      const data = await res.json();
      if (data.success) {
        setMemory(prev => ({
          ...prev,
          sections: data.sections || {},
        }));
        showToast('success', 'AI memory cleared successfully');
      }
    } catch {
      showToast('error', 'Failed to clear memory');
    } finally {
      setMemoryLoading(false);
    }
  };

  const handleOpenEditMemory = (key, currentVal) => {
    setEditSectionKey(key);
    setEditContent(currentVal || '');
  };

  const handleSaveMemorySection = async () => {
    if (!editSectionKey) return;
    setSavingMemory(true);
    try {
      const res = await fetch('/api/memory', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ section: editSectionKey, content: editContent }),
      });
      const data = await res.json();
      if (data.success) {
        setMemory(prev => ({
          ...prev,
          sections: {
            ...(prev?.sections || {}),
            [editSectionKey]: editContent,
          },
        }));
        showToast('success', `Updated "${memory?.sectionLabels?.[editSectionKey] || editSectionKey}"`);
        setEditSectionKey(null);
      } else {
        showToast('error', data.error || 'Failed to save section');
      }
    } catch {
      showToast('error', 'Error saving memory section');
    } finally {
      setSavingMemory(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: 'var(--text-tertiary)', gap: 12 }}>
        <span className="material-symbols-outlined animate-spin" style={{ fontSize: 20 }}>progress_activity</span>
        <span className="text-body-md">Loading your profile...</span>
      </div>
    );
  }

  const savingsAmount = profile.income && profile.expenses && Number(profile.income) > Number(profile.expenses)
    ? Number(profile.income) - Number(profile.expenses) : 0;

  const memorizedCount = memory?.sections
    ? Object.values(memory.sections).filter(v => typeof v === 'string' && v.trim().length > 0).length
    : 0;

  return (
    <div className="page-container-narrow" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>

      {/* ─── Header ─── */}
      <div className="settings-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
          <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-sm)', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 20 }}>settings</span>
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h1 className="text-headline-lg" style={{ letterSpacing: '-0.01em', margin: 0 }}>Settings</h1>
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
                BETA • LIVE DATA
              </span>
            </div>
            <p className="text-body-sm" style={{ color: 'var(--text-tertiary)', margin: '4px 0 0' }}>
              Manage your personal financial profile, statutory tax regime, and AI memory
            </p>
          </div>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary"
          style={{ padding: '8px 20px', display: 'flex', alignItems: 'center', gap: 6 }}
        >
          {saving ? (
            <><span className="material-symbols-outlined animate-spin" style={{ fontSize: 16 }}>progress_activity</span> Saving...</>
          ) : (
            <><span className="material-symbols-outlined" style={{ fontSize: 16 }}>save</span> Save Changes</>
          )}
        </button>
      </div>

      {/* ─── Database Offline Banner ─── */}
      {isDbOffline && (
        <div style={{
          background: 'rgba(245, 158, 11, 0.08)',
          border: '1px solid rgba(245, 158, 11, 0.3)',
          borderRadius: 8,
          padding: '14px 16px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 12,
        }}>
          <span className="material-symbols-outlined" style={{ color: '#f59e0b', fontSize: 22, flexShrink: 0, marginTop: 1 }}>
            warning
          </span>
          <div style={{ fontSize: 13, color: '#fde68a', lineHeight: 1.5, flex: 1 }}>
            <div style={{ fontWeight: 600, marginBottom: 2 }}>MongoDB Service Offline (localhost:27017)</div>
            <div>
              Cannot save settings to the database because MongoDB is not running. To persist changes and AI memory:
            </div>
            <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              <code style={{ background: 'rgba(0,0,0,0.4)', padding: '3px 8px', borderRadius: 4, fontFamily: 'var(--font-mono)', fontSize: 12, color: '#fff' }}>
                net start MongoDB
              </code>
              <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>in Administrator terminal or start from Windows Services (services.msc)</span>
            </div>
          </div>
          <button
            onClick={() => loadSettingsData()}
            className="btn-secondary"
            style={{ fontSize: 11, padding: '4px 10px', alignSelf: 'center', flexShrink: 0 }}
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* ─── Personal Info ─── */}
      <div className="card settings-card" style={{ padding: 'var(--space-lg)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-md)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--primary)' }}>person</span>
          <h3 className="text-headline-sm" style={{ fontWeight: 600, margin: 0 }}>Personal Information</h3>
        </div>
        <div className="resp-grid-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 'var(--space-md)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
            <label className="label">Full Name</label>
            <input
              className="input"
              type="text"
              value={profile.name}
              onChange={e => setProfile({ ...profile, name: e.target.value })}
              placeholder="e.g. Alex Johnson"
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
            <label className="label">Email Address</label>
            <input
              className="input"
              type="email"
              value={profile.email}
              readOnly
              style={{ opacity: 0.6, cursor: 'not-allowed' }}
              title="Single-user mode anchor"
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
            <label className="label">Age</label>
            <input
              className="input"
              type="number"
              value={profile.age}
              onChange={e => setProfile({ ...profile, age: e.target.value })}
              placeholder="e.g. 28"
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
            <label className="label">Profession / Career Stage</label>
            <input
              className="input"
              type="text"
              value={profile.profession}
              onChange={e => setProfile({ ...profile, profession: e.target.value })}
              placeholder="e.g. Software Engineer / Salaried"
            />
          </div>
        </div>
      </div>

      {/* ─── Statutory & Regulatory Preferences ─── */}
      <div className="card settings-card" style={{ padding: 'var(--space-lg)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-md)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--secondary)' }}>shield</span>
          <h3 className="text-headline-sm" style={{ fontWeight: 600, margin: 0 }}>Statutory &amp; Risk Preferences</h3>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          {/* Jurisdiction Badge */}
          <div style={{
            padding: '12px 16px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 32,
                height: 32,
                borderRadius: 'var(--radius-xs)',
                background: 'rgba(99, 102, 241, 0.12)',
                border: '1px solid rgba(99, 102, 241, 0.25)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--primary)',
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>flag</span>
              </div>
              <div>
                <div className="text-label-md" style={{ fontWeight: 600 }}>Jurisdiction: India (INR ₹)</div>
                <div className="text-body-sm" style={{ color: 'var(--text-tertiary)', fontSize: 12 }}>
                  SEBI compliance, AMFI NAV feeds &amp; Income Tax Department (Finance Act 2024–25)
                </div>
              </div>
            </div>
            <span style={{
              fontSize: 11,
              padding: '3px 8px',
              borderRadius: 'var(--radius-xs)',
              background: 'rgba(99, 102, 241, 0.15)',
              color: 'var(--primary)',
              fontWeight: 600,
            }}>
              ACTIVE JURISDICTION
            </span>
          </div>

          <div className="resp-grid-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 'var(--space-md)' }}>
            {/* Tax Regime Selector */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
              <label className="label">Income Tax Regime (Finance Act 2024)</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, background: 'var(--bg-base)', padding: 4, borderRadius: 'var(--radius-xs)' }}>
                <button
                  type="button"
                  onClick={() => setProfile({ ...profile, taxRegime: 'new' })}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-xs)',
                    fontFamily: 'var(--font-heading)',
                    fontSize: 12,
                    fontWeight: profile.taxRegime === 'new' ? 600 : 400,
                    background: profile.taxRegime === 'new' ? 'var(--bg-elevated)' : 'transparent',
                    color: profile.taxRegime === 'new' ? 'var(--secondary)' : 'var(--text-tertiary)',
                    border: profile.taxRegime === 'new' ? '1px solid rgba(62, 222, 178, 0.3)' : '1px solid transparent',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 2,
                  }}
                >
                  <span>New Regime (115BAC)</span>
                  <span style={{ fontSize: 10, opacity: 0.7 }}>₹75K Std Ded • Rebate ₹7.75L</span>
                </button>
                <button
                  type="button"
                  onClick={() => setProfile({ ...profile, taxRegime: 'old' })}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-xs)',
                    fontFamily: 'var(--font-heading)',
                    fontSize: 12,
                    fontWeight: profile.taxRegime === 'old' ? 600 : 400,
                    background: profile.taxRegime === 'old' ? 'var(--bg-elevated)' : 'transparent',
                    color: profile.taxRegime === 'old' ? 'var(--primary)' : 'var(--text-tertiary)',
                    border: profile.taxRegime === 'old' ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid transparent',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 2,
                  }}
                >
                  <span>Old Tax Regime</span>
                  <span style={{ fontSize: 10, opacity: 0.7 }}>80C / 80D / HRA Deductions</span>
                </button>
              </div>
            </div>

            {/* Risk Tolerance */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
              <label className="label">Investment Risk Tolerance</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4, background: 'var(--bg-base)', padding: 4, borderRadius: 'var(--radius-xs)' }}>
                {riskOptions.map(opt => {
                  const active = profile.riskTolerance === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setProfile({ ...profile, riskTolerance: opt })}
                      style={{
                        padding: '10px 8px',
                        borderRadius: 'var(--radius-xs)',
                        fontFamily: 'var(--font-heading)',
                        fontSize: 12,
                        fontWeight: active ? 600 : 400,
                        background: active ? 'var(--bg-elevated)' : 'transparent',
                        color: active ? 'var(--tertiary, #ffb785)' : 'var(--text-tertiary)',
                        border: active ? '1px solid rgba(255, 183, 133, 0.3)' : '1px solid transparent',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 4,
                      }}
                    >
                      <span>{opt}</span>
                      {active && <span className="material-symbols-outlined" style={{ fontSize: 14 }}>check</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Income, Expenses & Cash Ledger ─── */}
      <div className="card settings-card" style={{ padding: 'var(--space-lg)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-md)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--tertiary)' }}>account_balance_wallet</span>
          <h3 className="text-headline-sm" style={{ fontWeight: 600, margin: 0 }}>Cash Ledger &amp; Cash Flow</h3>
        </div>
        <div className="settings-income-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-md)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
            <label className="label">Monthly Take-Home Income (₹)</label>
            <input
              className="input"
              type="number"
              value={profile.income}
              onChange={e => setProfile({ ...profile, income: e.target.value })}
              placeholder="e.g. 75000"
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
            <label className="label">Monthly Living Expenses (₹)</label>
            <input
              className="input"
              type="number"
              value={profile.expenses}
              onChange={e => setProfile({ ...profile, expenses: e.target.value })}
              placeholder="e.g. 35000"
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
            <label className="label">Liquid Cash / Bank Balance (₹)</label>
            <input
              className="input"
              type="number"
              value={profile.cashBalance}
              onChange={e => setProfile({ ...profile, cashBalance: e.target.value })}
              placeholder="e.g. 150000"
            />
          </div>
        </div>

        {/* Dynamic Savings Potential */}
        <div style={{
          marginTop: 'var(--space-md)',
          padding: '12px 16px',
          borderRadius: 'var(--radius-sm)',
          background: 'var(--bg-elevated)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--secondary)', flexShrink: 0 }} />
            <span className="text-body-sm" style={{ color: 'var(--text-secondary)' }}>Monthly Surplus Capacity</span>
            <span style={{ color: 'var(--text-tertiary)' }}>→</span>
            <span className="text-label-md" style={{ fontWeight: 600, color: 'var(--secondary)' }}>
              ₹{formatINR(savingsAmount)}
            </span>
          </div>
          <span className="text-label-sm" style={{ background: 'var(--bg-surface)', padding: '3px 10px', borderRadius: 'var(--radius-xs)', color: 'var(--secondary)', fontWeight: 500 }}>
            {profile.income && Number(profile.income) > 0 ? Math.round((savingsAmount / Number(profile.income)) * 100) : 0}% savings rate
          </span>
        </div>
      </div>

      {/* ─── AI Long-Term Memory Dashboard ─── */}
      <div className="card settings-card" style={{ padding: 'var(--space-lg)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 'var(--space-md)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 20, color: 'var(--primary)' }}>psychology</span>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <h3 className="text-headline-sm" style={{ fontWeight: 600, margin: 0 }}>AI Long-Term Memory</h3>
                <span style={{
                  fontSize: 10,
                  padding: '2px 8px',
                  borderRadius: 9999,
                  background: memorizedCount > 0 ? 'rgba(62, 222, 178, 0.15)' : 'rgba(255, 255, 255, 0.08)',
                  color: memorizedCount > 0 ? 'var(--secondary)' : 'var(--text-tertiary)',
                  fontWeight: 600,
                }}>
                  {memorizedCount > 0 ? `${memorizedCount} SECTIONS ACTIVE` : 'READY TO PERSONALIZE'}
                </span>
              </div>
              <p className="text-body-sm" style={{ color: 'var(--text-tertiary)', margin: '4px 0 0' }}>
                Structured facts the AI copilot remembers across sessions. Updates automatically in chat or manually below.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleSeedSampleMemory}
              disabled={memoryLoading}
              className="btn-ghost"
              style={{ padding: '6px 12px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}
              title="Seed a realistic financial profile to test AI memory immediately"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 14 }}>bolt</span>
              Seed Sample Profile
            </button>
            {memorizedCount > 0 && (
              <button
                type="button"
                onClick={handleClearAllMemory}
                disabled={memoryLoading}
                className="btn-ghost"
                style={{ padding: '6px 12px', fontSize: 12, color: 'var(--danger, #ff6b6b)', display: 'flex', alignItems: 'center', gap: 6 }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 14 }}>delete</span>
                Clear All
              </button>
            )}
          </div>
        </div>

        {/* Memory Grid */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
          {memory?.sectionLabels && Object.entries(memory.sectionLabels).map(([key, label]) => {
            const content = memory?.sections?.[key];
            const hasContent = typeof content === 'string' && content.trim().length > 0;

            return (
              <div
                key={key}
                style={{
                  background: 'var(--bg-elevated)',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 12,
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span className="text-label-sm" style={{ color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      {label}
                    </span>
                    {!hasContent && (
                      <span style={{ fontSize: 10, color: 'var(--text-tertiary)', fontStyle: 'italic' }}>
                        (Empty)
                      </span>
                    )}
                  </div>
                  <p className="text-body-sm" style={{
                    color: hasContent ? 'var(--text-primary)' : 'var(--text-tertiary)',
                    whiteSpace: 'pre-wrap',
                    lineHeight: 1.5,
                    margin: 0,
                    fontSize: 13,
                  }}>
                    {hasContent ? content : 'No specific constraints or facts recorded yet. Chat with FinPilot or edit directly.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenEditMemory(key, content)}
                  className="btn-ghost"
                  style={{ padding: '4px 10px', fontSize: 12, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 4 }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 14 }}>edit</span>
                  {hasContent ? 'Edit' : 'Add'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* ─── Bottom Save Action Bar ─── */}
      <div className="settings-save-bar" style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'var(--space-sm)' }}>
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary"
          style={{ padding: '10px 28px', display: 'flex', alignItems: 'center', gap: 8 }}
        >
          {saving ? (
            <><span className="material-symbols-outlined animate-spin" style={{ fontSize: 16 }}>progress_activity</span> Saving Changes...</>
          ) : (
            <><span className="material-symbols-outlined" style={{ fontSize: 16 }}>save</span> Save Profile &amp; Preferences</>
          )}
        </button>
      </div>

      {/* ─── Edit Memory Modal ─── */}
      {editSectionKey && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: 16,
        }}>
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            width: '100%',
            maxWidth: 520,
            padding: 24,
            boxShadow: '0 16px 40px rgba(0,0,0,0.5)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>psychology</span>
                <h3 className="text-headline-sm" style={{ fontWeight: 600, margin: 0 }}>
                  Edit {memory?.sectionLabels?.[editSectionKey] || editSectionKey}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditSectionKey(null)}
                style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <p className="text-body-sm" style={{ color: 'var(--text-tertiary)', marginBottom: 12 }}>
              Facts saved here are injected directly into FinPilot AI&apos;s system prompt during decision synthesis.
            </p>
            <textarea
              className="input"
              rows={5}
              value={editContent}
              onChange={e => setEditContent(e.target.value)}
              placeholder="Enter factual notes or constraints for this section..."
              style={{ width: '100%', resize: 'vertical', lineHeight: 1.5, fontFamily: 'var(--font-body)' }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
              <button
                type="button"
                onClick={() => setEditSectionKey(null)}
                className="btn-ghost"
                style={{ padding: '8px 16px' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveMemorySection}
                disabled={savingMemory}
                className="btn-primary"
                style={{ padding: '8px 20px', display: 'flex', alignItems: 'center', gap: 6 }}
              >
                {savingMemory ? 'Saving...' : 'Save Fact'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Toast Feedback ─── */}
      {toast && (
        <div className="settings-toast" style={{
          position: 'fixed', bottom: 32, left: '50%', transform: 'translateX(-50%)',
          padding: '10px 20px', borderRadius: 'var(--radius-sm)',
          background: toast.type === 'success' ? 'var(--secondary-container)' : 'var(--danger)',
          color: toast.type === 'success' ? 'var(--on-secondary-container)' : '#fff',
          display: 'flex', alignItems: 'center', gap: 8,
          fontFamily: 'var(--font-heading)', fontSize: 13, fontWeight: 500,
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)', zIndex: 99999,
        }}>
          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
            {toast.type === 'success' ? 'check_circle' : 'error'}
          </span>
          {toast.message}
        </div>
      )}
    </div>
  );
}
