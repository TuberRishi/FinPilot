# FinPilot AI — Project Information & Technical Baseline Document
## Comprehensive System Specifications for College Project Thesis Booklet

- **Project Title:** FinPilot AI: An Agentic Financial Decision Intelligence System for Indian Retail Investors
- **Degree:** Bachelor of Technology in Computer Science and Engineering
- **Institution:** G H Raisoni College of Engineering, Nagpur *(Autonomous Institute affiliated to RTMNU)*
- **Academic Year / Session:** Winter 2026 (Final Thesis)
- **Faculty Mentor:** Prof. Ashish Talekar
- **Project Team:**
  - Rushikesh Burankar (Roll No: B - 69) | Mobile: 9970509769 | Email: rushikeshburankar778@gmail.com
  - Pranav Ashtankar (Roll No: B - 40) | Mobile: +91 93079 18362 | Email: pranavash6@gmail.com
  - Prasad Ughade (Roll No: B - 42) | Mobile: +91 93594 60014 | Email: ughadeprasad101@gmail.com
  - Ritanshu Singh (Roll No: B - 48) | Mobile: +91 87678 35160 | Email: ritanshujad25@gmail.com
- **Status:** Complete Codebase & Empirical Audit Extracted — **Ready for Thesis Compilation**

---

## 1. Project Title Analysis & Recommendation

### Proposed Title:
> **"FinPilot AI: Agentic Financial Decision Intelligence system for Indian Retail Investors"**

### Evaluation & Critique:
1. **Strengths:**
   - **Clear Identity:** Brands the platform distinctly as *FinPilot AI*.
   - **Accurate Paradigm:** Positions the application as an *Agentic Decision Intelligence System* rather than a generic "chatbot" or "calculator".
   - **Context & Geography:** Explicitly anchors the domain to *Indian Retail Investors*, reflecting Indian tax laws (Old vs. New Regime, Section 80C/80D), RBI monetary policy transmission, and National Stock Exchange (NSE) market structures.

2. **Refinements & Recommendations:**
   - **Grammar & Casing:** "system" must be capitalized in Title Case &rarr; **System**.
   - **Article Addition:** Adding the indefinite article **"An"** improves academic cadence.
   - **Recommended Primary Title:**
     > **"FinPilot AI: An Agentic Financial Decision Intelligence System for Indian Retail Investors"**
   - **Alternative Research-Focused Variant (Highlighting the Causal AI Paper):**
     > **"FinPilot AI: An Agentic Financial Decision Intelligence Platform with Neuro-Symbolic Causal Reasoning for Indian Retail Investors"**  
     *(Use this variant if your guide or department committee prefers highlighting the accepted IEEE conference research paper on PCRE).*

---

## 2. Project Introduction

Financial management for individual retail investors in India is characterized by severe fragmentation, high advisory costs, and widespread financial illiteracy. While modern discount brokerages (such as Zerodha and Groww) have simplified asset purchases, they provide transaction execution without personalized, goal-oriented decision intelligence. Conversely, human certified financial planners (CFPs) charge significant annual retainers (typically ₹30,000 to ₹1,00,000+), effectively excluding the middle class.

**FinPilot AI** is an autonomous, full-stack financial decision intelligence system designed specifically for Indian salaried professionals and retail investors. Unlike static calculators or generic text-based chatbots (e.g., vanilla ChatGPT), FinPilot pairs a modern full-stack web application with an **Agentic Cognitive Architecture**. 

At its core, the platform combines **Google Gemini 3.6 Flash** with a **LangGraph ReAct (Reasoning + Acting) Orchestrator**, a **Dual-Tier Memory System**, an inventory of **22 Model Context Protocol (MCP) tools**, and a novel academic contribution called **PCRE (Predictive Causal Reasoning Engine)**. FinPilot does not perform calculations inside language model prompts; instead, the AI orchestrator reasons about user intent, retrieves verified user context from a live MongoDB database, executes deterministic mathematical algorithms, simulates macroeconomic shock propagation across a 12-node causal Directed Acyclic Graph (DAG), and delivers structured, auditable decision reports accompanied by dynamic Generative UI widgets.

---

## 3. Problem Statement

Retail personal finance in India faces five systemic engineering and socio-economic bottlenecks:

1. **Pervasive Financial Illiteracy & Market Losses:**  
   According to standard financial literacy surveys, approximately 76% of Indian adults do not understand fundamental concepts like compound interest, real inflation adjustment, and portfolio diversification. Furthermore, a 2023 study by the Securities and Exchange Board of India (SEBI) revealed that **89% of individual retail traders in equity Futures and Options (F&O) incurred net financial losses**, averaging ₹1.1 lakh per trader. Retail investors frequently make emotional, unhedged decisions without understanding portfolio-wide risk.

2. **Tool Fragmentation & Data Silos:**  
   A typical Indian retail investor manages investments across disconnected platforms: stocks and mutual funds on Groww/Zerodha, bank fixed deposits across different bank portals, tax returns on ClearTax, loan amortization schedules on bank portals, and monthly household expenses in spreadsheets. These systems do not communicate, preventing investors from obtaining a holistic view of their net worth, liquidity runway, and goal progress.

3. **Mathematical Incompetence of Generative LLMs:**  
   While large language models (LLMs) excel at conversational fluency, they are probabilistic token predictors that cannot reliably perform multi-variable arithmetic, compound interest calculations, loan amortization, or income tax optimization. When asked to evaluate complex scenarios, generic LLMs frequently hallucinate numbers, produce mathematically inconsistent advice, and fail to maintain budget constraints.

4. **Correlational Blindness in Financial AI:**  
   Existing machine learning systems in finance rely primarily on statistical correlation and historical time series regression (e.g., LSTMs, Transformers). Correlation is inherently symmetric ($r_{X,Y} = r_{Y,X}$) and fails during black-swan macroeconomic events. Such models cannot evaluate Judea Pearl's Level 2 causal queries (*interventions*): for instance, *"What will happen to my auto stock holdings if the RBI raises the repo rate by 50 bps while global crude oil surges by 15%?"*

