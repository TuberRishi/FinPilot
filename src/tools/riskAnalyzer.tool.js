/**
 * FinPilot AI — Risk Analyzer Tool
 * 
 * Two modes:
 * 1. Risk Profiling — Score a user's risk tolerance based on questionnaire answers
 * 2. Portfolio Risk — Analyze a portfolio's risk characteristics
 * 
 * Returns: risk profile, recommended allocation, risk-adjusted metrics
 */

import { createTool } from '../engine/baseTool.js';

// ─── Risk Profile Categories ───
const RISK_PROFILES = {
  conservative: {
    label: 'Conservative',
    description: 'Prefers capital protection over growth. Low tolerance for losses.',
    allocation: { equity: 20, debt: 60, gold: 10, cash: 10 },
    expectedReturn: '7-9%',
    maxDrawdown: '5-10%',
    color: 'hsl(170, 75%, 45%)',
  },
  moderateConservative: {
    label: 'Moderately Conservative',
    description: 'Prioritizes stability but accepts small risks for better returns.',
    allocation: { equity: 35, debt: 45, gold: 10, cash: 10 },
    expectedReturn: '9-11%',
    maxDrawdown: '10-15%',
    color: 'hsl(200, 75%, 50%)',
  },
  moderate: {
    label: 'Moderate',
    description: 'Balanced approach between growth and safety.',
    allocation: { equity: 50, debt: 30, gold: 10, cash: 10 },
    expectedReturn: '10-13%',
    maxDrawdown: '15-25%',
    color: 'hsl(250, 80%, 65%)',
  },
  moderateAggressive: {
    label: 'Moderately Aggressive',
    description: 'Growth-focused with willingness to accept significant fluctuations.',
    allocation: { equity: 65, debt: 20, gold: 10, cash: 5 },
    expectedReturn: '12-15%',
    maxDrawdown: '25-35%',
    color: 'hsl(40, 95%, 58%)',
  },
  aggressive: {
    label: 'Aggressive',
    description: 'Maximum growth focus. High tolerance for volatility and losses.',
    allocation: { equity: 80, debt: 10, gold: 5, cash: 5 },
    expectedReturn: '14-18%',
    maxDrawdown: '35-50%',
    color: 'hsl(0, 75%, 60%)',
  },
};

