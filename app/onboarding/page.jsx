'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowRight, Wallet, TrendingUp, ShieldCheck, CheckCircle2, Loader2 } from 'lucide-react';

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    income: '',
    expenses: '',
    riskTolerance: 'Moderate'
  });

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/user/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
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

  const slideVariants = {
    hidden: { x: 50, opacity: 0 },
    visible: { x: 0, opacity: 1 },
    exit: { x: -50, opacity: 0 }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
      <div className="orb orb-1" />
      <div className="orb orb-2" />

      <div className="glass-panel" style={{
        width: '100%', maxWidth: '480px', padding: '40px',
        position: 'relative', zIndex: 10, minHeight: '400px',
        display: 'flex', flexDirection: 'column'
      }}>
        
        {/* Progress */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '32px' }}>
          {[1, 2, 3].map(i => (
            <div key={i} style={{
              flex: 1, height: '4px', borderRadius: '2px',
              background: i <= step ? 'var(--primary)' : 'var(--bg-elevated)',
              transition: 'background 0.3s ease'
            }} />
          ))}
        </div>

        <div style={{ flex: 1, position: 'relative' }}>
          <AnimatePresence mode="wait">
            {/* STEP 1: INCOME */}
            {step === 1 && (
              <motion.div key="step1" variants={slideVariants} initial="hidden" animate="visible" exit="exit" transition={{ duration: 0.3 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', color: 'var(--primary)' }}>
                  <Wallet size={24} />
                  <h2 style={{ fontSize: '1.4rem', margin: 0 }}>Monthly Income</h2>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '32px' }}>
                  Let's start by understanding your cash flow. What is your average monthly income after taxes?
                </p>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '16px', top: '14px', color: 'var(--text-tertiary)', fontSize: '1.1rem' }}>₹</span>
                  <input
                    type="number"
                    value={formData.income}
                    onChange={e => setFormData({ ...formData, income: e.target.value })}
                    placeholder="100000"
                    style={{
                      width: '100%', padding: '14px 16px 14px 36px', borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
                      color: 'var(--text-primary)', fontSize: '1.1rem', outline: 'none',
                    }}
                  />
                </div>
              </motion.div>
            )}

            {/* STEP 2: EXPENSES */}
            {step === 2 && (
              <motion.div key="step2" variants={slideVariants} initial="hidden" animate="visible" exit="exit" transition={{ duration: 0.3 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', color: 'var(--accent)' }}>
                  <TrendingUp size={24} />
                  <h2 style={{ fontSize: '1.4rem', margin: 0 }}>Monthly Expenses</h2>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '32px' }}>
                  Roughly how much do you spend each month? Include rent, bills, groceries, and lifestyle.
                </p>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '16px', top: '14px', color: 'var(--text-tertiary)', fontSize: '1.1rem' }}>₹</span>
                  <input
                    type="number"
                    value={formData.expenses}
                    onChange={e => setFormData({ ...formData, expenses: e.target.value })}
                    placeholder="45000"
                    style={{
                      width: '100%', padding: '14px 16px 14px 36px', borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
                      color: 'var(--text-primary)', fontSize: '1.1rem', outline: 'none',
                    }}
                  />
                </div>
              </motion.div>
            )}

            {/* STEP 3: RISK TOLERANCE */}
            {step === 3 && (
              <motion.div key="step3" variants={slideVariants} initial="hidden" animate="visible" exit="exit" transition={{ duration: 0.3 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', color: 'var(--success)' }}>
                  <ShieldCheck size={24} />
                  <h2 style={{ fontSize: '1.4rem', margin: 0 }}>Risk Tolerance</h2>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>
                  How do you feel about market fluctuations?
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {['Low', 'Moderate', 'High'].map(level => (
                    <button
                      key={level}
                      onClick={() => setFormData({ ...formData, riskTolerance: level })}
                      style={{
                        padding: '16px', borderRadius: 'var(--radius-md)',
                        border: formData.riskTolerance === level ? '1px solid var(--primary)' : '1px solid var(--border-subtle)',
                        background: formData.riskTolerance === level ? 'var(--primary-soft)' : 'var(--bg-elevated)',
                        color: formData.riskTolerance === level ? 'var(--primary)' : 'var(--text-primary)',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        transition: 'all 0.2s', cursor: 'pointer', textAlign: 'left',
                      }}
                    >
                      <span style={{ fontWeight: formData.riskTolerance === level ? 600 : 400 }}>{level} Risk</span>
                      {formData.riskTolerance === level && <CheckCircle2 size={18} />}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '40px' }}>
          {step > 1 ? (
            <button onClick={prevStep} style={{
              padding: '10px 20px', borderRadius: 'var(--radius-full)',
              color: 'var(--text-secondary)', background: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)', cursor: 'pointer'
            }}>Back</button>
          ) : <div />}

          {step < 3 ? (
            <button onClick={nextStep} disabled={step === 1 && !formData.income || step === 2 && !formData.expenses} className="btn-primary">
              Continue <ArrowRight size={16} />
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={loading} className="btn-primary">
              {loading ? <Loader2 size={16} className="animate-spin" /> : (
                <><Sparkles size={16} /> Complete Setup</>
              )}
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
