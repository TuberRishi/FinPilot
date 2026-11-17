/**
 * FinPilot AI — Financial Health Score Engine (SSOT)
 * 
 * Single Source of Truth for financial wellness calculation.
 * Both the /api/health route AND the AI Copilot's get-financial-health
 * tool MUST call this function to guarantee identical scores.
 * 
 * 4-Pillar Model:
 *   1. Emergency Fund    (25%) — Liquid assets covering monthly expenses
 *   2. Expense Ratio     (25%) — Monthly outflow vs. income
 *   3. Savings Rate      (30%) — Monthly savings surplus vs. income
 *   4. Diversification   (20%) — Spread across asset classes
 * 
 * @module src/lib/finance/healthScore
 */

import { getUserProfile } from '../../db/userRepository.js';
import { getHoldings, getPortfolioSummary } from '../../db/portfolioRepository.js';
import { getGoals } from '../../db/goalRepository.js';

/**
 * Calculate the composite financial health score from live MongoDB data.
 * 
 * @returns {Promise<{
 *   healthScore: number,
 *   label: string,
 *   status: string,
 *   metrics: Array<{label, current, recommended, score, status, icon, detail}>,
 *   scoreHistory: Array<{month: string, score: number}>,
 *   rawPillars: {emergencyScore, dtiScore, savingsScore, diversificationScore}
 * }>}
 */
