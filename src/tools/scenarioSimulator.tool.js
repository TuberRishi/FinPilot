/**
 * FinPilot AI — Scenario Simulator Tool
 * 
 * Compares two investment scenarios side-by-side:
 * - What-if analysis (change SIP, duration, return rate)
 * - Delay cost calculation
 * - Step-up vs fixed SIP comparison
 * - Lump sum + SIP vs SIP only
 */

import { createTool } from '../engine/baseTool.js';
import { simulateCounterfactualArbitrage } from '../lib/finance/counterfactualEngine.js';

export const scenarioSimulatorTool = createTool({
  id: 'scenario-simulator',
  name: 'Scenario Simulator',
  description: 'Compares two investment scenarios side-by-side. Supports what-if analysis: change SIP amount, duration, return rate, add lump sum, or compare delay cost. Use when the user asks "what if" or wants to compare investment options.',
  category: 'calculation',

  inputSchema: {
    scenarioType: {
      type: 'string',
      required: true,
      enum: ['compare-sip', 'delay-cost', 'stepup-vs-fixed', 'lumpsum-impact', 'rate-change', 'custom', 'counterfactual', 'loan-vs-invest'],
      description: 'Type of scenario comparison',
    },
    // Baseline scenario
    baseSIP: {
      type: 'number',
      required: false,
      default: 10000,
      min: 0,
      description: 'Baseline monthly SIP amount in ₹',
    },
    baseYears: {
      type: 'number',
      required: false,
      default: 10,
      min: 1,
      max: 50,
      description: 'Baseline investment duration in years',
    },
    baseReturn: {
      type: 'number',
      required: false,
      default: 12,
      min: 0,
      max: 50,
      description: 'Baseline annual return rate in %',
    },
    // Counterfactual parameters (loan vs invest)
    loanPrincipal: {
      type: 'number',
      required: false,
      default: 4500000,
      min: 0,
      description: 'Outstanding loan principal in ₹ for counterfactual analysis',
    },
    loanRate: {
      type: 'number',
      required: false,
      default: 8.75,
      min: 0,
      max: 50,
      description: 'Loan interest rate % for counterfactual analysis',
    },
    loanYears: {
      type: 'number',
      required: false,
      default: 15,
      min: 1,
      max: 40,
      description: 'Loan tenure in years for counterfactual analysis',
    },
    monthlySurplus: {
      type: 'number',
      required: false,
      default: 15000,
      min: 0,
      description: 'Monthly extra cash flow in ₹ for prepayment vs SIP comparison',
    },
    // Alternative scenario parameters
    altSIP: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      description: 'Alternative SIP amount (0 = same as base)',
    },
    altYears: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      max: 50,
      description: 'Alternative duration in years (0 = same as base)',
    },
    altReturn: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      max: 50,
      description: 'Alternative return rate in % (0 = same as base)',
    },
    delayYears: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      max: 20,
      description: 'Years of delay for delay-cost scenario',
    },
    lumpSum: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      description: 'Lump sum amount for lumpsum-impact scenario',
    },
    stepUpPercent: {
      type: 'number',
      required: false,
      default: 10,
      min: 0,
      max: 50,
      description: 'Annual step-up percentage for stepup-vs-fixed scenario',
    },
  },

  execute(input) {
    const raw = input || {};
    const scenarioType = raw.scenarioType || 'sip-comparison';
    const baseSIP = Number(raw.baseSIP) || 0;
    const baseYears = Math.max(0.1, Number(raw.baseYears) || 1);
    const baseReturn = Number(raw.baseReturn ?? 12);
    const altSIP = Number(raw.altSIP) || baseSIP;
    const altYears = Number(raw.altYears) || baseYears;
    const altReturn = Number(raw.altReturn ?? 14);
    const delayYears = Number(raw.delayYears) || 0;
    const lumpSum = Number(raw.lumpSum) || 0;
    const stepUpPercent = Number(raw.stepUpPercent) || 0;

    // ─── Counterfactual Capital Allocation (Loan Prepayment vs Equity Compounding) ───
    if (scenarioType === 'counterfactual' || scenarioType === 'loan-vs-invest') {
      const loanPrincipal = Number(raw.loanPrincipal) || 4500000;
      const loanRate = Number(raw.loanRate) || 8.75;
      const loanYears = Number(raw.loanYears) || 15;
      const investmentReturn = Number(raw.investmentReturn) || (raw.altReturn ? Number(raw.altReturn) : 12);
      const monthlySurplus = Number(raw.monthlySurplus) || (raw.baseSIP ? Number(raw.baseSIP) : 15000);

      const result = simulateCounterfactualArbitrage({
        loanPrincipal,
        loanRate,
        loanYears,
        investmentReturn,
        monthlySurplus,
      });

      return {
        scenarioType: 'counterfactual',
        scenarioLabel: 'Counterfactual Arbitrage: Prepay Debt vs Invest in Equity',
        ...result,
      };
    }

    // Helper: Calculate SIP future value
    function calcSIP(monthly, years, annualRate, lump = 0) {
      const r = annualRate / 100 / 12;
      const n = years * 12;
      const totalInvested = monthly * n + lump;

      let futureValue = 0;
      if (r > 0) {
        futureValue = monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
        if (lump > 0) {
          futureValue += lump * Math.pow(1 + r, n);
        }
      } else {
        futureValue = totalInvested;
      }

      return {
        futureValue: Math.round(futureValue),
        totalInvested: Math.round(totalInvested),
        wealthGained: Math.round(futureValue - totalInvested),
        monthly,
        years,
        annualRate,
      };
    }

    // Helper: Calculate Step-up SIP
    function calcStepUpSIP(startMonthly, years, annualRate, stepUp) {
      const r = annualRate / 100 / 12;
      let balance = 0;
      let totalInvested = 0;
      let currentMonthly = startMonthly;

      for (let y = 1; y <= years; y++) {
        for (let m = 0; m < 12; m++) {
          balance = balance * (1 + r) + currentMonthly;
          totalInvested += currentMonthly;
        }
        currentMonthly = currentMonthly * (1 + stepUp / 100);
      }

      return {
        futureValue: Math.round(balance),
        totalInvested: Math.round(totalInvested),
        wealthGained: Math.round(balance - totalInvested),
        monthly: startMonthly,
        finalMonthly: Math.round(currentMonthly),
        years,
        annualRate,
      };
    }

    let baseline, alternative, scenarioLabel, baselineLabel, alternativeLabel;

    switch (scenarioType) {
      case 'compare-sip': {
        const effectiveAltSIP = altSIP || baseSIP;
        const effectiveAltYears = altYears || baseYears;
        const effectiveAltReturn = altReturn || baseReturn;
        baseline = calcSIP(baseSIP, baseYears, baseReturn);
        alternative = calcSIP(effectiveAltSIP, effectiveAltYears, effectiveAltReturn);
        baselineLabel = `₹${baseSIP.toLocaleString('en-IN')}/mo for ${baseYears}yr @${baseReturn}%`;
        alternativeLabel = `₹${effectiveAltSIP.toLocaleString('en-IN')}/mo for ${effectiveAltYears}yr @${effectiveAltReturn}%`;
        scenarioLabel = 'SIP Comparison';
        break;
      }

      case 'delay-cost': {
        const effectiveDelay = delayYears || 2;
        baseline = calcSIP(baseSIP, baseYears, baseReturn);
        alternative = calcSIP(baseSIP, baseYears - effectiveDelay, baseReturn);
        baselineLabel = `Start now, invest ${baseYears} years`;
        alternativeLabel = `Delay ${effectiveDelay} years, invest ${baseYears - effectiveDelay} years`;
        scenarioLabel = `Cost of Delaying by ${effectiveDelay} Years`;
        break;
      }

      case 'stepup-vs-fixed': {
        baseline = calcSIP(baseSIP, baseYears, baseReturn);
        alternative = calcStepUpSIP(baseSIP, baseYears, baseReturn, stepUpPercent);
        baselineLabel = `Fixed SIP: ₹${baseSIP.toLocaleString('en-IN')}/mo`;
        alternativeLabel = `Step-up SIP: ₹${baseSIP.toLocaleString('en-IN')}/mo + ${stepUpPercent}% annual increase`;
        scenarioLabel = 'Step-up SIP vs Fixed SIP';
        break;
      }

      case 'lumpsum-impact': {
        const effectiveLumpSum = lumpSum || 100000;
        baseline = calcSIP(baseSIP, baseYears, baseReturn);
        alternative = calcSIP(baseSIP, baseYears, baseReturn, effectiveLumpSum);
        baselineLabel = `SIP only: ₹${baseSIP.toLocaleString('en-IN')}/mo`;
        alternativeLabel = `SIP + ₹${effectiveLumpSum.toLocaleString('en-IN')} lump sum`;
        scenarioLabel = 'Lump Sum Impact';
        break;
      }

      case 'rate-change': {
        const effectiveAltRate = altReturn || baseReturn + 2;
        baseline = calcSIP(baseSIP, baseYears, baseReturn);
        alternative = calcSIP(baseSIP, baseYears, effectiveAltRate);
        baselineLabel = `At ${baseReturn}% return`;
        alternativeLabel = `At ${effectiveAltRate}% return`;
        scenarioLabel = 'Return Rate Impact';
        break;
      }

      default: {
        // Custom: use whatever alt values are provided
        baseline = calcSIP(baseSIP, baseYears, baseReturn);
        alternative = calcSIP(
          altSIP || baseSIP,
          altYears || baseYears,
          altReturn || baseReturn,
          lumpSum || 0
        );
        baselineLabel = 'Scenario A';
        alternativeLabel = 'Scenario B';
        scenarioLabel = 'Custom Comparison';
      }
    }

    // Comparison metrics
    const diff = alternative.futureValue - baseline.futureValue;
    const percentChange = baseline.futureValue > 0
      ? parseFloat(((diff / baseline.futureValue) * 100).toFixed(1))
      : 0;
    const additionalInvested = alternative.totalInvested - baseline.totalInvested;
    const additionalGains = diff - additionalInvested;

    // Winner determination
    let winner, verdict;
    if (diff > 0) {
      winner = 'alternative';
      verdict = `${alternativeLabel} outperforms by ₹${Math.abs(diff).toLocaleString('en-IN')} (${Math.abs(percentChange)}% more).`;
    } else if (diff < 0) {
      winner = 'baseline';
      verdict = `${baselineLabel} outperforms by ₹${Math.abs(diff).toLocaleString('en-IN')} (${Math.abs(percentChange)}% more).`;
    } else {
      winner = 'tie';
      verdict = 'Both scenarios produce the same result.';
    }

    return {
      scenarioType,
      scenarioLabel,
      baseline: { label: baselineLabel, ...baseline },
      alternative: { label: alternativeLabel, ...alternative },
      comparison: {
        difference: diff,
        percentChange,
        additionalInvested,
        additionalGains,
        winner,
        verdict,
      },
    };
  },
});

export default scenarioSimulatorTool;
