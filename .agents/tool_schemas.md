# FinPilot Tool Schemas

Quick reference guide for the 20 primary tools (+ 5 backward-compatible aliases + 1 Virtual Tool) available to the LangGraph AI Agent. Tools are registered in [src/tools/index.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/index.js) and bridged to LangChain via [src/engine/langchainToolBridge.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/engine/langchainToolBridge.js).

---

## ⚡ Consolidated Deep Quantitative Engines
1. `tvm-engine`: Unified Time-Value-of-Money solver for SIP compounding with annual step-up, loan EMI amortisation with prepayments, and inflation-indexed goal targets.
   - *Actions*: `sip`, `emi`, `goal`, `tvm`
   - *Inputs*: `action`, `monthlyInvestment`, `stepUpPercent`, `loanAmount`, `interestRate`, `tenureYears`, `prepaymentAmount`, `prepaymentYear`, `targetAmount`, `currentSavings`, `inflationRate`, `monthlyIncome`
2. `liquidity-engine`: Unified liquidity analysis engine evaluating 50/30/20 budget allocations, multi-month cash flow surplus projections, and emergency cash runway under income halts.
   - *Actions*: `budget`, `cash_flow`, `runway`
   - *Inputs*: `action`, `monthlyIncome`, `expenses`, `fixedExpenses`, `variableExpenses`, `monthlyInvestments`, `liquidReserves`, `projectionMonths`
3. `counterfactual-engine`: Deterministic counterfactual capital allocation simulation (Path A Loan Prepayment vs. Path B Equity SIP compounding with 12.5% LTCG tax drag) and Debt Avalanche vs. Debt Snowball payoff schedules.
   - *Actions*: `arbitrage`, `debt_payoff`
   - *Inputs*: `action`, `loanPrincipal`, `loanRate`, `loanYears`, `investmentReturn`, `monthlySurplus`, `ltcgRate`, `debts`, `extraMonthlyPayment`

---

## 🔄 Backward-Compatible Legacy Aliases (Resolved via `toolRegistry.js`)
- `sip-planner` → Routes to `tvm-engine` with `action: 'sip'`
- `emi-calculator` → Routes to `tvm-engine` with `action: 'emi'`
- `goal-planner` → Routes to `tvm-engine` with `action: 'goal'`
- `budget-analyzer` → Routes to `liquidity-engine` with `action: 'budget'`
- `cash-flow-analyzer` → Routes to `liquidity-engine` with `action: 'cash_flow'`

---

## 📋 Planning & Analysis Modules
4. `retirement-planner`: Calculates required retirement corpus based on longevity and post-retirement expenses.
   - *Inputs*: `currentAge`, `retirementAge`, `lifeExpectancy`, `monthlyExpenses`, `inflationRate`
5. `health-engine`: Computes the composite 0–100 financial health score across 4 SSOT pillars (Emergency Fund, Expense Ratio, Savings Rate, Diversification). Delegates to `src/lib/finance/healthScore.js`.
   - *Inputs*: `monthlyIncome`, `monthlyExpenses`, `totalDebt`, `liquidSavings`, `investments`
6. `portfolio-analyzer`: Analyzes asset allocation (Equity/Debt/Gold) and risk metrics.
   - *Inputs*: `holdings` (array of assets with type and values)
7. `risk-analyzer`: Assesses user investment risk tolerance through psychometric scoring.
   - *Inputs*: `age`, `timeHorizon`, `riskToleranceScore`
8. `tax-planner`: Evaluates direct income tax under Finance Act 2024 Section 115BAC revised slabs (₹3L–7L at 5%, ₹75,000 standard deduction, 87A rebate) vs. Old Regime deductions (80C, 80CCD NPS, 24b).
   - *Inputs*: `annualIncome`, `section80C`, `section80D`, `section80CCD`, `hra`, `homeLoanInterest`, `otherDeductions`, `age`
9. `insurance-analyzer`: Calculates Human Life Value (HLV) term insurance & family health cover needs.
   - *Inputs*: `annualIncome`, `age`, `dependentsCount`, `outstandingLoans`, `existingCover`

---

## 💡 Advisory & Intelligence
10. `knowledge-engine`: Answers conceptual personal finance questions (e.g., "What is ELSS?").
    - *Inputs*: `topic`, `query`
11. `market-intelligence`: Provides live benchmark index quotes from Yahoo Finance (^NSEI, ^BSESN, crude, gold) and real-time mutual fund NAVs from AMFI MFAPI with offline fallback cache.
    - *Inputs*: `type` ('live' | 'search' | 'sector'), `symbol`, `query`
12. `scenario-simulator`: Multi-variable financial stress testing and projection simulator.
    - *Inputs*: `scenarioType`, `variables`, `timeHorizon`

---

## 🔬 Causal Intelligence (PCRE)
13. `causal-ripple-simulator`: Simulates macroeconomic shock waves propagating through Indian financial markets.
    - *Inputs*: `shockNode` (one of 12 graph nodes), `shockDirection` ('increase'|'decrease'), `magnitude` (0.5 to 2.0)
    - *Output*: 1,000 Monte Carlo iterations yielding probability of impact, mean impact %, and [p5, p95] bounds for 8 sectors.

---

## 🌐 External Search
14. `web-search`: Uses DuckDuckGo for live internet access (current repo rate, stock prices, market news).
    - *Inputs*: `query`

---

## 🗄️ Live Database Tools (dbTools.js)
15. `get-user-profile`: Fetches the user's master profile, income, expenses, and **cashBalance** from MongoDB.
    - *Inputs*: None (uses `master_user` context)
16. `get-user-goals`: Fetches the user's active financial goals and progress from MongoDB.
    - *Inputs*: None
17. `get-user-portfolio`: Fetches the user's investment holdings and net worth from MongoDB.
    - *Inputs*: None
18. `get-financial-health`: Computes real-time health score using the shared 4-pillar SSOT engine (`src/lib/finance/healthScore.js`). Returns identical scores to `/api/health`.
    - *Inputs*: None
19. `contribute-to-goal`: **WRITE tool** — Records a financial contribution (deposit) to a specific goal. Resolves by name or goalId. Auto-completes goal on milestone. **Debits cashBalance.**
    - *Inputs*: `goalNameOrId` (string), `amount` (number, ₹), `note` (optional string)
20. `trade-portfolio-holding`: **WRITE tool** — Executes BUY or SELL trades on portfolio holdings in MongoDB.
    - *Inputs*: `action` ('BUY'|'SELL'), `assetName` (string), `assetType` (string), `quantity` (number), `price` (number)
