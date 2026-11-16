# FinPilot Research Log

This file tracks the academic and experimental side of the FinPilot project. Use it to document hypotheses, experiments, and literature review notes.

## Current Focus: Predictive Causal Reasoning Engine (PCRE)

### Background
Initially, we considered using TimeFM (Time Series Foundation Models) fine-tuned on Indian stock market data. However, predicting the stock market is largely a correlational exercise. Personal finance, on the other hand, is highly **causal**. 

### The Problem
If a user asks, "Should I prepay my home loan or invest in an SIP?", the AI currently uses a correlational or rule-based tool. We want the AI to understand the *causal graph* of the user's finances:
`Prepay Loan -> Reduced Liquidity -> Lower Debt Burden -> Psychological Relief`
`Invest SIP -> Maintained Liquidity -> Compounding Interest -> Higher Net Worth`

### Proposed Architecture (Causal Graphs)
We are exploring Directed Acyclic Graphs (DAGs) to model the user's financial state.
- **Nodes**: Income, Expenses, Debt, Investments, Goals, Market Rates.
- **Edges**: Causal links (e.g., taking a loan increases EMI, which decreases monthly savings, which delays a goal).

### PCRE Architecture & Implementation (COMPLETED ✅)
- **Causal Graph Schema (`src/lib/pcre/causalGraph.json`)**: 12 nodes (4 macro: `repo_rate`, `usd_inr`, `crude_oil`, `fii_flows` + 8 sector nodes: `banking`, `nbfc`, `auto`, `realty`, `it`, `fmcg`, `energy`, `metals`), 17 directed weighted edges with fire probabilities.
- **Propagation Algorithms**: Multi-hop BFS decay propagation (`ripplePropagation.js`) and 1,000-iteration Monte Carlo simulation (`monteCarloSimulation.js`).
- **LangGraph Tool #16 (`src/tools/causalRippleSimulator.tool.js`)**: Fully bridged to Gemini ReAct agent via `langchainToolBridge.js`.
- **Macro-Shock Ingestion**: Integrated with daily news cron pipeline (`app/api/cron/process-news/route.js`).

### Verified Experimental Runs (`src/lib/pcre/runExperiments.js`)
- **Study 1: Historical Backtest Results (1,000 Monte Carlo runs)**:
  - **Repo Rate Hike (+1.0)**: Banking (Mean Impact: +0.707), NBFC (-0.276), Auto (-0.504), Realty (-0.525), Metals (-0.318).
  - **FII Equity Outflow (-1.0)**: Banking (Mean Impact: -0.627), NBFC (-0.293), Realty (-0.189), IT (-0.390).
  - **Crude Oil Collapse (-1.0)**: Auto (+0.394), FMCG (+0.494), Energy (-0.621), Metals (-0.125).
- **Study 2: Human Evaluation Scenarios (Condition A Deterministic vs Condition B Monte Carlo)**:
  - Scenario 1 (Rate Hike): NBFC 98.7% prob ([-0.809, 0.399]), Realty 98.2% prob ([-0.975, -0.077]), Banking 90.9% prob ([0.000, 1.163]).
  - Scenario 2 (Oil Spike): Energy 91.0% prob ([0.000, 1.185]), FMCG 83.7% prob ([-1.018, 0.000]), Metals 82.3% prob.
  - Scenario 3 (Foreign Outflow): Banking 89.7% prob ([-1.049, 0.000]), NBFC 80.3% prob, IT 78.1% prob.
  - Scenario 4 (Rupee Depreciation): IT 97.5% prob ([0.000, 1.123]), Banking 61.0% prob, Energy 61.0% prob.
  - Scenario 5 (Banking Shock): NBFC 89.7% prob ([-1.162, 0.000]), Realty 79.8% prob ([-0.867, 0.000]), Metals 55.2% prob.