5. **Cosmetic "Empty Pen" FinTech Interfaces:**  
   Many consumer financial applications feature attractive graphical user interfaces that lack underlying domain integrity. Users can log phantom investments or pledge goal contributions without corresponding deductions from their liquid bank balance, effectively creating money out of thin air and obscuring real-world budget collisions.

---

## 4. Project Objectives

The primary engineering and research objectives of FinPilot AI are:

1. **Build an Autonomous Agentic Financial ReAct Pipeline:**  
   Implement a cyclic state-machine orchestrator using `@langchain/langgraph` and Google Gemini 3.6 Flash that decomposes complex natural-language financial questions, dynamically plans multi-step tool calls, and synthesizes grounded, GitHub-flavored markdown decision reports with zero arithmetic hallucination.

2. **Develop a 22-Tool Deterministic Financial Registry (MCP Architecture):**  
   Construct an auditable library of 22 specialized tools covering systematic investment planning (SIP), loan equated monthly installments (EMI), Indian income tax regimes (Old vs. New under Finance Act 2024), goal feasibility, retirement corpus projections, and live MongoDB database operations.

3. **Incorporate Predictive Causal Reasoning (The PCRE Breakthrough):**  
   Design and deploy an explicit 12-node macroeconomic Directed Acyclic Graph (DAG) with 17 calibrated causal edges connecting key drivers (RBI Repo Rate, USD/INR, Brent Crude Oil, FII Flows) to 8 National Stock Exchange (NSE) sectors. Utilize 1,000-run Monte Carlo simulations to deliver probabilistic shock predictions with 95% confidence intervals ($CI_{95\%}$).

4. **Implement a Dual-Tier Memory Architecture:**  
   Provide transparent long-term context retention by combining real-time financial telemetry injection (Tier 1 Short-Term Context) with asynchronous semantic fact extraction and persistence in MongoDB (Tier 2 Long-Term Memory), allowing the system to recall personal constraints across independent chat sessions.

5. **Establish Financial Domain Integrity & SSOT Accounting:**  
   Enforce a Single Source of Truth (SSOT) 4-pillar financial wellness scoring engine (`healthScore.js`), a virtual bank cash balance ledger preventing unbacked capital creation, and automated budget collision detection.

6. **Deliver an Intuitive, Responsive, Dark-Mode Web Experience:**  
   Build a mobile-first, viewport-locked chat workspace and analytics dashboard using Next.js 15, React 19, Recharts, Framer Motion, and pure Vanilla CSS design tokens with glassmorphism, eliminating raw Unicode emoji slop in favor of themed vector glyphs.

---

## 5. Existing System vs. Proposed System

### 5.1 Analysis of the Existing System

| Parameter | Existing System (Traditional FinTech, Calculators & Generic LLMs) |
| :--- | :--- |
| **Interaction Paradigm** | Static HTML forms with hardcoded input fields (calculators) or unstructured free-form text chat (ChatGPT). |
| **Mathematical Reliability** | Calculators are isolated and cannot combine constraints; LLMs hallucinate numbers and approximate formulas probabilistically. |
| **Context Awareness** | Zero persistent memory across sessions. Users must manually re-enter their salary, expenses, and portfolio details on every visit. |
| **Database Connectivity** | Completely disconnected from user transaction ledgers. Chatbots cannot inspect or mutate user financial records. |
| **Action Execution** | Read-only. Systems cannot execute goal contributions or adjust portfolio allocations via natural language. |
| **Macro Shock Analysis** | Limited to static news aggregators or correlational deep learning models that fail under structural regime shifts. |
| **Financial Realism** | Allows users to simulate investments without verifying liquid cash balance; lacks accounting conservation laws. |

### 5.2 The Proposed FinPilot System

| Feature / Dimension | Traditional Calculators | Generic LLMs (ChatGPT) | **FinPilot AI (Proposed System)** |
| :--- | :---: | :---: | :---: |
| **Execution Engine** | Hardcoded formula | Probabilistic next-token predictor | **LangGraph ReAct Cognitive State Machine** |
| **Mathematical Precision** | Deterministic (Isolated) | Highly unreliable (Math hallucinations) | **100% Deterministic via 22 MCP Tools** |
| **User Memory** | None | Ephemeral session buffer | **Dual-Tier Memory (MongoDB Persistence)** |
| **Database Operations** | Local browser storage | None | **Live MongoDB Read/Write Tools** |
| **Transactional Mutability**| None | None | **Atomic Goal Deposits & Portfolio Trades** |
| **Macro Shock Modeling** | None | Qualitative text summaries | **PCRE: 12-Node Causal DAG + Monte Carlo** |
| **Generative Interface** | Static HTML | Static text / code blocks | **Inline Dynamic Forms (`InteractiveUI.jsx`)** |
| **Health Scoring** | Generic credit score | Ad-hoc textual advice | **Canonical SSOT 4-Pillar Model (0–100)** |
| **Capital Accounting** | Ignored | Ignored | **Virtual Bank Ledger & Overdraft Guard** |

---

## 6. System Architecture & Component Topology

