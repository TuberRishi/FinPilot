# FinPilot AI — Agentic Financial Decision Intelligence Platform

> **An Agentic AI Financial Copilot tailored for Indian retail investors.**  
> Powered by Next.js 14, LangGraph, Google Gemini 2.5 Flash, MongoDB, and the Predictive Causal Reasoning Engine (PCRE).

---

## 🌟 Overview

**FinPilot AI** bridges the gap between static rule-based financial calculators and opaque predictive models. By combining **autonomous multi-agent reasoning** with a **deterministic financial tool registry** and a **probabilistic causal graph**, FinPilot empowers retail investors to make informed, highly personalized wealth decisions.

FinPilot does not just present numbers—it understands the **cause-and-effect relationships** behind financial choices (e.g., *"How does prepaying my home loan affect my retirement timeline and monthly liquidity?"* or *"How will an RBI repo rate hike impact my equity mutual funds?"*).

---

## ✨ Key Features

- 🧠 **LangGraph ReAct Agentic Pipeline**: Employs Google Gemini 2.5 Flash within an autonomous Reason + Act loop to break down complex queries, execute calculation tools, and synthesize structured Decision Reports with *"Why?"* reasoning sections.
- 🎨 **Generative UI Forms**: When the AI needs specific parameters (e.g. loan tenure, target retirement age, risk appetite), it dynamically renders inline interactive forms directly within the chat UI via the `request_interactive_input` virtual tool.
- 💾 **Dual-Tier Memory Architecture**: Short-term conversational context combined with ChatGPT-style persistent long-term memory in MongoDB (`user_memory`). Key facts (salary, dependents, life goals) are extracted in the background and dynamically injected into the AI's system prompt.
- 🔬 **Probabilistic Causal Reasoning Engine (PCRE)**: A neuro-symbolic causal intelligence layer modeling 12 Indian macroeconomic and sectoral nodes. Uses 1,000-iteration Monte Carlo simulations to quantify multi-hop shock propagation and communicate honest uncertainty ranges ([p5, p95]).
- 🔔 **Reactive Macro-Shock News Pipeline**: Daily financial headlines are parsed by Gemini to extract causal shocks, simulated through PCRE, cross-referenced against the user's live holdings in MongoDB, and dispatched as severity-tagged alerts in the Topbar bell.
- 📑 **AI-Synthesized Monthly Reports**: End-of-month pipeline aggregates 30 days of portfolio performance, goal tracking, and macro alerts into an executive financial report rendered with custom Markdown styling (`/dashboard/reports`).
- 🎯 **Financial Goals & Portfolio Managers**: Full CRUD tracking of life targets (House, Education, Emergency Fund) and multi-asset holdings (Equity MFs, Stocks, SGBs, FDs, PPF, NPS) with Recharts allocation charts.
- ❤️ **5-Pillar Financial Health Engine**: Computes a 0–100 composite wellness score across Savings Rate, Debt-to-Income (DTI), Emergency Runway, Diversification, and Goal Coverage.
- ⌨️ **Command Palette (Cmd+K / Ctrl+K)**: Instant fuzzy search and keyboard navigation across all dashboard routes and financial tools.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 14 (App Router), React 18, Vanilla CSS (Glassmorphism), Recharts, Framer Motion, Lucide React |
| **Backend** | Next.js API Routes (`/app/api/*`), Node.js |
| **Database** | MongoDB (`mongodb://localhost:27017/finpilot`) with dedicated repository layer |
| **Agentic AI** | LangGraph, LangChain, Google Gemini 2.5 Flash (`@langchain/google-genai`), LangSmith Tracing |
| **Causal Engine** | PCRE (12-node causal DAG, 1,000-run Monte Carlo simulation, ripple propagation) |
| **Typography** | Inter (body text), Outfit (headings) via Google Fonts |

---

## 📦 Tool Registry (20 Tools Total)

All tools are built using standardized input schemas (`baseTool.js`), registered in the central `toolRegistry`, and bridged into LangChain `DynamicStructuredTool` instances:

