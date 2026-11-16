/**
 * FinPilot AI — Deep Time-Value-of-Money (TVM) Compounding Engine
 * 
 * Unified mathematical core solving compounding, annuities, and debt amortization.
 * Encapsulates:
 * 1. Systematic Investment Plan (SIP) future value with annual step-up.
 * 2. Goal planning with inflation indexation and current savings compounding.
 * 3. Loan Equated Monthly Installment (EMI) and amortization schedules with prepayments.
 * 4. General TVM solver (PV, FV, PMT, n, r).
 */

/**
 * Universal TVM calculation for SIP compounding with optional annual step-up
 * @param {object} params
 * @returns {object}
 */
export function calculateSIP({ monthlyAmount = 0, years = 1, annualReturn = 12, stepUpPercent = 0 }) {
  const p = Number(monthlyAmount) || 0;
  const y = Math.max(0.1, Number(years) || 1);
  const rAnnual = Number(annualReturn ?? 12);
  const stepUp = Number(stepUpPercent) || 0;

  const rMonthly = rAnnual / 100 / 12;
  const totalMonths = Math.round(y * 12);

  if (stepUp > 0) {
    let balance = 0;
    let currentMonthly = p;
    let totalInvestedSoFar = 0;
    const yearlyData = [];

    for (let yr = 1; yr <= y; yr++) {
      for (let m = 0; m < 12; m++) {
        balance = balance * (1 + rMonthly) + currentMonthly;
        totalInvestedSoFar += currentMonthly;
      }
      yearlyData.push({
        year: yr,
        monthlyAmount: Math.round(currentMonthly),
        invested: Math.round(totalInvestedSoFar),
        value: Math.round(balance),
        gains: Math.round(balance - totalInvestedSoFar),
      });
      currentMonthly = currentMonthly * (1 + stepUp / 100);
    }

    const futureValue = Math.round(balance);
    const totalInvested = Math.round(totalInvestedSoFar);
    const wealthGained = Math.max(0, futureValue - totalInvested);

    return {
      futureValue,
      totalInvested,
      wealthGained,
      monthlyAmount: p,
      years: y,
      annualReturn: rAnnual,
      stepUpPercent: stepUp,
      returnMultiplier: totalInvested > 0 ? parseFloat((futureValue / totalInvested).toFixed(2)) : 1,
      yearlyData,
    };
  }

  // Standard constant SIP
  let futureValue = 0;
  if (rMonthly > 0) {
    futureValue = p * ((Math.pow(1 + rMonthly, totalMonths) - 1) / rMonthly) * (1 + rMonthly);
  } else {
    futureValue = p * totalMonths;
  }

  const totalInvested = p * totalMonths;
  const wealthGained = Math.max(0, futureValue - totalInvested);

  // Generate yearly projection
  const yearlyData = [];
  for (let yr = 1; yr <= y; yr++) {
    const months = yr * 12;
    let val = 0;
    if (rMonthly > 0) {
      val = p * ((Math.pow(1 + rMonthly, months) - 1) / rMonthly) * (1 + rMonthly);
    } else {
      val = p * months;
    }
    const inv = p * months;
    yearlyData.push({
      year: yr,
      invested: Math.round(inv),
      value: Math.round(val),
      gains: Math.round(val - inv),
    });
  }

  return {
    futureValue: Math.round(futureValue),
    totalInvested: Math.round(totalInvested),
    wealthGained: Math.round(wealthGained),
    monthlyAmount: p,
    years: y,
    annualReturn: rAnnual,
    stepUpPercent: 0,
    returnMultiplier: totalInvested > 0 ? parseFloat((futureValue / totalInvested).toFixed(2)) : 1,
    yearlyData,
  };
}

/**
 * Universal goal SIP calculation considering inflation and existing savings
 * @param {object} params
 * @returns {object}
 */
