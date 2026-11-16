/**
 * FinPilot AI — SIP Planner Tool
 * 
 * Calculates the future value of a Systematic Investment Plan (SIP).
 * Uses the standard SIP formula: FV = P × [((1+r)^n - 1) / r] × (1+r)
 * 
 * Inputs: monthly amount, years, annual return rate
 * Outputs: future value, total invested, wealth gained, yearly projection data
 */

import { createTool } from '../engine/baseTool.js';

export const sipPlannerTool = createTool({
  id: 'sip-planner',
  name: 'SIP Planner',
  description: 'Calculates SIP (Systematic Investment Plan) future value with year-by-year projection. Use when the user wants to know how much their monthly investments will grow over time.',
  category: 'calculation',

  inputSchema: {
    monthlyAmount: {
      type: 'number',
      required: true,
      min: 100,
      max: 100000000,
      description: 'Monthly SIP investment amount in ₹',
    },
    years: {
      type: 'number',
      required: true,
      min: 1,
      max: 50,
      description: 'Investment duration in years',
    },
    annualReturn: {
      type: 'number',
      required: false,
      default: 12,
      min: 0,
      max: 50,
      description: 'Expected annual return rate in % (default: 12%)',
    },
    stepUpPercent: {
      type: 'number',
      required: false,
      default: 0,
      min: 0,
      max: 50,
      description: 'Annual step-up percentage for SIP amount (default: 0%)',
    },
  },

  execute(input) {
    const raw = input || {};
    const monthlyAmount = Number(raw.monthlyAmount) || 0;
    const years = Math.max(0.1, Number(raw.years) || 1);
    const annualReturn = Number(raw.annualReturn ?? 12);
    const stepUpPercent = Number(raw.stepUpPercent) || 0;

    const r = annualReturn / 100 / 12;
    const n = Math.round(years * 12);

    // Standard SIP calculation
    let futureValue = 0;
    let totalInvested = 0;

    if (stepUpPercent > 0) {
      // Step-up SIP: increase monthly amount annually
      const yearlyData = [];
      let cumulativeValue = 0;
      let cumulativeInvested = 0;
      let currentMonthly = monthlyAmount;

      for (let y = 1; y <= years; y++) {
        let yearValue = 0;
        const yearInvested = currentMonthly * 12;
        cumulativeInvested += yearInvested;

        // Calculate FV for this year's contributions
        for (let m = 0; m < 12; m++) {
          const monthsRemaining = (years - y) * 12 + (12 - m);
          if (r > 0) {
            yearValue += currentMonthly * Math.pow(1 + r, monthsRemaining);
          } else {
            yearValue += currentMonthly;
          }
        }

        cumulativeValue += yearValue;

        yearlyData.push({
          year: y,
          monthlyAmount: Math.round(currentMonthly),
          invested: Math.round(cumulativeInvested),
          value: Math.round(cumulativeValue),
          gains: Math.round(cumulativeValue - cumulativeInvested),
        });

        // Step up for next year
        currentMonthly = currentMonthly * (1 + stepUpPercent / 100);
      }

      futureValue = cumulativeValue;
      totalInvested = cumulativeInvested;

      // Recalculate properly using forward accumulation
      let balance = 0;
      currentMonthly = monthlyAmount;
      const yearlyDataCorrected = [];
      let totalInvestedSoFar = 0;

      for (let y = 1; y <= years; y++) {
        for (let m = 0; m < 12; m++) {
          balance = balance * (1 + r) + currentMonthly;
          totalInvestedSoFar += currentMonthly;
        }
        yearlyDataCorrected.push({
          year: y,
          monthlyAmount: Math.round(currentMonthly),
          invested: Math.round(totalInvestedSoFar),
          value: Math.round(balance),
          gains: Math.round(balance - totalInvestedSoFar),
        });
        currentMonthly = currentMonthly * (1 + stepUpPercent / 100);
      }

      return {
        futureValue: Math.round(balance),
        totalInvested: Math.round(totalInvestedSoFar),
        wealthGained: Math.round(balance - totalInvestedSoFar),
        effectiveMultiplier: parseFloat((balance / totalInvestedSoFar).toFixed(2)),
        monthlyAmount,
        years,
        annualReturn,
        stepUpPercent,
        yearlyData: yearlyDataCorrected,
      };

    } else {
      // Standard fixed SIP
      totalInvested = monthlyAmount * n;
      if (r > 0) {
        futureValue = monthlyAmount * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
      } else {
        futureValue = totalInvested;
      }

      const yearlyData = [];
      for (let y = 1; y <= years; y++) {
        const months = y * 12;
        const invested = monthlyAmount * months;
        let fv = 0;
        if (r > 0) {
          fv = monthlyAmount * ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
        } else {
          fv = invested;
        }
        yearlyData.push({
          year: y,
          monthlyAmount,
          invested: Math.round(invested),
          value: Math.round(fv),
          gains: Math.round(fv - invested),
        });
      }

      return {
        futureValue: Math.round(futureValue),
        totalInvested: Math.round(totalInvested),
        wealthGained: Math.round(futureValue - totalInvested),
        effectiveMultiplier: parseFloat((futureValue / totalInvested).toFixed(2)),
        monthlyAmount,
        years,
        annualReturn,
        stepUpPercent: 0,
        yearlyData,
      };
    }
  },
});

export default sipPlannerTool;
