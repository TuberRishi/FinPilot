'use client';

import { useState, useEffect } from 'react';
import { Settings, User, Shield, IndianRupee, Save, Loader2, CheckCircle2, AlertCircle, BrainCircuit } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const riskOptions = ['Conservative', 'Moderate', 'Aggressive'];
const currencyOptions = ['INR', 'USD'];

function formatINR(num) {
  if (!num) return '';
  return num.toLocaleString('en-IN');
}

export default function SettingsPage() {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    currency: 'INR',
    riskTolerance: 'Moderate',
    income: '',
    expenses: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null); // { type: 'success'|'error', message }
  const [memory, setMemory] = useState(null);

  // Fetch profile and memory on mount
  useEffect(() => {
    Promise.all([
      fetch('/api/profile').then(res => res.json()).catch(() => null),
      fetch('/api/memory').then(res => res.json()).catch(() => null)
    ])
      .then(([profileData, memoryData]) => {
        if (profileData && profileData.profile) {
          setProfile({
            name: profileData.profile.name || '',
            email: profileData.profile.email || '',
            currency: profileData.profile.currency || 'INR',
            riskTolerance: profileData.profile.riskTolerance || 'Moderate',
            income: profileData.profile.monthlyIncome || '',
            expenses: profileData.profile.monthlyExpenses || '',
          });
        }
        if (memoryData && memoryData.sections) {
          setMemory(memoryData);
        }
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
            name: profile.name,
            email: profile.email,
            currency: profile.currency,
            riskTolerance: profile.riskTolerance.toLowerCase(),
            monthlyIncome: Number(profile.income),
            monthlyExpenses: Number(profile.expenses),
          },
        }),
      });
      const data = await res.json();
      if (data.profile) {
        showToast('success', 'Profile updated successfully!');
      } else {
        showToast('error', data.error || 'Failed to update profile');
      }
    } catch {
      showToast('error', 'Network error. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '60vh', color: 'var(--text-tertiary)', gap: '12px',
      }}>
        <Loader2 size={24} className="animate-spin" />
        <span>Loading your profile...</span>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}
      >
        <div style={{
          width: '40px', height: '40px', borderRadius: '12px',
          background: 'var(--primary-soft)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', color: 'var(--primary)',
        }}>
          <Settings size={20} />
        </div>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>Settings</h2>
          <p style={{ margin: 0, color: 'var(--text-tertiary)', fontSize: '0.85rem' }}>
            Manage your profile and financial preferences
          </p>
        </div>
      </motion.div>

      {/* ── Personal Info Section ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="glass-panel"
        style={{ padding: '28px', marginBottom: '20px' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
          <User size={18} style={{ color: 'var(--primary)' }} />
          <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>Personal Information</h3>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          {/* Name */}
          <div>
            <label style={labelStyle}>Full Name</label>
            <input
              type="text"
              value={profile.name}
              onChange={e => setProfile({ ...profile, name: e.target.value })}
              style={inputStyle}
              placeholder="Your full name"
            />
          </div>
          {/* Email (read-only) */}
          <div>
            <label style={labelStyle}>Email Address</label>
            <input
              type="email"
              value={profile.email}
              readOnly
              style={{ ...inputStyle, opacity: 0.6, cursor: 'not-allowed' }}
              title="Email cannot be changed"
            />
          </div>
        </div>
      </motion.div>

      {/* ── Financial Preferences Section ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="glass-panel"
        style={{ padding: '28px', marginBottom: '20px' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
          <Shield size={18} style={{ color: 'var(--accent)' }} />
          <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>Financial Preferences</h3>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          {/* Currency */}
          <div>
            <label style={labelStyle}>Currency</label>
            <select
              value={profile.currency}
              onChange={e => setProfile({ ...profile, currency: e.target.value })}
              style={inputStyle}
            >
              {currencyOptions.map(c => (
                <option key={c} value={c}>{c === 'INR' ? '🇮🇳 INR (₹)' : '🇺🇸 USD ($)'}</option>
              ))}
            </select>
          </div>

          {/* Risk Tolerance */}
          <div>
            <label style={labelStyle}>Risk Tolerance</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              {riskOptions.map(opt => {
                const active = profile.riskTolerance === opt;
                const colorMap = {
                  Conservative: 'var(--success)',
                  Moderate: 'var(--warning)',
                  Aggressive: 'var(--danger)',
                };
                return (
                  <button
                    key={opt}
                    onClick={() => setProfile({ ...profile, riskTolerance: opt })}
                    style={{
                      flex: 1, padding: '10px 0', borderRadius: 'var(--radius-md)',
                      fontSize: '0.82rem', fontWeight: active ? 600 : 500,
                      background: active ? `${colorMap[opt]}18` : 'var(--bg-elevated)',
                      color: active ? colorMap[opt] : 'var(--text-secondary)',
                      border: `1px solid ${active ? colorMap[opt] + '40' : 'var(--border-subtle)'}`,
                      transition: 'all var(--transition-fast)',
                      cursor: 'pointer',
                    }}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Income & Expenses Section ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="glass-panel"
        style={{ padding: '28px', marginBottom: '28px' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
          <IndianRupee size={18} style={{ color: 'var(--success)' }} />
          <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>Income & Expenses</h3>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          {/* Monthly Income */}
          <div>
            <label style={labelStyle}>Monthly Income (₹)</label>
            <input
              type="number"
              value={profile.income}
              onChange={e => setProfile({ ...profile, income: e.target.value })}
              style={inputStyle}
              placeholder="e.g. 75000"
            />
            {profile.income && (
              <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: '4px' }}>
                ₹{formatINR(Number(profile.income))}/month
              </p>
            )}
          </div>
          {/* Monthly Expenses */}
          <div>
            <label style={labelStyle}>Monthly Expenses (₹)</label>
            <input
              type="number"
              value={profile.expenses}
              onChange={e => setProfile({ ...profile, expenses: e.target.value })}
              style={inputStyle}
              placeholder="e.g. 35000"
            />
            {profile.expenses && (
              <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: '4px' }}>
                ₹{formatINR(Number(profile.expenses))}/month
              </p>
            )}
          </div>
        </div>

        {/* Savings Preview */}
        {profile.income && profile.expenses && Number(profile.income) > Number(profile.expenses) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            style={{
              marginTop: '20px', padding: '14px 18px', borderRadius: 'var(--radius-md)',
              background: 'var(--success-soft)', border: '1px solid hsla(145, 65%, 45%, 0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}
          >
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Monthly Savings Potential
            </span>
            <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--success)' }}>
              ₹{formatINR(Number(profile.income) - Number(profile.expenses))}
            </span>
          </motion.div>
        )}
      </motion.div>

      {/* ── AI Memory Section ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.18 }}
        className="glass-panel"
        style={{ padding: '28px', marginBottom: '28px' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <BrainCircuit size={18} style={{ color: 'var(--primary)' }} />
          <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>AI Long-Term Memory</h3>
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '24px', lineHeight: 1.5 }}>
          This is what the AI remembers about you across chat sessions. It automatically updates this memory when you share new financial facts.
        </p>

        {memory && memory.sections ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {Object.entries(memory.sectionLabels || {}).map(([key, label]) => {
              const content = memory.sections[key];
              if (!content) return null;
              return (
                <div key={key} style={{ background: 'var(--bg-elevated)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</h4>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', whiteSpace: 'pre-wrap', lineHeight: 1.5, margin: 0 }}>
                    {content}
                  </p>
                </div>
              );
            })}
            {Object.values(memory.sections).every(val => !val) && (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-tertiary)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)' }}>
                <p style={{ fontSize: '0.9rem', margin: 0 }}>The AI hasn't memorized any specific details about you yet. Start chatting to build your profile!</p>
              </div>
            )}
          </div>
        ) : (
          <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-tertiary)' }}>
            <Loader2 size={20} className="animate-spin" style={{ margin: '0 auto 8px' }} />
            <p style={{ fontSize: '0.85rem', margin: 0 }}>Loading memory...</p>
          </div>
        )}
      </motion.div>

      {/* ── Save Button ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        style={{ display: 'flex', justifyContent: 'flex-end' }}
      >
        <button
          onClick={handleSave}
          disabled={saving}
          style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            padding: '14px 32px', borderRadius: 'var(--radius-full)',
            background: saving ? 'var(--bg-elevated)' : 'var(--primary)',
            color: saving ? 'var(--text-tertiary)' : 'white',
            fontSize: '0.9rem', fontWeight: 600,
            boxShadow: saving ? 'none' : 'var(--shadow-glow-primary)',
            transition: 'all var(--transition-fast)',
            cursor: saving ? 'not-allowed' : 'pointer',
          }}
        >
          {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </motion.div>

      {/* ── Toast Notification ── */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 40, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 40, x: '-50%' }}
            style={{
              position: 'fixed', bottom: '32px', left: '50%',
              padding: '14px 24px', borderRadius: 'var(--radius-full)',
              background: toast.type === 'success' ? 'var(--success)' : 'var(--danger)',
              color: 'white', fontSize: '0.88rem', fontWeight: 600,
              display: 'flex', alignItems: 'center', gap: '10px',
              boxShadow: '0 8px 32px hsla(0, 0%, 0%, 0.4)',
              zIndex: 9999,
            }}
          >
            {toast.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Shared Styles ── */
const labelStyle = {
  display: 'block',
  fontSize: '0.8rem',
  fontWeight: 600,
  color: 'var(--text-secondary)',
  marginBottom: '8px',
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
};

const inputStyle = {
  width: '100%',
  padding: '12px 16px',
  borderRadius: 'var(--radius-md)',
  background: 'var(--bg-elevated)',
  border: '1px solid var(--border-subtle)',
  color: 'var(--text-primary)',
  fontSize: '0.9rem',
  outline: 'none',
  transition: 'border-color var(--transition-fast), box-shadow var(--transition-fast)',
};
