# FinPilot AI — Project Status, System Architecture & Technical Roadmap

> **Comprehensive Technical Architecture Report & System Specification**  
> *Last Updated: September 2, 2026*

---

## 1. Executive Summary & Current Status

**FinPilot AI** is an **Agentic AI Financial Decision Intelligence Platform** developed specifically for Indian retail investors. Unlike traditional rule-based calculators or black-box stock market predictors, FinPilot pairs **Google Gemini (gemini-2.5-flash)** with a **LangGraph ReAct orchestrator**, a **Dual-Tier Memory System**, and an explicit **Probabilistic Causal Reasoning Engine (PCRE)** to calculate, explain, and personalize financial strategies.

### 📌 Milestone & Phase Progress

| Phase | Milestone | Status | Key Highlights |
| :--- | :--- | :---: | :--- |
| **Phase 1** | Foundation & Tool Registry | **Completed ✅** | 14 financial modules built on standardized `baseTool.js` |
| **Phase 2** | Agentic Orchestration Pipeline | **Completed ✅** | Intent classifier, DAG workflow planner, decision composer |
| **Phase 3** | Backend & Persistence | **Completed ✅** | MongoDB integration, user/session/report repositories |
| **Phase 4** | Presentation Layer & UI/UX | **Completed ✅** | Dark-mode glassmorphism design system in [globals.css](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/app/globals.css) |
| **Phase 5** | LLM Engine (LangGraph + Gemini) | **Completed ✅** | ReAct agent loop, LangChain tool bridge, DuckDuckGo web search |
| **Phase 6** | Auth & Route Protection | **Completed ✅** | JWT cookie authentication & [middleware.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/middleware.js) |
| **Phase 7** | Onboarding, Profile & Generative UI | **Completed ✅** | Interactive dynamic forms inline in chat ([InteractiveUI.jsx](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/components/workspace/InteractiveUI.jsx)) |
| **Phase 8** | Single-User & Dual-Tier Memory | **Completed ✅** | `master_user` architecture, ChatGPT-style memory repo ([memoryRepository.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/db/memoryRepository.js)) |
| **Phase 9** | Causal Intelligence (PCRE) | **In Progress ⏳** | Causal Ripple Simulator tool integrated; Paper drafting & backtest experiments pending |
| **Phase 10** | Dashboard Wiring & UI Polish | **Completed ✅** | Home stats, goals, and portfolio wired to live MongoDB data |
| **Phase 11** | Notifications & Monthly Reports | **Completed ✅** | Reactive macro-shock pipeline, Topbar bell alerts, AI monthly reports |

---

## 2. Complete System Architecture

All diagrams below are rendered using standard, validated Mermaid syntax designed with generous vertical spacing for maximum readability.

### 2.1 Full-Stack Layered Architecture