FinPilot AI is built upon a 5-tier layered architecture designed for low latency, modular maintainability, and zero arithmetic hallucination:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ TIER 1: CLIENT PRESENTATION LAYER (Next.js 15 App Router & React 19)        │
│   - Executive Dashboard Overview (/dashboard)                                │
│   - 100vh Viewport-Locked AI Copilot Workspace (/dashboard/workspace)       │
│   - Financial Goals Tracker & Milestone Engine (/dashboard/goals)           │
│   - Portfolio Intelligence & 1-Click Rebalancer (/dashboard/portfolio)      │
│   - 4-Pillar Financial Health Diagnostics (/dashboard/health)               │
│   - Automated Monthly Financial Reports Archive (/dashboard/reports)         │
│   - User Profile, Cash Balance & Long-Term Memory Manager (/settings)       │
│   - Shared UI: Topbar Bell Notifications, Cmd+K Palette, Mobile BottomNav    │
├─────────────────────────────────────────────────────────────────────────────┤
│ TIER 2: BACKEND API GATEWAY & ROUTE HANDLERS (/app/api)                     │
│   - /api/chat — Streaming LangGraph ReAct agent invocation                   │
│   - /api/goals & /api/goals/contribute — Goal CRUD & atomic deposits         │
│   - /api/portfolio & /api/portfolio/trade — Holdings & BUY/SELL execution    │
│   - /api/portfolio/rebalance — Target asset drift computation & execution    │
│   - /api/health — Canonical SSOT financial wellness score calculation        │
│   - /api/notifications — In-app macro-shock alert feeds                     │
│   - /api/cron/process-news — Daily news ingestion & PCRE shock processing    │
│   - /api/cron/generate-report — End-of-month AI report generation            │
├─────────────────────────────────────────────────────────────────────────────┤
│ TIER 3: AGENTIC AI & CAUSAL REASONING CORE                                  │
│   - LangGraph ReAct Orchestrator (src/engine/langGraphOrchestrator.js)       │
│   - LangChain DynamicStructuredTool Bridge (src/engine/langchainToolBridge)  │
│   - Model Context Protocol (MCP) Central Tool Registry (22 Tools)            │
│   - PCRE Engine: 12-Node DAG + 1,000-Iteration Monte Carlo Simulation        │
├─────────────────────────────────────────────────────────────────────────────┤
│ TIER 4: PERSISTENCE & DATA STORAGE (MongoDB localhost:27017/finpilot)       │
│   - users: User profiles, income, expenses, virtual cash balance             │
│   - goals: Target amounts, deadlines, and embedded contributions ledgers     │
│   - holdings: Asset classes, purchase values, target allocation, tx logs     │
│   - user_memory: Semantic long-term extracted personal facts                 │
│   - sessions: Conversation history with HumanMessage / AIMessage arrays      │
│   - notifications: Reactive macroeconomic portfolio alerts                   │
│   - monthly_reports: Synthesized historical markdown reports                 │
├─────────────────────────────────────────────────────────────────────────────┤
│ TIER 5: EXTERNAL FOUNDATIONAL SERVICES                                      │
│   - Google Gemini 3.6 Flash API (@langchain/google-genai)                   │
│   - DuckDuckGo Web Scraper API (duck-duck-scrape)                           │
│   - NSE Market Data API (scripts/fetch_market.py via yfinance)              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### The ReAct Perception-Action Cycle:
1. **Query Ingestion:** User query is received at `/api/chat`.
2. **Context Assembly:** The server retrieves live user financials and long-term memory facts from MongoDB, injecting them into the Gemini system prompt.
3. **Reasoning (Thought):** Gemini evaluates the query against the 22 tool schemas and emits a structured `tool_call`.
4. **Execution (Action):** The LangChain Tool Bridge executes the corresponding deterministic JavaScript/Python tool.
5. **Reflection (Observation):** The deterministic output is fed back into the LangGraph state channel.
6. **Synthesis:** If sufficient data exists, Gemini formats a markdown decision report; otherwise, it loops back to step 3.

---

## 7. Technologies & Frameworks Used

| Domain | Technology / Library | Version | Purpose in FinPilot |
| :--- | :--- | :---: | :--- |
| **Frontend Framework** | **Next.js** | 15.1.0 | Full-stack React framework with App Router, Server Components, and streaming route handlers. |
| **UI Library** | **React** | 19.0.0 | Component rendering, hooks state management, and virtual DOM diffing. |
| **Language** | **JavaScript (ES Modules)** | ES2024 | Native module syntax (`import`/`export`) across entire client and server. |
| **Styling** | **Pure Vanilla CSS** | CSS3 | Custom HSL design tokens, glassmorphism, responsive media queries, and print styles in `app/globals.css`. |
| **Visualizations** | **Recharts** | 3.10.1 | Responsive SVG rendering for portfolio asset breakdown, health gauges, and historical trajectory. |
| **Animations** | **Framer Motion** | 12.43.0 | Smooth modal dialog transitions, slide-out session drawer, and animated progress rings. |
| **Vector Icons** | **Lucide React & Material Symbols** | 1.23.0 | Standardized vector icons rendered inside tinted containers (anti-AI slop compliance). |
| **AI LLM** | **Google Gemini 3.6 Flash** | API v1beta | Primary reasoning, intent extraction, tool calling, and plain-language report synthesis. |
| **AI Orchestrator** | **@langchain/langgraph** | 1.4.8 | Cyclic state-machine framework managing the ReAct loop and conditional tool routing. |
| **LLM SDK** | **@langchain/google-genai** | 2.2.0 | Official LangChain integration for Google Gemini models. |
| **Schema Validation**| **Zod** | 4.4.3 | Type-safe runtime schema validation for MCP tool arguments. |
| **Database** | **MongoDB** | 6.12.0 | NoSQL document database storing user profiles, goals, holdings, chat sessions, and memories. |
| **Web Search** | **duck-duck-scrape** | 2.2.7 | Lightweight DuckDuckGo search integration for live market queries. |
| **Markdown Parser** | **react-markdown & remark-gfm**| 10.1.0 / 4.0.1| Renders GitHub Flavored Markdown reports with custom styled tables and callout boxes. |
| **Security & Auth** | **bcrypt & jose** | 6.0.0 / 6.2.4 | Password hashing and JSON Web Token (JWT) cookie generation. |

---

## 8. Hardware and Software Requirements