export function calculateGoalSIP({
  targetAmount = 0,
  years = 1,
  annualReturn = 12,
  currentSavings = 0,
  inflationRate = 6,
  monthlyIncome = 0,
}) {
  const target = Number(targetAmount) || 0;
  const y = Math.max(0.1, Number(years) || 1);
  const ret = Number(annualReturn ?? 12);
  const savings = Number(currentSavings) || 0;
  const infl = Number(inflationRate ?? 6);
  const income = Number(monthlyIncome) || 0;

  // Inflation-adjusted target
  const inflatedTarget = Math.round(target * Math.pow(1 + infl / 100, y));

  // Future value of existing savings
  const rMonthly = ret / 100 / 12;
  const totalMonths = Math.round(y * 12);
  const savingsFutureValue = Math.round(savings * Math.pow(1 + ret / 100, y));

  // Remaining gap to bridge through monthly SIP
  const gap = Math.max(0, inflatedTarget - savingsFutureValue);

  // Required monthly SIP formula: PMT = Gap * r / [((1+r)^n - 1) * (1+r)]
  let requiredMonthlySIP = 0;
  if (gap > 0) {
    if (rMonthly > 0) {
      requiredMonthlySIP = gap * rMonthly / ((Math.pow(1 + rMonthly, totalMonths) - 1) * (1 + rMonthly));
    } else {
      requiredMonthlySIP = gap / totalMonths;
    }
  }

  const roundedSIP = Math.round(requiredMonthlySIP);
  const totalSIPInvested = roundedSIP * totalMonths;
  const totalOutOfPocket = savings + totalSIPInvested;

  // Feasibility assessment
  let feasibility = 'Feasible';
  let feasibilityNotes = 'This goal is achievable with your planned timeline.';
  if (income > 0) {
    const sipToIncomeRatio = (roundedSIP / income) * 100;
    if (sipToIncomeRatio > 50) {
      feasibility = 'Challenging';
      feasibilityNotes = `Required SIP (₹${roundedSIP.toLocaleString('en-IN')}) is ${sipToIncomeRatio.toFixed(0)}% of your monthly income. Consider extending the timeline.`;
    } else if (sipToIncomeRatio > 30) {
      feasibility = 'Moderate';
      feasibilityNotes = `Required SIP takes ${sipToIncomeRatio.toFixed(0)}% of your income. Tight budgeting recommended.`;
    }
  }

  // Yearly projection
  const yearlyData = [];
  let currentSavingsCompounded = savings;
  let sipAccumulated = 0;

  for (let yr = 1; yr <= y; yr++) {
    currentSavingsCompounded = savings * Math.pow(1 + ret / 100, yr);
    const months = yr * 12;
    if (rMonthly > 0) {
      sipAccumulated = roundedSIP * ((Math.pow(1 + rMonthly, months) - 1) / rMonthly) * (1 + rMonthly);
    } else {
      sipAccumulated = roundedSIP * months;
    }

    const totalVal = currentSavingsCompounded + sipAccumulated;
    const yearTarget = target * Math.pow(1 + infl / 100, yr);

    yearlyData.push({
      year: yr,
      targetAtYear: Math.round(yearTarget),
      projectedCorpus: Math.round(totalVal),
      savingsComponent: Math.round(currentSavingsCompounded),
      sipComponent: Math.round(sipAccumulated),
      onTrack: totalVal >= yearTarget * (yr / y),
    });
  }

  return {
    targetAmount: target,
    inflatedTarget,
    years: y,
    annualReturn: ret,
    inflationRate: infl,
    currentSavings: savings,
    savingsFutureValue,
    gapToBridge: gap,
    requiredMonthlySIP: roundedSIP,
    totalOutOfPocket,
    estimatedReturns: Math.max(0, inflatedTarget - totalOutOfPocket),
    feasibility,
    feasibilityNotes,
    yearlyData,
  };
}

/**
 * Universal loan EMI and amortization calculation
 * @param {object} params
 * @returns {object}
 */
export function calculateLoanEMI({
  principal = 0,
  annualRate = 8.5,
  years = 1,
  prepaymentAmount = 0,
  prepaymentYear = 0,
}) {
  const p = Number(principal) || 0;
  const rate = Number(annualRate) || 0;
  const y = Math.max(1, Number(years) || 1);
  const prepayAmt = Number(prepaymentAmount) || 0;
  const prepayYr = Number(prepaymentYear) || 0;

  const r = rate / 100 / 12;
  const n = y * 12;

  let emi = 0;
  if (r > 0) {
    emi = p * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
  } else {
    emi = p / n;
  }

  const totalPayment = emi * n;
  const totalInterest = totalPayment - p;

  const yearlyData = [];
  let balance = p;
  let totalInterestPaid = 0;
  let totalPrincipalPaid = 0;
  let actualTotalPayment = 0;

  for (let yr = 1; yr <= y; yr++) {
    let yearPrincipal = 0;
    let yearInterest = 0;

    if (prepayAmt > 0 && yr === prepayYr) {
      balance = Math.max(0, balance - prepayAmt);
    }

    for (let m = 0; m < 12; m++) {
      if (balance <= 0) break;
      const interestPart = balance * r;
      const principalPart = Math.min(emi - interestPart, balance);
      yearInterest += interestPart;
      yearPrincipal += principalPart;
      balance -= principalPart;
      actualTotalPayment += interestPart + principalPart;
    }

    totalInterestPaid += yearInterest;
    totalPrincipalPaid += yearPrincipal;

    yearlyData.push({
      year: yr,
      principal: Math.round(yearPrincipal),
      interest: Math.round(yearInterest),
      balance: Math.max(0, Math.round(balance)),
      totalPaid: Math.round(totalInterestPaid + totalPrincipalPaid),
    });

    if (balance <= 0) break;
  }

  return {
    emi: Math.round(emi),
    principalAmount: p,
    annualRate: rate,
    tenureYears: y,
    tenureMonths: n,
    totalPayment: Math.round(prepayAmt > 0 ? actualTotalPayment + prepayAmt : totalPayment),
    totalInterest: Math.round(prepayAmt > 0 ? totalInterestPaid : totalInterest),
    interestToLoanRatio: p > 0 ? parseFloat((totalInterest / p * 100).toFixed(1)) : 0,
    yearlyData,
  };
}