```mermaid
flowchart TD
    %% TIER 1: CLIENT PRESENTATION LAYER
    subgraph TIER1["🖥️ TIER 1: CLIENT PRESENTATION LAYER (Next.js 14 App Router)"]
        direction TB
        LND["🌐 Landing Page (/)"]
        ATH["🔐 Auth & Onboarding (/login, /onboarding)"]
        
        subgraph DASH["📊 Dashboard App (/dashboard)"]
            direction TB
            D_HOME["🏠 Home Overview (/dashboard)"]
            D_WS["💬 AI Copilot Workspace (/dashboard/workspace)"]
            D_GOAL["🎯 Goals Tracker (/dashboard/goals)"]
            D_PORT["📈 Portfolio Manager (/dashboard/portfolio)"]
            D_HLTH["❤️ Financial Health (/dashboard/health)"]
            D_RPT["📑 Monthly Reports (/dashboard/reports)"]
            D_SET["⚙️ Settings & Memory Manager (/dashboard/settings)"]
        end
        
        subgraph SHARED_UI["🎨 Shared UI & Interactive Components"]
            direction TB
            C_TOP["🔔 Topbar with Real-Time Notification Bell"]
            C_SIDE["📂 Sidebar Navigation"]
            C_CMDK["⌨️ Cmd+K Fuzzy Search Command Palette"]
            C_FORM["📝 Generative Interactive Form Renderer"]
        end
    end

    %% TIER 2: API & ROUTING LAYER
    subgraph TIER2["📡 TIER 2: BACKEND API & ORCHESTRATION GATEWAY (/app/api)"]
        direction TB
        API_AUTH["/api/auth/* — Session & Profile APIs"]
        API_CHAT["/api/chat — Agentic Chat Stream"]
        API_GOALS["/api/goals — Goal CRUD & Planning"]
        API_PORT["/api/portfolio — Holdings & Net Worth"]
        API_NOTIF["/api/notifications — In-App Alert System"]
        API_NEWS["/api/cron/process-news — Daily Macro Ingestion"]
        API_RPT["/api/cron/generate-report — AI Monthly Report"]
    end

    %% TIER 3: AGENTIC AI & REASONING CORE
    subgraph TIER3["🧠 TIER 3: AGENTIC AI & CAUSAL REASONING ENGINE"]
        direction TB
        ORCH["👑 LangGraph ReAct Orchestrator<br/>(langGraphOrchestrator.js)"]
        BRIDGE["🔗 LangChain DynamicStructuredTool Bridge<br/>(langchainToolBridge.js)"]
        REGISTRY["📦 Central Tool Registry (20 Tools)<br/>(toolRegistry.js)"]
        PCRE_CORE["🔬 PCRE Causal Intelligence Engine<br/>(12-Node Graph + Monte Carlo Simulation)"]
    end

    %% TIER 4: PERSISTENCE & DATA STORAGE
    subgraph TIER4["💾 TIER 4: PERSISTENT STORAGE (MongoDB localhost:27017/finpilot)"]
        direction TB
        DB_USERS[("👤 users — Profiles & Budgets")]
        DB_GOALS[("🎯 goals — Active Financial Targets")]
        DB_PORT[("💼 portfolio — Investment Holdings")]
        DB_MEM[("🧠 user_memory — Long-Term Extracted Facts")]
        DB_NOTIF[("🔔 notifications — Reactive Market Alerts")]
        DB_RPTS[("📑 monthly_reports — AI Synthesized Reports")]
    end

    %% TIER 5: EXTERNAL SERVICES
    subgraph TIER5["🌐 TIER 5: EXTERNAL INTEGRATIONS"]
        direction TB
        EXT_GEMINI["🤖 Google Gemini 2.5 Flash API"]
        EXT_DDG["🔍 DuckDuckGo Live Web Search API"]
    end

    %% INTER-TIER CONNECTIONS
    TIER1 -->|"HTTP Requests / UI Submissions"| TIER2
    
    API_CHAT -->|"Invoke ReAct Pipeline"| ORCH
    API_NEWS -->|"Macro Shock Analysis"| PCRE_CORE
    API_NEWS -->|"Extract Shock Node"| EXT_GEMINI
    API_RPT -->|"Synthesize Report"| EXT_GEMINI

    ORCH -->|"Reasoning & Synthesis"| EXT_GEMINI
    ORCH -->|"Discover & Call Tools"| BRIDGE
    BRIDGE -->|"Execute Registered Tools"| REGISTRY

    REGISTRY -->|"Simulate Shocks"| PCRE_CORE
    REGISTRY -->|"Live Web Lookup"| EXT_DDG
    REGISTRY -->|"Query Live User Context"| TIER4

    TIER2 -->|"CRUD Operations"| TIER4
```

---

### 2.2 ReAct Agentic Execution Pipeline & Decision Flow