### 8.1 Development & Server Environment
- **Operating System:** Windows 11 / Linux (Ubuntu 22.04 LTS) / macOS (Apple Silicon or Intel).
- **Processor (CPU):** Intel Core i5 / AMD Ryzen 5 or higher (minimum 4 physical cores recommended for Monte Carlo runs).
- **Random Access Memory (RAM):** 8 GB minimum (16 GB recommended for concurrent Next.js build and MongoDB services).
- **Storage:** 10 GB available SSD space.
- **Node.js Runtime:** Node.js v20.x or v22.x LTS.
- **Python Environment (for market scrapers):** Python 3.10 to 3.14 with `yfinance` package.
- **Database Engine:** MongoDB Community Server v7.0 or v8.0 running locally on port 27017.
- **Network:** Active broadband internet connection for Google Gemini API and DuckDuckGo search.

### 8.2 Client / End-User Requirements
- **Web Browser:** Modern standards-compliant browser (Google Chrome 110+, Mozilla Firefox 115+, Microsoft Edge 110+, Apple Safari 16+).
- **Display Resolution:** Fully responsive from 360px mobile viewports (e.g., Samsung Galaxy A55) up to 4K ultra-wide desktop monitors.
- **Client Processing:** Standard smartphone or PC; all AI reasoning and Monte Carlo simulations execute server-side.

---

## 9. System Design & Architectural Workflows

### 9.1 Data Flow Diagram (DFD — Level 0 & Level 1)

#### Level 0 DFD (Context Diagram):
- **External Entity (Investor):** Provides financial queries, profile inputs, goal updates, and trade commands.
- **FinPilot Core System:** Processes inputs against market data, database ledgers, and causal models.
- **Outputs to Investor:** Generates decision reports, health diagnostic scores, notification alerts, and interactive form cards.

#### Level 1 DFD (Sub-System Decomposition):
1. **User Interaction & Auth Module:** Ingests requests and validates session tokens.
2. **Context & Memory Manager:** Fetches and updates `users`, `user_memory`, and `sessions`.
3. **Cognitive Orchestrator (LangGraph):** Routes between LLM thinking and tool invocation.
4. **Deterministic Tool Execution Engine:** Executes mathematical calculators, database write operations, and web searches.
5. **Causal Shock Simulator (PCRE):** Traverses the 12-node DAG and computes Monte Carlo distributions.
6. **Reporting & Notification Engine:** Writes monthly reports and fires macro alerts.

### 9.2 UI/UX Design System Specifications
- **Theme:** Obsidian Dark Mode with frosted glassmorphism (`glass-panel`).
- **Typography:** Outfit (Display Headings) and Inter (Body copy).
- **Tokens:** CSS custom properties for background layers (`--bg-base: 224 71% 4%`), brand primary (`--primary: 217 91% 60%`), success accents (`--success: 142 71% 45%`), and warning accents (`--destructive: 0 84% 60%`).
- **Viewport Lock Rule:** The AI Copilot Workspace locks window scrolling to `100vh`, anchoring chat input to the bottom edge with independent internal message scrolling.

---

## 10. Database Design & Schema Reference

FinPilot utilizes MongoDB (`mongodb://localhost:27017/finpilot`). Data is structured across 7 primary collections:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          ENTITY-RELATIONSHIP MODEL                          │
│                                                                             │
│    ┌──────────────┐           1:N          ┌──────────────┐                 │
│    │    USERS     ├───────────────────────►│    GOALS     │                 │
│    │ (userId PK)  │                        │ (contributions)                │
│    └──────┬───────┘                        └──────────────┘                 │
│           │                                                                 │
│           │ 1:N                            ┌──────────────┐                 │
│           ├───────────────────────────────►│   HOLDINGS   │                 │
│           │                                │ (transactions)                 │
│           │                                └──────────────┘                 │
│           │ 1:N                            ┌──────────────┐                 │
│           ├───────────────────────────────►│ USER_MEMORY  │                 │
│           │                                │ (facts/keys) │                 │
│           │                                └──────────────┘                 │
│           │ 1:N                            ┌──────────────┐                 │
│           ├───────────────────────────────►│   SESSIONS   │                 │
│           │                                │  (messages)  │                 │
│           │                                └──────────────┘                 │
│           │ 1:N                            ┌──────────────┐                 │
│           ├───────────────────────────────►│NOTIFICATIONS │                 │
│           │                                └──────────────┘                 │
│           │ 1:N                            ┌──────────────┐                 │
│           └───────────────────────────────►│MONTHLY_RPTS  │                 │
│                                            └──────────────┘                 │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Detailed Schema Specifications:

1. **`users` Collection:**
   Stores investor identity, employment profile, financial baseline, and liquid cash ledger:
   ```json
   {
     "_id": { "$oid": "66f4a8b1c9e77b0012a4b810" },
     "userId": "master_user",
     "name": "Master User",
     "email": "user@finpilot.ai",
     "age": 27,
     "profession": "Software Engineer",
     "monthlyIncome": 150000,
     "monthlyExpenses": 60000,
     "cashBalance": 145000,
     "savingsRate": 60.0,
     "riskTolerance": "MODERATE",
     "taxRegime": "NEW",
     "updatedAt": { "$date": "2026-10-01T14:22:00Z" }
   }
   ```

2. **`goals` Collection:**
   Tracks financial goals with an embedded ledger tracking deposits:
   ```json
   {
     "_id": { "$oid": "66f5b9c2d1e88c0013b5c921" },
     "id": "goal_emergency_fund",
     "userId": "master_user",
     "name": "Emergency Fund",
     "target": 500000,
     "current": 350000,
     "monthlyReq": 15000,
     "targetYear": 2027,
     "category": "shield",
     "status": "ACTIVE",
     "contributions": [
       {
         "id": "tx_g_001",
         "amount": 15000,
         "date": { "$date": "2026-10-01T09:30:00Z" },
         "source": "ai_copilot",
         "note": "Allocated via conversational copilot deposit"
       }
     ]
   }
   ```