### Academic Paper Publication (SUBMITTED TO IEEE ✅)
- **Title**: *PCRE: Probabilistic Causal Ripple Explainer for Financial Shocks*
- **Authors**:
  1. Rushikesh Burankar (`rushikeshburankar778@gmail.com`)
  2. Prasad Ughade (`ughadeprasad101@gmail.com`)
  3. Pranav Ashtankar (`pranavash6@gmail.com`)
  4. Ritanshu Singh (`ritanshujad25@gmail.com`)
  5. Prof. Ashish Talekar (`ashish.talekar@raisoni.net`, Guide)
  - *Affiliation*: Department of Artificial Intelligence, G H Raisoni College of Engineering (GHRCE), Nagpur, India.
- **Venue**: Submitted to **IEEE Conference** (Notification & Acceptance results expected in **November 2026**).
- **Core Results Documented**:
  - **Backtest Directional Accuracy**: 62.5% across historical RBI rate hikes, FII outflows, and crude collapses.
  - **Human Evaluation**: Evaluated across 30 paired judgments ($N=6$ active retail investors $\times$ 5 market scenarios); Wilcoxon signed-rank test proved statistical significance ($p < 0.05$) in favor of Monte Carlo probabilistic explanations over deterministic claims:
    - *Trustworthiness*: **3.60 / 5** (Monte Carlo) vs **3.07 / 5** (Deterministic)
    - *Decision-Usefulness*: **3.63 / 5** (Monte Carlo) vs **3.03 / 5** (Deterministic)
    - *Clarity*: **3.90 / 5** (Monte Carlo) vs **3.50 / 5** (Deterministic)
- **Source Artifacts in Repository**:
  - `PCRE_Research_Paper.tex` (IEEEtran LaTeX document ready for camera-ready compilation)
  - `PCRE_Research_Paper.md` (Markdown version with full tables, citations, and formulas)
  - `PCRE_Research_Spec.md` (Original 465-line research specification and reviewer defense table)

## Research Phase 2: Autonomous Financial Research & Counterfactual Decision-Making (Nov 2026)

### 1. Zero-Cost Verified Primary Data Sources
To guarantee reliable decision-making without recurring subscription or API token costs:
- **Real-Time Equities & Indices (Nifty 50, Sensex, Global Commodities)**:
  - *Primary Source*: Yahoo Finance public query engine (`yahoo-finance2` package). Free, keyless, zero rate-limiting under normal retail usage.
- **Mutual Fund Historical NAVs & Scheme Profiles**:
  - *Primary Source*: AMFI (Association of Mutual Funds in India) official open data aggregator (`MFAPI.in`). 100% free open REST API returning daily NAV history, fund category, and scheme codes with 0 auth.
- **Macroeconomic Policy Rates & Inflation**:
  - *Primary Source*: World Bank Open Data API (`api.worldbank.org/v2/country/IND/indicator/`) and Reserve Bank of India DBIE publications. Free, public domain (CC-BY 4.0), providing benchmark inflation, GDP, and repo rate anchors.
- **Statutory Direct Tax Legislation**:
  - *Primary Source*: Income-tax Act, 1961 amended by Union Budget Finance Act 2024–25 (CBDT Section 115BAC revised tax slabs). Zero external dependency; implemented as an audited deterministic statutory calculation engine.

### 2. Cognitive Research Strategies for Time-Saving Financial Decisions
Beyond single-turn calculator tools, financial research requires a structured multi-hop inquiry pipeline:
1. **Multi-Hop Counterfactual Research Pipeline (What-If Arbitrage)**:
   - Evaluates competing financial paths ($A$ vs $B$, e.g., Prepay Loan vs Invest in Nifty 50; Buy Real Estate vs Rent + Equity; Old vs New Tax Regime with NPS).
   - Formulates dual hypotheses, runs parallel stochastic projections, calculates net-worth delta curves year-by-year, and pinpoints exact crossover inflection points.
2. **2D Macroeconomic Vulnerability Surface**:
   - Stresses two exogenous variables simultaneously (e.g. RBI Repo Rate $\times$ Brent Crude Oil) across a calibrated grid $[-20\%, 0\%, +20\%]$, mapping the portfolio's margin of safety.
3. **Structured Institutional Due Diligence Dossier**:
   - Synthesizes findings into an executive briefing format: (1) Bottom-line thesis, (2) Deterministic proof table with source provenance, (3) Tail-risk & failure modes, (4) Phased execution playbook.