| # | Tool ID | Category | Description |
|---|---------|----------|-------------|
| **1** | `sip-planner` | Calculation | Monthly SIP calculations & goal target requirements |
| **2** | `emi-calculator` | Calculation | Loan EMI, amortisation schedule, prepayment savings |
| **3** | `goal-planner` | Calculation | Feasibility timeline and required savings for targets |
| **4** | `health-engine` | Analysis | 0–100 composite wellness score across 5 financial pillars |
| **5** | `portfolio-analyzer` | Analysis | Asset allocation breakdown, equity/debt ratio, diversification |
| **6** | `tax-planner` | Calculation | Old vs New Indian Tax Regime comparison & deductions |
| **7** | `risk-analyzer` | Analysis | Psychometric risk tolerance profiling & asset targets |
| **8** | `budget-analyzer` | Analysis | 50/30/20 budget breakdown & expense optimization |
| **9** | `cash-flow-analyzer` | Analysis | 12-month future cash flow projections with inflation |
| **10** | `retirement-planner` | Calculation | Retirement corpus calculation & post-retirement inflation |
| **11** | `insurance-analyzer` | Analysis | HLV term life and family health cover adequacy |
| **12** | `knowledge-engine` | Knowledge | Conceptual Indian personal finance Q&A (ELSS, PPF, SGB) |
| **13** | `market-intelligence` | Knowledge | Macroeconomic indicators, RBI repo rates, Nifty sectors |
| **14** | `scenario-simulator` | Calculation | What-if scenario comparison between financial choices |
| **15** | `web-search` | Knowledge | Live DuckDuckGo search for current market rates and news |
| **16** | `causal-ripple-simulator` | **Causal Analysis** | **PCRE Monte Carlo multi-hop shock propagation** |
| **17** | `get-user-profile` | Live Database | Reads real-time salary and expenses from MongoDB |
| **18** | `get-user-goals` | Live Database | Reads real-time active financial goals from MongoDB |
| **19** | `get-user-portfolio` | Live Database | Reads real-time investment holdings from MongoDB |
| **20** | `get-financial-health` | Live Database | Reads real-time health score metrics from MongoDB |
| *V* | `request_interactive_input` | Generative UI | Emits JSON schema for frontend inline form rendering |

---

## 🚀 Getting Started & Execution Guide

Follow these step-by-step instructions to set up and run FinPilot AI locally.

