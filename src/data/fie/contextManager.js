/**
 * FinPilot AI — Context Manager
 * Retrieves and manages user context across workflows.
 * Provides the "memory" that makes analysis personalized.
 */

import { defaultProfile } from '../insights';
import { samplePortfolio } from '../samplePortfolio';

// ─── User Profile Store (simulated — in production this is a DB/API) ───
let userProfile = { ...defaultProfile };

/**
 * Get the current user profile
 */
export function getUserProfile() {
  return { ...userProfile };
}

/**
 * Update specific profile fields
 */
export function updateProfile(updates) {
  userProfile = { ...userProfile, ...updates };
  return userProfile;
}

/**
 * Reset profile to defaults
 */
export function resetProfile() {
  userProfile = { ...defaultProfile };
  return userProfile;
}

/**
 * Retrieve full context for a workflow
 * Gathers: user profile, goals, portfolio, and financial snapshot
 */
export function getWorkflowContext() {
  const profile = getUserProfile();
  return {
    user: {
      age: profile.age || 28,
      occupation: profile.occupation || 'Salaried',
      city: profile.city || 'Mumbai',
    },
    financial: {
      monthlyIncome: profile.monthlyIncome,
      monthlyExpenses: profile.monthlyExpenses,
      monthlySavings: profile.monthlySavings,
      monthlyEMIs: profile.monthlyEMIs,
      monthlyInvestments: profile.monthlyInvestments,
      monthlySurplus: profile.monthlySurplus,
      emergencyFund: profile.emergencyFund,
      emergencyMonths: profile.emergencyMonths,
      savingsRate: profile.savingsRate,
      debtRatio: profile.debtRatio,
      hasInsurance: profile.hasInsurance,
    },
    goals: profile.goals || [],
    portfolio: {
      holdings: samplePortfolio,
      concentration: profile.portfolioConcentration,
      topSector: profile.topSector,
      topSectorPct: profile.topSectorPct,
      hasDebtAllocation: profile.hasDebtAllocation,
    },
    healthScore: profile.healthScore,
  };
}

/**
 * Check which fields are available vs missing for a workflow
 * @param {string[]} requiredFields - List of field keys needed
 * @returns {{ available: object, missing: string[] }}
 */
export function checkAvailability(requiredFields) {
  const ctx = getWorkflowContext();
  const flat = flattenContext(ctx);
  const available = {};
  const missing = [];

  for (const field of requiredFields) {
    if (flat[field] != null && flat[field] !== '' && flat[field] !== 0) {
      available[field] = flat[field];
    } else {
      missing.push(field);
    }
  }

  return { available, missing };
}

/**
 * Flatten the nested context into a flat key-value map
 */
function flattenContext(ctx) {
  return {
    age: ctx.user.age,
    occupation: ctx.user.occupation,
    city: ctx.user.city,
    monthlyIncome: ctx.financial.monthlyIncome,
    monthlyExpenses: ctx.financial.monthlyExpenses,
    monthlySavings: ctx.financial.monthlySavings,
    monthlyEMIs: ctx.financial.monthlyEMIs,
    monthlyInvestments: ctx.financial.monthlyInvestments,
    monthlySurplus: ctx.financial.monthlySurplus,
    emergencyFund: ctx.financial.emergencyFund,
    emergencyMonths: ctx.financial.emergencyMonths,
    savingsRate: ctx.financial.savingsRate,
    debtRatio: ctx.financial.debtRatio,
    hasInsurance: ctx.financial.hasInsurance,
    healthScore: ctx.healthScore,
  };
}