```mermaid
flowchart TD
    START(["👤 User Enters Financial Query in AI Workspace"]) --> API_REQ["📡 POST /api/chat"]
    
    API_REQ --> INJECT_MEM["🧠 Step 1: Memory & Context Injection<br/>(Fetch long-term facts from user_memory collection)"]
    
    INJECT_MEM --> BUILD_PROMPT["📝 Step 2: Assemble System Prompt<br/>(Base FinPilot rules + Injected Personal Memory Context)"]
    
    BUILD_PROMPT --> GEMINI_THINK["🤖 Step 3: Gemini 2.5 Flash ReAct Loop<br/>(Analyze intent, identify missing parameters, select tools)"]
    
    GEMINI_THINK --> DECISION_BRANCH{"Need structured user info?"}
    
    %% Branch A: Generative Form Request
    DECISION_BRANCH -- "YES (Missing info)" --> CALL_GEN_UI["🎨 Invoke request_interactive_input Tool"]
    CALL_GEN_UI --> RENDER_FORM["📋 Frontend Renders Interactive Form in Chat<br/>(Number inputs, sliders, select dropdowns)"]
    RENDER_FORM --> USER_SUBMIT["👤 User Fills & Submits Form"]
    USER_SUBMIT --> INJECT_FORM_DATA["📥 Ingest Form Payload into Conversation Context"]
    INJECT_FORM_DATA --> GEMINI_THINK
    
    %% Branch B: Execute Financial Tools
    DECISION_BRANCH -- "NO (Ready to compute)" --> TOOL_SELECTION["⚙️ Step 4: Execute Tools via LangChain Bridge"]
    
    subgraph TOOL_EXECUTION["📦 Tool Invocation Pipeline"]
        direction TB
        EXEC_DB["🗄️ Database Tools<br/>(get-user-portfolio, get-user-goals, get-user-profile)"]
        EXEC_CALC["📐 Financial Calculation Tools<br/>(sip-planner, emi-calculator, tax-planner, etc.)"]
        EXEC_PCRE["🔬 Causal Ripple Simulator<br/>(1000 Monte Carlo Iterations on Causal Graph)"]
        EXEC_WEB["🔍 Web Search Tool<br/>(Live DuckDuckGo market rates)"]
    end
    
    TOOL_SELECTION --> TOOL_EXECUTION
    TOOL_EXECUTION --> RETURN_OBS["📊 Return Structured Tool Outputs to Gemini Context"]
    
    RETURN_OBS --> GEMINI_SYNTHESIS["🤖 Step 5: Gemini Reviews Observations & Synthesizes Report"]
    
    GEMINI_SYNTHESIS --> CHECK_COMPLETE{"Are more tools needed?"}
    CHECK_COMPLETE -- "YES" --> GEMINI_THINK
    CHECK_COMPLETE -- "NO" --> COMPOSE_REPORT["📑 Step 6: Compose Final Decision Report<br/>(Title, Executive Summary, Key Findings, Actionable Steps, Why Block)"]
    
    COMPOSE_REPORT --> BG_MEM_EXTRACT["🧠 Step 7: Background Fact Extraction<br/>(Update long-term memory in MongoDB if new facts revealed)"]
    
    COMPOSE_REPORT --> RENDER_UI(["🖥️ Display Rich Markdown Report with ₹ Currency & Tool Pills in UI"])
```

---

### 2.3 ReAct Sequence & Data Flow Diagram

```mermaid
sequenceDiagram
    autonumber
    actor User as User (Retail Investor)
    participant UI as AI Workspace UI
    participant Route as API Gateway (/api/chat)
    participant Engine as LangGraph Engine
    participant LLM as Gemini 2.5 Flash
    participant Bridge as Tool Bridge
    participant Tools as Tool Registry
    participant DB as MongoDB

    User->>UI: Asks: How will an RBI repo rate hike affect my portfolio and home loan EMI?
    UI->>Route: POST /api/chat (message, history)
    Route->>Engine: processAgenticMessage(message, history)
    
    Engine->>DB: Fetch user facts from memoryRepository.js
    DB-->>Engine: Returns user profile, loans, risk profile
    
    Engine->>LLM: System Prompt + Injected Long-Term Memory + User Query
    
    Note over LLM: Reason 1: Retrieve user active portfolio holdings
    LLM->>Bridge: tool_call: get-user-portfolio
    Bridge->>Tools: invoke get-user-portfolio
    Tools->>DB: Query portfolio collection
    DB-->>Tools: Returns Equity MFs, Stocks, FDs
    Tools-->>Bridge: Portfolio holdings data
    Bridge-->>LLM: Portfolio observation
    
    Note over LLM: Reason 2: Simulate macro shock for repo_rate increase
    LLM->>Bridge: tool_call: causal-ripple-simulator (shockNode: repo_rate, magnitude: 1.0)
    Bridge->>Tools: Run 1,000 Monte Carlo iterations on 12-node causal DAG
    Tools-->>Bridge: Sector probabilities: Banking (-1.8%), Realty (-3.2%), Auto (-2.4%)
    Bridge-->>LLM: Causal simulation observation
    
    Note over LLM: Reason 3: Calculate updated loan EMI
    LLM->>Bridge: tool_call: emi-calculator (principal: 45L, rate: 9.0%, tenure: 20yr)
    Bridge->>Tools: Calculate amortisation delta
    Tools-->>Bridge: New EMI: ₹40,489 (+₹1,450/month)
    Bridge-->>LLM: EMI calculation observation
    
    Note over LLM: Reason 4: Synthesize final Decision Report
    LLM-->>Engine: Complete Markdown Decision Report
    Engine-->>Route: Structured response payload
    Route-->>UI: Render markdown report with Rupee formatting and tool execution badges
    UI-->>User: Displays causal analysis and actionable steps
```

