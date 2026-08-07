'use client';

import Link from 'next/link';
import { ArrowRight, Brain, TrendingUp, Shield, Sparkles, Zap, BarChart3, Bot } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
      {/* Animated Background Orbs */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      {/* Navigation */}
      <header style={{
        padding: '20px 48px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        position: 'relative', zIndex: 10, borderBottom: '1px solid var(--border-subtle)',
        background: 'hsla(230, 25%, 6%, 0.8)', backdropFilter: 'blur(12px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '10px',
            background: 'linear-gradient(135deg, var(--primary), var(--accent))',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white',
          }}>
            <Sparkles size={18} />
          </div>
          <span style={{ fontSize: '1.3rem', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
            Fin<span style={{ color: 'var(--primary)' }}>Pilot</span>
          </span>
        </div>
        <nav style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <Link href="/dashboard" className="btn-ghost" style={{ padding: '10px 20px', fontSize: '0.9rem' }}>
            Login
          </Link>
          <Link href="/dashboard" className="btn-primary" style={{ padding: '10px 20px', fontSize: '0.9rem' }}>
            Get Started <ArrowRight size={16} />
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <main style={{
        flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', textAlign: 'center', padding: '0 24px',
        position: 'relative', zIndex: 1,
      }}>
        <div style={{ maxWidth: '850px' }} className={mounted ? 'animate-fadeIn' : ''}>
          {/* Status Badge */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            background: 'var(--bg-glass)', padding: '8px 20px', borderRadius: 'var(--radius-full)',
            border: '1px solid var(--border-subtle)', marginBottom: '32px',
            fontSize: '0.85rem', color: 'var(--text-secondary)',
            backdropFilter: 'blur(12px)',
          }} className={mounted ? 'animate-fadeInDown' : ''}>
            <span style={{
              display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%',
              background: 'var(--success)', boxShadow: '0 0 12px var(--success)',
            }} />
            Powered by Agentic AI — 15 Financial Tools
          </div>

          {/* Headline */}
          <h1 style={{
            fontSize: 'clamp(2.5rem, 5vw, 4.5rem)', marginBottom: '24px',
            letterSpacing: '-0.03em', lineHeight: 1.05, fontWeight: 800,
          }} className={mounted ? 'animate-fadeInUp' : ''}>
            Your Money,{' '}
            <br />
            <span className="text-gradient">Fully Autonomous.</span>
          </h1>

          {/* Subtitle */}
          <p style={{
            fontSize: '1.2rem', color: 'var(--text-secondary)', marginBottom: '48px',
            maxWidth: '600px', marginInline: 'auto', lineHeight: 1.7,
          }} className={mounted ? 'animate-fadeInUp stagger-2' : ''} >
            FinPilot is your AI-powered CFO. It reasons through tax laws, analyzes portfolios, 
            and builds financial plans — all by itself.
          </p>

          {/* CTA Buttons */}
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}
            className={mounted ? 'animate-fadeInUp stagger-3' : ''}>
            <Link href="/dashboard/workspace" className="btn-primary" style={{ padding: '16px 32px', fontSize: '1.05rem' }}>
              <Bot size={20} /> Launch AI Workspace
            </Link>
            <Link href="/dashboard" className="btn-ghost" style={{ padding: '16px 32px', fontSize: '1.05rem' }}>
              View Dashboard
            </Link>
          </div>
        </div>

        {/* Feature Cards */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '20px', marginTop: '80px', maxWidth: '1000px', width: '100%',
        }}>
          {[
            { icon: Brain, title: 'Agentic Reasoning', desc: 'AI sub-agents collaborate to solve complex financial queries.', delay: '0.1s' },
            { icon: Zap, title: '15 Financial Tools', desc: 'EMI, SIP, Tax, Portfolio, Insurance — all automated.', delay: '0.2s' },
            { icon: TrendingUp, title: 'Live Market Data', desc: 'Real-time web search for market insights and news.', delay: '0.3s' },
            { icon: Shield, title: 'Your Data, Private', desc: 'Everything stored locally in your private MongoDB.', delay: '0.4s' },
          ].map((feat, i) => (
            <div key={feat.title} className="glass-panel stat-card"
              style={{ textAlign: 'left', opacity: mounted ? 1 : 0, animation: mounted ? `fadeInUp 0.6s var(--ease-out) ${feat.delay} forwards` : 'none' }}>
              <div style={{
                width: '44px', height: '44px', borderRadius: '12px',
                background: 'var(--primary-soft)', display: 'flex',
                alignItems: 'center', justifyContent: 'center', color: 'var(--primary)',
                marginBottom: '16px', border: '1px solid var(--border-subtle)',
              }}>
                <feat.icon size={22} />
              </div>
              <h3 style={{ fontSize: '1.05rem', marginBottom: '8px', fontWeight: 600 }}>{feat.title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6 }}>{feat.desc}</p>
            </div>
          ))}
        </div>

        {/* Footer text */}
        <p style={{ marginTop: '60px', marginBottom: '40px', color: 'var(--text-tertiary)', fontSize: '0.85rem' }}>
          Built with Next.js, LangGraph, and Google Gemini · A College Project by Rishi
        </p>
      </main>
    </div>
  );
}