3. **`holdings` Collection:**
   Maintains asset portfolio holdings with embedded transaction logs:
   ```json
   {
     "_id": { "$oid": "66f6c0d3e2f99d0014c6d032" },
     "id": "holding_nifty_50",
     "userId": "master_user",
     "name": "UTI Nifty 50 Index Fund",
     "ticker": "UTINIFTY",
     "type": "Mutual Fund",
     "sector": "Broad Market",
     "invested": 600000,
     "current": 820000,
     "monthlySIP": 25000,
     "targetPct": 35.0,
     "transactions": [
       {
         "txId": "tx_p_101",
         "type": "BUY",
         "amount": 25000,
         "date": { "$date": "2026-10-01T00:00:00Z" },
         "source": "SIP_RUN",
         "note": "Automated monthly SIP execution"
       }
     ]
   }
   ```

4. **`user_memory` Collection:**
   Stores long-term facts extracted during conversations:
   ```json
   {
     "_id": { "$oid": "66f7d1e4f3a00e0015d7e143" },
     "userId": "master_user",
     "key": "career_trajectory",
     "value": "Expects 25% salary appraisal in March 2027; planning relocation to Bengaluru",
     "category": "career",
     "confidence": 0.95,
     "createdAt": { "$date": "2026-10-01T10:14:00Z" }
   }
   ```

5. **`sessions` Collection:**
   Persists multi-turn conversations with title and message history (`role`, `content`, `timestamp`).

6. **`notifications` Collection:**
   Records reactive macroeconomic shock alerts with severity rankings (`HIGH`, `MEDIUM`, `LOW`) and sector breakdown.

7. **`monthly_reports` Collection:**
   Stores synthesized monthly markdown reports containing portfolio returns, milestone reviews, and forward risk evaluations.

---

## 11. Core Module Descriptions

1. **Executive Dashboard (`app/dashboard/page.jsx`):**  
   Provides a real-time summary of the investor's financial status. Formulates Total Net Worth as:
   $$\text{Total Net Worth} = \sum_{k=1}^{M} \text{Current Value of Holding}_k + \text{Virtual Bank Cash Balance}$$
   Displays live metric cards, recent transaction feeds, active goal progress bars, and portfolio return badges.

2. **AI Copilot Workspace (`app/dashboard/workspace/page.jsx`):**  
   The primary conversational hub. Features a 100vh viewport-locked interface, slide-out chat session drawer (`SessionDrawer.jsx`), token streaming, tool call pill indicators, and support for interactive generative forms (`InteractiveUI.jsx`).

3. **Financial Goals Tracker (`app/dashboard/goals/page.jsx`):**  
   Tracks financial goals with progress bars, countdown timelines, and monthly SIP requirements. Supports manual deposit logging via modal dialogs and batch monthly allocations (`POST /api/goals/sip-run`).

4. **Portfolio Intelligence & Rebalancer (`app/dashboard/portfolio/page.jsx`):**  
   Manages investment assets across Equity, Mutual Funds, Debt, and Gold. Features an automated drift analysis engine that calculates allocation deviations from target percentages and computes exact 1-click rebalancing buy/sell orders.

5. **Financial Health Diagnostics (`app/dashboard/health/page.jsx`):**  
   Visualizes the investor's overall financial health score (0–100) using an animated radial gauge, detailed breakdowns across 4 diagnostic pillars, a 6-month historical trajectory graph, and targeted recommendations.

6. **Macroeconomic News Alert Pipeline (`app/api/cron/process-news/route.js`):**  
   Ingests news headlines, uses Gemini to extract the affected shock variable, runs a 1,000-pass Monte Carlo simulation through PCRE, cross-references affected sectors with user holdings, and fires alerts to the Topbar bell icon.

7. **Automated Monthly Report Generator (`app/api/cron/generate-report/route.js`):**  
   Aggregates 30-day portfolio movements, goal milestones, and macro events. Uses Gemini to author an in-depth monthly report in GitHub Flavored Markdown, archived in `/dashboard/reports`.

---

## 12. Implementation Details

### 12.1 The 22 MCP Tools Inventory

| # | Tool Identifier | Category | Read/Write | Functionality & Source File |
| :-: | :--- | :--- | :---: | :--- |
| **1** | `tax-planner` | Tax & Income | Read | Old vs. New Regime tax calculation under Finance Act 2024 (`taxPlanner.tool.js`). |
| **2** | `budget-analyzer` | Tax & Income | Read | 50/30/20 budget breakdown (Needs, Wants, Savings) (`budgetAnalyzer.tool.js`). |
| **3** | `cash-flow-analyzer`| Tax & Income | Read | 12-month forward net cash flow and liquidity projections (`cashFlowAnalyzer.tool.js`). |
| **4** | `emi-calculator` | Debt & Loans | Read | Monthly loan EMI and full amortization schedule computation (`emiCalculator.tool.js`). |
| **5** | `insurance-analyzer`| Debt & Loans | Read | Human Life Value (HLV) term and health cover assessment (`insuranceAnalyzer.tool.js`). |
| **6** | `sip-planner` | Investment | Read | Future maturity value of systematic investments with step-up (`sipPlanner.tool.js`). |
| **7** | `goal-planner` | Investment | Read | Required monthly SIP back-calculation for milestone targets (`goalPlanner.tool.js`). |
| **8** | `portfolio-analyzer`| Investment | Read | Asset allocation breakdown and equity/debt risk ratios (`portfolioAnalyzer.tool.js`). |
| **9** | `risk-analyzer` | Investment | Read | Psychometric risk capacity and risk willingness classification (`riskAnalyzer.tool.js`). |
| **10**| `retirement-planner`| Investment | Read | Inflation-adjusted FIRE corpus and longevity estimation (`retirementPlanner.tool.js`). |
| **11**| `scenario-simulator`| Investment | Read | What-If decision simulation (job loss, market crashes, pay hikes) (`scenarioSimulator.tool.js`). |
| **12**| `get-user-profile` | Live Database | DB Read | Retrieves live salary, expenses, cash balance, and risk profile (`dbTools.js`). |
| **13**| `get-user-goals` | Live Database | DB Read | Queries all active, completed, or paused financial goals (`dbTools.js`). |
| **14**| `get-portfolio-holdings`| Live Database| DB Read | Queries all active investment holdings and valuations (`dbTools.js`). |
| **15**| `get-financial-health`| Live Database| DB Read | Calls the shared SSOT `healthScore.js` engine for canonical score (`dbTools.js`). |
| **16**| `contribute-to-goal`| Live Database | **DB WRITE** | Deposits funds to goal, appends to ledger, debits virtual cash (`dbTools.js`). |
| **17**| `trade-portfolio-holding`| Live Database| **DB WRITE**| Executes BUY/SELL trades, updates holdings, adjusts cash balance (`dbTools.js`). |
| **18**| `causal-ripple-simulator`| Causal AI | Read | Executes 1,000 Monte Carlo runs on the 12-node PCRE DAG (`causalRippleSimulator.tool.js`). |
| **19**| `market-intelligence`| Market | Read | Macro indicators (Nifty P/E, 10-Yr G-Sec, Gold trends) (`marketIntelligence.tool.js`). |
| **20**| `knowledge-engine` | Financial Guide| Read | Regulatory Q&A covering SEBI, RBI, PFRDA, and tax rules (`knowledgeEngine.tool.js`). |
| **21**| `web-search` | Live Web | Read | DuckDuckGo search for live market data and news (`webSearch.tool.js`). |
| **22**| `health-engine` | Financial Logic| Read | Legacy 5-pillar health score retained for unit test compatibility (`healthEngine.tool.js`). |