---

## 3. Detailed Feature Architecture & Mechanisms

### 3.1 AI Financial Workspace & Generative UI

```mermaid
flowchart TD
    subgraph WORKSPACE_FLOW["💬 AI Workspace & Generative UI Architecture"]
        direction TB
        MSG_IN["User Query / Request"] --> AGENT_PROCESS["LangGraph ReAct Agent"]
        
        AGENT_PROCESS --> PARSE_TOOL{"Tool Invoked?"}
        
        PARSE_TOOL -- "request_interactive_input" --> GEN_UI_PARSE["Extract JSON Form Schema<br/>(Fields, Types, Options, Defaults)"]
        GEN_UI_PARSE --> RENDER_COMPONENT["InteractiveUI.jsx Component"]
        
        RENDER_COMPONENT --> UI_FORM["Inline Interactive Card in Chat UI<br/>- Number Inputs (e.g. ₹ Amount)<br/>- Radio Buttons (e.g. Risk Level)<br/>- Dropdowns (e.g. Loan Type)"]
        
        UI_FORM --> FORM_SUBMIT["User Submits Form Data"]
        FORM_SUBMIT --> RESUME_AGENT["Agent Resumes Calculation with Verified Data"]
        
        PARSE_TOOL -- "Standard Financial Tool" --> CALC_EXEC["Execute Module Algorithm"]
        CALC_EXEC --> PROSE_RENDER["Render Styled GitHub Markdown<br/>(.prose styling, ₹ numbers, tables, callouts)"]
    end
```

- **Files**: [app/dashboard/workspace/page.jsx](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/app/dashboard/workspace/page.jsx), [src/engine/langGraphOrchestrator.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/engine/langGraphOrchestrator.js), [components/workspace/InteractiveUI.jsx](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/components/workspace/InteractiveUI.jsx)
- **Key Capabilities**:
  - Multi-turn conversational memory with autonomous tool calling.
  - Generative UI eliminates user typing friction for complex financial figures.
  - Form responses are automatically parsed and structured for deterministic tool consumption.

---

### 3.2 Dual-Tier Memory System (ChatGPT-Style Memory)

```mermaid
flowchart TD
    subgraph DUAL_TIER_MEMORY["🧠 Dual-Tier Memory Architecture"]
        direction TB
        
        subgraph SHORT_TERM["Tier 1: Short-Term Working Memory"]
            ST_STATE["React Conversation State<br/>(HumanMessage & AIMessage history)"]
            ST_STATE --> ST_WINDOW["Sliding Context Window<br/>(Passed directly into LLM on /api/chat calls)"]
        end
        
        subgraph LONG_TERM["Tier 2: Long-Term Persistent Memory"]
            CONV_STREAM["User Chat Stream"] --> FACT_EXTRACTOR["🤖 Background Fact Extractor<br/>(Identifies Income, Dependents, Risk, Life Goals)"]
            FACT_EXTRACTOR --> DB_WRITE["Save JSON Key-Value Facts into MongoDB<br/>(user_memory collection)"]
            
            DB_WRITE --> MEM_SECTIONS["Structured Sections:<br/>- Overview (Salary, Age, Dependents)<br/>- Goals (House by 2028, Retirement at 55)<br/>- Portfolio Preferences (Risk tolerance, Favored assets)"]
        end
        
        MEM_SECTIONS --> PROMPT_BUILDER["getMemoryPromptBlock() Engine"]
        PROMPT_BUILDER --> INJECT["Dynamic System Prompt Injection<br/>(Injected on EVERY AI invocation)"]
        
        INJECT --> LLM_INSTANCE["Google Gemini 2.5 Flash"]
    end
```

