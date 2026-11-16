'use client';

import { useState, useEffect } from 'react';
// Icons: Material Symbols Outlined (Stitch design system)

const riskOptions = ['Conservative', 'Moderate', 'Aggressive'];
const currencyOptions = ['INR', 'USD'];

function formatINR(num) {
  if (!num) return '';
  return num.toLocaleString('en-IN');
}

export default function SettingsPage() {
  const [profile, setProfile] = useState({
    name: '', email: '', currency: 'INR', riskTolerance: 'Moderate', income: '', expenses: '', cashBalance: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [memory, setMemory] = useState(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/profile').then(res => res.json()).catch(() => null),
      fetch('/api/memory').then(res => res.json()).catch(() => null),
    ]).then(([profileData, memoryData]) => {
      if (profileData?.profile) {
        setProfile({
          name: profileData.profile.name || '',
          email: profileData.profile.email || '',
          currency: profileData.profile.currency || 'INR',
          riskTolerance: profileData.profile.riskTolerance || 'Moderate',
          income: profileData.profile.monthlyIncome || '',
          expenses: profileData.profile.monthlyExpenses || '',
          cashBalance: profileData.profile.cashBalance ?? 150000,
        });
      }
      if (memoryData?.sections) setMemory(memoryData);
    })
      .catch(() => showToast('error', 'Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          updates: {
            name: profile.name || '',
            email: profile.email || '',
            currency: profile.currency || 'INR',
            riskTolerance: profile.riskTolerance ? String(profile.riskTolerance).toLowerCase() : 'moderate',
            monthlyIncome: Number(profile.income) || 0,
            monthlyExpenses: Number(profile.expenses) || 0,
            cashBalance: Number(profile.cashBalance) || 0,
          },
        }),
      });
      const data = await res.json();
      if (data.profile) showToast('success', 'Profile updated successfully!');
      else showToast('error', data.error || 'Failed to update profile');
    } catch {
      showToast('error', 'Network error. Please try again.');
    } finally {
      setSaving(false);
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

  return (
    <div className="page-container-narrow" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>

      {/* ─── Header ─── */}
      <div className="settings-header" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
        <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-sm)', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>settings</span>
        </div>
        <div>
          <h1 className="text-headline-lg" style={{ letterSpacing: '-0.01em' }}>Settings</h1>
          <p className="text-body-sm" style={{ color: 'var(--text-tertiary)' }}>Manage your profile and financial preferences</p>
        </div>
      </div>

      {/* ─── Personal Info ─── */}
      <div className="card settings-card" style={{ padding: 'var(--space-lg)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-lg)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--text-secondary)' }}>person</span>
          <h3 className="text-headline-sm" style={{ fontWeight: 600 }}>Personal Information</h3>
        </div>
        <div className="resp-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
            <label className="label">Full Name</label>
            <input className="input" type="text" value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })} placeholder="Your full name" />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
            <label className="label">Email Address</label>
            <input className="input" type="email" value={profile.email} readOnly style={{ opacity: 0.5, cursor: 'not-allowed' }} title="Email cannot be changed" />
          </div>
        </div>
      </div>

      {/* ─── Financial Preferences ─── */}
      <div className="card settings-card" style={{ padding: 'var(--space-lg)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-lg)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--text-secondary)' }}>shield</span>
          <h3 className="text-headline-sm" style={{ fontWeight: 600 }}>Financial Preferences</h3>
        </div>
        <div className="resp-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
            <label className="label">Currency</label>
            <select className="input" value={profile.currency} onChange={e => setProfile({ ...profile, currency: e.target.value })} style={{ appearance: 'none', paddingRight: 32, position: 'relative' }}>
              <option value="INR">🇮🇳 INR (₹)</option>
              <option value="USD">🇺🇸 USD ($)</option>
              <option value="EUR">🇪🇺 EUR (€)</option>
              <option value="GBP">🇬🇧 GBP (£)</option>
            </select>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
            <label className="label">Risk Tolerance</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4, background: 'var(--bg-base)', padding: 4, borderRadius: 'var(--radius-xs)' }}>
              {riskOptions.map(opt => {
                const active = profile.riskTolerance === opt;
                return (
                  <button key={opt} onClick={() => setProfile({ ...profile, riskTolerance: opt })} style={{
                    padding: '6px 8px', borderRadius: 'var(--radius-xs)',
                    fontFamily: 'var(--font-heading)', fontSize: 12, fontWeight: active ? 500 : 400,
                    background: active ? 'var(--bg-elevated)' : 'transparent',
                    color: active ? 'var(--tertiary, #ffb785)' : 'var(--text-tertiary)',
                    transition: 'all var(--transition-fast)', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
                  }}>
                    <span>{opt}</span>
                    {active && <span className="material-symbols-outlined" style={{ fontSize: 14 }}>check</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ─── Income & Expenses ─── */}
      <div className="card settings-card" style={{ padding: 'var(--space-lg)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-lg)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--text-secondary)' }}>currency_rupee</span>
          <h3 className="text-headline-sm" style={{ fontWeight: 600 }}>Income &amp; Expenses</h3>
        </div>
        <div className="settings-income-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
            <label className="label">Monthly Income (₹)</label>
            <input className="input" type="number" value={profile.income} onChange={e => setProfile({ ...profile, income: e.target.value })} placeholder="e.g. 75000" />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
            <label className="label">Monthly Expenses (₹)</label>
            <input className="input" type="number" value={profile.expenses} onChange={e => setProfile({ ...profile, expenses: e.target.value })} placeholder="e.g. 35000" />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)', gridColumn: 'span 2' }}>
            <label className="label">Bank / Cash Balance (₹)</label>
            <input className="input" type="number" value={profile.cashBalance} onChange={e => setProfile({ ...profile, cashBalance: e.target.value })} placeholder="e.g. 150000" />
            <span className="text-body-sm" style={{ color: 'var(--text-tertiary)', fontSize: 11 }}>Your liquid cash. Automatically adjusts when you buy/sell investments or contribute to goals.</span>
          </div>
        </div>
        {savingsAmount > 0 && (
          <div style={{
            marginTop: 'var(--space-md)', padding: '12px 16px',
            borderRadius: 'var(--radius-sm)', background: 'var(--bg-elevated)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--secondary)', flexShrink: 0 }} />
              <span className="text-body-sm" style={{ color: 'var(--text-secondary)' }}>Monthly Savings Potential</span>
              <span style={{ color: 'var(--text-tertiary)' }}>→</span>
              <span className="text-label-md" style={{ fontWeight: 600, color: 'var(--secondary)' }}>₹{formatINR(savingsAmount)}</span>
            </div>
            <span className="text-label-sm" style={{ background: 'var(--bg-surface)', padding: '2px 8px', borderRadius: 'var(--radius-xs)', color: 'var(--secondary)', fontWeight: 500 }}>
              {profile.income && Number(profile.income) > 0 ? Math.round((savingsAmount / Number(profile.income)) * 100) : 0}% rate
            </span>
          </div>
        )}
      </div>

      {/* ─── AI Memory ─── */}
      <div className="card settings-card" style={{ padding: 'var(--space-lg)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-sm)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--text-secondary)' }}>psychology</span>
          <h3 className="text-headline-sm" style={{ fontWeight: 600 }}>AI Long-Term Memory</h3>
        </div>
        <p className="text-body-sm" style={{ color: 'var(--text-tertiary)', marginBottom: 'var(--space-md)', lineHeight: 1.5 }}>
          What the AI remembers about you across sessions. It automatically updates when you share new financial facts.
        </p>

        {memory?.sections ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
            {Object.entries(memory.sectionLabels || {}).map(([key, label]) => {
              const content = memory.sections[key];
              if (!content) return null;
              return (
                <div key={key} style={{ background: 'var(--bg-elevated)', padding: 'var(--space-md)', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border-subtle)' }}>
                  <h4 className="text-label-sm" style={{ color: 'var(--text-tertiary)', marginBottom: 'var(--space-xs)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</h4>
                  <p className="text-body-sm" style={{ color: 'var(--text-primary)', whiteSpace: 'pre-wrap', lineHeight: 1.5, margin: 0 }}>{content}</p>
                </div>
              );
            })}
            {Object.values(memory.sections).every(val => !val) && (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-tertiary)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-xs)' }}>
                <p className="text-body-sm" style={{ margin: 0 }}>The AI hasn&apos;t memorized any details yet. Start chatting to build your profile!</p>
              </div>
            )}
          </div>
        ) : (
          <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-tertiary)' }}>
            <span className="material-symbols-outlined animate-spin" style={{ fontSize: 18, display: 'block', margin: '0 auto 8px' }}>progress_activity</span>
            <p className="text-body-sm" style={{ margin: 0 }}>Loading memory...</p>
          </div>
        )}
      </div>

      {/* ─── Save Button ─── */}
      <div className="settings-save-bar" style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button onClick={handleSave} disabled={saving} className="btn-primary" style={{ padding: '10px 28px', opacity: saving ? 0.6 : 1, cursor: saving ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
          {saving ? <><span className="material-symbols-outlined animate-spin" style={{ fontSize: 16 }}>progress_activity</span> Saving...</> : <><span className="material-symbols-outlined" style={{ fontSize: 16 }}>save</span> Save Changes</>}
        </button>
      </div>

      {/* ─── Toast ─── */}
      {toast && (
        <div className="settings-toast" style={{
          position: 'fixed', bottom: 32, left: '50%', transform: 'translateX(-50%)',
          padding: '10px 20px', borderRadius: 'var(--radius-sm)',
          background: toast.type === 'success' ? 'var(--secondary-container)' : 'var(--danger)',
          color: toast.type === 'success' ? 'var(--on-secondary-container)' : '#fff',
          display: 'flex', alignItems: 'center', gap: 8,
          fontFamily: 'var(--font-heading)', fontSize: 13, fontWeight: 500,
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)', zIndex: 9999,
        }}>
          {toast.type === 'success' ? <span className="material-symbols-outlined" style={{ fontSize: 16 }}>check_circle</span> : <span className="material-symbols-outlined" style={{ fontSize: 16 }}>error</span>}
          {toast.message}
        </div>
      )}
    </div>
  );
}
