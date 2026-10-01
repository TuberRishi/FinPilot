# FinPilot Tool Schemas

Quick reference guide for the 22 tools (+ 1 Virtual Tool) available to the LangGraph AI Agent. Tools are registered in [src/tools/index.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/index.js) and bridged to LangChain via [src/engine/langchainToolBridge.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/engine/langchainToolBridge.js).

---

## 📋 Planning & Goals
1. `sip-planner`: Calculates compound returns on monthly SIPs or the required SIP for a target goal.
   - *Inputs*: `monthlyInvestment`, `targetAmount`, `expectedReturnRate`, `timeHorizonYears`
2. `emi-calculator`: Calculates loan EMIs, total interest, and amortization schedule.
   - *Inputs*: `loanAmount`, `interestRate`, `tenureMonths`, `prepaymentAmount`
3. `goal-planner`: Evaluates feasibility and required growth rate for specific life milestones.
   - *Inputs*: `targetAmount`, `currentSavings`, `timeframeYears`, `inflationRate`
4. `retirement-planner`: Calculates required retirement corpus based on longevity and post-retirement expenses.
   - *Inputs*: `currentAge`, `retirementAge`, `lifeExpectancy`, `monthlyExpenses`, `inflationRate`

---

## 📊 Analysis & Health
5. `health-engine`: Computes the composite 0–100 financial health score across 4 SSOT pillars (Emergency Fund, Expense Ratio, Savings Rate, Diversification). Delegates to `src/lib/finance/healthScore.js`.
   - *Inputs*: `monthlyIncome`, `monthlyExpenses`, `totalDebt`, `liquidSavings`, `investments`
6. `portfolio-analyzer`: Analyzes asset allocation (Equity/Debt/Gold) and risk metrics.
   - *Inputs*: `holdings` (array of assets with type and values)
7. `risk-analyzer`: Assesses user investment risk tolerance through psychometric scoring.
   - *Inputs*: `age`, `timeHorizon`, `riskToleranceScore`
8. `budget-analyzer`: Analyzes income vs. expenses against the 50/30/20 framework.
   - *Inputs*: `monthlyIncome`, `needs`, `wants`, `savings`
9. `cash-flow-analyzer`: Projects future cash flows accounting for annual increments and inflation.
   - *Inputs*: `monthlyIncome`, `monthlyExpenses`, `annualIncrementRate`, `projectionYears`

---

## 💡 Advisory & Intelligence
10. `tax-planner`: Compares Old vs. New tax regimes under Indian Income Tax law.
    - *Inputs*: `annualSalary`, `deductions80C`, `deductions80D`, `hra`, `otherDeductions`
11. `insurance-analyzer`: Calculates Human Life Value (HLV) term insurance & family health cover needs.
    - *Inputs*: `annualIncome`, `age`, `dependentsCount`, `outstandingLoans`, `existingCover`
12. `knowledge-engine`: Answers conceptual personal finance questions (e.g., "What is ELSS?").
    - *Inputs*: `topic`, `query`
13. `market-intelligence`: Provides macroeconomic insights and Nifty sectoral indicators.
    - *Inputs*: `sector`, `indicator`
14. `scenario-simulator`: Compares "what-if" financial scenarios (e.g. prepay home loan vs. invest in SIP).
    - *Inputs*: `scenarioA`, `scenarioB`, `timeHorizon`

---

## 🔬 Causal Intelligence (PCRE)
15. `causal-ripple-simulator`: Simulates macroeconomic shock waves propagating through Indian financial markets.
    - *Inputs*: `shockNode` (one of 12 graph nodes), `shockDirection` ('increase'|'decrease'), `magnitude` (0.5 to 2.0)
    - *Output*: 1,000 Monte Carlo iterations yielding probability of impact, mean impact %, and [p5, p95] bounds for 8 sectors.

---

## 🌐 External Search
16. `web-search`: Uses DuckDuckGo for live internet access (current repo rate, stock prices, market news).
    - *Inputs*: `query`

---

## 🗄️ Live Database Tools (dbTools.js)
17. `get-user-profile`: Fetches the user's master profile, income, expenses, and **cashBalance** from MongoDB.
    - *Inputs*: None (uses `master_user` context)
18. `get-user-goals`: Fetches the user's active financial goals and progress from MongoDB.
    - *Inputs*: None
19. `get-user-portfolio`: Fetches the user's investment holdings and net worth from MongoDB.
    - *Inputs*: None
20. `get-financial-health`: Computes real-time health score using the shared 4-pillar SSOT engine (`src/lib/finance/healthScore.js`). Returns identical scores to `/api/health`.
    - *Inputs*: None
21. `contribute-to-goal`: **WRITE tool** — Records a financial contribution (deposit) to a specific goal. Resolves by name or goalId. Auto-completes goal on milestone. **Debits cashBalance.**
    - *Inputs*: `goalNameOrId` (string), `amount` (number, ₹), `note` (optional string)
    - *Source tag*: `ai_copilot`
22. `trade-portfolio-holding`: **WRITE tool** — Executes a BUY or SELL trade on a portfolio holding. Resolves by name or holdingId. Updates invested/current amounts and logs the transaction. **BUY debits cashBalance, SELL credits cashBalance.**
    - *Inputs*: `holdingNameOrId` (string), `type` (`BUY` | `SELL`), `amount` (number, ₹), `note` (optional string)
    - *Source tag*: `ai_copilot`

---

## 🎨 Virtual Tool (Generative UI)
- `request_interactive_input`: Emits a JSON schema that prompts the frontend chat UI to render an inline interactive form (number, radio, select, multi-select).
  - *Inputs*: `title`, `description`, `fields` (array of field definitions)