- **Files**: [src/db/memoryRepository.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/db/memoryRepository.js), [src/engine/memoryEngine.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/engine/memoryEngine.js), [app/dashboard/settings/page.jsx](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/app/dashboard/settings/page.jsx)
- **Key Capabilities**:
  - The AI "remembers" the user across sessions without requiring repetitive inputs.
  - Complete user transparency: users can inspect, edit, or delete individual memories from the Settings dashboard.

---

### 3.3 Reactive Macro-Shock Notification Pipeline (News + PCRE)

```mermaid
flowchart TD
    subgraph NEWS_PIPELINE["🔔 Macro-Shock Ingestion & Notification Engine"]
        direction TB
        
        HEADLINE_SRC["📰 Financial Market News Feed / Web Ingestion<br/>(e.g. RBI hikes repo rate by 25 bps to fight inflation)"]
        
        HEADLINE_SRC --> EXTRACT_SHOCK["🤖 Gemini Shock Extraction Node<br/>- shockNode: repo_rate<br/>- direction: increase<br/>- magnitude: 1.0 (0.5 to 2.0 scale)"]
        
        EXTRACT_SHOCK --> PCRE_SIM["🔬 PCRE Monte Carlo Simulator (runMonteCarloRipple)<br/>- Graph: 12 Nodes, 17 Causal Edges<br/>- Iterations: 1,000 runs<br/>- Max Hops: 3 | Decay Factor: 0.7"]
        
        PCRE_SIM --> SECTOR_STATS["📊 Compute Per-Sector Statistics<br/>- probabilityAffected (%)<br/>- meanImpact (%)<br/>- 90% Confidence Interval [p5, p95]"]
        
        SECTOR_STATS --> FILTER_IMPACT{"Probability > 30%?"}
        
        FILTER_IMPACT -- "YES" --> CROSS_REF["💼 Cross-Reference with User Holdings in MongoDB<br/>(Check if user owns Equity MF, Stocks, FDs in affected sectors)"]
        FILTER_IMPACT -- "NO" --> DISCARD["Skip Notification (Below threshold)"]
        
        CROSS_REF --> RELEVANCE{"Affects User's Portfolio?"}
        
        RELEVANCE -- "YES" --> CREATE_ALERT["🔔 Save Notification in MongoDB (notifications collection)<br/>- Severity: HIGH / MEDIUM / LOW<br/>- Impact Details: Affected sectors & direction indicators"]
        RELEVANCE -- "NO" --> DISCARD
        
        CREATE_ALERT --> UI_BELL["📲 Topbar Bell UI<br/>- Dynamic unread count badge<br/>- Severity color dots<br/>- Interactive dropdown with sector breakdown"]
    end
```

- **Files**: [app/api/cron/process-news/route.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/app/api/cron/process-news/route.js), [src/db/notificationRepository.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/db/notificationRepository.js), [components/dashboard/Topbar.jsx](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/components/dashboard/Topbar.jsx)

---

### 3.4 Automated Monthly Financial Report Generator

```mermaid
flowchart TD
    subgraph REPORT_PIPELINE["📑 Automated Monthly Financial Report Pipeline"]
        direction TB
        
        TRIGGER["⏰ Cron Trigger: Last Day of Month (/api/cron/generate-report)"]
        
        TRIGGER --> FETCH_DATA["📥 Aggregate 30-Day Financial Data"]
        
        subgraph DATA_SOURCES["Data Aggregation"]
            direction TB
            D1["💼 Holdings & Portfolio Net Worth<br/>(portfolioRepository.js)"]
            D2["🎯 Financial Goals Progress & Deadlines<br/>(goalRepository.js)"]
            D3["🔔 30-Day Macro-Shock Notifications Log<br/>(notificationRepository.js)"]
        end
        
        FETCH_DATA --> DATA_SOURCES
        
        DATA_SOURCES --> PROMPT_ENGINE["🤖 Formulate Comprehensive Prompt for Gemini 2.5 Flash"]
        
        PROMPT_ENGINE --> GENERATE_MD["📝 Gemini Writes Detailed Markdown Report<br/>1. Executive Summary<br/>2. Portfolio Performance Analysis<br/>3. Goal Progress & Milestone Tracking<br/>4. Macro Events & Causal Portfolio Impact<br/>5. Recommendations & Action Items for Next Month<br/>6. Emerging Risk Assessment"]
        
        GENERATE_MD --> SAVE_DB["💾 Persist Report Document in MongoDB (monthly_reports collection)"]
        
        SAVE_DB --> UI_REPORTS["📑 Reports Dashboard Page (/dashboard/reports)<br/>- Master-detail sidebar with historical archives<br/>- Full GitHub-styled markdown rendering via .prose<br/>- Portfolio return snapshot badges"]
    end
```

