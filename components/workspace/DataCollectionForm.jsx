'use client';

import { useState } from 'react';

const formatINR = (val) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

export default function DataCollectionForm({ question, onSubmit }) {
  const [value, setValue] = useState(
    question.type === 'currency' || question.type === 'number' || question.type === 'percentage' 
      ? (question.min || 0) 
      : ''
  );
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (val) => {
    if (submitted) return;
    setSubmitted(true);
    onSubmit(question.field, val);
  };

  const displayValue = () => {
    if (question.type === 'currency') return formatINR(value);
    if (question.type === 'percentage') return `${value}%`;
    if (question.type === 'number') return value + (question.label.toLowerCase().includes('year') ? ' years' : '');
    return value;
  };

  if (submitted) {
    return (
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'var(--success)', color: 'white', padding: '6px 16px', borderRadius: 'var(--radius-full)', fontSize: '0.9rem', fontWeight: 500 }}>
        <span>✓</span> {displayValue()}
      </div>
    );
  }

  return (
    <div style={{ background: 'var(--bg-base)', border: '1px solid var(--border-strong)', borderRadius: 'var(--radius-md)', padding: '20px', maxWidth: '400px' }}>
      <h4 style={{ margin: '0 0 16px 0', fontSize: '1rem', color: 'var(--text-primary)' }}>{question.label}</h4>

      {question.quickOptions && question.quickOptions.length > 0 && (
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
          {question.quickOptions.map((opt, i) => (
            <button key={i} onClick={() => handleSubmit(opt)} style={{
              background: 'var(--bg-elevated)', border: '1px solid var(--border-strong)', padding: '6px 12px',
              borderRadius: 'var(--radius-full)', fontSize: '0.85rem', color: 'var(--text-secondary)', transition: 'background 0.2s'
            }}>
              {question.type === 'currency' && typeof opt === 'number' ? formatINR(opt) : opt}
            </button>
          ))}
        </div>
      )}

      {(question.type === 'currency' || question.type === 'number' || question.type === 'percentage') && (
        <div>
          <div style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--primary)', marginBottom: '12px' }}>{displayValue()}</div>
          <input 
            type="range" 
            min={question.min} 
            max={question.max} 
            step={question.step || 1} 
            value={value} 
            onChange={(e) => setValue(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--primary)' }}
          />
          <button onClick={() => handleSubmit(value)} style={{
            width: '100%', padding: '10px', background: 'var(--primary)', color: 'white', borderRadius: 'var(--radius-md)',
            fontWeight: 600, marginTop: '16px', border: 'none'
          }}>Confirm</button>
        </div>
      )}
    </div>
  );
}
