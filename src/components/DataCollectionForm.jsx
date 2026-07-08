import React, { useState } from 'react';
import { formatINR } from '../data/calculators';

/**
 * Data Collection Form Component
 * Renders an inline form within the conversation to collect missing data.
 * @param {object} question - Metadata about the question (label, type, min, max, options)
 * @param {function} onSubmit - Callback when user submits their answer
 */
export default function DataCollectionForm({ question, onSubmit }) {
  // Initialize with minimum or default value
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

  const handleSliderChange = (e) => {
    setValue(Number(e.target.value));
  };

  const handleTextSubmit = (e) => {
    e.preventDefault();
    if (value !== '') {
      handleSubmit(value);
    }
  };

  // Format value for display
  const displayValue = () => {
    if (question.type === 'currency') return formatINR(value);
    if (question.type === 'percentage') return `${value}%`;
    if (question.type === 'number') {
      return value + (question.label.toLowerCase().includes('year') ? ' years' : '');
    }
    return value;
  };

  if (submitted) {
    return (
      <div className="data-collection-form submitted">
        <div className="submitted-check">✅</div>
        <div className="submitted-value">{displayValue()}</div>
      </div>
    );
  }

  return (
    <div className="data-collection-form">
      <div className="form-header">
        <h4>{question.label}</h4>
      </div>

      {/* QUICK OPTIONS */}
      {question.quickOptions && question.quickOptions.length > 0 && (
        <div className="quick-options">
          {question.quickOptions.map((opt, i) => (
            <button 
              key={i} 
              className="quick-option-chip"
              onClick={() => handleSubmit(opt)}
            >
              {question.type === 'currency' && typeof opt === 'number' 
                ? formatINR(opt) 
                : question.type === 'percentage' 
                  ? `${opt}%`
                  : question.type === 'number' && question.label.toLowerCase().includes('year')
                    ? `${opt} yrs`
                    : opt}
            </button>
          ))}
        </div>
      )}

      <div className="form-divider"><span>OR</span></div>

      {/* SLIDER INPUT */}
      {(question.type === 'currency' || question.type === 'number' || question.type === 'percentage') && (
        <div className="slider-container">
          <div className="slider-display">
            <span className="slider-value">{displayValue()}</span>
          </div>
          <input 
            type="range" 
            min={question.min} 
            max={question.max} 
            step={question.step || 1} 
            value={value} 
            onChange={handleSliderChange}
            className="styled-slider"
          />
          <div className="slider-labels">
            <span>{question.type === 'currency' ? formatINR(question.min) : question.min}</span>
            <span>{question.type === 'currency' ? formatINR(question.max) : question.max}</span>
          </div>
          <button 
            className="submit-btn"
            onClick={() => handleSubmit(value)}
          >
            Confirm
          </button>
        </div>
      )}

      {/* TEXT/SELECT INPUT */}
      {question.type === 'string' && (
        <form onSubmit={handleTextSubmit} className="text-input-container">
          <input 
            type="text" 
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={question.placeholder || 'Type here...'}
            className="styled-input"
            autoFocus
          />
          <button type="submit" className="submit-btn" disabled={!value}>
            Send
          </button>
        </form>
      )}
    </div>
  );
}
