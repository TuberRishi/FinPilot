'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
// Icons: Material Symbols Outlined (Stitch design system)

/**
 * InteractiveUI — Renders interactive form elements inline in the AI chat.
 *
 * The AI engine sends a `uiComponent` object with the following shape:
 * {
 *   type: 'interactive_form',
 *   title: string,
 *   description?: string,
 *   fields: Array<{
 *     id: string,
 *     label: string,
 *     type: 'text' | 'number' | 'select' | 'multi_select' | 'radio',
 *     placeholder?: string,
 *     options?: string[],   // for select, multi_select, radio
 *     required?: boolean,
 *   }>
 * }
 *
 * When submitted, it calls `onSubmit(formData)` with a key-value object.
 */
export default function InteractiveUI({ component, onSubmit, submitted }) {
  const [formData, setFormData] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(submitted || false);

  if (!component || component.type !== 'interactive_form') return null;

  const { title, description, fields = [] } = component;

  const handleChange = (fieldId, value) => {
    setFormData(prev => ({ ...prev, [fieldId]: value }));
  };

  const handleMultiToggle = (fieldId, option) => {
    setFormData(prev => {
      const current = prev[fieldId] || [];
      const updated = current.includes(option)
        ? current.filter(v => v !== option)
        : [...current, option];
      return { ...prev, [fieldId]: updated };
    });
  };

  const handleSubmit = () => {
    // Check required fields
    const missingRequired = fields
      .filter(f => f.required)
      .some(f => {
        const val = formData[f.id];
        if (Array.isArray(val)) return val.length === 0;
        return !val && val !== 0;
      });

    if (missingRequired) return;

    setIsSubmitted(true);
    if (onSubmit) onSubmit(formData);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-strong)',
        borderRadius: 'var(--radius-lg)',
        padding: '20px',
        marginTop: '8px',
        maxWidth: '100%',
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: '16px' }}>
        <h4 style={{
          fontSize: '0.92rem', fontWeight: 600, margin: 0,
          color: 'var(--primary)',
          display: 'flex', alignItems: 'center', gap: '8px',
        }}>
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>assignment</span>
          {title}
        </h4>
        {description && (
          <p style={{ fontSize: '0.82rem', color: 'var(--text-tertiary)', margin: '4px 0 0', lineHeight: 1.5 }}>
            {description}
          </p>
        )}
      </div>

      {/* Submitted state */}
      {isSubmitted ? (
        <div style={{
          padding: '14px 18px', borderRadius: 'var(--radius-md)',
          background: 'var(--success-soft)', border: '1px solid hsla(145, 65%, 45%, 0.2)',
          display: 'flex', alignItems: 'center', gap: '10px',
          fontSize: '0.85rem', color: 'var(--success)', fontWeight: 500,
        }}>
          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>check_circle</span>
          Response submitted! Processing your information...
        </div>
      ) : (
        <>
          {/* Fields */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {fields.map(field => (
              <div key={field.id}>
                <label style={{
                  display: 'block', fontSize: '0.78rem', fontWeight: 600,
                  color: 'var(--text-secondary)', marginBottom: '6px',
                  textTransform: 'uppercase', letterSpacing: '0.04em',
                }}>
                  {field.label}
                  {field.required && <span style={{ color: 'var(--danger)', marginLeft: '4px' }}>*</span>}
                </label>

                {/* Text input */}
                {field.type === 'text' && (
                  <input
                    type="text"
                    placeholder={field.placeholder || ''}
                    value={formData[field.id] || ''}
                    onChange={e => handleChange(field.id, e.target.value)}
                    style={fieldInputStyle}
                  />
                )}

                {/* Number input */}
                {field.type === 'number' && (
                  <input
                    type="number"
                    placeholder={field.placeholder || ''}
                    value={formData[field.id] || ''}
                    onChange={e => handleChange(field.id, e.target.value)}
                    style={fieldInputStyle}
                  />
                )}

                {/* Select dropdown */}
                {field.type === 'select' && (
                  <div style={{ position: 'relative' }}>
                    <select
                      value={formData[field.id] || ''}
                      onChange={e => handleChange(field.id, e.target.value)}
                      style={{ ...fieldInputStyle, appearance: 'none', paddingRight: '36px' }}
                    >
                      <option value="">{field.placeholder || 'Select...'}</option>
                      {(field.options || []).map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                    <span className="material-symbols-outlined" style={{
                      fontSize: 14,
                      position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                      color: 'var(--text-tertiary)', pointerEvents: 'none',
                    }}>expand_more</span>
                  </div>
                )}

                {/* Radio buttons */}
                {field.type === 'radio' && (
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {(field.options || []).map(opt => {
                      const active = formData[field.id] === opt;
                      return (
                        <button
                          key={opt}
                          onClick={() => handleChange(field.id, opt)}
                          style={{
                            padding: '8px 16px', borderRadius: 'var(--radius-full)',
                            fontSize: '0.82rem', fontWeight: active ? 600 : 500,
                            background: active ? 'var(--primary-soft)' : 'var(--bg-elevated)',
                            color: active ? 'var(--primary)' : 'var(--text-secondary)',
                            border: `1px solid ${active ? 'var(--primary)' : 'var(--border-subtle)'}`,
                            cursor: 'pointer', transition: 'all 120ms ease',
                          }}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Multi-select checkboxes */}
                {field.type === 'multi_select' && (
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {(field.options || []).map(opt => {
                      const selected = (formData[field.id] || []).includes(opt);
                      return (
                        <button
                          key={opt}
                          onClick={() => handleMultiToggle(field.id, opt)}
                          style={{
                            padding: '8px 16px', borderRadius: 'var(--radius-full)',
                            fontSize: '0.82rem', fontWeight: selected ? 600 : 500,
                            background: selected ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                            color: selected ? 'var(--accent)' : 'var(--text-secondary)',
                            border: `1px solid ${selected ? 'var(--accent)' : 'var(--border-subtle)'}`,
                            cursor: 'pointer', transition: 'all 120ms ease',
                          }}
                        >
                          {selected ? '✓ ' : ''}{opt}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            style={{
              marginTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: '8px', width: '100%', padding: '12px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--primary)', color: 'white',
              fontWeight: 600, fontSize: '0.85rem',
              cursor: 'pointer', transition: 'all var(--transition-fast)',
              boxShadow: 'var(--shadow-glow-primary)',
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>send</span> Submit
          </button>
        </>
      )}
    </motion.div>
  );
}

const fieldInputStyle = {
  width: '100%', padding: '10px 14px',
  borderRadius: 'var(--radius-md)',
  background: 'var(--bg-elevated)',
  border: '1px solid var(--border-subtle)',
  color: 'var(--text-primary)',
  fontSize: '0.86rem', outline: 'none',
};