- **Files**: [app/api/cron/generate-report/route.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/app/api/cron/generate-report/route.js), [src/db/monthlyReportRepository.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/db/monthlyReportRepository.js), [app/dashboard/reports/page.jsx](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/app/dashboard/reports/page.jsx)

---

## 4. Complete Tool Registry (20 Total Tools)

```mermaid
flowchart TD
    subgraph TOOL_REGISTRY["📦 FinPilot 20-Tool Taxonomy"]
        direction TB
        
        subgraph CAT_PLAN["📋 Planning & Goal Tools (4)"]
            direction TB
            T1["sip-planner — SIP Future Values & Required Savings"]
            T2["emi-calculator — Loan EMIs & Amortization"]
            T3["goal-planner — Goal Feasibility & Timelines"]
            T10["retirement-planner — Longevity & Corpus Projections"]
        end
        
        subgraph CAT_ANALYZE["📊 Health & Analysis Tools (5)"]
            direction TB
            T4["health-engine — 0-100 Composite Wellness Score"]
            T5["portfolio-analyzer — Asset Allocation & Risk Spread"]
            T7["risk-analyzer — Psychometric Risk Profiling"]
            T8["budget-analyzer — 50/30/20 Budget Optimization"]
            T9["cash-flow-analyzer — 12-Month Future Cash Projections"]
        end
        
        subgraph CAT_ADVISE["💡 Advisory & Intelligence Tools (5)"]
            direction TB
            T6["tax-planner — Old vs New Regime & 80C/80D Optimization"]
            T11["insurance-analyzer — HLV Term & Health Cover Adequacy"]
            T12["knowledge-engine — Conceptual Indian Finance Q&A"]
            T13["market-intelligence — Macro Indices & Sector Insights"]
            T14["scenario-simulator — What-If Decision Comparison"]
        end
        
        subgraph CAT_CAUSAL["🔬 Causal Intelligence (1)"]
            direction TB
            T16["causal-ripple-simulator — PCRE Monte Carlo Shock Propagation"]
        end
        
        subgraph CAT_EXT_VIRT["🌐 External & Virtual Tools (2)"]
            direction TB
            T15["web-search — DuckDuckGo Live Market Information"]
            T16V["request_interactive_input — Generative UI Form Renderer"]
        end
        
        subgraph CAT_DB["🗄️ Live Database Tools (4)"]
            direction TB
            T17["get-user-profile — Real-Time Salary & Expenses"]
            T18["get-user-goals — Real-Time Active Target Tracking"]
            T19["get-user-portfolio — Real-Time Investment Holdings"]
            T20["get-financial-health — Real-Time Wellness Score"]
        end
    end
```

### Complete Tool Registry Specifications