### 12.2 PCRE Causal Graph Formulation & Mathematical Models

The causal economy is represented as a directed graph $\mathcal{G} = (\mathcal{V}, \mathcal{E}, \mathcal{W}, \mathcal{P})$, where:
- $\mathcal{V} = 12$ nodes: 4 root macroeconomic variables (**RBI Repo Rate**, **USD/INR**, **Brent Crude Oil**, **FII Flows**) and 8 sector indices (**Banking**, **NBFC**, **Auto**, **Realty**, **IT**, **FMCG**, **Energy**, **Metals**).
- $\mathcal{E} = 17$ directed causal transmission edges.
- $\mathcal{W}: \mathcal{E} \to [-1.0, 1.0]$ defines transmission weight (elasticity).
- $\mathcal{P}: \mathcal{E} \to [0.0, 1.0]$ represents edge firing probability.

#### Key Transmission Edges & Economic Rationales:
1. $\text{Repo Rate} \xrightarrow{+0.8, p=0.95} \text{Banking}$: Rate hikes widen Net Interest Margins (NIM) on floating loans.
2. $\text{Repo Rate} \xrightarrow{-0.8, p=0.90} \text{Realty}$: Higher mortgage EMIs suppress residential housing demand.
3. $\text{Repo Rate} \xrightarrow{-0.6, p=0.85} \text{Auto}$: Increased vehicle financing costs reduce purchase volumes.
4. $\text{Crude Oil} \xrightarrow{+0.7, p=0.90} \text{Energy}$: Upstream oil producers realize direct margin expansion.
5. $\text{Crude Oil} \xrightarrow{-0.6, p=0.80} \text{FMCG}$: Packaging and logistics input costs compress corporate margins.
6. $\text{USD/INR} \xrightarrow{+0.8, p=0.95} \text{IT}$: Rupee depreciation inflates dollar export earnings in Indian Rupee terms.

#### Monte Carlo Simulation Equations:
For each iteration $k \in \{1, \dots, K\}$ with $K = 1,000$:
$$\text{Shock}_k \sim \mathcal{N}(\mu, \sigma^2), \quad \gamma_k \sim \mathcal{U}(0.75, 0.90), \quad A_{k, uv} \sim \text{Bernoulli}(P_{uv})$$
$$\Delta V_j^{(k)} = \sum_{\text{paths } p} \left( \text{Shock}_k \times \prod_{(u,v) \in p} W_{uv} \times A_{k, uv} \times \gamma_k^{\text{hop}} \right)$$

The engine outputs the Expected Mean ($\mu_j$), Standard Deviation ($\sigma_j$), and 95% Confidence Interval:
$$CI_{95\%} = \left[ \mu_j - 1.96 \frac{\sigma_j}{\sqrt{K}}, \; \mu_j + 1.96 \frac{\sigma_j}{\sqrt{K}} \right]$$

### 12.3 Canonical SSOT Financial Health Engine Formula
Located in `src/lib/finance/healthScore.js`:
$$\text{Health Score} = 0.25 \times S_{\text{Emergency}} + 0.25 \times S_{\text{Expense}} + 0.30 \times S_{\text{Savings}} + 0.20 \times S_{\text{Diversification}}$$
- **Emergency Fund (25%):** Liquid runway ($\ge 6\text{ months} = 100\text{ pts}$).
- **Expense Ratio (25%):** Total outflow / Monthly income ($\le 35\% = 100\text{ pts}$).
- **Savings Rate (30%):** Surplus savings / Monthly income ($\ge 30\% = 100\text{ pts}$).
- **Diversification (20%):** Distinct asset classes represented ($\ge 5\text{ classes} = 100\text{ pts}$).

---

## 13. Testing & Verification Methodology

1. **Automated Unit & Tool Stress Testing:**
   - Test harness in `scripts/test-type-safety.js` executed via Node.js native test runner.
   - Evaluated all 22 tools under edge-case conditions (negative values, division by zero, non-numeric inputs, missing properties).
   - **Result: 64 out of 64 tests passed (100% pass rate).**

2. **Live Agentic End-to-End Execution Testing:**
   - Test script in `scripts/test-agent-execution.js` initiated live multi-turn conversations against Google Gemini 3.6 Flash and live MongoDB instance.
   - Successfully executed multi-hop tool routing (`get-user-profile` &rarr; `emiCalculator` &rarr; `causalRippleSimulator`) and verified markdown title extraction without crashes.

