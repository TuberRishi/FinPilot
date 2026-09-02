# FinPilot AI — System Architecture

## High-Level Overview

```mermaid
graph TB
    subgraph USER["👤 User"]
        Browser["Browser"]
    end

    subgraph FRONTEND["🖥️ Frontend (Next.js App Router)"]
        Landing["Landing Page"]
        Login["Login Page"]
        Onboard["Onboarding Page"]
        
        subgraph DASH["Dashboard"]
            Home["Home Page"]
            Goals["Goals Page"]
            Portfolio["Portfolio Page"]
            Health["Health Page"]
            Reports["Reports Page"]
            Settings["Settings Page"]
            Workspace["AI Workspace"]
        end
        
        subgraph COMPONENTS["Shared Components"]
            Sidebar["Sidebar"]
            Topbar["Topbar"]
            CmdK["Cmd+K Palette"]
            DecReport["DecisionReport"]
            Timeline["WorkflowTimeline"]
            InteractiveUI["InteractiveUI"]
            DataForm["DataCollectionForm"]
        end
    end

    Browser --> Landing
    Browser --> Login
    Browser --> Onboard
    Browser --> DASH

    style USER fill:#1a1a2e,stroke:#e94560,color:#fff
    style FRONTEND fill:#0d1117,stroke:#58a6ff,color:#c9d1d9
    style DASH fill:#161b22,stroke:#8b949e,color:#c9d1d9
    style COMPONENTS fill:#161b22,stroke:#8b949e,color:#c9d1d9
```

---

## The AI Brain — Agentic Pipeline

This is the core architecture. When a user sends a message in the **AI Workspace**, this entire pipeline fires:

```mermaid
graph TD
    UserMsg["💬 User Message"] --> ChatAPI["API Route: /api/chat"]
    
    ChatAPI --> Orchestrator["🧠 LangGraph Orchestrator\n(langGraphOrchestrator.js)"]
    
    Orchestrator --> Gemini["Google Gemini 2.5 Flash\n(LLM / Supervisor Agent)"]
    
    Gemini -->|"Decides which tools to call"| ToolBridge["🔗 LangChain Tool Bridge\n(langchainToolBridge.js)"]
    
    ToolBridge -->|"Converts FinPilot → LangChain format"| Registry["📦 Tool Registry\n(toolRegistry.js)"]
    
    Registry -->|"Invokes selected tools"| ToolExec["⚙️ Tool Execution"]
    
    ToolExec -->|"Returns results"| Gemini
    
    Gemini -->|"Reviews results, may call more tools"| ToolBridge
    
    Gemini -->|"Done: generates final report"| Response["📊 Structured Response\n(title, text, toolsUsed, uiComponent)"]
    
    Response --> ChatAPI
    ChatAPI --> Workspace2["AI Workspace UI"]
    
    style UserMsg fill:#e94560,stroke:#e94560,color:#fff
    style Orchestrator fill:#1a1a2e,stroke:#e94560,color:#fff
    style Gemini fill:#4285f4,stroke:#4285f4,color:#fff
    style ToolBridge fill:#ff6b35,stroke:#ff6b35,color:#fff
    style Registry fill:#ffd166,stroke:#ffd166,color:#000
    style Response fill:#06d6a0,stroke:#06d6a0,color:#000
```

### How the ReAct Loop Works

```mermaid
sequenceDiagram
    participant U as User
    participant API as /api/chat
    participant LG as LangGraph Agent
    participant LLM as Gemini 2.5 Flash
    participant TB as Tool Bridge
    participant TR as Tool Registry
    participant T as Financial Tool

    U->>API: "How much SIP do I need for ₹1 crore in 15 years?"
    API->>LG: processAgenticMessage(query, history)
    LG->>LLM: System Prompt + User Message
    
    Note over LLM: Thinks: "I need the SIP Planner tool"
    LLM->>TB: tool_call: sip-planner {targetAmount: 10000000, years: 15}
    TB->>TR: invoke("sip-planner", {...})
    TR->>T: sipPlannerTool.execute({...})
    T-->>TR: {success: true, data: {monthlySIP: 26000, ...}}
    TR-->>TB: JSON result
    TB-->>LLM: Tool output
    
    Note over LLM: Reviews result, decides if done
    LLM-->>LG: Final markdown response with ₹ figures
    LG-->>API: {type: 'report', response: {...}}
    API-->>U: AI response rendered in Workspace
```

---

## All 16 Tools Connected to the AI

