'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import FinPilotLogo from '../../components/common/FinPilotLogo';

const steps = [
  { label: 'Income', key: 'income' },
  { label: 'Expenses', key: 'expenses' },
  { label: 'Risk Profile', key: 'risk' },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    income: '',
    rent: '',
    groceries: '',
    utilities: '',
    transport: '',
    other: '',
    riskTolerance: 'Moderate',
  });

  const totalExpenses = useMemo(() => {
    return ['rent', 'groceries', 'utilities', 'transport', 'other']
      .reduce((sum, k) => sum + (parseFloat(formData[k]) || 0), 0);
  }, [formData]);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/user/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          income: formData.income,
          expenses: String(totalExpenses),
          riskTolerance: formData.riskTolerance,
        })
      });
      if (res.ok) {
        window.location.href = '/dashboard';
      } else {
        setLoading(false);
      }
    } catch (e) {
      setLoading(false);
    }
  };

  const update = (key, val) => setFormData(p => ({ ...p, [key]: val }));

  return (
    <div style={{
      minHeight: '100vh', width: '100%', background: 'var(--bg-base)',
      display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
      padding: '32px 16px',
    }}>
      <div className="onboarding-container" style={{ width: '100%', maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>

        {/* ─── Top Meta ─── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
              <FinPilotLogo size={24} />
              <span className="text-headline-sm" style={{ letterSpacing: '-0.01em' }}>FinPilot AI</span>
            </div>
            <span className="text-label-sm" style={{ color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Step {step} of 3
            </span>
          </div>

          {/* Stepper */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', width: '100%' }}>
            {/* Connecting lines */}
            <div style={{ position: 'absolute', left: 16, right: 16, top: '50%', transform: 'translateY(-50%)', height: 1, background: 'var(--bg-container-high)', zIndex: 0 }} />
            {step > 1 && <div style={{ position: 'absolute', left: 16, width: step === 2 ? '50%' : '100%', top: '50%', transform: 'translateY(-50%)', height: 1, background: 'var(--secondary)', zIndex: 0 }} />}

            {steps.map((s, i) => {
              const stepNum = i + 1;
              const isCompleted = stepNum < step;
              const isActive = stepNum === step;
              return (
                <div key={s.key} style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-xs)' }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: 'var(--radius-full)',
                    background: isCompleted ? 'var(--secondary-container)' : isActive ? 'var(--primary)' : 'var(--bg-elevated)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: isCompleted ? 'var(--on-secondary-container)' : isActive ? 'var(--on-primary)' : 'var(--text-tertiary)',
                  }}>
                    {isCompleted ? <span className="material-symbols-outlined" style={{ fontSize: 16 }}>check</span> : <span className="text-label-sm" style={{ fontWeight: 600 }}>{stepNum}</span>}
                  </div>
                  <span className="text-label-sm" style={{
                    color: isCompleted ? 'var(--secondary)' : isActive ? 'var(--text-primary)' : 'var(--text-tertiary)',
                    fontWeight: 500,
                  }}>{s.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ─── Step 1: Income ─── */}
        {step === 1 && (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)', textAlign: 'left' }}>
              <h1 className="text-headline-lg" style={{ letterSpacing: '-0.01em' }}>Tell us about your income</h1>
              <p className="text-body-md" style={{ color: 'var(--text-secondary)' }}>
                This helps FinPilot understand your cash flow and calibrate financial recommendations.
              </p>
            </div>
            <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-sm)', padding: 'var(--space-lg)', display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                <label className="text-label-md" htmlFor="income">Monthly In-Hand Income (₹)</label>
                <input id="income" type="number" className="input" placeholder="e.g. 100000" value={formData.income} onChange={e => update('income', e.target.value)} />
              </div>
            </div>
          </>
        )}

        {/* ─── Step 2: Expenses ─── */}
        {step === 2 && (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)', textAlign: 'left' }}>
              <h1 className="text-headline-lg" style={{ letterSpacing: '-0.01em' }}>Tell us about your expenses</h1>
              <p className="text-body-md" style={{ color: 'var(--text-secondary)' }}>
                This helps FinPilot calculate discretionary bandwidth and calibrate your personal portfolio model.
              </p>
            </div>
            <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-sm)', padding: 'var(--space-lg)', display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
              {[
                { key: 'rent', label: 'Monthly Rent / EMI (₹)', ph: 'e.g. 15000' },
                { key: 'groceries', label: 'Groceries & Food (₹)', ph: 'e.g. 8000' },
                { key: 'utilities', label: 'Utilities & Bills (₹)', ph: 'e.g. 3500' },
                { key: 'transport', label: 'Transportation (₹)', ph: 'e.g. 2500' },
                { key: 'other', label: 'Other Discretionary (₹)', ph: 'e.g. 5000' },
              ].map(f => (
                <div key={f.key} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                  <label className="text-label-md" htmlFor={f.key}>{f.label}</label>
                  <input id={f.key} type="number" className="input" placeholder={f.ph} value={formData[f.key]} onChange={e => update(f.key, e.target.value)} />
                </div>
              ))}
              {/* Total strip */}
              <div style={{
                marginTop: 'var(--space-xs)', padding: 'var(--space-sm)', background: 'var(--bg-container-low)',
                borderRadius: 'var(--radius-xs)', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', color: 'var(--text-tertiary)' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>calculate</span>
                  <span className="text-label-sm" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>Projected Outflow</span>
                </div>
                <span className="text-label-md" style={{ fontWeight: 500 }}>₹ {totalExpenses.toLocaleString('en-IN')} / month</span>
              </div>
            </div>
          </>
        )}

        {/* ─── Step 3: Risk Profile ─── */}
        {step === 3 && (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)', textAlign: 'left' }}>
              <h1 className="text-headline-lg" style={{ letterSpacing: '-0.01em' }}>Set your risk tolerance</h1>
              <p className="text-body-md" style={{ color: 'var(--text-secondary)' }}>
                This determines how aggressively FinPilot allocates your portfolio.
              </p>
            </div>
            <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-sm)', padding: 'var(--space-lg)', display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
              {['Conservative', 'Moderate', 'Aggressive'].map(level => {
                const active = formData.riskTolerance === level;
                return (
                  <button
                    key={level} type="button"
                    onClick={() => update('riskTolerance', level)}
                    style={{
                      padding: '10px 12px', borderRadius: 'var(--radius-xs)',
                      background: 'var(--bg-base)',
                      border: active ? '1px solid rgba(196, 192, 255, 0.6)' : '1px solid var(--border-subtle)',
                      color: active ? 'var(--primary)' : 'var(--text-primary)',
                      fontFamily: 'var(--font-heading)', fontSize: 12, fontWeight: active ? 500 : 400,
                      display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer',
                      transition: 'all var(--transition-fast)',
                    }}
                  >
                    <div style={{
                      width: 16, height: 16, borderRadius: 'var(--radius-full)',
                      border: active ? '5px solid var(--primary)' : '2px solid var(--border-subtle)',
                      background: 'var(--bg-elevated)',
                    }} />
                    {level}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* ─── Navigation ─── */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 'var(--space-xs)' }}>
          {step > 1 ? (
            <button onClick={() => setStep(s => s - 1)} className="btn-ghost" style={{ padding: '8px 16px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>chevron_left</span> Back
            </button>
          ) : <div />}

          {step < 3 ? (
            <button
              onClick={() => setStep(s => s + 1)}
              disabled={(step === 1 && !formData.income)}
              className="btn-primary" style={{ padding: '8px 24px' }}
            >
              Continue <span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_forward</span>
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={loading} className="btn-primary" style={{ padding: '8px 24px' }}>
              {loading ? <><span className="material-symbols-outlined animate-spin" style={{ fontSize: 16 }}>progress_activity</span> Processing...</> : <>Complete Setup <span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_forward</span></>}
            </button>
          )}
        </div>

        {/* Security footer */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-xs)', color: 'var(--text-tertiary)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>lock</span>
          <span className="text-label-sm">End-to-end encrypted financial profile isolation</span>
        </div>
      </div>
    </div>
  );
}