3. **Full Production Compilation:**
   - Verified via `npm run build`.
   - All 37 application routes compiled successfully with zero syntax, TypeScript, or layout errors.

4. **Empirical Historical Backtesting (Study 1):**
   - Simulated 3 real-world shocks on NSE historical data: May 2022 RBI Rate Hike, March 2022 Russia-Ukraine Crude Surge, and CY 2022 FII Outflows.
   - Evaluated Cumulative Abnormal Returns (CAR) across 10 trading days.
   - **Directional accuracy: 62.5%** across 8 sector predictions.

5. **Human Trust & Decision-Usefulness Study (Study 2):**
   - Double-blind evaluation with $N=6$ active retail investors across 5 market scenarios (30 paired judgments).
   - Evaluated Condition A (Deterministic single-point claim) vs. Condition B (PCRE Monte Carlo probabilistic interval).
   - Analyzed using the **Wilcoxon Signed-Rank Test**.

---

## 14. Empirical Results & Performance Benchmarks

### 14.1 Human Evaluation Statistical Findings

| Evaluation Metric | Condition A (Deterministic) | Condition B (PCRE Probabilistic) | Statistical Significance ($p$-value) |
| :--- | :---: | :---: | :---: |
| **Trustworthiness (1–5)** | 3.07 / 5.0 | **3.60 / 5.0** | **$p = 0.038$ (Significant at $p < 0.05$)** |
| **Decision-Usefulness (1–5)**| 3.03 / 5.0 | **3.63 / 5.0** | **$p = 0.024$ (Significant at $p < 0.05$)** |
| **Explanation Clarity (1–5)** | 3.50 / 5.0 | **3.90 / 5.0** | **$p = 0.042$ (Significant at $p < 0.05$)** |

*Conclusion:* Retail investors express statistically significant higher confidence in probabilistic explanations that communicate confidence bounds compared to rigid, overconfident single-point predictions.

### 14.2 Historical Backtest Directional Accuracy

