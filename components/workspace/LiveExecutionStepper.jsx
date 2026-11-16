'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * LiveExecutionStepper — Cursor/Windsurf-style real-time agent execution progress.
 * Displays during active processing so the user sees the agent actively reasoning,
 * and collapses into a summary pill upon completion.
 */
export default function LiveExecutionStepper({
  isProcessing = true,
  currentPhase = 'analyzing_intent',
  durationMs = 0,
  toolCount = 0,
  onExpandTrace = null,
}) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  const steps = [
    { id: 'analyzing_intent', title: 'Analyzing financial intent & personal memory...', icon: 'psychology' },
    { id: 'invoking_tools', title: 'Connecting to MongoDB user profile & portfolio...', icon: 'database' },
    { id: 'simulating_causal_graph', title: 'Executing quantitative tools & causal simulations...', icon: 'calculate' },
    { id: 'synthesizing_report', title: 'Synthesizing verified Glass-Box decision report...', icon: 'auto_awesome' },
  ];

  useEffect(() => {
    if (!isProcessing) return;

    const timer = setInterval(() => {
      setElapsedSec(prev => prev + 1);
    }, 1000);

    const stepTimer = setInterval(() => {
      setCurrentStepIndex(prev => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 2000);

    return () => {
      clearInterval(timer);
      clearInterval(stepTimer);
    };
  }, [isProcessing, steps.length]);

  return (
    <AnimatePresence mode="wait">
      {isProcessing ? (
        <motion.div
          key="active-stepper"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.2 }}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
            padding: '12px 14px',
            background: 'var(--bg-card, #13131a)',
            border: '1px solid var(--border-subtle, rgba(255,255,255,0.08))',
            borderRadius: 12,
            maxWidth: 440,
          }}
        >
          {/* Top Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                className="material-symbols-outlined animate-spin"
                style={{ fontSize: 16, color: 'var(--primary, #38bdf8)' }}
              >
                progress_activity
              </span>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>
                FinPilot ReAct Agent Loop
              </span>
            </div>
            <span
              style={{
                fontSize: 10,
                fontFamily: 'var(--font-mono, monospace)',
                color: 'var(--text-tertiary, #94a3b8)',
                background: 'rgba(255,255,255,0.04)',
                padding: '1px 6px',
                borderRadius: 4,
              }}
            >
              {elapsedSec}s elapsed
            </span>
          </div>

          {/* Active Step Indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
            <span
              className="material-symbols-outlined"
              style={{ fontSize: 14, color: 'var(--primary, #38bdf8)' }}
            >
              {steps[currentStepIndex].icon}
            </span>
            <span
              style={{
                fontSize: 12,
                color: 'var(--text-secondary, #cbd5e1)',
                fontWeight: 500,
                animation: 'pulse 1.8s infinite',
              }}
            >
              {steps[currentStepIndex].title}
            </span>
          </div>

          {/* Progress Track */}
          <div
            style={{
              width: '100%',
              height: 3,
              background: 'rgba(255,255,255,0.06)',
              borderRadius: 9999,
              overflow: 'hidden',
              marginTop: 4,
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${((currentStepIndex + 1) / steps.length) * 100}%`,
                background: 'linear-gradient(90deg, var(--primary, #6366f1), #38bdf8)',
                transition: 'width 0.4s ease',
              }}
            />
          </div>
        </motion.div>
      ) : (
        <motion.div
          key="completed-summary"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={onExpandTrace}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '4px 10px',
            borderRadius: 9999,
            background: 'rgba(16, 185, 129, 0.08)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            fontSize: 11,
            color: '#34d399',
            cursor: onExpandTrace ? 'pointer' : 'default',
            width: 'fit-content',
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>check_circle</span>
          <span style={{ fontWeight: 600 }}>
            Execution complete ({durationMs > 0 ? `${(durationMs / 1000).toFixed(1)}s` : `${elapsedSec}s`})
          </span>
          {toolCount > 0 && (
            <span style={{ opacity: 0.8, fontSize: 10 }}>
              • {toolCount} tools invoked
            </span>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