| # | Tool ID | Category | Primary Function | Source File |
|---|---------|----------|------------------|-------------|
| **1** | `sip-planner` | Calculation | Compound interest SIP returns, goal-based required monthly SIP | [sipPlanner.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/sipPlanner.tool.js) |
| **2** | `emi-calculator` | Calculation | Loan EMI computation, total interest, amortization schedule & prepayment impact | [emiCalculator.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/emiCalculator.tool.js) |
| **3** | `goal-planner` | Calculation | Feasibility timeline and required growth rate for specific life goals | [goalPlanner.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/goalPlanner.tool.js) |
| **4** | `health-engine` | Analysis | 0–100 Financial Wellness score based on savings, DTI, and emergency runway | [healthEngine.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/healthEngine.tool.js) |
| **5** | `portfolio-analyzer` | Analysis | Asset allocation breakdown, equity/debt ratio, risk metrics | [portfolioAnalyzer.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/portfolioAnalyzer.tool.js) |
| **6** | `tax-planner` | Calculation | Indian Income Tax comparison (Old vs. New Regime) with 80C/80D optimizations | [taxPlanner.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/taxPlanner.tool.js) |
| **7** | `risk-analyzer` | Analysis | Psychometric risk appetite assessment and target asset allocation | [riskAnalyzer.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/riskAnalyzer.tool.js) |
| **8** | `budget-analyzer` | Analysis | 50/30/20 budget breakdown and expense reduction opportunities | [budgetAnalyzer.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/budgetAnalyzer.tool.js) |
| **9** | `cash-flow-analyzer` | Analysis | 12-month future cash flow projections accounting for salary hikes & inflation | [cashFlowAnalyzer.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/cashFlowAnalyzer.tool.js) |
| **10** | `retirement-planner` | Calculation | Retirement corpus calculation adjusted for longevity and post-retirement inflation | [retirementPlanner.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/retirementPlanner.tool.js) |
| **11** | `insurance-analyzer` | Analysis | Human Life Value (HLV) term insurance & family health cover recommendations | [insuranceAnalyzer.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/insuranceAnalyzer.tool.js) |
| **12** | `knowledge-engine` | Knowledge | Conceptual personal finance Q&A (ELSS, Sovereign Gold Bonds, Sovereign Debt) | [knowledgeEngine.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/knowledgeEngine.tool.js) |
| **13** | `market-intelligence` | Knowledge | Macroeconomic indicators, RBI policies, Nifty sectoral indices | [marketIntelligence.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/marketIntelligence.tool.js) |
| **14** | `scenario-simulator` | Calculation | What-if simulation comparing competing financial decisions | [scenarioSimulator.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/scenarioSimulator.tool.js) |
| **15** | `web-search` | Knowledge | Live DuckDuckGo search for current market rates, real-time news, and stock prices | [webSearch.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/webSearch.tool.js) |
| **16** | `causal-ripple-simulator` | **Causal Analysis** | **PCRE Monte Carlo multi-hop shock propagation across 12 macro/sector nodes** | [causalRippleSimulator.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/causalRippleSimulator.tool.js) |
| **17** | `get-user-profile` | Live Database | Reads real-time user salary, expenses, and risk profile from MongoDB | [dbTools.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/dbTools.js) |
| **18** | `get-user-goals` | Live Database | Reads real-time active financial goals and progress from MongoDB | [dbTools.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/dbTools.js) |
| **19** | `get-user-portfolio` | Live Database | Reads real-time investment holdings and net worth from MongoDB | [dbTools.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/dbTools.js) |
| **20** | `get-financial-health` | Live Database | Reads real-time health score metrics from MongoDB | [dbTools.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/dbTools.js) |

---

## 5. What Is Currently In Progress

### 🔬 Phase 9: Causal Intelligence Research (PCRE)

```mermaid
flowchart TD
    subgraph PCRE_GRAPH["🔬 PCRE 12-Node Causal Graph & Ripple Mechanics"]
        direction TB
        
        subgraph MACRO_FACTORS["Macro Shock Factors (4 Nodes)"]
            direction TB
            N_REPO["🏛️ repo_rate (RBI Repo Rate)"]
            N_OIL["🛢️ crude_oil (Crude Oil Prices)"]
            N_USD["💵 usd_inr (Exchange Rate)"]
            N_FII["🌊 fii_flows (FII Equity Inflows)"]
        end
        
        subgraph SECTORS["NSE/BSE Sector Nodes (8 Nodes)"]
            direction TB
            S_BANK["🏦 Banking Sector"]
            S_NBFC["💳 NBFC Sector"]
            S_AUTO["🚗 Auto Sector"]
            S_REALTY["🏢 Realty Sector"]
            S_IT["💻 IT Sector"]
            S_FMCG["🛒 FMCG Sector"]
            S_ENERGY["⚡ Energy Sector"]
            S_METALS["🏗️ Metals Sector"]
        end
        
        N_REPO -->|"weight: -0.6, prob: 0.9"| S_BANK
        N_REPO -->|"weight: -0.7, prob: 0.85"| S_REALTY
        N_REPO -->|"weight: -0.5, prob: 0.8"| S_AUTO
        
        N_OIL -->|"weight: -0.6, prob: 0.85"| S_AUTO
        N_OIL -->|"weight: -0.5, prob: 0.8"| S_FMCG
        N_OIL -->|"weight: +0.7, prob: 0.9"| S_ENERGY
        
        N_USD -->|"weight: +0.6, prob: 0.85"| S_IT
        N_USD -->|"weight: -0.5, prob: 0.8"| S_OIL
        
        N_FII -->|"weight: +0.8, prob: 0.9"| S_BANK
        N_FII -->|"weight: +0.6, prob: 0.85"| S_IT
        
        S_BANK -->|"weight: +0.5, prob: 0.75"| S_NBFC
        S_BANK -->|"weight: +0.4, prob: 0.7"| S_REALTY
    end
```

