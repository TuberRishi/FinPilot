# FinPilot AI — Master Viva & Technical Defense Handbook
> **Comprehensive Project Specification, Architectural Deep-Dive, Research Analysis, and Viva Voce Examination Defense Guide**  
> *Author:* Rishi Ranjan (and Capstone Team) | Department of Computer Science & Engineering  
> *Institution:* G. H. Raisoni College of Engineering, Nagpur (Autonomous)  
> *Project Guide:* Prof. Ashish Talekar  
> *Target:* Capstone Defense, External Viva Examination, Technical Review  
> *Last Updated:* October 2026

---

# Table of Contents
1. [Executive Summary & The 2-Minute Elevator Pitch](#1-executive-summary--the-2-minute-elevator-pitch)
2. [Problem Domain & Industry Motivation](#2-problem-domain--industry-motivation)
3. [Core Innovation: Agentic Decision Intelligence vs. Chatbots](#3-core-innovation-agentic-decision-intelligence-vs-chatbots)
4. [High-Level System Architecture & Full-Stack Topology](#4-high-level-system-architecture--full-stack-topology)
5. [The 8-Stage Cognitive Decision Engine](#5-the-8-stage-cognitive-decision-engine)
6. [The ReAct Execution Loop & LangGraph Orchestration](#6-the-react-execution-loop--langgraph-orchestration)
7. [The 22-Tool Inventory & MCP Architecture](#7-the-22-tool-inventory--mcp-architecture)
8. [Dual-Tier Memory System](#8-dual-tier-memory-system)
9. [Research Breakthrough: PCRE (Predictive Causal Reasoning Engine)](#9-research-breakthrough-pcre-predictive-causal-reasoning-engine)
10. [Core Application Modules & Engineering Implementation](#10-core-application-modules--engineering-implementation)
    - 10.1 Live Executive Dashboard & Net Worth Formulation
    - 10.2 Single Source of Truth (SSOT) Financial Health Engine
    - 10.3 Dynamic Goal Tracking Engine & SIP Batch Processor
    - 10.4 Dynamic Portfolio Management & 1-Click Rebalancer
    - 10.5 Virtual Bank Balance & Cash Ledger System
    - 10.6 Reactive News Ingestion & Macro Alert Cron
    - 10.7 Generative Interactive Forms (InteractiveUI)
    - 10.8 Mobile-First Design & Viewport-Locked Conversational UI
11. [Database Architecture & Schema Reference](#11-database-architecture--schema-reference)
12. [Codebase Anatomy & Directory Tour](#12-codebase-anatomy--directory-tour)
13. [Academic Validation & Research Publications](#13-academic-validation--research-publications)
14. [Definitive Viva Voce Defense Question Bank (40+ Questions & Model Answers)](#14-definitive-viva-voce-defense-question-bank)
    - Category A: High-Level Vision & Project Motivation
    - Category B: Agentic AI, LangGraph, and LLM Engineering
    - Category C: Causal AI, PCRE, and Mathematics
    - Category D: Full-Stack Architecture, MongoDB, and Next.js
    - Category E: Financial Integrity, Auditing, and Realism
    - Category F: Critical Failure Modes, Limitations, and Future Roadmap
15. [Quick Formula & Whiteboard Cheat Sheet](#15-quick-formula--whiteboard-cheat-sheet)

---

# 1. Executive Summary & The 2-Minute Elevator Pitch

### The Core Problem
India has over 140 crore citizens, yet **76% of Indian adults are financially illiterate**, only **3% invest in capital markets**, and **90% of retail F&O traders incur net financial losses** (SEBI 2023 Study). Traditional financial tools are passive, fragmented calculators: they require users to know what formulas to calculate, fail to account for multi-variable life constraints (e.g., career growth vs. inflation vs. home loans), and offer zero understanding of macro-economic cause and effect.

### The FinPilot Solution
**FinPilot AI** is an **Agentic Financial Decision Intelligence Platform** built specifically for Indian retail investors. Unlike static robo-advisors or generic LLM chatbots that merely summarize text, FinPilot pairs **Google Gemini (gemini-3.6-flash)** with a **LangGraph ReAct Orchestrator**, a **Dual-Tier Memory Architecture**, and an original academic contribution called **PCRE (Predictive Causal Reasoning Engine)**.

### The 3 Core Pillars of FinPilot
1. **Autonomous ReAct Tool Orchestration:** Instead of hallucinating numerical calculations, the AI autonomously reasons and invokes 22 deterministic calculation and database tools (including real-time MongoDB queries and atomic write operations for goal deposits and portfolio trades).
2. **Predictive Causal Reasoning Engine (PCRE):** Replaces black-box correlation with an explicit 12-node Directed Acyclic Graph (DAG) connecting macro factors (Repo Rate, USD/INR, Crude Oil, FII Flows) to 8 NSE sectors, using 1,000-run Monte Carlo simulations to quantify multi-hop financial shocks.
3. **Financial Realism & Single Source of Truth (SSOT):** Features a unified 4-pillar financial wellness engine, virtual cash ledger accounting (preventing money creation from thin air), and budget collision detection.

---

# 2. Problem Domain & Industry Motivation

### The Indian Retail Investor Reality
- **Financial Illiteracy:** 76% of Indian adults do not understand basic concepts of compound interest, inflation, or risk diversification (S&P Global Financial Literacy Survey).
- **Wealth Disparity in Advisory:** Certified Financial Planners (CFPs) and Registered Investment Advisors (RIAs) charge ₹30,000 to ₹1,00,000+ annually, restricting personalized wealth advisory exclusively to High Net-Worth Individuals (HNIs).
- **The F&O Trap:** A landmark 2023 study by SEBI revealed that 89% of individual retail traders in equity Futures and Options incurred net losses, averaging ₹1.1 lakh in losses per trader, driven by emotional trading and a lack of risk modeling.
- **Fragmented Tools:** An investor typically has their portfolio in Zerodha/Groww, bank statements in Excel, tax planning on ClearTax, and retirement calculators on bank portals. None of these systems talk to one another.

### Competitive Analysis Matrix

| Feature / Dimension | Traditional Calculators (Bank Portals) | Educational Portals (Zerodha Varsity) | Modern FinTech (ET Money / Groww) | Generic LLMs (ChatGPT / Claude) | **FinPilot AI** |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Interaction Model** | Static form inputs | Passive reading | Transaction execution UI | Freeform chat | **Agentic ReAct Loop + Generative UI** |
| **Calculations** | Isolated formulas | None (manual) | Basic fixed rules | Probabilistic (prone to math hallucination) | **Deterministic Tools (100% exact math)** |
| **Personal Context** | Zero memory | None | Basic profile | Session-bound (forgets next time) | **Dual-Tier Memory (MongoDB persistence)** |
| **Live Database Access** | None | None | Proprietary internal DB | No direct DB access | **Live 6-Tool MCP Database Bridge** |
| **Direct Action Execution** | No | No | Manual user clicks | No | **Autonomous conversational writes (Trades/SIPs)** |
| **Macro Shock Analysis** | None | Theoretical articles | Static news feed | Correlation-based hallucinations | **PCRE: 12-Node Causal DAG + Monte Carlo** |
| **Financial Health Engine** | Arbitrary credit score | None | Proprietary black box | Generic advice | **Canonical SSOT 4-Pillar Model** |

---

# 3. Core Innovation: Agentic Decision Intelligence vs. Chatbots

One of the most frequent viva questions is: *"Isn't this just a wrapper around ChatGPT?"*  
The answer is a decisive **No**. The table below establishes the fundamental engineering distinction:

```mermaid
graph TD
    subgraph CHATBOT["Traditional Passive Chatbot (LLM Wrapper)"]
        A1[User Query] --> B1[LLM / System Prompt]
        B1 --> C1[Probabilistic Text Output]
        C1 --> D1[Math Hallucinations & Stale Data]
    end

    subgraph AGENTIC["FinPilot Agentic Cognitive Pipeline"]
        A2[User Query] --> B2[LangGraph ReAct Orchestrator]
        B2 --> C2{Reasoning: Need Data/Math?}
        C2 -->|Yes| D2[Select Tool from 22-Tool MCP Registry]
        D2 --> E2[Execute Deterministic Math or MongoDB Query]
        E2 --> F2[Observe Tool Output]
        F2 --> B2
        C2 -->|No: Completed| G2[Synthesize Grounded Decision Report + Generative UI]
    end
```

### The Three Fundamental Paradigm Shifts
1. **Delegation of Compute:** An LLM is a probabilistic next-token predictor; it cannot accurately multiply $1.12^{15}$ or calculate amortization schedules. FinPilot offloads all mathematical computation to deterministic, auditable JavaScript/Python modules.
2. **Perception-Action Loop (ReAct):** The agent does not answer in one shot. It *reasons* about what it knows, *acts* by querying databases or running simulations, *observes* the facts, and continues iterating until the user's intent is comprehensively resolved.
3. **State Mutability:** FinPilot can mutate the database through safe, atomic write tools (e.g., allocating ₹10,000 to an Emergency Fund goal, executing a portfolio trade, or deducting funds from the cash balance).

---

# 4. High-Level System Architecture & Full-Stack Topology

FinPilot is architected as a 4-tier system designed for low latency, zero data collisions, and strong fault tolerance.

```mermaid
flowchart TD
    %% TIER 1
    subgraph T1["Tier 1: Client Presentation Layer (Next.js 15)"]
        UI_DASH["Executive Dashboard (/dashboard)"]
        UI_CHAT["AI Copilot Workspace (/dashboard/workspace)"]
        UI_MOD["Goals, Portfolio & Health Modules"]
    end

    %% TIER 2
    subgraph T2["Tier 2: Backend API Gateway (/app/api)"]
        API_CHAT["/api/chat (LangGraph Stream)"]
        API_REST["/api/goals, /api/portfolio, /api/health"]
        API_CRON["/api/cron (Macro Ingestion & Reports)"]
    end

    %% TIER 3
    subgraph T3["Tier 3: Reasoning Core & PCRE"]
        ORCH["LangGraph ReAct Orchestrator (Gemini 3.6 Flash)"]
        REGISTRY["Central Tool Registry (22 Tools)"]
        PCRE["PCRE Causal Shock Engine (12-Node DAG)"]
    end

    %% TIER 4
    subgraph T4["Tier 4: MongoDB Database (finpilot)"]
        DB_USER["users — Profiles & Cash Balance"]
        DB_CORE["goals & holdings — Financial Records"]
        DB_STATE["sessions & user_memory — Chat & Facts"]
    end

    UI_CHAT --> API_CHAT
    UI_DASH --> API_REST
    API_CHAT --> ORCH
    API_REST --> DB_CORE
    ORCH --> REGISTRY
    ORCH --> PCRE
    REGISTRY --> DB_CORE
    REGISTRY --> DB_USER
    ORCH --> DB_STATE
```

### Full-Stack Technology Stack Reference
- **Frontend Framework:** Next.js 15 (React 19 App Router architecture).
- **Styling Architecture:** Pure Vanilla CSS with HSL design tokens (`app/globals.css`), eliminating Tailwind overhead while enforcing a sleek, custom dark-mode aesthetic with glassmorphism.
- **Charts & Visualization:** Recharts (responsive SVG line, area, and pie charts).
- **Motion & Transitions:** Framer Motion (animated drawers, modals, tab switches, and count-up numbers).
- **AI Model:** Google Gemini 3.6 Flash (`gemini-3.6-flash`) via `@langchain/google-genai`.
- **Agent Orchestrator:** `@langchain/langgraph` implementing the ReAct pattern.
- **Tool Schema Validation:** `zod` for type-safe parameter validation.
- **Database:** MongoDB (Running locally on port 27017, database `finpilot`).
- **Web Search:** DuckDuckGo Web API via custom Node scraper.
- **Observability & Tracing:** LangSmith integration for end-to-end LLM trace monitoring.

---

# 5. The 8-Stage Cognitive Decision Engine

When a user submits a natural-language query to FinPilot (e.g., *"I want to buy a ₹1.2 Crore apartment in 5 years while keeping my retirement intact. Can I afford it on an ₹8 Lakh salary?"*), the query is processed through an **8-stage cognitive pipeline**:

### 5.1 The 8-Stage Cognitive Architecture Flowchart

```mermaid
flowchart TD
    subgraph P1["Phase 1: Ingestion & Planning"]
        S1["1. Query Ingestion & Normalization"]
        S2["2. Dynamic Context Assembly (Memory)"]
        S3["3. Intent Classification & ReAct Init"]
        S4["4. Autonomous Tool Selection"]
        S1 --> S2 --> S3 --> S4
    end

    subgraph P2["Phase 2: Execution & Synthesis"]
        S5["5. Deterministic Tool Execution (Bridge)"]
        S6["6. Observation & Reflection Loop"]
        S7["7. Synthesis & Decision Composition"]
        S8["8. Generative UI & Memory Persistence"]
        S5 --> S6 --> S7 --> S8
    end

    S4 --> S5
    S6 -.->|"Reflective Multi-Hop Loop"| S4

    style P1 fill:#18181b,stroke:#3b82f6,stroke-width:1px
    style P2 fill:#18181b,stroke:#10b981,stroke-width:1px
    style S1 fill:#0ea5e9,stroke:#0284c7,color:#fff
    style S2 fill:#8b5cf6,stroke:#7c3aed,color:#fff
    style S3 fill:#10b981,stroke:#059669,color:#fff
    style S4 fill:#f59e0b,stroke:#d97706,color:#fff
    style S5 fill:#ef4444,stroke:#dc2626,color:#fff
    style S6 fill:#06b6d4,stroke:#0891b2,color:#fff
    style S7 fill:#8b5cf6,stroke:#7c3aed,color:#fff
    style S8 fill:#10b981,stroke:#059669,color:#fff
```

### 5.2 End-to-End Query Execution Trace (ReAct Sequence)

```mermaid
sequenceDiagram
    autonumber
    actor User as User (Investor)
    participant API as Chat API Gateway
    participant Mem as Memory Repository
    participant Agent as LangGraph Orchestrator
    participant Tools as Tool Registry
    participant DB as MongoDB Database

    User->>API: Can I buy a 1.2 Cr flat in 5 years on my salary?
    API->>Mem: Fetch Long-Term Facts
    Mem-->>API: Profile Context (Age: 27, Tech Sector)
    API->>Agent: Ingest Query with Dynamic Context

    Note over Agent: Thought: Need current income, expenses, and existing goals
    Agent->>Tools: Call get-user-profile and get-user-goals
    Tools->>DB: Query User Profile and Goals
    DB-->>Tools: Income: 1.5L/mo, Expenses: 60K/mo, Net Worth: 28L
    Tools-->>Agent: Observation: Profile and goals received

    Note over Agent: Thought: Need EMI calculation and goal feasibility
    Agent->>Tools: Call emi-calculator and goal-planner
    Tools-->>Agent: Observation: 96K/mo EMI required vs 90K/mo surplus (Deficit: 6K)

    Note over Agent: Thought: Synthesize trade-offs, recommend plan
    Agent->>Mem: Auto-extract fact: Targeting 1.2 Cr flat in 5 years

    Agent-->>API: Structured Decision Report
    API-->>User: Rendered Response with Strategy and Action Buttons
```


### Detailed Breakdown of the 8 Stages
1. **Query Ingestion & Token Normalization:** Cleans inputs, normalizes Indian currency notations (Lakhs, Crores, k, INR, ₹), and sanitizes against prompt injection.
2. **Dynamic Context Assembly (Dual-Tier Memory):** Retrieves user profile, live financial totals, and long-term memory facts from MongoDB, injecting them into the system prompt.
3. **Intent Classification & ReAct Initialization:** Determines whether the query is conversational, an informational lookup, an action mutation, or a multi-step financial planning scenario.
4. **Autonomous Tool Selection:** The Gemini LLM inspects the Zod schemas of all registered tools and selects the optimal tool(s) to execute.
5. **Deterministic Tool Execution:** The LangChain Tool Bridge executes deterministic modules or MongoDB queries, completely isolating math from the LLM.
6. **Observation & Reflection Loop:** LangGraph reads the tool result, updates its scratchpad state, and decides whether additional tools are required (e.g., checking cash balance after finding an EMI deficit).
7. **Synthesis & Decision Composition:** Formulates a comprehensive Decision Report formatted in GitHub Flavored Markdown, highlighting key takeaways, trade-offs, and clear actionable steps.
8. **Generative UI & State Persistence:** If user input is required, returns a dynamic form payload (`InteractiveUI.jsx`). Appends the complete interaction into `sessions` and updates `user_memory`.

---

# 6. The ReAct Execution Loop & LangGraph Orchestration

```mermaid
flowchart TD
    START([User Message / Financial Query]) --> CONTEXT[Dynamic Context Assembly<br/>User Profile + Long-Term Memory]
    CONTEXT --> AGENT[LangGraph Agent Node<br/>Gemini 3.6 Flash]
    
    AGENT --> THOUGHT[Generate Internal THOUGHT<br/>Reason on state & data requirements]
    THOUGHT --> CHECK{Tool Call<br/>Required?}
    
    CHECK -- Yes --> ACTION[ACTION Node<br/>Execute MCP Tool via Tool Bridge]
    ACTION --> OBSERVE[OBSERVATION Node<br/>Capture Deterministic Tool Output]
    OBSERVE --> AGENT
    
    CHECK -- No --> SYNTHESIS[Synthesize Comprehensive Decision Report<br/>Trade-offs, Projections & Generative UI]
    SYNTHESIS --> OUT([Stream Response to Client / Workspace UI])

    style START fill:#0ea5e9,stroke:#0284c7,color:#fff
    style AGENT fill:#8b5cf6,stroke:#7c3aed,color:#fff
    style ACTION fill:#ef4444,stroke:#dc2626,color:#fff
    style OBSERVE fill:#10b981,stroke:#059669,color:#fff
    style SYNTHESIS fill:#f59e0b,stroke:#d97706,color:#fff
    style OUT fill:#06b6d4,stroke:#0891b2,color:#fff
```

### What is ReAct?
**ReAct** stands for **Reasoning + Acting**. Introduced by Yao et al. (2022), it combines chain-of-thought reasoning with execution actions. Instead of generating an answer blindly, the model alternates between:
- **Thought:** The model articulates what it knows and what information it is missing.
- **Action:** The model calls a specific external tool with structured arguments.
- **Observation:** The environment (Tool Registry) executes the tool and returns the ground-truth data back to the model.

### Why LangGraph?
Standard LangChain chains (`LLMChain` or `AgentExecutor`) operate as rigid linear pipelines or black-box while-loops that are notoriously hard to debug, pause, or resume.  
FinPilot implements **LangGraph**:
- **StateGraph:** Represents the agent as a cyclical state machine.
- **State Channels:** Manages messages, scratchpad thoughts, and intermediate tool responses explicitly.
- **Conditional Edges:** Routes between `agent` (the LLM reasoning node) and `action` (the tool execution node) based on whether the LLM output contains `tool_calls`.
- **Fault Tolerance:** Catches API timeouts, malformed JSON schemas, and data mismatches gracefully without crashing the Next.js API server.

---

# 7. The 22-Tool Inventory & MCP Architecture

All tools in FinPilot are structured around the **Model Context Protocol (MCP)** paradigm: they expose a standard metadata contract (`id`, `name`, `description`, `category`, `inputSchema`) and execute via an isolated async handler.

The 22 tools are partitioned into **6 specialized functional clusters**:

```mermaid
flowchart TD
    classDef tax fill:#4a154b,stroke:#e01e5a,stroke-width:2px,color:#fff;
    classDef loan fill:#1a365d,stroke:#3182ce,stroke-width:2px,color:#fff;
    classDef wealth fill:#1c4532,stroke:#38a169,stroke-width:2px,color:#fff;
    classDef db fill:#5c3b00,stroke:#d69e2e,stroke-width:2px,color:#fff;
    classDef causal fill:#44337a,stroke:#805ad5,stroke-width:2px,color:#fff;
    classDef sys fill:#2d3748,stroke:#718096,stroke-width:2px,color:#fff;

    subgraph C1["Cluster 1: Tax & Income (3 Tools)"]
        T1["tax-planner"]:::tax
        T2["budget-analyzer"]:::tax
        T3["cash-flow-analyzer"]:::tax
    end

    subgraph C2["Cluster 2: Debt & Liabilities (2 Tools)"]
        T4["emi-calculator"]:::loan
        T5["insurance-analyzer"]:::loan
    end

    subgraph C3["Cluster 3: Investment & Wealth (6 Tools)"]
        T6["sip-planner"]:::wealth
        T7["goal-planner"]:::wealth
        T8["portfolio-analyzer"]:::wealth
        T9["risk-analyzer"]:::wealth
        T10["retirement-planner"]:::wealth
        T11["scenario-simulator"]:::wealth
    end

    subgraph C4["Cluster 4: Live DB Operations (6 Tools)"]
        T12["get-user-profile"]:::db
        T13["get-user-goals"]:::db
        T14["get-portfolio-holdings"]:::db
        T15["get-financial-health"]:::db
        T16["contribute-to-goal (WRITE)"]:::db
        T17["trade-portfolio-holding (WRITE)"]:::db
    end

    subgraph C5["Cluster 5: Causal & Market Intelligence (4 Tools)"]
        T18["causal-ripple-simulator (PCRE)"]:::causal
        T19["market-intelligence"]:::causal
        T20["knowledge-engine"]:::causal
        T21["web-search (DuckDuckGo)"]:::causal
    end

    subgraph C6["Cluster 6: Generative System & UI (1 Tool)"]
        T22["health-engine (Legacy Engine)"]:::sys
    end
```

### Comprehensive Specification of All 22 Tools

| # | Tool Identifier | Category | Access Type | Core Functionality | Primary Inputs |
| :-: | :--- | :--- | :---: | :--- | :--- |
| **1** | `tax-planner` | Tax & Income | Read-Only | Computes Old vs New Tax Regime liability under Indian Finance Act 2024 (Section 87A, 80C, 80D, standard deduction). | `income`, `deductions`, `regime` |
| **2** | `budget-analyzer` | Tax & Income | Read-Only | Evaluates monthly spending against the 50/30/20 rule (Needs, Wants, Savings). | `monthlyIncome`, `expenses`, `breakdown` |
| **3** | `cash-flow-analyzer` | Tax & Income | Read-Only | Projects monthly net cash surplus, savings capacity, and liquidity buffer. | `inflows`, `outflows`, `commitments` |
| **4** | `emi-calculator` | Debt & Loans | Read-Only | Computes exact monthly EMI, total interest, and prepayment amortization schedules. | `principal`, `annualRate`, `tenureMonths` |
| **5** | `insurance-analyzer` | Debt & Loans | Read-Only | Evaluates life (HLV - Human Life Value) and health coverage adequacy against dependents and debt. | `age`, `income`, `dependents`, `liabilities` |
| **6** | `sip-planner` | Investment | Read-Only | Computes future maturity values for systematic investments using compound frequency equations. | `monthlyInvestment`, `rateOfReturn`, `years`, `stepUpPct` |
| **7** | `goal-planner` | Investment | Read-Only | Back-calculates the exact monthly SIP required to reach a specific financial target by a target year. | `targetAmount`, `targetYear`, `currentSavings`, `expectedReturn` |
| **8** | `portfolio-analyzer` | Investment | Read-Only | Analyzes asset allocation across Equity, Debt, Gold, Cash, and calculates weighted returns and sector exposure. | `holdings` |
| **9** | `risk-analyzer` | Investment | Read-Only | Calculates risk capacity vs risk willingness to classify investor profile (Conservative, Moderate, Aggressive). | `age`, `horizon`, `volatilityTolerance`, `capitalLossLimit` |
| **10** | `retirement-planner` | Investment | Read-Only | Projects FIRE corpus (Financial Independence, Retire Early) incorporating inflation-adjusted post-retirement expenses. | `currentAge`, `retirementAge`, `monthlyExpenses`, `inflationRate` |
| **11** | `scenario-simulator` | Investment | Read-Only | Simulates "What-If" scenarios (e.g., job loss for 6 months, salary hike of 20%, sudden market crash of 30%). | `scenarioType`, `shockMagnitude`, `durationMonths` |
| **12** | `get-user-profile` | Live Database | DB Read | Queries MongoDB `users` collection to retrieve current live salary, expenses, risk tolerance, and profile info. | *None* |
| **13** | `get-user-goals` | Live Database | DB Read | Queries MongoDB `goals` collection for all active, completed, or paused goals with live progress %. | `status` (ACTIVE/COMPLETED/PAUSED) |
| **14** | `get-portfolio-holdings` | Live Database | DB Read | Queries MongoDB `holdings` collection for all active stocks, mutual funds, FDs, and current valuations. | `type` (Equity, Mutual Fund, Debt, Gold) |
| **15** | `get-financial-health` | Live Database | DB Read | Calls the shared SSOT `calculateHealthScore()` engine to retrieve the canonical 4-pillar financial score (0–100). | *None* |
| **16** | `contribute-to-goal` | Live Database | **DB WRITE** | **Mutates Database:** Records a financial deposit to a goal, appends to the `contributions` array, and debits virtual cash. | `goalNameOrId`, `amount`, `note` |
| **17** | `trade-portfolio-holding` | Live Database | **DB WRITE** | **Mutates Database:** Executes an atomic BUY or SELL trade on a portfolio holding, updates cash balance, and logs transaction. | `holdingNameOrId`, `action` (BUY/SELL), `amount`, `note` |
| **18** | `causal-ripple-simulator`| Causal / Research| Read-Only | **The PCRE Tool:** Injects macro shocks into the 12-node Causal DAG, runs 1,000 Monte Carlo runs, and outputs mean & $CI_{95\%}$. | `shockVariable`, `shockMagnitudePct` |
| **19** | `market-intelligence` | Market | Read-Only | Analyzes current valuation metrics (Nifty 50 P/E, 10-Yr G-Sec Yield, Gold trend) for tactical asset allocation. | `assetClass`, `horizon` |
| **20** | `knowledge-engine` | Financial Guide | Read-Only | Curated repository of Indian financial regulations (SEBI, RBI, PFRDA, Section 80C, LTCG/STCG tax laws). | `query`, `topic` |
| **21** | `web-search` | Live Internet | Read-Only | Live DuckDuckGo search querying current market news, corporate earnings, and recent regulatory updates. | `query` |
| **22** | `health-engine` | Financial Logic | Read-Only | Legacy mathematical health score calculator preserved for backward compatibility and unit tests. | `monthlyIncome`, `monthlyExpenses`, `debtPayments` |

---

# 8. Dual-Tier Memory System

In a standard ChatGPT-style interface, the conversational context is lost once the session concludes or when the context window exceeds token limits. FinPilot implements an enterprise-grade **Dual-Tier Memory Architecture**:

```mermaid
flowchart LR
    subgraph TIER_SHORT["Tier 1: Short-Term Dynamic Context"]
        S1["Live MongoDB Summary"]
        S2["Active Session Messages (Last 10)"]
        S3["Injected into Gemini System Prompt on Every Turn"]
    end

    subgraph TIER_LONG["Tier 2: Long-Term Semantic Fact Persistence"]
        L1["Extraction: Triggered on user statements"]
        L2["Storage: user_memory Collection in MongoDB"]
        L3["Cross-Session Recall: Age, Dependents, Specific Goals"]
    end

    TIER_SHORT <-->|Synchronized State| TIER_LONG
```

### 1. Tier 1: Short-Term Operational Context
- On every conversational interaction, `app/api/chat/route.js` queries `getUserProfile()`, `getHoldings()`, and `getGoals()` in parallel.
- It dynamically injects a real-time financial telemetry snapshot directly into the system prompt:
  ```text
  [FINANCIAL CONTEXT SNAPSHOT]
  - User: Master User (Age: 27, Profession: Software Engineer)
  - Monthly Income: ₹1,50,000 | Monthly Expenses: ₹60,000 | Savings Rate: 60%
  - Virtual Cash Balance: ₹1,45,000
  - Portfolio Value: ₹28,45,000 across 8 holdings
  - Active Goals: Emergency Fund (₹3.5L / ₹5.0L), Pune Apartment (₹4.2L / ₹25.0L)
  - Financial Health Score: 84/100 (Fortress Tier)
  ```
- This ensures the LLM never asks *"What is your monthly income?"* if it is already known in the database.

### 2. Tier 2: Long-Term Persistent Memory
- Implemented in `src/db/memoryRepository.js`.
- Persists explicit facts in the `user_memory` collection:
  ```json
  {
    "_id": "6704b...",
    "userId": "master_user",
    "key": "career_trajectory",
    "value": "Expects 25% salary appraisal in March 2027; planning relocation to Bengaluru",
    "category": "career",
    "confidence": 0.95,
    "source": "chat_session_8819",
    "createdAt": "2026-10-01T10:14:00Z"
  }
  ```
- The memory system includes fact de-duplication, contradiction resolution (updating old facts when newer information is provided), and a dedicated management UI in `/dashboard/settings`.

---

# 9. Research Breakthrough: PCRE (Predictive Causal Reasoning Engine)

> **Paper Title:** *"PCRE: Probabilistic Causal Ripple Explainer for Financial Shocks"*  
> **Authors:** Rushikesh Burankar, Prasad Ughade, Pranav Ashtankar, Ritanshu Singh, Prof. Ashish Talekar  
> **Publication Venues:** Accepted at ICAIMLC 2026 (Paper ID: 1716); Submitted to ICMMDU 2026 (Dec 17–18, 2026).

```mermaid
flowchart TD
    classDef macro fill:#742a2a,stroke:#e53e3e,stroke-width:2px,color:#fff;
    classDef sector fill:#1e3a5f,stroke:#3b82f6,stroke-width:2px,color:#fff;

    subgraph MACRO["Exogenous Macroeconomic Drivers (Root Causes)"]
        RR["RBI Repo Rate"]:::macro
        USD["USD / INR Rate"]:::macro
        OIL["Brent Crude Oil"]:::macro
        FII["FII Flows"]:::macro
    end

    subgraph SECTORS["Downstream NSE Market Sectors (Shock Receptors)"]
        BANK["Nifty Bank"]:::sector
        NBFC["Nifty Financial"]:::sector
        AUTO["Nifty Auto"]:::sector
        REAL["Nifty Realty"]:::sector
        IT["Nifty IT"]:::sector
        FMCG["Nifty FMCG"]:::sector
        ENRG["Nifty Energy"]:::sector
        METL["Nifty Metal"]:::sector
    end

    %% CAUSAL TRANSMISSION PATHS
    RR -->|+0.8| BANK
    RR -->|-0.8| REAL
    RR -->|-0.6| AUTO
    RR -->|-0.7| NBFC

    OIL -->|+0.7| ENRG
    OIL -->|-0.6| FMCG
    OIL -->|-0.5| AUTO
    OIL -->|-0.4| REAL

    USD -->|+0.7| IT
    USD -->|-0.5| AUTO
    USD -->|-0.4| FMCG

    FII -->|+0.8| BANK
    FII -->|+0.6| IT
    FII -->|+0.5| METL
```

### Why Causality Over Correlation? (The Fundamental Academic Defense)
Traditional financial machine learning (LSTMs, GRUs, Transformers) relies exclusively on **Pearson correlation and historical time-series regression**. In real financial markets, correlation breaks down during black-swan events:
1. **Spurious Correlations:** Two assets may move together simply because both are driven by general market liquidity, leading to false hedging strategies.
2. **Directional Blindness:** Correlation ($r_{X,Y} = r_{Y,X}$) is symmetric. It cannot tell whether an interest rate hike caused real estate stocks to fall, or whether declining real estate caused an interest rate cut.
3. **Inability to Model Counterfactuals (Pearl's Ladder of Causation):** A correlation model cannot answer Judea Pearl's Level 2 query: *"What happens if the RBI cuts repo rate by 50 bps tomorrow while oil surges by 20%?"*

### PCRE Mathematical Formulation

#### 1. The Causal DAG Definition
The causal economy is represented as a Directed Acyclic Graph:
$$\mathcal{G} = (\mathcal{V}, \mathcal{E}, \mathcal{W}, \mathcal{P})$$
Where:
- $\mathcal{V} = \{V_1, V_2, \dots, V_{12}\}$ represents the 12 nodes (4 macro factors + 8 NSE sectors).
- $\mathcal{E} \subseteq \mathcal{V} \times \mathcal{V}$ represents the directed causal edges.
- $\mathcal{W}: \mathcal{E} \to [-1.0, 1.0]$ assigns the directional transmission weight $w_{ij}$.
- $\mathcal{P}: \mathcal{E} \to [0.0, 1.0]$ defines the empirical transmission firing probability $p_{ij}$.

#### 2. Ripple Propagation Equation
When a shock $\Delta V_i$ is injected into root node $V_i$, the downstream shock arriving at node $V_j$ along path $k$ is given by:
$$\Delta V_j^{(k)} = \Delta V_i \times \prod_{(u,v) \in \text{path}_k} w_{uv} \times \mathbb{I}(\text{Bernoulli}(p_{uv}) = 1)$$
Where $\mathbb{I}(\cdot)$ is the indicator function ensuring that an edge only transmits if its transmission condition fires in that specific simulation iteration.

#### 3. Monte Carlo Simulation & Confidence Bounds
Because financial shock transmission is stochastic, FinPilot executes $N = 1,000$ independent Monte Carlo passes. For each affected sector $V_j$, the engine computes:
- **Expected Mean Impact:**
  $$\mu_j = \frac{1}{N} \sum_{m=1}^{N} \Delta V_{j,m}$$
- **Sample Variance:**
  $$\sigma_j^2 = \frac{1}{N-1} \sum_{m=1}^{N} (\Delta V_{j,m} - \mu_j)^2$$
- **95% Confidence Interval:**
  $$CI_{95\%} = \left[ \mu_j - 1.96 \frac{\sigma_j}{\sqrt{N}}, \; \mu_j + 1.96 \frac{\sigma_j}{\sqrt{N}} \right]$$

### Empirical Validation & Experimental Results

#### Study 1: Historical Market Backtesting (3 Landmark Indian Shocks)
The engine was backtested against 3 real historical economic events on the National Stock Exchange (NSE):
1. **May 2022 Off-Cycle RBI Rate Hike (+40 bps):** Correctly predicted severe pullbacks in Realty (-4.8%) and NBFC (-3.2%) with banking resilience (+1.1%).
2. **March 2022 Russia-Ukraine War Crude Spike ($130/bbl):** Correctly predicted Oil & Gas surge (+8.4%) and margin compression in FMCG (-4.2%) and Auto (-5.1%).
3. **October 2023 US Dollar Surge (USD/INR crossing ₹83.3):** Correctly predicted IT sector export outperformance (+3.8%).
- **Result:** PCRE achieved a **62.5% directional accuracy** across all sectors, outperforming traditional zero-intelligence benchmarks.

#### Study 2: Human Trust & Decision-Usefulness Evaluation
A double-blind user study ($N=30$ finance professionals and retail investors) evaluated PCRE's probabilistic explanations vs. standard deterministic point claims.
- **Hypothesis:** Retail investors perceive probabilistic interval explanations as significantly more trustworthy than deterministic claims (*"Auto will drop 5%"*).
- **Statistical Test:** Wilcoxon Signed-Rank Test.
- **Results:**
  - Trust Score: **3.60 / 5.0** (PCRE) vs. **3.07 / 5.0** (Deterministic) — **$p = 0.038$ (Statistically significant at $p < 0.05$)**.
  - Decision Usefulness: **3.63 / 5.0** (PCRE) vs. **3.03 / 5.0** (Deterministic) — **$p = 0.024$**.

---

# 10. Core Application Modules & Engineering Implementation

### 10.1 Live Executive Dashboard & Net Worth Formulation
- Located at `app/dashboard/page.jsx`.
- **Mathematical Invariant:** Net Worth is formulated as:
  $$\text{Total Net Worth} = \sum_{k=1}^{M} \text{Current Value of Holding}_k + \text{Virtual Bank Cash Balance}$$
- Eliminates the common FinTech flaw where liquid cash is ignored in net worth calculations.
- Live telemetry cards display:
  - Total Net Worth (with ₹ and % all-time profit/loss).
  - Monthly Savings Rate (with color-coded benchmarking badge).
  - Active Goal Momentum (percentage of monthly commitments fulfilled).
  - Debt/Expense Ratio (outflow vs. inflow).

### 10.2 Single Source of Truth (SSOT) Financial Health Engine
- Located at `src/lib/finance/healthScore.js`.
- Prior to the Phase 15 refactoring, the project suffered from a dual-calculation bug (the `/api/health` API route computed one score, while the AI tool `get-financial-health` computed another).
- **Canonical Refactor:** Both systems now import the exact same function: `calculateHealthScore()`.

#### The 4-Pillar Composite Score Equation
$$\text{Health Score} = 0.25 \times S_{\text{Emergency}} + 0.25 \times S_{\text{Expense}} + 0.30 \times S_{\text{Savings}} + 0.20 \times S_{\text{Diversification}}$$

```mermaid
pie title Financial Health Score Pillar Weights
    "Emergency Fund (Liquid Assets)" : 25
    "Expense Outflow Ratio" : 25
    "Monthly Savings Rate" : 30
    "Portfolio Diversification" : 20
```

1. **Emergency Fund Pillar (25% Weight):**
   - Measures months of living expenses covered by strictly liquid assets (FD, PPF, Liquid Debt MF, Cash).
   - $\ge 6 \text{ months} = 100 \text{ pts}$; $3-6 \text{ months} = 50-100 \text{ pts}$; $< 3 \text{ months} = 0-50 \text{ pts}$.
2. **Expense Outflow Ratio Pillar (25% Weight):**
   - Measures total outflow divided by monthly income: $\text{Ratio} = \frac{\text{Monthly Expenses}}{\text{Monthly Income}} \times 100$.
   - $\le 35\% = 100 \text{ pts}$; $35-50\% = 60-100 \text{ pts}$; $50-75\% = 30-60 \text{ pts}$; $> 75\% = 0-30 \text{ pts}$.
3. **Savings Rate Pillar (30% Weight):**
   - Measures surplus wealth generation: $\text{Savings Rate} = \frac{\text{Income} - \text{Expenses}}{\text{Income}} \times 100$.
   - $\ge 30\% = 100 \text{ pts}$; $20-30\% = 70-100 \text{ pts}$; $10-20\% = 40-70 \text{ pts}$; $< 10\% = 0-40 \text{ pts}$.
4. **Portfolio Diversification Pillar (20% Weight):**
   - Counts distinct asset classes represented in the holdings collection.
   - $\ge 5 \text{ classes} = 100 \text{ pts}$; $3-4 \text{ classes} = 60-100 \text{ pts}$; $1-2 \text{ classes} = 20-60 \text{ pts}$.

### 10.3 Dynamic Goal Tracking Engine & SIP Batch Processor
- **Schema Extension:** Every goal contains an embedded `contributions` ledger array tracking: `{ id, amount, date, source, note }`.
- **Atomic Mutation:** Uses MongoDB `$inc: { current: amount }` and `$push: { contributions: { ... } }` to prevent race conditions during simultaneous deposits.
- **Milestone Detection:** When `current >= target`, the engine automatically transitions the goal's status to `COMPLETED` and emits a milestone celebration event.
- **Batch SIP Execution:** `POST /api/goals/sip-run` iterates over all active goals with `monthlyReq > 0`, executing monthly allocations in a single transactional run.
- **Conversational Write Tool:** Tool #21 (`contribute-to-goal`) allows the user to say in chat: *"Deposit ₹15,000 into my Emergency Fund"*, which the AI executes autonomously.

### 10.4 Dynamic Portfolio Management & 1-Click Rebalancer
- **Holdings Ledger:** Each holding contains a `transactions` array logging: `{ txId, type: 'BUY'|'SELL', amount, date, source, note }`.
- **Atomic Trade Execution:**
  - On **BUY:** Increments `invested` by amount, increments `current` by amount, debits cash balance.
  - On **SELL:** Decrements `invested` proportionally: $\Delta \text{Invested} = \text{Amount} \times \left(\frac{\text{Invested}}{\text{Current}}\right)$, decrements `current` by amount, credits cash balance.
- **Rebalance Plan Engine:** Given user-defined `targetPct` on each asset, `calculateRebalancePlan()` computes the mathematical drift:
  $$\text{Drift}_k = \left(\frac{\text{Current Value}_k}{\text{Total Portfolio Value}} \times 100\right) - \text{Target Pct}_k$$
- Generates exact buy/sell orders to restore target asset allocation with a single click.
- **Conversational Write Tool:** Tool #22 (`trade-portfolio-holding`) allows conversational trading: *"Sell ₹25,000 of Tata Motors and book profit"*.

### 10.5 Virtual Bank Balance & Cash Ledger System
- **The Heuristic Flaw Addressed:** In early prototypes, users could buy ₹50,000 of stocks or deposit ₹20,000 into goals without any cash deduction — creating money out of thin air.
- **The Cash Ledger:** The user profile schema includes `cashBalance: Number` (defaulting to ₹1,50,000).
- **Atomic Balance Check:**
  ```javascript
  // src/db/userRepository.js
  export async function adjustCashBalance(amount, source = 'system') {
    const col = await getCollection('users');
    const res = await col.findOneAndUpdate(
      { userId: 'master_user' },
      { $inc: { cashBalance: amount } },
      { returnDocument: 'after' }
    );
    return res.value?.cashBalance;
  }
  ```
- **Budget Collision Guardrail:** If a user attempts to execute a goal contribution or stock purchase that exceeds their current `cashBalance`, the UI and API trigger a `Budget Collision Warning Banner`, preventing negative balance overdrafts.

### 10.6 Reactive News Ingestion & Macro Alert Cron
- Located at `app/api/cron/process-news/route.js`.
- **Pipeline:**
  1. Ingests macro financial headlines (via news feeds or simulation triggers).
  2. Google Gemini extracts the affected macro variable and shock percentage (e.g., *"Crude Oil +15%"*).
  3. Invokes the PCRE Causal Engine to simulate downstream sector impacts.
  4. Cross-references the user's active portfolio holdings in MongoDB.
  5. If the user owns stocks in negatively impacted sectors, it generates an urgent high-severity alert in the `notifications` collection and illuminates the Topbar bell icon.

### 10.7 Generative Interactive Forms (InteractiveUI)
- Traditional chatbots ask questions as boring text bullets (*"Please enter: 1. Salary, 2. Age"*).
- FinPilot implements **Generative UI** (`components/workspace/InteractiveUI.jsx`):
  - When the agent realizes it is missing critical information, it calls the `request_interactive_input` tool.
  - The frontend dynamically renders an interactive form widget directly inside the chat stream (supporting text fields, number sliders, radio buttons, and multi-select tags).
  - The user completes the form, which submits the structured data back into the active LangGraph conversation thread.

### 10.8 Mobile-First Design & Viewport-Locked Conversational UI
- **100vh Viewport Lock:** On `/dashboard/workspace`, the window-level scroll is locked (`overflow: hidden`). The global footer is dynamically hidden.
- Chat messages scroll independently inside `.ws-messages`, and the input bar is docked permanently to `bottom: 0`, mirroring the ChatGPT mobile experience.
- **360px Viewport Optimization:** Form inputs, modal cards, command palette, and bottom tabs are tailored for compact smartphones (e.g., Samsung Galaxy A55), eliminating text truncation and horizontal scroll leaks.
- **Anti-"AI Slop" Vector Iconography:** Raw Unicode emojis (`✈️`, `🚗`, `🏠`) are banned. FinPilot uses the unified `GoalIcon` component with themed Google Material Symbols Outlined rendered inside tinted `rgba(..., 0.12)` containers.

---

# 11. Database Architecture & Schema Reference

FinPilot utilizes MongoDB running locally at `mongodb://localhost:27017/finpilot`. All data operations are partitioned into 7 dedicated collections:

```mermaid
erDiagram
    USERS ||--o{ GOALS : owns
    USERS ||--o{ HOLDINGS : owns
    USERS ||--o{ USER_MEMORY : persists
    USERS ||--o{ NOTIFICATIONS : receives
    USERS ||--o{ SESSIONS : conducts
    USERS ||--o{ MONTHLY_REPORTS : generates

    USERS {
        string userId PK
        string name
        number monthlyIncome
        number monthlyExpenses
        number cashBalance
        string riskTolerance
        string taxRegime
    }

    GOALS {
        string id PK
        string userId FK
        string name
        number target
        number current
        number monthlyReq
        string status
        array contributions
    }

    HOLDINGS {
        string id PK
        string userId FK
        string name
        string ticker
        string type
        string sector
        number invested
        number current
        number monthlySIP
        number targetPct
        array transactions
    }

    USER_MEMORY {
        string _id PK
        string userId FK
        string key
        string value
        string category
        number confidence
    }

    SESSIONS {
        string sessionId PK
        string userId FK
        string title
        array messages
        date updatedAt
    }
```

### Detailed Collection Schema Definitions

#### 1. `users` Collection
```json
{
  "_id": { "$oid": "66f4..." },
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
  "updatedAt": "2026-10-01T14:22:00Z"
}
```

#### 2. `goals` Collection
```json
{
  "_id": { "$oid": "66f5..." },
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
      "date": "2026-10-01T09:30:00Z",
      "source": "ai_copilot",
      "note": "Allocated via conversational copilot deposit"
    }
  ]
}
```

#### 3. `holdings` Collection (Portfolio)
```json
{
  "_id": { "$oid": "66f6..." },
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
      "date": "2026-10-01T00:00:00Z",
      "source": "SIP_RUN",
      "note": "Automated monthly SIP execution"
    }
  ]
}
```

#### 4. `user_memory` Collection
```json
{
  "_id": { "$oid": "66f7..." },
  "userId": "master_user",
  "key": "primary_financial_fear",
  "value": "Anxious about market volatility during election cycles; prefers capital preservation",
  "category": "psychology",
  "confidence": 0.92,
  "createdAt": "2026-09-28T16:45:00Z"
}
```

#### 5. `sessions` Collection
```json
{
  "_id": { "$oid": "66f8..." },
  "sessionId": "sess_882910",
  "userId": "master_user",
  "title": "Home Purchase vs FIRE Analysis",
  "messages": [
    { "role": "user", "content": "Can I buy a flat in 2030?", "timestamp": "2026-10-02T10:00:00Z" },
    { "role": "assistant", "content": "Let's analyze your cash flow...", "timestamp": "2026-10-02T10:00:05Z" }
  ],
  "createdAt": "2026-10-02T10:00:00Z",
  "updatedAt": "2026-10-02T10:05:00Z"
}
```

---

# 12. Codebase Anatomy & Directory Tour

A quick roadmap of the critical files for code inspection during the viva:

```text
c:\Users\Tuber\OneDrive\Documents\College Project\
├── app/
│   ├── api/
│   │   ├── chat/route.js              <-- LangGraph streaming endpoint & session persistence
│   │   ├── goals/route.js             <-- Goals CRUD endpoint
│   │   ├── goals/contribute/route.js  <-- Manual goal deposit endpoint (atomic ledger)
│   │   ├── goals/sip-run/route.js     <-- Batch SIP runner for active goals
│   │   ├── portfolio/route.js         <-- Holdings CRUD endpoint
│   │   ├── portfolio/trade/route.js   <-- BUY/SELL atomic trading endpoint
│   │   ├── portfolio/rebalance/route.js <-- Drift analysis & 1-click rebalance execution
│   │   ├── health/route.js            <-- Live composite health score API (SSOT)
│   │   ├── notifications/route.js     <-- In-app alert feeds
│   │   └── cron/process-news/route.js <-- Ingests news -> Gemini shock -> PCRE -> Alerts
│   ├── dashboard/
│   │   ├── page.jsx                   <-- Executive Home Overview & Net Worth formulation
│   │   ├── workspace/page.jsx         <-- 100vh Viewport-locked AI Copilot Chat
│   │   ├── goals/page.jsx             <-- Goals tracking, milestone UI & contribution history
│   │   ├── portfolio/page.jsx         <-- Holdings table, trade modal & rebalancing
│   │   ├── health/page.jsx            <-- 4-Pillar radial diagnostics & 6-month trajectory
│   │   ├── reports/page.jsx           <-- Monthly AI reports in markdown
│   │   └── settings/page.jsx          <-- Personal profile, cash balance & memory manager
│   └── globals.css                    <-- Pure Vanilla CSS design tokens & glassmorphism
├── components/
│   ├── common/GoalIcon.jsx            <-- Standardized Material vector glyph container
│   ├── dashboard/Topbar.jsx           <-- Notification bell dropdown & profile info
│   ├── dashboard/BottomNav.jsx        <-- 5-Tab mobile navigation bar
│   └── workspace/InteractiveUI.jsx    <-- Generative dynamic form component
├── src/
│   ├── db/                            <-- Persistence Repositories (MongoDB)
│   │   ├── userRepository.js          <-- User profile & virtual cash ledger helper
│   │   ├── goalRepository.js          <-- Atomic goal deposits & SIP run logic
│   │   ├── portfolioRepository.js     <-- Atomic trades, SIP runs & rebalancing formulas
│   │   ├── memoryRepository.js        <-- Long-term fact persistence & retrieval
│   │   └── notificationRepository.js  <-- In-app alert management
│   ├── engine/                        <-- The AI Brain
│   │   ├── langGraphOrchestrator.js   <-- LangGraph ReAct agent loop (Gemini 3.6 Flash)
│   │   ├── langchainToolBridge.js     <-- DynamicStructuredTool converter (Zod schemas)
│   │   ├── toolRegistry.js            <-- Central tool registry (MCP server pattern)
│   │   └── baseTool.js                <-- Standardized base contract for all tools
│   ├── lib/finance/
│   │   └── healthScore.js             <-- CANONICAL SSOT 4-Pillar Health Score Engine
│   ├── lib/pcre/                      <-- Causal Intelligence Core
│   │   ├── causalGraph.json           <-- 12-Node DAG specification with weights & probabilities
│   │   ├── ripplePropagation.js       <-- Directed graph traversal & shock propagation
│   │   ├── monteCarloSimulation.js    <-- 1,000-iteration Monte Carlo engine with 95% CI
│   │   └── runExperiments.js          <-- Automated backtesting & empirical evaluation runner
│   └── tools/                         <-- 22 Functional MCP Tools
│       ├── sipPlanner.tool.js         <-- SIP compounding calculator
│       ├── emiCalculator.tool.js      <-- Loan amortization calculator
│       ├── taxPlanner.tool.js         <-- Indian Income Tax regimes calculator
│       ├── causalRippleSimulator.tool.js <-- PCRE tool bridge for LangGraph
│       └── dbTools.js                 <-- 6 Live Database MCP tools (Read + Write)
```

---

# 13. Academic Validation & Research Publications

### 1. Conference Acceptance
- **Conference:** 2nd International Conference on Artificial Intelligence, Machine Learning and Computing (**ICAIMLC 2026**).
- **Status:** **Accepted for Oral Presentation & Publication**.
- **Paper ID:** **1716**.
- **Paper Title:** *"PCRE: Probabilistic Causal Ripple Explainer for Financial Shocks"*.
- **Authors:** Rushikesh Burankar, Prasad Ughade, Pranav Ashtankar, Ritanshu Singh, Prof. Ashish Talekar.
- **Affiliation:** Department of Computer Science & Engineering, G. H. Raisoni College of Engineering, Nagpur.

### 2. Subsequent Conference Submission
- **Conference:** International Conference on Machine Intelligence, Modeling, Digitalization and Ubiquity (**ICMMDU 2026**).
- **Host Institution:** Maharishi Markandeshwar (Deemed to be University), Mullana–Ambala, Haryana, India.
- **Dates:** 17–18 December 2026.
- **Status:** Under Peer Review.

---

# 14. Definitive Viva Voce Defense Question Bank

### Category A: High-Level Vision & Project Motivation

#### Q1: "Explain your project in 2 minutes for an examiner who has never seen it."
> **Model Answer:**  
> "Sir, FinPilot AI is an **Agentic Financial Decision Intelligence Platform** designed specifically for Indian retail investors. Today, 76% of Indian adults are financially illiterate, and 90% of retail traders lose money because existing financial tools are static calculators: they cannot understand complex personal constraints, they cannot reason about cause and effect, and they don't take action.  
> FinPilot solves this using three key innovations:
> First, an **Agentic ReAct Orchestrator** powered by Google Gemini and LangGraph that autonomously decides when to query live databases and execute mathematical calculations across 22 specialized tools.
> Second, **PCRE (Predictive Causal Reasoning Engine)**, our novel academic contribution: an explicit 12-node Causal DAG that models how macro shocks (like crude oil or repo rate hikes) ripple across NSE market sectors using 1,000 Monte Carlo runs with 95% confidence intervals.
> Third, a **Realistic Financial SSOT Architecture** that enforces a canonical 4-pillar health score, virtual bank cash ledger accounting, and live execution of SIPs and portfolio trades. It bridges the gap between passive financial chatbots and autonomous decision intelligence."

#### Q2: "Why not just use ChatGPT or Claude? Why did you build an entire system?"
> **Model Answer:**  
> "ChatGPT is a probabilistic language model designed for general text generation, which suffers from three critical failure modes in finance:
> 1. **Mathematical Hallucination:** LLMs cannot reliably perform compound interest, tax bracket, or amortization math; they guess the most likely next token. FinPilot delegates all math to deterministic, auditable code.
> 2. **Zero Grounded Context:** ChatGPT does not know my real-time salary, active goals, or portfolio holdings unless I copy-paste them in every prompt. FinPilot has a Dual-Tier Memory System and 6 live MongoDB database tools.
> 3. **Correlational vs. Causal Reasoning:** ChatGPT gives generic textual correlations. It cannot run a Monte Carlo simulation or quantify the 95% confidence bounds of a macro shock. FinPilot integrates PCRE to provide rigorous, probabilistic explanations."

#### Q3: "What is the commercial viability or target market of FinPilot?"
> **Model Answer:**  
> "Our primary target market is the **emerging Indian retail middle class** (salaried professionals earning ₹6L to ₹25L annually). In India, registered financial planners charge upwards of ₹50,000/year, making them inaccessible to this segment. Static apps like Zerodha or Groww provide execution without advice, while robo-advisors offer rigid, cookie-cutter baskets. FinPilot fills the missing tier: personalized, institutional-grade causal advisory at retail software scale."

---

### Category B: Agentic AI, LangGraph, and LLM Engineering

#### Q4: "What is the difference between a Chain, an Agent, and LangGraph?"
> **Model Answer:**  
> "- A **Chain** (like standard LangChain) is a hardcoded, deterministic sequence of steps: Step A $\to$ Step B $\to$ Step C. The path cannot change regardless of what the user asks.  
> - An **Agent** uses the LLM as a reasoning engine to dynamically decide which action to take and in what order, using a while-loop.  
> - **LangGraph** is a framework to build cyclic, stateful multi-agent workflows using graph data structures. It provides explicit state management, conditional branch routing, fault tolerance, and human-in-the-loop checkpoints, which standard linear chains cannot support."

#### Q5: "How does the ReAct loop work inside `langGraphOrchestrator.js`?"
> **Model Answer:**  
> "The ReAct loop operates as a cyclic graph between two primary nodes: the `agent` node and the `action` node.
> 1. When a user message arrives, the `agent` node sends the query along with the tool schemas to Gemini.
> 2. Gemini generates an internal **Thought** and, if information is needed, produces a `tool_call`.
> 3. A conditional edge inspects the output: if `tool_calls` are present, execution routes to the `action` node.
> 4. The `action` node invokes the requested tool via the Tool Registry, captures the **Observation**, appends it to the state messages, and routes back to the `agent` node.
> 5. Gemini reflects on the observation and either calls another tool or generates the final synthesized Decision Report."

#### Q6: "Why did you choose Google Gemini 3.6 Flash instead of OpenAI GPT-4o?"
> **Model Answer:**  
> "Three specific engineering reasons:
> 1. **Inference Latency:** Gemini Flash provides sub-second first-token latency, which is essential for multi-hop tool execution where the agent may perform 3 to 4 sequential tool calls before answering.
> 2. **Native Structured Tool Calling:** Gemini has native support for function calling that maps reliably to JSON/Zod schemas with near-zero syntax errors.
> 3. **Token Cost & Free Tier Viability:** Gemini Flash provides an exceptional performance-to-cost ratio, allowing extensive academic experimentation without exorbitant API bills."

#### Q7: "How do you prevent the AI from hallucinating financial advice?"
> **Model Answer:**  
> "We implement a **3-tier guardrail system**:
> 1. **Zero-Math Prompt Invariant:** The system prompt explicitly forbids the LLM from calculating numbers in text. It is instructed to delegate every calculation to a registered tool.
> 2. **Grounded Tool Schemas:** Tools return strictly structured JSON payloads. The LLM acts solely as a summarizer and contextual explainer of deterministic tool outputs.
> 3. **Strict Validation:** If a tool fails or arguments are invalid, the error is caught and returned to the LLM's scratchpad so it can self-correct or ask the user for clarification instead of guessing."

---

### Category C: Causal AI, PCRE, and Mathematics

#### Q8: "What is Judea Pearl's Ladder of Causation and where does FinPilot sit?"
> **Model Answer:**  
> "Judea Pearl defines three levels of cognitive capability:
> 1. **Association ($L_1$):** Seeing/Observing. Asking: *'What does symptom X tell me about symptom Y?'* (All traditional machine learning, correlation, and LLMs live here).
> 2. **Intervention ($L_2$):** Doing/Intervening. Asking: *'What will happen to Y if we take action do(X)?'*
> 3. **Counterfactuals ($L_3$):** Imagining/Reflecting. Asking: *'What would have happened to Y if X had not occurred?'*
> FinPilot's PCRE sits firmly at **Level 2 (Intervention)**. By applying the $do(X = \text{shock})$ operator to our 12-node DAG, we simulate how an exogenous economic shock propagates downstream, isolating true causal impact from passive background correlation."

#### Q9: "Why did you use an explicit Directed Acyclic Graph (DAG) instead of training an end-to-end Deep Neural Network?"
> **Model Answer:**  
> "In financial advisory, **explainability and safety are non-negotiable regulatory requirements**. Deep neural networks are black boxes: they cannot explain *why* an oil surge impacts auto manufacturing margins, and they frequently learn spurious non-causal correlations that fail during black-swan regimes.  
> An explicit DAG provides complete structural transparency: every edge represents a proven macroeconomic transmission channel with an empirical weight and firing probability that can be independently audited by economists and regulators."

#### Q10: "How were the weights ($w_{ij}$) and firing probabilities ($p_{ij}$) calibrated?"
> **Model Answer:**  
> "The edge weights and firing probabilities were calibrated using a hybrid approach combining **empirical historical elasticity** from 10 years of NSE sector index data (2014–2024) and **macroeconomic literature** (RBI monetary transmission reports).  
> For example, the Repo Rate $\to$ Realty edge has a weight of $-0.8$ and a firing probability of $0.95$ because real estate demand in India is heavily interest-rate sensitive (home loan EMIs directly dictate buyer affordability). Firing probabilities account for transmission friction—meaning central bank rate cuts do not always immediately pass through to commercial lending rates."

#### Q11: "Why run 1,000 Monte Carlo simulations? Why not just multiply the weights directly?"
> **Model Answer:**  
> "Direct multiplication yields a single deterministic point estimate (e.g., *'Realty will drop exactly 4.8%'*). But in real financial markets, transmission is stochastic: some transmission channels stall, supply chains absorb minor price shocks, and consumer sentiment fluctuates.  
> Running 1,000 Monte Carlo iterations evaluates multiple probabilistic transmission paths. This allows us to calculate not just the expected mean impact, but the **variance, standard error, and a 95% Confidence Interval**. In our human evaluation study, probabilistic interval explanations achieved statistically significant higher trust ($p = 0.038$) than rigid deterministic predictions."

---

### Category D: Full-Stack Architecture, MongoDB, and Next.js

#### Q12: "Why Next.js App Router instead of standard React Vite + Express?"
> **Model Answer:**  
> "Next.js App Router provides a unified, full-stack React Server Components (RSC) architecture.  
> 1. It consolidates our frontend UI and backend API routes in a single repository with zero CORS issues.
> 2. It supports streaming responses (`ReadableStream`), which is essential for real-time AI token streaming in `/api/chat`.
> 3. Server-side caching and dynamic route handlers provide production-grade performance without the overhead of maintaining a separate Express server."

#### Q13: "Why did you choose MongoDB over a relational database like PostgreSQL?"
> **Model Answer:**  
> "Financial advisory data structures are inherently hierarchical and heterogeneous:
> 1. Goals have dynamic contribution ledgers: `{ contributions: [...] }`.
> 2. Portfolio holdings have arbitrary transaction logs: `{ transactions: [...] }`.
> 3. Long-term user memories and LLM chat sessions have variable JSON schemas.
> MongoDB's document model allows us to store these nested sub-documents natively without complex multi-table JOINs, while atomic operators like `$inc` and `$push` enable race-condition-free updates."

#### Q14: "How do you handle race conditions when two trades or contributions happen simultaneously?"
> **Model Answer:**  
> "We avoid the vulnerable 'read-modify-write' pattern in application memory. Instead, we use MongoDB's **atomic update operators** (`$inc` and `$push`) directly on the database server.  
> For instance, when recording a goal contribution:
> ```javascript
> await goalsCollection.updateOne(
>   { id: goalId, userId: 'master_user' },
>   {
>     $inc: { current: amount },
>     $push: { contributions: { id, amount, date, source } }
>   }
> );
> ```
> Because MongoDB executes single-document operations atomically at the storage engine level, concurrent requests cannot overwrite or corrupt the ledger balance."

#### Q15: "Why did you transition the project to Single-User (`master_user`) mode?"
> **Model Answer:**  
> "This was a deliberate architectural decision documented in our Architecture Decision Records (ADRs). Our capstone focus was building **deep agentic decision intelligence, PCRE causal graphs, and financial accounting realism**.  
> Multi-tenant authentication, email verification, and session token refreshes are boilerplate web plumbing that added unnecessary surface area for bugs (such as 401 Unauthorized errors in automated tests) without adding any academic or financial intelligence value. Moving to `master_user` allowed 100% of our engineering effort to focus on the agentic engine and causal research."

---

### Category E: Financial Integrity, Auditing, and Realism

#### Q16: "What is an 'Empty Pen' bug and how did your system audit address it?"
> **Model Answer:**  
> "An 'Empty Pen' is our heuristic term for a cosmetic UI feature that looks functional on screen but is completely disconnected from the backend—like a handsome pen that has no ink.  
> During our dual-perspective system audit, we uncovered several empty pens:
> 1. The Portfolio API was dropping `monthlySIP` and `targetPct` during request destructuring.
> 2. The Monthly Report generator had a schema key mismatch causing `NaN` values.
> 3. Users could buy stocks and fund goals without cash deductions.  
> We resolved every one of these: we unified the health engine, created the virtual cash ledger, and built an automated audit skill (`empty-pen-auditor`) that raised our system readiness score from 6.8 to 8.1 (A- Rating)."

#### Q17: "Explain your Financial Health Score formula. Why are those specific weights chosen?"
> **Model Answer:**  
> "Our health score uses a canonical 4-pillar model:
> - **Savings Rate (30%):** The primary engine of wealth creation. Without positive monthly cash surplus, no investment strategy is sustainable.
> - **Emergency Fund (25%):** The defensive foundation. Measures liquid runway to ensure the investor never has to liquidate investments at a loss during crises.
> - **Expense Ratio (25%):** Measures financial discipline and living within one's means.
> - **Diversification (20%):** Mitigates idiosyncratic risk across uncorrelated asset classes.  
> These weights reflect standard financial planning principles: cash flow and defense must precede aggressive wealth accumulation."

#### Q18: "What prevents a user from buying ₹10 Crore worth of stock if their account only has ₹1 Lakh?"
> **Model Answer:**  
> "We implemented a **Virtual Bank Cash Ledger** in `userRepository.js` and wired it into `portfolioRepository.js`.  
> Before executing any BUY trade or goal contribution, the system verifies:
> $$\text{Required Amount} \le \text{Current Cash Balance}$$
> If the user attempts an overdraft, the trade is rejected, and both the UI and API return an explicit **Budget Collision Warning Banner**, enforcing realistic balance constraints."

---

### Category F: Critical Failure Modes, Limitations, and Future Roadmap

#### Q19: "What are the limitations of the current PCRE model?"
> **Model Answer:**  
> "We acknowledge three specific limitations in our research paper:
> 1. **Static Edge Weights:** Currently, edge weights and probabilities are calibrated offline rather than updating dynamically in real time via continuous online learning.
> 2. **Fixed 12-Node Topology:** The graph focuses on 8 major NSE sectors and 4 macro variables; it does not yet model micro-cap stocks or international geopolitical variables (like semiconductor supply chains).
> 3. **Unidirectional Feedback:** The DAG is acyclic, meaning it cannot model circular economic feedback loops (e.g., inflation causing wage hikes which in turn cause further inflation) without unrolling into a Dynamic Bayesian Network."

#### Q20: "How would you scale FinPilot to handle 100,000 concurrent users?"
> **Model Answer:**  
> "Scaling FinPilot to high concurrency would require:
> 1. **Stateless Agent Execution:** Decouple LangGraph instances from Next.js serverless functions by deploying them as dedicated worker microservices (e.g., Fastify / Python FastAPI) behind a Redis task queue (BullMQ).
> 2. **MongoDB Replica Sets & Sharding:** Shard the `sessions` and `holdings` collections by `userId` to distribute read/write throughput.
> 3. **Caching Layer:** Cache deterministic tool calculations (like tax slabs and historical market metrics) in Redis to eliminate redundant computation.
> 4. **LLM Connection Pooling:** Implement request batching and rate-limit smoothing across multiple Gemini API keys or enterprise endpoints."

---

# 15. Quick Formula & Whiteboard Cheat Sheet

If an examiner asks you to step up to the whiteboard and write down the formulas, use these:

### 1. Systematic Investment Plan (SIP) Future Value
$$FV = P \times \left[ \frac{(1 + i)^n - 1}{i} \right] \times (1 + i)$$
*Where:* $P = \text{Monthly Investment}$, $i = \frac{r}{12}$ (Monthly rate of return), $n = \text{Total months} (12 \times \text{years})$.

### 2. Loan Equated Monthly Installment (EMI)
$$EMI = \frac{P \times r \times (1 + r)^n}{(1 + r)^n - 1}$$
*Where:* $P = \text{Principal Loan Amount}$, $r = \frac{\text{Annual Rate}}{12 \times 100}$, $n = \text{Tenure in Months}$.

### 3. PCRE Stochastic Monte Carlo Impact
$$\Delta V_j = \frac{1}{N} \sum_{m=1}^{N} \left( \text{Shock} \times \prod_{(u,v) \in \text{path}} w_{uv} \times \mathbb{I}(\text{Bernoulli}(p_{uv}) = 1) \right)$$
$$CI_{95\%} = \mu \pm 1.96 \times \frac{\sigma}{\sqrt{N}}$$

### 4. Canonical Financial Health Score (SSOT)
$$\text{Health Score} = 0.25 \cdot S_{\text{Emergency}} + 0.25 \cdot S_{\text{Expense}} + 0.30 \cdot S_{\text{Savings}} + 0.20 \cdot S_{\text{Diversification}}$$

### 5. Portfolio Allocation Drift
$$\text{Drift}_k = \left( \frac{\text{Current Value}_k}{\sum \text{Current Value}} \times 100 \right) - \text{Target Percentage}_k$$

---
*End of Master Viva Handbook. FinPilot AI — GHRCE Nagpur Capstone 2026.*