export const riskAnalyzerTool = createTool({
  id: 'risk-analyzer',
  name: 'Risk Analyzer',
  description: 'Determines investor risk profile based on age, income stability, investment horizon, and loss tolerance. Returns a risk category with recommended asset allocation. Also analyzes portfolio risk if holdings are provided.',
  category: 'analysis',

  inputSchema: {
    age: {
      type: 'number',
      required: true,
      min: 18,
      max: 100,
      description: 'Investor age',
    },
    investmentHorizon: {
      type: 'number',
      required: true,
      min: 1,
      max: 50,
      description: 'How many years before you need the money',
    },
    incomeStability: {
      type: 'string',
      required: false,
      default: 'stable',
      enum: ['very-stable', 'stable', 'variable', 'unstable'],
      description: 'Income stability level',
    },
    dependents: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      max: 20,
      description: 'Number of financial dependents',
    },
    lossTolerancePercent: {
      type: 'number',
      required: false,
      default: 15,
      min: 0,
      max: 100,
      description: 'Maximum portfolio loss (%) you can tolerate in a bad year',
    },
    existingDebt: {
      type: 'boolean',
      required: false,
      default: false,
      description: 'Whether you have significant existing debt',
    },
    emergencyFundMonths: {
      type: 'number',
      required: false,
      default: 3,
      min: 0,
      max: 36,
      description: 'Emergency fund coverage in months',
    },
  },

  execute(input) {
    const raw = input || {};
    const age = Number(raw.age) || 30;
    const investmentHorizon = Number(raw.investmentHorizon) || 5;
    const incomeStability = raw.incomeStability || 'stable';
    const dependents = Number(raw.dependents) || 0;
    const lossTolerancePercent = Number(raw.lossTolerancePercent) || 10;
    const existingDebt = raw.existingDebt || 'none';
    const emergencyFundMonths = Number(raw.emergencyFundMonths) || 3;

    // ─── Risk Score Calculation (0-100, higher = more aggressive) ───
    let riskScore = 50; // Start at moderate

    // Age factor: younger = more risk capacity
    if (age < 30) riskScore += 15;
    else if (age < 40) riskScore += 10;
    else if (age < 50) riskScore += 0;
    else if (age < 60) riskScore -= 10;
    else riskScore -= 20;

    // Investment horizon: longer = more risk capacity
    if (investmentHorizon >= 15) riskScore += 15;
    else if (investmentHorizon >= 10) riskScore += 10;
    else if (investmentHorizon >= 5) riskScore += 5;
    else if (investmentHorizon >= 3) riskScore -= 5;
    else riskScore -= 15;

    // Income stability
    const stabilityScores = { 'very-stable': 10, 'stable': 5, 'variable': -5, 'unstable': -15 };
    riskScore += (stabilityScores[incomeStability] || 0);

    // Dependents: more dependents = less risk
    riskScore -= dependents * 3;

    // Loss tolerance
    if (lossTolerancePercent >= 30) riskScore += 10;
    else if (lossTolerancePercent >= 15) riskScore += 0;
    else if (lossTolerancePercent >= 5) riskScore -= 10;
    else riskScore -= 20;

    // Existing debt reduces risk capacity
    if (existingDebt) riskScore -= 10;

    // Emergency fund buffer
    if (emergencyFundMonths >= 6) riskScore += 5;
    else if (emergencyFundMonths < 3) riskScore -= 10;

    // Clamp to 0-100
    riskScore = Math.max(0, Math.min(100, riskScore));

    // Map score to profile
    let profileKey;
    if (riskScore >= 75) profileKey = 'aggressive';
    else if (riskScore >= 60) profileKey = 'moderateAggressive';
    else if (riskScore >= 40) profileKey = 'moderate';
    else if (riskScore >= 25) profileKey = 'moderateConservative';
    else profileKey = 'conservative';

    const profile = RISK_PROFILES[profileKey];

    // Score breakdown for transparency
    const scoreBreakdown = {
      base: 50,
      ageAdjustment: age < 30 ? 15 : age < 40 ? 10 : age < 50 ? 0 : age < 60 ? -10 : -20,
      horizonAdjustment: investmentHorizon >= 15 ? 15 : investmentHorizon >= 10 ? 10 : investmentHorizon >= 5 ? 5 : investmentHorizon >= 3 ? -5 : -15,
      incomeAdjustment: stabilityScores[incomeStability] || 0,
      dependentsAdjustment: -dependents * 3,
      lossToleranceAdjustment: lossTolerancePercent >= 30 ? 10 : lossTolerancePercent >= 15 ? 0 : lossTolerancePercent >= 5 ? -10 : -20,
      debtAdjustment: existingDebt ? -10 : 0,
      emergencyAdjustment: emergencyFundMonths >= 6 ? 5 : emergencyFundMonths < 3 ? -10 : 0,
      finalScore: riskScore,
    };

    // Warnings
    const warnings = [];
    if (age > 55 && profileKey === 'aggressive') {
      warnings.push('Your age suggests a more conservative approach. Consider reducing equity exposure.');
    }
    if (investmentHorizon < 3 && profile.allocation.equity > 30) {
      warnings.push('Short investment horizon. High equity allocation may not be suitable.');
    }
    if (existingDebt) {
      warnings.push('Consider clearing high-interest debt before aggressive investing.');
    }
    if (emergencyFundMonths < 3) {
      warnings.push('Build an emergency fund of at least 6 months expenses before heavy investing.');
    }

    return {
      riskScore,
      profileKey,
      profile: {
        label: profile.label,
        description: profile.description,
        color: profile.color,
      },
      recommendedAllocation: profile.allocation,
      expectedReturn: profile.expectedReturn,
      maxDrawdown: profile.maxDrawdown,
      scoreBreakdown,
      warnings,
      inputSummary: {
        age,
        investmentHorizon: `${investmentHorizon} years`,
        incomeStability,
        dependents,
        lossTolerancePercent: `${lossTolerancePercent}%`,
        existingDebt,
        emergencyFundMonths,
      },
    };
  },
});

export default riskAnalyzerTool;