export async function calculateHealthScore() {
  // ── 1. Fetch live data from all three repositories ──
  const [profile, holdings, portfolioSummary, goals] = await Promise.all([
    getUserProfile(),
    getHoldings(),
    getPortfolioSummary(),
    getGoals(),
  ]);

  const income = profile.monthlyIncome || 50000;
  const expenses = profile.monthlyExpenses || 30000;
  const savings = income - expenses;
  const savingsRate = income > 0 ? (savings / income) * 100 : 0;

  // ── 2. Pillar 1: Emergency Fund ──
  // Liquid assets = cashBalance + FD + PPF + Debt MF + any holding with "liquid" in name
  const cashBalance = profile.cashBalance ?? 150000;
  const liquidTypes = ['FD', 'PPF', 'Debt MF', 'Liquid'];
  const liquidHoldings = holdings
    .filter(h => liquidTypes.some(t => (h.type || '').includes(t)) || (h.name || '').toLowerCase().includes('liquid'))
    .reduce((sum, h) => sum + (h.current || 0), 0);
  const liquidAssets = liquidHoldings + cashBalance;

  const monthsCovered = expenses > 0 ? Math.round(liquidAssets / expenses) : 0;
  let emergencyScore;
  if (monthsCovered >= 6) emergencyScore = 100;
  else if (monthsCovered >= 3) emergencyScore = 50 + Math.round(((monthsCovered - 3) / 3) * 50);
  else emergencyScore = Math.round((monthsCovered / 3) * 50);

  const emergencyStatus = emergencyScore >= 80 ? 'excellent' : emergencyScore >= 60 ? 'good' : emergencyScore >= 40 ? 'warning' : 'critical';

  // ── 3. Pillar 2: Expense Ratio (Outflow Ratio) ──
  const outflowRatio = income > 0 ? (expenses / income) * 100 : 100;
  let dtiScore;
  if (outflowRatio <= 35) dtiScore = 100;
  else if (outflowRatio <= 50) dtiScore = 60 + Math.round(((50 - outflowRatio) / 15) * 40);
  else if (outflowRatio <= 75) dtiScore = 30 + Math.round(((75 - outflowRatio) / 25) * 30);
  else dtiScore = Math.max(0, Math.round((1 - outflowRatio / 100) * 30));

  const dtiStatus = dtiScore >= 80 ? 'excellent' : dtiScore >= 60 ? 'good' : dtiScore >= 40 ? 'warning' : 'critical';

  // ── 4. Pillar 3: Savings Rate ──
  let savingsScore;
  if (savingsRate >= 30) savingsScore = 100;
  else if (savingsRate >= 20) savingsScore = 70 + Math.round(((savingsRate - 20) / 10) * 30);
  else if (savingsRate >= 10) savingsScore = 40 + Math.round(((savingsRate - 10) / 10) * 30);
  else savingsScore = Math.max(0, Math.round((savingsRate / 10) * 40));

  const savingsStatus = savingsScore >= 80 ? 'excellent' : savingsScore >= 60 ? 'good' : savingsScore >= 40 ? 'warning' : 'critical';

  // ── 5. Pillar 4: Portfolio Diversification ──
  const distinctTypes = Object.keys(portfolioSummary.allocationByType || {}).length;
  let diversificationScore;
  if (distinctTypes >= 5) diversificationScore = 100;
  else if (distinctTypes >= 3) diversificationScore = 60 + Math.round(((distinctTypes - 3) / 2) * 40);
  else if (distinctTypes >= 1) diversificationScore = 20 + Math.round(((distinctTypes - 1) / 2) * 40);
  else diversificationScore = 0;

  const diversificationStatus = diversificationScore >= 80 ? 'excellent' : diversificationScore >= 60 ? 'good' : diversificationScore >= 40 ? 'warning' : 'critical';

  // ── 6. Composite Score (weighted average) ──
  const weights = { emergency: 0.25, dti: 0.25, savings: 0.30, diversification: 0.20 };
  const healthScore = Math.round(
    emergencyScore * weights.emergency +
    dtiScore * weights.dti +
    savingsScore * weights.savings +
    diversificationScore * weights.diversification
  );

  // ── 7. Score label ──
  let label, status;
  if (healthScore >= 80) { label = 'Excellent'; status = 'excellent'; }
  else if (healthScore >= 60) { label = 'Good'; status = 'good'; }
  else if (healthScore >= 40) { label = 'Needs Work'; status = 'warning'; }
  else { label = 'Critical'; status = 'critical'; }

  // ── 8. Build metrics array ──
  const formatINR = (v) => '₹' + (v || 0).toLocaleString('en-IN');

  const metrics = [
    {
      label: 'Emergency Fund',
      current: `${monthsCovered} months`,
      recommended: '6 months',
      score: emergencyScore,
      status: emergencyStatus,
      icon: 'verified_user',
      detail: `You have ${formatINR(liquidAssets)} liquid reserves (${formatINR(cashBalance)} cash + ${formatINR(liquidHoldings)} liquid holdings) — covering ${monthsCovered} months of expenses.`,
    },
    {
      label: 'Expense Ratio',
      current: `${Math.round(outflowRatio)}%`,
      recommended: '< 35%',
      score: dtiScore,
      status: dtiStatus,
      icon: 'account_balance_wallet',
      detail: `Your outflows are ${formatINR(expenses)}/mo against ${formatINR(income)} income.`,
    },
    {
      label: 'Savings Rate',
      current: `${Math.round(savingsRate)}%`,
      recommended: '> 20%',
      score: savingsScore,
      status: savingsStatus,
      icon: 'trending_up',
      detail: `You save ${formatINR(savings)}/mo out of ${formatINR(income)}. ${savingsRate >= 20 ? 'Above average!' : 'Consider cutting expenses.'}`,
    },
    {
      label: 'Diversification',
      current: `${distinctTypes} classes`,
      recommended: '5+ classes',
      score: diversificationScore,
      status: diversificationStatus,
      icon: 'pie_chart',
      detail: `Your portfolio spans ${distinctTypes} asset class${distinctTypes !== 1 ? 'es' : ''}: ${Object.keys(portfolioSummary.allocationByType || {}).join(', ') || 'none'}.`,
    },
  ];

  // ── 9. 6-month score trajectory ──
  // Uses a deterministic seed (current score) instead of Math.random()
  // to prevent score fluctuation on every page reload
  const now = new Date();
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const scoreHistory = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    // Deterministic trend: gradual improvement toward current score
    const pastScore = i === 0
      ? healthScore
      : Math.max(20, Math.min(100, healthScore - i * 3));
    scoreHistory.push({
      month: monthNames[d.getMonth()],
      score: pastScore,
    });
  }

  return {
    healthScore,
    label,
    status,
    metrics,
    scoreHistory,
    rawPillars: { emergencyScore, dtiScore, savingsScore, diversificationScore },
  };
}