```mermaid
graph LR
    subgraph BRAIN["🧠 LangGraph ReAct Agent"]
        LLM["Gemini 2.5 Flash"]
    end

    subgraph PLANNING["📋 Planning & Goals"]
        T1["SIP Planner"]
        T2["EMI Calculator"]
        T3["Goal Planner"]
        T10["Retirement Planner"]
    end

    subgraph ANALYSIS["📊 Analysis & Health"]
        T4["Financial Health Engine"]
        T5["Portfolio Analyzer"]
        T7["Risk Analyzer"]
        T8["Budget Analyzer"]
        T9["Cash Flow Analyzer"]
    end

    subgraph ADVISORY["💡 Advisory & Intelligence"]
        T6["Tax Planner"]
        T11["Insurance Analyzer"]
        T12["Knowledge Engine"]
        T13["Market Intelligence"]
        T14["Scenario Simulator"]
    end

    subgraph EXTERNAL["🌐 External"]
        T15["Web Search\n(DuckDuckGo)"]
    end

    subgraph VIRTUAL["🎨 Generative UI"]
        T16["Request Interactive Input\n(renders forms in chat)"]
    end

    LLM <-->|"via Tool Bridge"| T1
    LLM <-->|"via Tool Bridge"| T2
    LLM <-->|"via Tool Bridge"| T3
    LLM <-->|"via Tool Bridge"| T4
    LLM <-->|"via Tool Bridge"| T5
    LLM <-->|"via Tool Bridge"| T6
    LLM <-->|"via Tool Bridge"| T7
    LLM <-->|"via Tool Bridge"| T8
    LLM <-->|"via Tool Bridge"| T9
    LLM <-->|"via Tool Bridge"| T10
    LLM <-->|"via Tool Bridge"| T11
    LLM <-->|"via Tool Bridge"| T12
    LLM <-->|"via Tool Bridge"| T13
    LLM <-->|"via Tool Bridge"| T14
    LLM <-->|"via Tool Bridge"| T15
    LLM <-->|"virtual tool"| T16

    style BRAIN fill:#1a1a2e,stroke:#e94560,color:#fff
    style PLANNING fill:#0d3b66,stroke:#58a6ff,color:#c9d1d9
    style ANALYSIS fill:#1b4332,stroke:#06d6a0,color:#c9d1d9
    style ADVISORY fill:#5a189a,stroke:#c77dff,color:#c9d1d9
    style EXTERNAL fill:#662200,stroke:#ff6b35,color:#c9d1d9
    style VIRTUAL fill:#4a1942,stroke:#e94560,color:#c9d1d9
```

---

## Tool Details Table

