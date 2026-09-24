'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import FinPilotLogo from '../../components/common/FinPilotLogo';

export default function LoginPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPwd, setShowPwd] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const payload = isLogin ? { email: formData.email, password: formData.password } : formData;

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Something went wrong');
        setLoading(false);
        return;
      }

      window.location.href = '/dashboard';
    } catch (err) {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', width: '100%', background: 'var(--bg-base)',
      display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
      padding: '48px 16px',
    }}>
      <div className="login-card" style={{
        width: '100%', maxWidth: 400, background: 'var(--bg-card)',
        borderRadius: 12, padding: 40,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
      }}>
        {/* Logo — Stitch exact */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
          <FinPilotLogo size={28} />
          <span className="text-headline-md" style={{ fontWeight: 600, letterSpacing: '-0.01em' }}>FinPilot</span>
        </div>

        {/* Heading */}
        <div style={{ textAlign: 'center', width: '100%', marginBottom: 32 }}>
          <h1 className="text-headline-lg" style={{ letterSpacing: '-0.01em', marginBottom: 8 }}>
            {isLogin ? 'Welcome back' : 'Create your account'}
          </h1>
          <p className="text-body-md" style={{ color: 'var(--text-tertiary)' }}>
            {isLogin ? 'Enter your details to access your workspace.' : 'Start your autonomous financial journey today.'}
          </p>
        </div>

        {/* Error */}
        {error && (
          <div style={{
            width: '100%', padding: '10px 12px', borderRadius: 8,
            background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)',
            color: 'var(--danger)', marginBottom: 20, textAlign: 'center',
          }}>
            <span className="text-body-sm">{error}</span>
          </div>
        )}

        {/* Form — Stitch exact */}
        <form onSubmit={handleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 20 }}>
          {!isLogin && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label className="label" htmlFor="name">Full Name</label>
              <input
                id="name" type="text" required className="input"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="Rishi"
              />
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label className="label" htmlFor="email">Email Address</label>
            <input
              id="email" type="email" required className="input"
              style={{ borderRadius: 8 }}
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
              placeholder="name@company.com"
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <label className="label" htmlFor="password">Password</label>
              {isLogin && (
                <button type="button" className="text-label-sm" style={{ color: 'var(--primary)', cursor: 'pointer' }}>
                  Forgot?
                </button>
              )}
            </div>
            <div style={{ position: 'relative' }}>
              <input
                id="password" type={showPwd ? 'text' : 'password'} required className="input"
                style={{ paddingRight: 40, borderRadius: 8 }}
                value={formData.password}
                onChange={e => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••••••"
              />
              {/* Stitch eye toggle with Material Symbols */}
              <button
                type="button"
                onClick={() => setShowPwd(!showPwd)}
                aria-label="Toggle password visibility"
                style={{
                  position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                  padding: 2, color: 'var(--border-outline-variant)', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'color var(--transition-fast)',
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                  {showPwd ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          {/* Submit — Stitch exact */}
          <button
            type="submit" disabled={loading}
            style={{
              width: '100%', height: 40, marginTop: 8,
              background: 'var(--primary-container)', color: 'var(--on-primary-container)',
              borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: 6, fontFamily: 'var(--font-heading)', fontSize: 14, fontWeight: 500,
              border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1, transition: 'opacity var(--transition-fast)',
            }}
          >
            {loading ? (
              <>
                <span className="material-symbols-outlined animate-spin" style={{ fontSize: 16 }}>progress_activity</span>
                <span>Authenticating...</span>
              </>
            ) : (
              <>
                <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_forward</span>
              </>
            )}
          </button>
        </form>

        {/* Bottom actions — Stitch exact */}
        <div style={{ marginTop: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, width: '100%', textAlign: 'center' }}>
          <p className="text-body-md" style={{ color: 'var(--text-tertiary)' }}>
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button
              type="button"
              onClick={() => { setIsLogin(!isLogin); setError(''); }}
              style={{ color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline', textUnderlineOffset: 4, marginLeft: 4 }}
            >
              {isLogin ? 'Sign up' : 'Log in'}
            </button>
          </p>
          <Link href="/" className="text-body-sm" style={{ color: 'var(--border-outline-variant)', display: 'inline-flex', alignItems: 'center', gap: 4, transition: 'color var(--transition-fast)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>arrow_back</span>
            <span>Back to home</span>
          </Link>
        </div>

        {/* Security badge — Stitch exact */}
        <div style={{ marginTop: 32, paddingTop: 24, width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, color: 'var(--border-outline-variant)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>lock</span>
          <span className="text-label-sm" style={{ textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: 10 }}>
            End-to-End Encrypted Session
          </span>
        </div>
      </div>
    </div>
  );
}