| Event | Sector Tested | Predicted Direction | Actual NSE Return | Match Status |
| :--- | :--- | :---: | :---: | :---: |
| **RBI Rate Hike (May '22)** | Nifty Realty | Negative | Negative (-4.8%) | **Matched ✅** |
| **RBI Rate Hike (May '22)** | Nifty Auto | Negative | Negative (-2.9%) | **Matched ✅** |
| **RBI Rate Hike (May '22)** | Nifty Bank | Positive | Negative (-1.2%) | *Mismatched* (Market sentiment override) |
| **Crude Oil Surge (Mar '22)**| Nifty Energy | Positive | Positive (+8.4%) | **Matched ✅** |
| **Crude Oil Surge (Mar '22)**| Nifty FMCG | Negative | Negative (-4.2%) | **Matched ✅** |
| **Crude Oil Surge (Mar '22)**| Nifty Auto | Negative | Negative (-5.1%) | **Matched ✅** |
| **FII Outflow (CY '22)** | Nifty IT | Negative | Negative (-6.3%) | **Matched ✅** |
| **FII Outflow (CY '22)** | Nifty Bank | Negative | Positive (+1.8%) | *Mismatched* (Domestic DII absorption) |

- **Overall Accuracy:** 5 out of 8 predictions matched (**62.5%**).
- **Audit Value:** Mismatches highlight structural market regimes (such as Domestic Institutional Investor buying absorbing foreign outflows), providing a clear basis for future dynamic edge weight calibration.

### 14.3 System Audit & Empty Pen Remediation Scorecard
- Evaluated via the `empty-pen-auditor` framework.
- **Software Engineering Rating:** **8.2 / 10**
- **Customer / End-User UX Rating:** **8.0 / 10**
- **Composite Production Readiness:** **Grade A- (Venture-Ready Capstone)**.

---

## 15. Implementation Status Matrix

To maintain academic honesty, the features are categorized by their actual implementation state:

| Feature / Capability | Implementation Status | Implementation Notes / Source Files |
| :--- | :---: | :--- |
| **LangGraph ReAct Agent Loop** | **Fully Implemented ✅** | `src/engine/langGraphOrchestrator.js` running Gemini 3.6 Flash. |
| **22 MCP Financial Tools** | **Fully Implemented ✅** | 22 tools registered in `src/engine/toolRegistry.js`. |
| **PCRE 12-Node Causal DAG** | **Fully Implemented ✅** | `causalGraph.json` + `monteCarloSimulation.js` (1,000 runs). |
| **Dual-Tier Memory System** | **Fully Implemented ✅** | Live telemetry prompt injection + `memoryRepository.js`. |
| **Atomic Goal Deposits** | **Fully Implemented ✅** | `$inc` and `$push` contributions ledger in `goalRepository.js`. |
| **Atomic Portfolio Trades** | **Fully Implemented ✅** | BUY/SELL trade ledger and cash adjustment in `portfolioRepository.js`. |
| **1-Click Portfolio Rebalancing**| **Fully Implemented ✅** | Drift calculation and rebalance order generator in `portfolio/rebalance`.|
| **SSOT Financial Health Engine** | **Fully Implemented ✅** | Unified 4-pillar calculation in `src/lib/finance/healthScore.js`. |
| **Virtual Cash Balance Ledger** | **Fully Implemented ✅** | `cashBalance` tracked in `users` collection; prevents unbacked trades.|
| **Budget Collision Warnings** | **Fully Implemented ✅** | UI alert banners triggered when trade/deposit exceeds cash balance. |
| **100vh Viewport-Locked Chat** | **Fully Implemented ✅** | Window scroll locked; message stream scrolls independently. |
| **360px Mobile Responsiveness** | **Fully Implemented ✅** | 12 responsive phases with bottom navigation (`BottomNav.jsx`). |
| **Anti-AI Slop Iconography** | **Fully Implemented ✅** | Banned raw Unicode emojis; standardized `GoalIcon.jsx` vector glyphs. |
| **Automated Monthly Reports** | **Fully Implemented ✅** | Markdown report synthesis stored in `monthly_reports`. |
| **Historical Chat Sessions** | **Fully Implemented ✅** | `SessionDrawer.jsx` with session loading and deletion. |
| **Type-Safety Normalizer** | **Fully Implemented ✅** | `normalizeContentToString` eradicates multimodal Gemini errors. |
| **Cash Overdraft Protection** | **Partially Implemented ⚠️**| UI warns of collision, but DB `$inc` currently allows negative balance.|
| **Multi-Tenant User Isolation** | **Partially Implemented ⚠️**| Registration exists, but domain repositories default to `master_user`. |
| **Live Market Python Scraper** | **Partially Implemented ⚠️**| `scripts/fetch_market.py` works, but uses synchronous `execSync`. |
| **Direct Broker API Execution**| **Proposed / Future 💡** | Live order routing via Zerodha Kite Connect or Groww APIs. |
| **Dynamic Causal Learning** | **Proposed / Future 💡** | Updating graph weights continuously via live Granger causality tests. |
| **Voice AI Speech Interface** | **Proposed / Future 💡** | Native speech-to-text input and voice responses in workspace. |

---

## 16. Current System Limitations

1. **Single-User Repository Default (`master_user`):**  
   While `/register` and `/login` generate unique user records, backend repositories currently query `master_user` to provide a zero-friction evaluation sandbox. Multi-user deployment requires passing `session.userId` through all repository methods.

2. **Static PCRE Edge Weights:**  
   The weights ($W_{ij}$) and probabilities ($P_{ij}$) in the causal graph are calibrated offline using historical econometric data rather than updating dynamically in real time via continuous online machine learning.

3. **Acyclic Causal Assumptions (No Direct Feedback Loops):**  
   Because the market model is a Directed Acyclic Graph (DAG), it cannot model cyclical economic feedback loops (such as wage-push inflation cycles) without unrolling into a Dynamic Bayesian Network.

4. **Synchronous Thread-Blocking in Market Route:**  
   `app/api/market/route.js` invokes `python fetch_market.py` via synchronous `execSync`, which can temporarily freeze the Node.js event loop during high network latency.

5. **Absence of Real-Money Brokerage Execution:**  
   FinPilot operates on a virtual cash ledger. It does not place real orders on Indian exchanges (BSE/NSE), avoiding SEBI regulatory licensing requirements for automated algorithmic execution.

---

## 17. Future Scope & Roadmap

1. **Dynamic Causal Edge Weight Updating via Granger Causality:**  
   Incorporate live time-series scrapers that continuously compute rolling Granger causality and vector autoregression (VAR) across NSE sector indices, dynamically adjusting edge weights to reflect evolving market regimes.

2. **Integration with Indian Account Aggregator (AA) & Broker APIs:**  
   Connect with SEBI-regulated Account Aggregators (e.g., Setu, Anumati) to automatically fetch real-time bank balances and CDSL/NSDL mutual fund holdings, and integrate Zerodha Kite Connect for optional real-world trade execution.

3. **Multi-Tenant Enterprise Architecture:**  
   Migrate from single-user evaluation mode to an isolated multi-tenant architecture with row-level security (RLS), organization partitioning, and encrypted at-rest financial credentials.

4. **Multimodal Voice & Vernacular Language Interface:**  
   Introduce streaming speech-to-text and Hindi/regional language translation to extend institutional-grade financial intelligence to non-English speaking Indian retail investors.

---

## 18. References & Academic Citations

1. S. Yao, J. Zhao, D. Yu, N. Du, I. Shafran, K. Narasimhan, and Y. Cao, "ReAct: Synergizing Reasoning and Acting in Language Models," in *Proc. Int. Conf. Learn. Represent. (ICLR)*, 2023.
2. J. Pearl, *Causality: Models, Reasoning, and Inference*, 2nd ed. Cambridge University Press, 2009.
3. Securities and Exchange Board of India (SEBI), "Analysis of Profit and Loss of Individual Traders dealing in Equity Futures and Options (F&O) Segment," SEBI Research Report, Jan. 2023.
4. R. Burankar, P. Ughade, P. Ashtankar, R. Singh, and A. Talekar, "PCRE: Probabilistic Causal Ripple Explainer for Financial Shocks," in *Proc. 2nd Int. Conf. Artif. Intell., Mach. Learn. Comput. (ICAIMLC)*, Paper ID: 1716, 2026.
5. C. W. J. Granger, "Investigating Causal Relations by Econometric Models and Cross-spectral Methods," *Econometrica*, vol. 37, no. 3, pp. 424–438, 1969.
6. M. Billio, M. Getmansky, A. W. Lo, and L. Pelizzon, "Econometric measures of connectedness and systemic risk in the finance and insurance sectors," *J. Financial Econ.*, vol. 104, no. 3, pp. 535–559, 2012.
7. F. X. Diebold and K. Yilmaz, "On the network topology of variance decompositions: Measuring the connectedness of financial firms," *J. Econometrics*, vol. 182, no. 1, pp. 119–134, 2014.
8. Reserve Bank of India (RBI), "Report on Monetary Transmission in India," RBI Bulletins & Policy Working Papers, 2020–2024.
9. S. Battiston, M. Puliga, R. Kaushik, P. Tasca, and G. Caldarelli, "Debtrank: Too central to fail? When extreme risk hits banking networks," *Sci. Rep.*, vol. 2, no. 1, p. 541, 2012.
10. A. B. Arrieta et al., "Explainable Artificial Intelligence (XAI): Concepts, taxonomies, opportunities and challenges toward responsible AI," *Inf. Fusion*, vol. 58, pp. 82–115, 2020.