| # | Tool ID | File | Category | What It Does |
|---|---------|------|----------|-------------|
| 1 | `sip-planner` | [sipPlanner.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/sipPlanner.tool.js) | Planning | SIP returns, future value, monthly investment calc |
| 2 | `emi-calculator` | [emiCalculator.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/emiCalculator.tool.js) | Planning | Loan EMI, amortization, prepayment impact |
| 3 | `goal-planner` | [goalPlanner.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/goalPlanner.tool.js) | Planning | Financial goal feasibility analysis |
| 4 | `health-engine` | [healthEngine.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/healthEngine.tool.js) | Analysis | Financial wellness score (DTI, savings rate, etc.) |
| 5 | `portfolio-analyzer` | [portfolioAnalyzer.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/portfolioAnalyzer.tool.js) | Analysis | Asset allocation, diversification, risk metrics |
| 6 | `tax-planner` | [taxPlanner.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/taxPlanner.tool.js) | Advisory | Old vs new tax regime comparison, tax-saving strategies |
| 7 | `risk-analyzer` | [riskAnalyzer.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/riskAnalyzer.tool.js) | Analysis | Investment risk tolerance assessment |
| 8 | `budget-analyzer` | [budgetAnalyzer.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/budgetAnalyzer.tool.js) | Analysis | Income vs expenses optimization |
| 9 | `cash-flow-analyzer` | [cashFlowAnalyzer.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/cashFlowAnalyzer.tool.js) | Analysis | Future cash flow projections |
| 10 | `retirement-planner` | [retirementPlanner.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/retirementPlanner.tool.js) | Planning | Retirement corpus needs and projections |
| 11 | `insurance-analyzer` | [insuranceAnalyzer.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/insuranceAnalyzer.tool.js) | Advisory | Life & health insurance coverage adequacy |
| 12 | `knowledge-engine` | [knowledgeEngine.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/knowledgeEngine.tool.js) | Advisory | Conceptual finance Q&A (ELSS, PPF, etc.) |
| 13 | `market-intelligence` | [marketIntelligence.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/marketIntelligence.tool.js) | Advisory | Market insights, sector analysis, economic indicators |
| 14 | `scenario-simulator` | [scenarioSimulator.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/scenarioSimulator.tool.js) | Advisory | What-if scenario comparisons |
| 15 | `web-search` | [webSearch.tool.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/tools/webSearch.tool.js) | External | Live DuckDuckGo web search for real-time data |
| 16 | `request_interactive_input` | [langGraphOrchestrator.js](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/src/engine/langGraphOrchestrator.js#L113-L139) | Virtual | Renders interactive forms in the chat UI |

---

## Full-Stack Data Flow

```mermaid
graph TD
    subgraph CLIENT["🖥️ Browser (React)"]
        Pages["Dashboard Pages"]
        WSPage["AI Workspace Page"]
    end

    subgraph MIDDLEWARE["🔒 Middleware"]
        MW["middleware.js\n(JWT auth check)"]
    end

    subgraph API_LAYER["📡 API Routes (Next.js)"]
        AuthAPI["🔐 /api/auth/*\n(register, login, logout, me)"]
        ChatAPI["💬 /api/chat\n(AI conversation)"]
        GoalsAPI["🎯 /api/goals\n(CRUD)"]
        PortAPI["📈 /api/portfolio\n(CRUD)"]
        ProfileAPI["👤 /api/user/profile\n(GET/PUT)"]
        OnboardAPI["📋 /api/user/onboarding"]
        SessionsAPI["📂 /api/sessions"]
        ToolsAPI["🔧 /api/tools"]
        ReportsAPI["📊 /api/reports"]
    end

    subgraph AI_ENGINE["🧠 Agentic AI Engine"]
        Orch["LangGraph Orchestrator"]
        Bridge["LangChain Tool Bridge"]
        Reg["Tool Registry"]
        Tools["15 Financial Tools\n+ 1 Virtual Tool"]
    end

    subgraph DATA["💾 Data Layer"]
        UserRepo["userRepository"]
        GoalRepo["goalRepository"]
        PortRepo["portfolioRepository"]
        MongoDB["MongoDB\n(localhost:27017/finpilot)"]
    end

    subgraph EXTERNAL_SVC["🌐 External Services"]
        GeminiAPI["Google Gemini API"]
        DDG["DuckDuckGo Search"]
    end

    Pages -->|"HTTP"| MW
    WSPage -->|"HTTP"| MW
    MW -->|"authenticated"| API_LAYER

    AuthAPI --> UserRepo
    GoalsAPI --> GoalRepo
    PortAPI --> PortRepo
    ProfileAPI --> UserRepo
    OnboardAPI --> UserRepo

    ChatAPI --> Orch
    Orch --> GeminiAPI
    Orch --> Bridge
    Bridge --> Reg
    Reg --> Tools
    Tools -->|"web-search tool"| DDG

    UserRepo --> MongoDB
    GoalRepo --> MongoDB
    PortRepo --> MongoDB

    style CLIENT fill:#1a1a2e,stroke:#58a6ff,color:#c9d1d9
    style MIDDLEWARE fill:#2d1b69,stroke:#c77dff,color:#fff
    style API_LAYER fill:#0d3b66,stroke:#58a6ff,color:#c9d1d9
    style AI_ENGINE fill:#1a1a2e,stroke:#e94560,color:#fff
    style DATA fill:#1b4332,stroke:#06d6a0,color:#c9d1d9
    style EXTERNAL_SVC fill:#662200,stroke:#ff6b35,color:#c9d1d9
```

---

## Engine Layer — Internal Component Map

```mermaid
graph LR
    subgraph ENGINE["src/engine/"]
        BT["baseTool.js\n(createTool factory)"]
        TR["toolRegistry.js\n(Map-based store)"]
        TB["langchainToolBridge.js\n(FinPilot → Zod → DynamicStructuredTool)"]
        LGO["langGraphOrchestrator.js\n(ReAct agent + Gemini)"]
        LOG["logger.js\n(structured logging)"]
        DC["decisionComposer.js\n(report formatting)"]
    end

    subgraph LEGACY["Legacy (not in live path)"]
        QC["queryClassifier.js"]
        EP["executionPlanner.js"]
        ORC["orchestrator.js"]
        PO["persistentOrchestrator.js"]
    end

    BT -->|"tools extend"| TR
    TR -->|"discovered by"| TB
    TB -->|"provides tools to"| LGO
    LOG -->|"used by all"| LGO
    LOG -->|"used by all"| TR

    style ENGINE fill:#161b22,stroke:#58a6ff,color:#c9d1d9
    style LEGACY fill:#3d0000,stroke:#e94560,color:#c9d1d9
```

> [!NOTE]
> The legacy files (`queryClassifier.js`, `executionPlanner.js`, `orchestrator.js`, `persistentOrchestrator.js`) still exist from Phase 2 but are **NOT** used by the live chat API. The active pipeline is entirely **LangGraph-based**.

---

## Key Architectural Takeaways

1. **ReAct Pattern**: The AI uses a Reason-Act loop — Gemini decides what tool to call, observes the result, then decides if more tools are needed or if it should respond.
2. **Tool Bridge**: All 15 custom tools are built with `baseTool.js`, registered in `toolRegistry.js`, then auto-converted to LangChain `DynamicStructuredTool` instances via `langchainToolBridge.js` (schema conversion uses Zod).
3. **Generative UI**: The 16th tool (`request_interactive_input`) is a "virtual" tool — it doesn't compute anything, it returns a JSON schema that the frontend renders as an interactive form.
4. **Single LLM**: Everything runs through a single `gemini-2.5-flash` instance configured at temperature 0.3.
5. **MongoDB**: User data, goals, and portfolio holdings are persisted in a local MongoDB (`finpilot` database).