### Current Status of Phase 9:
1. **Tool Integration Complete**: `causalRippleSimulator.tool.js` is fully registered and bridged to LangGraph.
2. **Current Active Experimental Work**:
   - **Study 1 (Empirical Backtesting)**: Executing `src/lib/pcre/runExperiments.js` against 3 historical Indian market shock events:
     - *2022 RBI Rate Hikes* (+250 bps cumulative)
     - *2022 Crude Oil Spike* ($120/barrel geopolitical shock)
     - *2023 FII Outflow Cycle*
   - **Study 2 (Human Evaluation)**: Testing probabilistic Monte Carlo explanations vs. deterministic single-path explanations for user trust and clarity.
   - **Paper Drafting**: Drafting the academic paper according to the locked specification in [PCRE_Research_Spec.md](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/PCRE_Research_Spec.md).

---

## 6. What We Are Going to Do Next (In Full Detail)

```mermaid
flowchart TD
    subgraph NEXT_STEPS["🚀 FinPilot Execution Roadmap"]
        direction TB
        
        STEP1["🔬 STEP 1: Execute PCRE Empirical Experiments<br/>- Run node src/lib/pcre/runExperiments.js<br/>- Measure Directional Accuracy & Confidence Interval Coverage<br/>- Export backtest results to quantitative comparison tables"]
        
        STEP2["📝 STEP 2: Draft PCRE Academic Research Paper<br/>- Write Title, Abstract, and Introduction<br/>- Document Related Work (Differentiating vs FinRipple on 4 axes)<br/>- Detail Methodology (Graph G=(V,E), Monte Carlo Equation, Gemini Prompt)<br/>- Insert Study 1 Backtest and Study 2 User Evaluation Results"]
        
        STEP3["🎨 STEP 3: Frontend Causal Ripple Visualizer<br/>- Add interactive SVG/Canvas graph viewer in /dashboard<br/>- Visually animate shock waves across the 12 nodes when triggered<br/>- Enable retail users to visually inspect cause-and-effect paths"]
        
        STEP4["🧪 STEP 4: Comprehensive QA & End-to-End Verification<br/>- Run full automated test suites (Phase 2 & Phase 3 scripts)<br/>- Verify live database CRUD for Goals, Portfolio, Memory, and Notifications<br/>- Execute npm run build to verify zero compilation regressions across all 31 routes"]
        
        STEP5["🚢 STEP 5: Deployment & Release Preparation<br/>- Package environment variables & documentation<br/>- Prepare demo presentation deck for college project review"]
        
        STEP1 --> STEP2
        STEP2 --> STEP3
        STEP3 --> STEP4
        STEP4 --> STEP5
    end
```

### Roadmap Action Items:

1. **Step 1: Execute PCRE Experimental Scripts**:
   - Run `node src/lib/pcre/runExperiments.js`.
   - Validate that the Monte Carlo output generates the required metrics for Study 1 & Study 2.

2. **Step 2: Draft Academic Paper (PCRE v1.0)**:
   - Target: Student Conference / Workshop Track / arXiv preprint.
   - Follow the 5-day writing plan in [PCRE_Research_Spec.md](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/PCRE_Research_Spec.md).
   - Ensure the 4 locked differentiation axes against *FinRipple (Xu et al., ACL Findings 2025)* are explicitly articulated:
     1. *Explanation for Lay Users vs. Price Prediction for Trading Desks*
     2. *Explicit Auditable Graph vs. Black-Box RL Weights*
     3. *Explicit Monte Carlo Probability Distributions vs. Point Predictions*
     4. *NSE/BSE Indian Macro Context vs. Generic Global Scope*

3. **Step 3: Build Interactive Causal Visualizer**:
   - Provide an intuitive graphical diagram in the UI where users can tap a macro shock node (e.g. "Crude Oil +15%") and watch the downstream ripple propagation light up affected sectors in real time.

4. **Step 4: Continuous Build Audit**:
   - Execute `npm run build` regularly to guarantee zero syntax or bundling errors.
   - Maintain automated updates in `.agents/current_state.md` and `.agents/master_plan.md`.