### 📋 Prerequisites
Ensure you have the following installed on your system:
- **Node.js**: v18.17+ or v20+ (`node -v`)
- **npm**: v9+ (`npm -v`)
- **MongoDB**: A running MongoDB instance on `mongodb://localhost:27017` (or MongoDB Atlas URI)
- **Google Gemini API Key**: A free API key from [Google AI Studio](https://aistudio.google.com/)

---

### Step 1: Clone the Repository
```bash
git clone https://github.com/TuberRishi/College-Project.git
cd "College Project"
```

---

### Step 2: Install Dependencies
Install all project and AI engine dependencies:
```bash
npm install
```

---

### Step 3: Configure Environment Variables
Create a `.env.local` file in the root directory:
```bash
cp .env.local.example .env.local
```

Populate `.env.local` with your database and API credentials:
```env
# ─── MongoDB Configuration ───
MONGODB_URI=mongodb://localhost:27017/finpilot
MONGODB_DB_NAME=finpilot

# ─── Google Gemini API Key (Required for Agent & PCRE) ───
GOOGLE_API_KEY=AIzaSyYourGoogleGeminiApiKeyHere

# ─── LangSmith Tracing (Optional for Agent Debugging) ───
LANGCHAIN_TRACING_V2=false
LANGCHAIN_ENDPOINT=https://api.smith.langchain.com
LANGCHAIN_API_KEY=your_langsmith_api_key_here
LANGCHAIN_PROJECT=finpilot-ai
```

---

### Step 4: Ensure MongoDB is Running
Make sure your local MongoDB service is active on port `27017`.

- **Windows (Service)**:
  ```powershell
  # Check MongoDB service status
  Get-Service -Name MongoDB
  # Start if not running
  Start-Service -Name MongoDB
  ```
- **macOS / Linux**:
  ```bash
  brew services start mongodb-community
  # or
  sudo systemctl start mongod
  ```
- **Docker Alternative**:
  ```bash
  docker run -d -p 27017:27017 --name finpilot-mongo mongo:latest
  ```

---

### Step 5: Seed the Database
Initialize the required collections, compound indexes, and sample user profile (`master_user`):
```bash
npm run seed
```
*Expected Output:*
```text
🌱 FinPilot Database Seeder
   Connecting to: mongodb://localhost:27017/finpilot
✓ Connected to MongoDB
📑 Creating indexes...
   ✓ users.userId (unique)
   ✓ sessions.sessionId (unique)
   ✓ sessions.userId + createdAt (compound)
👤 Seeding default user...
✓ Database seeded successfully!
```

---

### Step 6: Start the Development Server
Run the Next.js local development server:
```bash
npm run dev
```

Once started, open your browser and navigate to:
👉 **[http://localhost:3000](http://localhost:3000)**

---

### Step 7: How to Use & Test Key Features

| Feature | URL / Command | What to Test |
| :--- | :--- | :--- |
| **Dashboard Home** | [`/dashboard`](http://localhost:3000/dashboard) | View live net worth, monthly savings, active goals, and debt-to-income (DTI) ratio. |
| **AI Copilot & PCRE** | [`/dashboard/workspace`](http://localhost:3000/dashboard/workspace) | Ask questions like *"What happens if RBI hikes the repo rate?"* or *"Help me plan a 50L retirement corpus"*. The AI will execute tools or render interactive forms. |
| **Goals Tracker** | [`/dashboard/goals`](http://localhost:3000/dashboard/goals) | Add new financial goals (House, Education, Car) with target dates and target amounts. |
| **Portfolio Manager** | [`/dashboard/portfolio`](http://localhost:3000/dashboard/portfolio) | Add investment holdings across Equity MFs, Stocks, FDs, and view dynamic asset allocation charts. |
| **Monthly Reports** | [`/dashboard/reports`](http://localhost:3000/dashboard/reports) | View AI-generated executive summaries and macro portfolio impacts. |
| **Memory Manager** | [`/dashboard/settings`](http://localhost:3000/dashboard/settings) | Inspect, edit, or delete persistent memories extracted by the Dual-Tier memory engine. |

---

### Step 8: Running Causal Intelligence (PCRE) Experiments
To execute the empirical backtesting (Study 1) and human evaluation scenarios (Study 2) documented in our IEEE research paper:
```bash
node src/lib/pcre/runExperiments.js
```
*This runs 1,000 Monte Carlo iterations over the 12-node causal DAG for 3 historical shocks and 5 evaluation scenarios.*

---

### Step 9: Production Build & Start
To test the production compilation:
```bash
npm run build
npm run start
```

---

### 🔧 Troubleshooting & Tips

- **MongoDB Connection Error (`ECONNREFUSED 127.0.0.1:27017`)**: Ensure MongoDB is running (`mongod` or `Start-Service -Name MongoDB`).
- **Google API Key Error**: Verify that `GOOGLE_API_KEY` in `.env.local` is valid and has access to `gemini-2.5-flash`.
- **Port 3000 Already in Use**: If port 3000 is occupied, run on another port:
  ```bash
  npx next dev -p 3001
  ```
- **Login Session / Middleware**: Authentication operates in single-user mode (`master_user`). If you encounter cookie issues, visit `/login` to refresh your session.

---

## 📂 Project Directory Structure

```text
├── .agents/                    # Multi-agent persistent memory & operational specs
│   ├── AGENTS.md               # Master manager agent instructions & delegation rules
│   ├── current_state.md        # Real-time tracking of milestones & recent updates
│   ├── master_plan.md          # End-to-end roadmap & architectural phases
│   ├── architecture_decisions.md # ADRs (Single-user mode, Dual-tier memory, PCRE)
│   ├── research_log.md         # Research logs and IEEE paper submission details
│   └── tool_schemas.md         # Schema definitions for all 20 AI tools
├── app/                        # Next.js 15 App Router
│   ├── api/                    # Backend API routes (chat, goals, portfolio, notifications, cron)
│   ├── dashboard/              # Dashboard pages (home, workspace, goals, portfolio, health, reports, settings)
│   ├── login/                  # Authentication page
│   ├── onboarding/             # Multi-step financial onboarding flow
│   ├── globals.css             # Design tokens, dark mode HSL variables, glassmorphism, .prose
│   └── layout.jsx              # Root layout with font imports
├── components/                 # Reusable React components
│   ├── dashboard/              # Sidebar, Topbar (with notifications), CommandPalette
│   └── workspace/              # InteractiveUI, DecisionReport, Chat components
├── src/                        # Core application & AI engine
│   ├── db/                     # MongoDB repositories (user, goal, portfolio, memory, notification, report)
│   ├── engine/                 # LangGraph orchestrator, tool bridge, tool registry, memory engine
│   ├── lib/                    # Shared utilities & MongoDB client
│   │   └── pcre/               # PCRE Causal Graph, Monte Carlo simulation, ripple propagation
│   └── tools/                  # All 16 financial modules + 4 live DB tools
├── FINPILOT_PROJECT_STATUS_AND_ARCHITECTURE.md # Full architecture diagrams & specs
├── PCRE_Research_Paper.tex     # Full academic paper submitted to IEEE Conference (LaTeX source)
├── PCRE_Research_Paper.md      # Full academic research paper (Markdown version)
├── PCRE_Research_Spec.md       # Original research specification & reviewer defense table
└── package.json
```

---

## 📖 Deep-Dive Architecture & Research Papers

For comprehensive technical diagrams and academic papers, see:
- 📊 **[FINPILOT_PROJECT_STATUS_AND_ARCHITECTURE.md](FINPILOT_PROJECT_STATUS_AND_ARCHITECTURE.md)** — Complete 5-tier architecture, sequence diagrams, and pipeline flows rendered in Mermaid.
- 📄 **[PCRE_Research_Paper.md](PCRE_Research_Paper.md)** / **[PCRE_Research_Paper.tex](PCRE_Research_Paper.tex)** — Full IEEE research paper: *"PCRE: Probabilistic Causal Ripple Explainer for Financial Shocks"* submitted to IEEE conference (results in November 2026).
- 🔬 **[PCRE_Research_Spec.md](PCRE_Research_Spec.md)** — Detailed blueprint with formulas, hyperparameters, and 4-axis differentiation against *FinRipple (Xu et al., ACL Findings 2025)*.

---

## 📄 License & Academic Attribution

This project is developed as an AI Engineering Capstone Project at G H Raisoni College of Engineering (GHRCE), Nagpur.  
Research paper submitted to IEEE. All rights reserved.

