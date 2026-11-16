# Open-Source Financial Research Strategies & Decision Frameworks

## 1. Verified High-Value Strategies from Open Source & Community

### A. Counterfactual Capital Allocation (Prepay Loan vs. Invest)
- **Problem**: Comparing debt reduction vs. equity compounding over 10-20 year horizons.
- **Algorithm**: Dual-stream monthly amortization loop.
  - *Path A (Debt Reduction)*: Surplus accelerates principal reduction, saving interest at loan rate $r_{loan}$ and shaving months off tenure, but loses Section 24(b) tax deductions.
  - *Path B (Compounding Equity)*: Surplus compounds in equity at $r_{equity}$ with 12.5% Long-Term Capital Gains (LTCG) tax drag and maintainable liquidity.
  - *Inflection Point ($t^*$)*: Calculates the exact month where the accumulated equity corpus overtakes the outstanding loan savings.
- **Open-Source References**: `abachman/mortgage_calc`, `AChavan250/amortization-analysis`, Vestbox India.

### B. Stochastic Retirement & Safe Withdrawal Rate (FIRE Simulator)
- **Problem**: Traditional linear calculators fail due to Sequence of Returns Risk (SRR) — if the market drops 30% in years 1-3 of retirement, a fixed withdrawal rate causes early ruin.
- **Algorithm**: 1,000-run Monte Carlo simulation with dynamic withdrawal guardrails (Guyton-Klinger).
  - *Indian Market Adaptation*: The US Trinity Study 4% rule (25x expenses) fails in India due to 6-7% inflation and lower real debt yields. Research by Freefincal and fee-only planners establishes an initial Indian SWR of **2.5% to 3.0%** (33x to 40x expenses) combined with a **3-Bucket Model**:
    - Bucket 1 (Cash/Liquid FD): 3 to 5 years of living expenses.
    - Bucket 2 (Debt / Conservative Hybrid): 5 to 10 years.
    - Bucket 3 (Equity Index / Flexi-cap): 10+ years horizon.
- **Open-Source References**: `cFIREsim`, `chen-bowen/FIRE_Simulation`, `cloudgamble/retirement-calc`.

### C. Statutory Tax Arbitrage (Finance Act 2024 Engine)
- **Problem**: Determining whether Section 115BAC (New Regime) or Old Regime with itemized deductions saves more money.
- **Algorithm**: Deterministic dual-bracket evaluation implementing Union Budget 2024-25 amendments:
  - *New Regime*: Slabs 0-3L (0%), 3-7L (5%), 7-10L (10%), 10-12L (15%), 12-15L (20%), >15L (30%).
  - *Standard Deduction*: Enhanced to ₹75,000 for salaried employees.
  - *Section 87A Rebate*: Full tax rebate up to ₹7,00,000 taxable income (tax liability is ₹0 up to ₹7.75 Lakhs gross salary).
  - *Break-even Analysis*: Computes the exact minimum deduction threshold (typically ₹3.75L - ₹4.25L depending on income) required for the Old Regime to beat the New Regime.
- **Open-Source References**: `anivar/india-tax-guru`, `subhashhhhhh/TaxCalc`.

### D. Accelerated Debt Payoff Engine (Avalanche vs. Snowball)
- **Problem**: Paying off multiple debts (personal loan, car loan, education loan, credit cards) efficiently.
- **Algorithm**: Month-by-month discrete simulation with extra payment funneling.
  - *Debt Avalanche*: Sorts descending by APR ($r$). Mathematically minimizes total interest paid.
  - *Debt Snowball*: Sorts ascending by balance ($P$). Maximizes psychological momentum.
  - *Rollover Mechanism*: When a loan reaches zero, its entire monthly EMI is automatically rolled into the next priority loan.
- **Open-Source References**: `nielse63/node-debt-snowball`.

### E. Goal Gap & Shortfall Allocation (Goal Linear Programming)
- **Problem**: When monthly savings surplus is less than total required SIPs across multiple competing goals (Retirement, Home Down Payment, Child Education).
- **Algorithm**: Weighted Goal Programming (WGP) minimizing total weighted shortfall $\min \sum w_i d_i^-$ subject to monthly surplus constraints.
- **Open-Source References**: `aidelab-iitbombay/PyGuLP`, PuLP.

---

## 2. Useless & Over-Engineered Strategies to Drop (Matt Pocock Discipline)

1. ❌ **High-Frequency Trading & Options Greeks (Black-Scholes Delta/Vega/Gamma)**:
   - *Why Drop*: SEBI's official September 2024 study revealed **93% of retail individual traders in Equity F&O lost money** between FY22-FY24, with aggregate losses exceeding **₹1.81 Lakh Crore**. Options Greeks are trading tools, not wealth-building research strategies for retail investors.
2. ❌ **Naïve Markowitz Mean-Variance Optimization (MVO)**:
   - *Why Drop*: Famously derided in quantitative finance as an *"error-maximization engine"* (Michaud 1989). Small estimation errors in return and covariance matrices produce extreme, hyper-concentrated weights. Rule-of-thumb asset allocation (e.g. 60/30/10 Equity/Debt/Gold) with annual rebalancing consistently outperforms raw MVO.
3. ❌ **Continuous Multi-Factor Fama-French Regression**:
   - *Why Drop*: Multi-factor betas (SMB, HML, RMW) add noise without improving personal financial choices for retail salary earners.
