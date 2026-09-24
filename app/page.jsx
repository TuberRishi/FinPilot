'use client';

import Link from 'next/link';
import FinPilotLogo from '../components/common/FinPilotLogo';

export default function LandingPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', background: 'var(--bg-base)', color: 'var(--text-primary)', minHeight: '100vh' }}>
      {/* ─── Sub-Nav (Stitch exact) ─── */}
      <div style={{ width: '100%', borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-base)' }}>
        <div className="landing-nav" style={{ maxWidth: 1152, margin: '0 auto', padding: '0 24px', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FinPilotLogo size={32} />
            <span className="text-headline-sm" style={{ fontWeight: 600, letterSpacing: '-0.01em' }}>FinPilot</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Link href="/login" className="text-label-md" style={{ color: 'var(--text-secondary)', padding: '4px 8px', transition: 'color var(--transition-fast)' }}>
              Log In
            </Link>
            <Link href="/onboarding" className="btn-brand" style={{ padding: '6px 16px', borderRadius: 8, fontSize: 12 }}>
              <span>Get Started</span>
              <span className="material-symbols-outlined" style={{ fontSize: 14 }}>arrow_forward</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ─── Hero Section (Stitch exact) ─── */}
      <section className="landing-hero" style={{ width: '100%', paddingTop: 112, paddingBottom: 80, paddingLeft: 24, paddingRight: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <div style={{ maxWidth: 720, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {/* Status Badge */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '4px 12px', borderRadius: 9999, background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', marginBottom: 24 }}>
            <span style={{ width: 8, height: 8, borderRadius: 9999, background: 'var(--secondary)', display: 'inline-block' }} className="animate-pulse" />
            <span className="text-label-sm" style={{ color: 'var(--text-secondary)', letterSpacing: '0.03em' }}>Powered by Agentic AI · 20 Financial Tools</span>
          </div>

          {/* Headline */}
          <h1 className="landing-hero-title" style={{
            fontFamily: 'var(--font-heading)', fontSize: 52, lineHeight: 1.1,
            color: '#ffffff', fontWeight: 700, letterSpacing: '-0.03em',
            marginBottom: 16, maxWidth: 600,
          }}>
            Your Money, Fully Autonomous.
          </h1>

          {/* Subtitle */}
          <p className="text-body-lg" style={{ color: 'var(--text-secondary)', maxWidth: 560, lineHeight: 1.6, marginBottom: 32 }}>
            FinPilot is your AI-powered CFO. It reasons through tax laws, analyzes portfolios, and builds financial plans — all by itself.
          </p>

          {/* CTAs */}
          <div className="landing-ctas" style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
            <Link href="/dashboard/workspace" className="btn-brand" style={{ padding: '10px 24px' }}>
              Launch AI Workspace
            </Link>
            <Link href="/dashboard" className="btn-ghost" style={{ padding: '10px 24px' }}>
              View Dashboard
            </Link>
          </div>
        </div>

        {/* ─── Terminal Mockup (Stitch exact) ─── */}
        <div style={{ width: '100%', maxWidth: 896, marginTop: 64, background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 12, textAlign: 'left', overflow: 'hidden' }}>
          {/* Terminal header */}
          <div style={{ padding: '10px 16px', background: 'var(--bg-elevated)', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 10, height: 10, borderRadius: 9999, background: 'var(--border-subtle)' }} />
              <div style={{ width: 10, height: 10, borderRadius: 9999, background: 'var(--border-subtle)' }} />
              <div style={{ width: 10, height: 10, borderRadius: 9999, background: 'var(--border-subtle)' }} />
              <span className="text-label-sm" style={{ color: 'var(--text-tertiary)', marginLeft: 8, fontFamily: 'var(--font-mono)' }}>finpilot-engine-v2.5 // agent-stream</span>
            </div>
            <span className="text-label-sm" style={{ color: 'var(--secondary)', fontFamily: 'var(--font-mono)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 6, height: 6, borderRadius: 9999, background: 'var(--secondary)' }} />
              ACTIVE SESSION
            </span>
          </div>
          {/* Terminal content */}
          <div style={{ padding: 16, fontFamily: 'var(--font-mono)', fontSize: 12, lineHeight: '16px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <span style={{ color: 'var(--primary-brand)', fontWeight: 700 }}>query &gt;</span>
              <span style={{ color: 'var(--text-primary)' }}>Optimize capital gains across my Zerodha portfolio for FY24-25 under Section 112A.</span>
            </div>
            <div style={{ padding: 12, borderRadius: 4, background: 'var(--bg-container-low)', border: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
                <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--secondary)' }}>memory</span>
                <span style={{ fontWeight: 500, color: '#ffffff' }}>Sub-agent orchestrator: TaxLawReasoner + QuantEngine</span>
              </div>
              <div className="landing-terminal-stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                <div style={{ background: 'var(--bg-elevated)', padding: '6px 8px', borderRadius: 4, border: '1px solid var(--border-subtle)', fontSize: 11, color: 'var(--text-tertiary)' }}>LTCG Harvestable: ₹1,14,200</div>
                <div style={{ background: 'var(--bg-elevated)', padding: '6px 8px', borderRadius: 4, border: '1px solid var(--border-subtle)', fontSize: 11, color: 'var(--text-tertiary)' }}>Exemption Utilization: 88.4%</div>
                <div style={{ background: 'var(--bg-elevated)', padding: '6px 8px', borderRadius: 4, border: '1px solid var(--border-subtle)', fontSize: 11, color: 'var(--text-tertiary)' }}>Tax Saved: ₹14,850</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Feature Cards Grid (Stitch exact: 4 columns, Material Symbols) ─── */}
      <section className="landing-features-section" style={{ width: '100%', maxWidth: 1152, margin: '0 auto', padding: '16px 24px 96px' }}>
        <div className="landing-features-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {[
            { icon: 'psychology', title: 'Agentic Reasoning', desc: 'AI sub-agents collaborate to solve complex financial queries.' },
            { icon: 'bolt', title: '20 Financial Tools', desc: 'EMI, SIP, Tax, Portfolio, Insurance — all automated.' },
            { icon: 'trending_up', title: 'Live Market Data', desc: 'Real-time web search for market insights and news.' },
            { icon: 'shield', title: 'Your Data, Private', desc: 'Everything stored locally in your private MongoDB.' },
          ].map((card, i) => (
            <div key={i} style={{
              background: 'var(--bg-card)', border: '1px solid var(--border-subtle)',
              borderRadius: 8, padding: 16,
              display: 'flex', flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left',
              transition: 'border-color var(--transition-fast)',
            }}>
              <div style={{
                width: 40, height: 40, borderRadius: 8,
                background: 'rgba(108, 99, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#6C63FF', marginBottom: 16,
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>{card.icon}</span>
              </div>
              <h3 className="text-headline-sm" style={{ fontWeight: 600, color: '#ffffff', marginBottom: 8 }}>{card.title}</h3>
              <p className="text-body-md" style={{ color: 'var(--text-secondary)', lineHeight: 1.4 }}>{card.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Metric Bar (Stitch exact) ─── */}
      <section style={{ width: '100%', borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-card)', padding: '24px 0' }}>
        <div className="landing-metrics-grid" style={{ maxWidth: 1152, margin: '0 auto', padding: '0 24px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24, textAlign: 'left' }}>
          {[
            { value: '< 320ms', label: 'Execution Latency', color: '#ffffff' },
            { value: '100% Deterministic', label: 'Tax Form Calculation', color: 'var(--secondary)' },
            { value: '20+ Built-in', label: 'Indian Quant Toolsets', color: '#ffffff' },
            { value: 'Zero Cloud Leak', label: 'Local Encrypted Store', color: '#6C63FF' },
          ].map((m, i) => (
            <div key={i}>
              <div className="text-headline-md" style={{ fontWeight: 600, color: m.color, fontFamily: 'var(--font-mono)' }}>{m.value}</div>
              <div className="text-label-sm" style={{ color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 2 }}>{m.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Footer (Stitch exact) ─── */}
      <footer style={{ width: '100%', padding: '48px 24px', textAlign: 'center' }}>
        <p className="text-label-sm" style={{ color: 'var(--text-tertiary)', fontWeight: 400, letterSpacing: '0.03em', fontSize: 13 }}>
          Built with Next.js, LangGraph, and Google Gemini · A College Project
        </p>
      </footer>
    </div>
  );
}
