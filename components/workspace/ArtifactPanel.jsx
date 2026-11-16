'use client';

import { motion, AnimatePresence } from 'framer-motion';
import CausalRippleMap from './CausalRippleMap';
import CounterfactualArtifact from './CounterfactualArtifact';
import DebtPayoffArtifact from './DebtPayoffArtifact';

/**
 * ArtifactPanel — Hybrid Interactive Artifact Canvas (Claude / Canvas model).
 * On desktop (>=1024px): 50% split canvas.
 * On mobile (<1024px): Apple-style slide-up bottom sheet modal.
 */
export default function ArtifactPanel({ isOpen, onClose, artifact }) {
  if (!isOpen || !artifact) return null;

  return (
    <AnimatePresence>
      {/* ─── Backdrop for Mobile ─── */}
      <motion.div
        key="artifact-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="artifact-backdrop"
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.6)',
          backdropFilter: 'blur(4px)',
          zIndex: 9998,
        }}
      />

      {/* ─── Panel Container ─── */}
      <motion.aside
        key="artifact-canvas-panel"
        initial={{ x: '100%', opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: '100%', opacity: 0 }}
        transition={{ type: 'spring', damping: 26, stiffness: 220 }}
        className="artifact-canvas"
        style={{
          background: 'var(--bg-card, #0f0f17)',
          borderLeft: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.1))',
          boxShadow: '-8px 0 32px rgba(0, 0, 0, 0.6)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            borderBottom: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.08))',
            background: 'rgba(255, 255, 255, 0.02)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                background: 'rgba(99, 102, 241, 0.2)',
                border: '1px solid rgba(99, 102, 241, 0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#a5b4fc',
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>hub</span>
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>
                {artifact.title || 'Interactive Financial Artifact'}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-tertiary)', letterSpacing: '0.02em' }}>
                Glass-Box Decision Visualizer
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                fontSize: 10,
                fontFamily: 'var(--font-mono)',
                padding: '2px 8px',
                borderRadius: 9999,
                background: artifact.type === 'counterfactual_chart' ? 'rgba(99, 102, 241, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                border: artifact.type === 'counterfactual_chart' ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid rgba(16, 185, 129, 0.3)',
                color: artifact.type === 'counterfactual_chart' ? '#818cf8' : '#34d399',
                fontWeight: 600,
              }}
            >
              {artifact.type === 'counterfactual_chart' ? 'ARBITRAGE' : artifact.type === 'debt_avalanche_table' ? 'AVALANCHE' : 'LIVE DAG'}
            </span>
            <button
              type="button"
              onClick={onClose}
              style={{
                width: 28,
                height: 28,
                borderRadius: 9999,
                background: 'rgba(255, 255, 255, 0.06)',
                border: 'none',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'background 0.15s ease',
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>close</span>
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
          {artifact.type === 'causal_ripple_map' && (
            <CausalRippleMap artifact={artifact} />
          )}

          {artifact.type === 'counterfactual_chart' && (
            <CounterfactualArtifact artifact={artifact} />
          )}

          {artifact.type === 'debt_avalanche_table' && (
            <DebtPayoffArtifact artifact={artifact} />
          )}

          {/* Academic Context Footer */}
          <div
            style={{
              marginTop: 20,
              padding: 12,
              borderRadius: 8,
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid rgba(255, 255, 255, 0.05)',
              fontSize: 11,
              lineHeight: 1.5,
              color: 'var(--text-tertiary)',
            }}
          >
            <div style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 2 }}>
              Probabilistic Causal Reasoning Engine (PCRE)
            </div>
            This graph simulates multi-hop macroeconomic elasticities calibrated across Indian financial markets. Unlike traditional correlational AI, interventional do-calculus ensures shock ripple paths conform to fundamental economic causal laws.
          </div>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}
