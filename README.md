# 🚀 FinPilot AI — Autonomous Financial Intelligence Platform

[![Next.js 15](https://img.shields.io/badge/Next.js-15.1-black?style=flat&logo=next.js)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19.0-blue?style=flat&logo=react)](https://react.dev/)
[![LangGraph](https://img.shields.io/badge/LangGraph-1.4-orange?style=flat)](https://langchain-ai.github.io/langgraph/)
[![Google Gemini 2.5](https://img.shields.io/badge/Google%20Gemini-2.5%20Flash-4285F4?style=flat&logo=google)](https://aistudio.google.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Local%20%7C%20Atlas-47A248?style=flat&logo=mongodb)](https://www.mongodb.com/)
[![License: Academic Capstone](https://img.shields.io/badge/Project-Engineering%20Capstone-emerald?style=flat)]()

> **FinPilot AI** is an agentic, glass-box financial decision intelligence system tailored for Indian retail investors.  
> It combines an autonomous **LangGraph ReAct orchestrator**, **20 deterministic financial calculation engines**, **dual-tier memory**, and a **12-node Predictive Causal Reasoning Engine (PCRE)** running 1,000-iteration Monte Carlo simulations over Indian macroeconomic shocks.

---

## 📑 Table of Contents

1. [⚡ 5-Minute Quickstart (Run Anywhere)](#-5-minute-quickstart-run-anywhere)
2. [📋 System Prerequisites](#-system-prerequisites)
3. [💻 Platform-Specific Setup Guides](#-platform-specific-setup-guides)
   - [Windows (PowerShell / CMD)](#windows-10--11-setup)
   - [macOS (Apple Silicon & Intel)](#macos-setup)
   - [Linux (Ubuntu / Debian / Fedora)](#linux-setup)
4. [☁️ Database Options: Local MongoDB vs. Free MongoDB Atlas](#-database-options-local-vs-free-cloud-atlas)
5. [🔑 Getting Your Free Google Gemini API Key](#-getting-your-free-google-gemini-api-key)
6. [✨ Key Features & Capabilities](#-key-features--capabilities)
7. [🎮 How to Explore & Test FinPilot](#-how-to-explore--test-finpilot)
8. [🧰 The 20-Tool Engine Taxonomy](#-the-20-tool-engine-taxonomy)
9. [🔬 PCRE: Predictive Causal Reasoning Engine](#-pcre-predictive-causal-reasoning-engine)
10. [🧪 Automated Test Suites & Verification](#-automated-test-suites--verification)
11. [🔧 Troubleshooting & Common Issues](#-troubleshooting--common-issues)
12. [📁 Project Directory Structure](#-project-directory-structure)

---

## ⚡ 5-Minute Quickstart (Run Anywhere)

If you already have **Node.js (v18+)** and a **MongoDB instance or Atlas URI**, you can run the entire platform in 4 quick steps:

```bash
# 1. Clone the repository
git clone https://github.com/TuberRishi/College-Project.git
cd "College Project"

# 2. Install dependencies
npm install

# 3. Create your environment file from the template
cp .env.local.example .env.local
# (On Windows CMD: copy .env.local.example .env.local)
# Open .env.local and paste your GOOGLE_API_KEY from https://aistudio.google.com/

# 4. Seed benchmark database and start development server
npm run seed
npm run dev
```

Open your browser and navigate to:  
👉 **[http://localhost:3000](http://localhost:3000)**

---

## 📋 System Prerequisites

| Requirement | Supported Versions | Notes |
| :--- | :--- | :--- |
| **Operating System** | Windows 10/11, macOS 12+, Ubuntu 20.04+, or Docker | 100% cross-platform compatible |
| **Node.js** | **v18.17.0+** or **v20.x+** (LTS recommended) | Check with `node -v` |
| **Package Manager** | npm v9+ (comes bundled with Node.js) | Check with `npm -v` |
| **Database** | MongoDB v6.0+ (Local Community Server) **OR** MongoDB Atlas (Free Cloud M0 Cluster) | **No local MongoDB needed** if using MongoDB Atlas! |
| **AI LLM API** | Google Gemini API Key | Free from [Google AI Studio](https://aistudio.google.com/) |

---

## 💻 Platform-Specific Setup Guides

### Windows 10 / 11 Setup

#### Step 1: Open Terminal
Open **PowerShell** or **Command Prompt (CMD)** as Administrator or regular user.

#### Step 2: Clone & Install
```powershell
git clone https://github.com/TuberRishi/College-Project.git
cd "College Project"
npm install
```

#### Step 3: Configure Environment Variables
```powershell
Copy-Item .env.local.example .env.local
notepad .env.local
```
Inside `notepad`, ensure:
```env
MONGODB_URI=mongodb://localhost:27017/
MONGODB_DB_NAME=finpilot
GOOGLE_API_KEY=AIzaSyYourActualGoogleGeminiApiKeyHere
```
Save and close Notepad.

#### Step 4: Ensure MongoDB is Running
- **If using Local MongoDB**:
  ```powershell
  # Check if MongoDB service is running
  Get-Service -Name MongoDB

  # If stopped, start it:
  Start-Service -Name MongoDB
  ```
- **If using MongoDB Atlas (Cloud)**:
  Simply paste your Atlas connection string into `MONGODB_URI` in `.env.local`.

#### Step 5: Seed & Launch
```powershell
npm run seed
npm run dev
```

---

### macOS Setup

#### Step 1: Install Prerequisites (via Homebrew)
If you don't have Node.js or MongoDB installed:
```bash
# Install Node.js
brew install node@20

# Optional: Install local MongoDB (or use MongoDB Atlas Cloud)
brew tap mongodb/brew
brew install mongodb-community@7.0
brew services start mongodb-community@7.0
```

#### Step 2: Clone & Configure
```bash
git clone https://github.com/TuberRishi/College-Project.git
cd "College Project"
npm install
cp .env.local.example .env.local
```

#### Step 3: Add Gemini Key & Run
Edit `.env.local` using `nano` or your favorite editor:
```bash
nano .env.local
```
Add your `GOOGLE_API_KEY`, save (`Ctrl + O`, `Enter`), and exit (`Ctrl + X`).

```bash
# Seed benchmark database
npm run seed

# Start development server
npm run dev
```

---

### Linux Setup (Ubuntu / Debian)

```bash
# 1. Update and install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs git

# 2. Clone repository & install
git clone https://github.com/TuberRishi/College-Project.git
cd "College Project"
npm install

# 3. Environment configuration
cp .env.local.example .env.local
nano .env.local

# 4. Optional: Start MongoDB via Docker if local service is not installed
docker run -d -p 27017:27017 --name finpilot-mongo mongo:latest

# 5. Seed and launch
npm run seed
npm run dev
```

---

## ☁️ Database Options: Local vs. Free Cloud Atlas

FinPilot AI works with either a **local MongoDB instance** or a **free MongoDB Atlas cloud database**.

### Option A: MongoDB Atlas Cloud (Recommended — Zero Local Installation)
If you don't want to install MongoDB Community Server on your laptop:
1. Go to **[mongodb.com/atlas](https://www.mongodb.com/atlas)** and sign up for a free account.
2. Create a free **M0 Shared Cluster** (takes ~1 minute).
3. Under **Database Access**, create a user with a username and password.
4. Under **Network Access**, click **Add IP Address** → select **Allow Access from Anywhere (`0.0.0.0/0`)**.
5. Click **Connect** → **Drivers** (Node.js) → copy the connection string:
   ```
   mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority
   ```
6. Paste it into your `.env.local`:
   ```env
   MONGODB_URI=mongodb+srv://youruser:yourpassword@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority
   MONGODB_DB_NAME=finpilot
   ```
7. Run `npm run seed` — you're done!

---

### Option B: Local MongoDB Community Server
1. Download MongoDB Community Server from [mongodb.com/try/download/community](https://www.mongodb.com/try/download/community).
2. Install with "Install MongoDB as a Service" checked.
3. Keep default settings (`mongodb://localhost:27017/`).

---

### Option C: Docker (One Command)
If you have Docker installed on your laptop:
```bash
docker run -d -p 27017:27017 --name finpilot-mongo mongo:latest
```

---

## 🔑 Getting Your Free Google Gemini API Key

FinPilot AI's conversational reasoning and autonomous ReAct planning loop use Google's cutting-edge **Gemini 2.5 Flash** model.

1. Go to **[Google AI Studio](https://aistudio.google.com/)**.
2. Sign in with any Google account.
3. Click **"Get API key"** in the top navigation bar.
4. Click **"Create API key in new project"** (it is 100% free with generous rate limits).
5. Copy the key (starts with `AIzaSy...`).
6. Paste it into `.env.local`:
   ```env
   GOOGLE_API_KEY=AIzaSyYourGeneratedKeyHere
   ```

---

## ✨ Key Features & Capabilities

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              FINPILOT AI                                    │
│   Autonomous Glass-Box Financial Intelligence for Indian Retail Investors    │
└─────────────────────────────────────────────────────────────────────────────┘
          │                                              │
          ▼                                              ▼
┌───────────────────────────────────┐    ┌──────────────────────────────────┐
│   Agentic Conversational Engine   │    │   Predictive Causal Engine (PCRE)│
│  • LangGraph ReAct Planning Loop  │    │  • 12-Node Macro & Sector DAG    │
│  • Dual-Tier Long-Term Memory     │    │  • 1,000-Run Monte Carlo Shocks  │
│  • Perplexity-Style Glass Box     │    │  • Multi-Factor Macro Vectors    │
│  • Dynamic Generative UI Forms    │    │  • SWR & FIRE Longevity Sim      │
└───────────────────────────────────┘    └──────────────────────────────────┘
          │                                              │
          ▼                                              ▼
┌───────────────────────────────────┐    ┌──────────────────────────────────┐
│   Unified Financial Dashboards    │    │   Statutory & Domain Compliance  │
│  • Multi-Asset Live Portfolio     │    │  • Finance Act 2024 (Sec 115BAC) │
│  • Compounding TVM Goal Tracker   │    │  • 12.5% LTCG Tax Drag Modeling  │
│  • 5-Pillar Financial Health      │    │  • Live AMFI NAV & Yahoo Quotes  │
│  • AI Monthly Intelligence Reports│    │  • Zero Unicode Emoji "AI Slop"  │
└───────────────────────────────────┘    └──────────────────────────────────┘
```

- 🧠 **Autonomous LangGraph ReAct Agent**: Breaks down open-ended, complex financial queries into multi-step execution plans, dynamically selects tools, evaluates outputs, and produces executive reports with transparent *"Why?"* reasoning.
- 🔍 **Glass-Box Grounding & Perplexity-Style Trust Pills**: Every calculation, database lookup, and market retrieval emits a verified numbered source citation `[1]`, `[2]`, `[3]`. Users can click these audit pills in the chat to view the raw mathematical parameters, inputs, and execution telemetry.
- 🔬 **Predictive Causal Reasoning Engine (PCRE)**: A 12-node directed acyclic graph (DAG) connecting 4 Indian macro indicators (*RBI Repo Rate, USD/INR, Crude Oil, FII Equity Flows*) to 8 market sectors (*Banking, Auto, Energy, IT, Metals, FMCG, Realty, NBFC*). Simulates simultaneous multi-factor macro shocks through 1,000 Monte Carlo runs with empirical confidence intervals `[p5, p95]`.
- 💾 **Dual-Tier Memory System**: Combines short-term chat context with persistent, structured long-term facts stored in MongoDB (`user_memory`). Automatically tracks salary, dependents, risk profile, tax regime, and life milestones across sessions.
- 🎨 **Generative UI Forms**: When the AI needs missing parameters (e.g. loan tenure, target retirement age, risk appetite), it dynamically emits JSON schemas that render inline interactive forms directly in the chat window.
- 🏛️ **Statutory Finance Act 2024–25 Engine**: Evaluates direct income tax under Section 115BAC revised slabs (₹3L–7L @ 5%, ₹75,000 standard deduction, Section 87A full rebate up to ₹7.75L) vs Old Regime deductions (80C ₹1.5L, 80CCD(1B) NPS ₹50K, Section 24b Home Loan ₹2L).
- 🔥 **1,000-Run Monte Carlo FIRE Longevity Simulator**: Replaces naive linear division with 1,000 stochastic runs modeling Indian inflation volatility ($\mu=6.5\%, \sigma=1.5\%$) and portfolio asset return volatility ($\mu=10.0\%, \sigma=4.0\%$) to test Safe Withdrawal Rates (SWR) between 2.5% and 3.5%.

---

## 🎮 How to Explore & Test FinPilot

Once your app is running at `http://localhost:3000`:

### 1. Conversational AI Workspace (`/dashboard/workspace`)
Navigate to **Workspace** in the sidebar. This is the command center for FinPilot.

Try typing `/` to open the **Floating Slash Command Palette**, or test these benchmark prompts:

| Skill / Command | Benchmark Prompt to Test | What Happens Under the Hood |
| :--- | :--- | :--- |
| **`/counterfactual`** | `Prepay ₹45L home loan at 8.75% vs invest in Nifty 50 at 12%: Which yields higher net worth after tax over 15 years?` | Executes `counterfactual-engine`. Models Path A vs Path B with 12.5% LTCG tax drag. Opens the **Side Canvas** with an interactive year-by-year crossover chart ($t^*$). |
| **`/stress-test`** | `Simulate a 50 bps RBI repo rate hike combined with a 15% crude oil surge on my portfolio holdings.` | Executes `causal-ripple-simulator` with multi-factor shock vector. Runs 1,000 Monte Carlo runs across 12 nodes, identifying banking and auto drawdowns. |
| **`/fire-sim`** | `Stress-test my retirement plan for a ₹1.5L/month lifestyle with 6.5% inflation and age 45 retirement target.` | Executes `retirement-planner` with 1,000 Monte Carlo iterations, computing portfolio survival probability (e.g., 94.2%) and worst-case 5th percentile terminal wealth. |
| **`/tax-optimize`** | `Optimize my tax under Finance Act 2024 for ₹18L income comparing New vs Old Regime with 80C, NPS, and home loan.` | Executes `tax-planner`. Computes revised Section 115BAC slabs, ₹75,000 standard deduction, and calculates the exact deduction break-even point. |
| **`/debt-avalanche`** | `Optimize debt payoff across my ₹35L home loan at 8.5%, ₹4L car loan at 9.2%, and ₹2L personal loan at 13.5%.` | Executes `counterfactual-engine` debt elimination module. Compares Avalanche (highest interest) vs Snowball (lowest balance), computing exact rupee interest savings. |
| **`/liquidity-runway`** | `Simulate my emergency cash runway under a zero-income scenario with my current expenses.` | Executes `liquidity-engine`. Analyzes 50/30/20 budget allocations and computes liquid survival runway in months. |

---

### 2. Live Portfolio Manager (`/dashboard/portfolio`)
- View your multi-asset holdings across **Equity MFs, Stocks, and Sovereign Gold Bonds (SGBs)**.
- Seeded with ₹4,32,990 benchmark portfolio.
- Real-time asset allocation donut charts, investment returns, and one-click **Rebalancing Calculator**.

### 3. Compounding Goal Tracker (`/dashboard/goals`)
- Tracks life milestones (House Down Payment, Emergency Buffer, FIRE Retirement).
- Uses the **canonical TVM Compounding Engine** (`tvmEngine.js`) to model required monthly SIPs with annual step-up compounding (replacing naive linear runway division).

### 4. 5-Pillar Financial Health Diagnostic (`/dashboard/health`)
- Computes a 0–100 wellness score across **Savings Rate, Debt-to-Income (DTI), Emergency Buffer, Asset Diversification, and Goal Coverage**.

### 5. Monthly Intelligence Dossier (`/dashboard/reports`)
- Executive financial summaries compiled monthly by the background pipeline, featuring portfolio telemetry, macro stress flags, and actionable recommendations.

### 6. User Profile & Memory Settings (`/dashboard/settings`)
- View and edit your personal profile (Income, Expenses, Risk Profile, Tax Regime).
- Inspect the 7-section persistent long-term memory extracted by the AI agent.

---

## 🧰 The 20-Tool Engine Taxonomy

FinPilot integrates 20 first-class tools registered in `src/engine/toolRegistry.js` and bridged to LangGraph:

```
┌──────────────────────────────────────────────────────────────────────────┐
│                           TOOL REGISTRY (20 TOOLS)                       │
├──────────────────────┬────────────────────────┬──────────────────────────┤
│ Core Quantitative    │ Analysis & Diagnostic  │ Live Database & External │
├──────────────────────┼────────────────────────┼──────────────────────────┤
│ 1. tvm-engine        │ 5. health-engine       │ 12. get-user-profile     │
│    (SIP/EMI/Goal TVM)│ 6. portfolio-analyzer  │ 13. get-user-goals       │
│ 2. liquidity-engine  │ 7. risk-analyzer       │ 14. get-user-portfolio   │
│    (Budget & Runway) │ 8. insurance-analyzer  │ 15. get-financial-health │
│ 3. counterfactual-   │ 9. causal-ripple-      │ 16. contribute-to-goal   │
│    engine (Arbitrage)│    simulator (PCRE)    │ 17. trade-portfolio-     │
│ 4. tax-planner       │ 10. scenario-simulator │     holding              │
│    (Finance Act 2024)│ 11. retirement-planner │ 18. market-intelligence  │
│                      │     (FIRE Monte Carlo) │ 19. web-search           │
│                      │                        │ 20. knowledge-engine     │
└──────────────────────┴────────────────────────┴──────────────────────────┘
```

*Note: Legacy tools (`sip-planner`, `emi-calculator`, `goal-planner`, `budget-analyzer`, `cash-flow-analyzer`) are transparently forwarded to the consolidated `tvm-engine` and `liquidity-engine` with 100% backward compatibility.*

---

## 🔬 PCRE: Predictive Causal Reasoning Engine

Unlike purely correlational or black-box LLMs that hallucinate market movements, FinPilot includes an explicit **Probabilistic Causal Ripple Explainer (PCRE)** modeling the Indian macroeconomic topology:

```
                  ┌──────────────────────┐
                  │    RBI Repo Rate     │
                  └──────────┬───────────┘
                             │
            ┌────────────────┼────────────────┐
            ▼                ▼                ▼
     ┌─────────────┐  ┌─────────────┐  ┌─────────────┐
     │   Banking   │  │    Auto     │  │   Realty    │
     │  (-0.65 wt) │  │  (-0.45 wt) │  │  (-0.55 wt) │
     └─────────────┘  └─────────────┘  └─────────────┘

                  ┌──────────────────────┐
                  │   Crude Oil Price    │
                  └──────────┬───────────┘
                             │
            ┌────────────────┼────────────────┐
            ▼                ▼                ▼
     ┌─────────────┐  ┌─────────────┐  ┌─────────────┐
     │   Energy    │  │   USD/INR   │  │    FMCG     │
     │  (+0.60 wt) │  │  (+0.50 wt) │  │  (-0.40 wt) │
     └─────────────┘  └─────────────┘  └─────────────┘
```

### Standalone Empirical Benchmark Script:
To run the formal empirical experiments (Study 1: Historical Backtests and Study 2: Human Evaluation Scenarios):
```bash
node src/lib/pcre/runExperiments.js
```

---

## 🧪 Automated Test Suites & Verification

FinPilot AI enforces strict automated test gates covering type safety, tool resilience, database integrity, and production compilation.

Run the test suites with:

```bash
# 1. Type Safety, Malformed Input Stress & Error Guard Tests (164 Assertions)
npm test

# 2. Milestone Cleanliness & Technical Serialization Filter Tests (34 Assertions)
npm run test:clean

# 3. Backend Database & Single-User Architecture Tests (20 Assertions)
npm run test:arch

# 4. Production Build Gate (Compiles all 38 Next.js Routes)
npm run build
```

---

## 🔧 Troubleshooting & Common Issues

### 1. MongoDB Connection Refused (`connect ECONNREFUSED 127.0.0.1:27017`)
- **Cause**: The local MongoDB service is not running.
- **Fix (Windows)**: Run PowerShell as Administrator and execute:
  ```powershell
  Start-Service -Name MongoDB
  ```
- **Fix (macOS)**:
  ```bash
  brew services restart mongodb-community
  ```
- **Fix (Cloud Alternative)**: Switch to a free MongoDB Atlas URI in `.env.local` to bypass local service requirements entirely!

### 2. Gemini API Key Error (`API key not valid` or `RESOURCE_EXHAUSTED`)
- **Cause**: `GOOGLE_API_KEY` is missing in `.env.local` or invalid.
- **Fix**: Open [Google AI Studio](https://aistudio.google.com/), generate a new API key, paste it into `.env.local`, and restart the dev server (`npm run dev`).

### 3. Port 3000 is Already in Use
- **Cause**: Another development server or application is using port 3000.
- **Fix**: Start FinPilot on an alternate port:
  ```bash
  npx next dev -p 3001
  ```

### 4. Windows PowerShell Execution Policy Error
- **Cause**: PowerShell restricts running npm scripts by default on some machines.
- **Fix**: Run in PowerShell:
  ```powershell
  Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
  ```

### 5. Font Network Timeout During Production Build (`npm run build`)
- **Cause**: Next.js downloads Google Fonts (`Inter` and `Outfit`) during build time.
- **Fix**: Ensure your laptop is connected to the internet during `npm run build`.

---

## 📁 Project Directory Structure

```text
college-project/
├── .agents/                    # Agent specifications & persistent architecture logs
│   ├── AGENTS.md               # Master agent instructions & design invariants
│   ├── current_state.md        # Real-time tracking of milestones & completed tickets
│   └── master_plan.md          # Multi-phase project roadmap
├── app/                        # Next.js 15 App Router
│   ├── api/                    # 26 Backend API routes (chat, goals, portfolio, market, etc.)
│   ├── dashboard/              # 7 Dashboard Views:
│   │   ├── goals/              # TVM Compounding Goals Tracker
│   │   ├── health/             # 5-Pillar Financial Wellness Diagnostic
│   │   ├── portfolio/          # Multi-Asset Holdings & Rebalancing
│   │   ├── reports/            # Monthly AI Intelligence Dossiers
│   │   ├── settings/           # Profile & Long-Term Memory Manager
│   │   └── workspace/          # Conversational Workspace & Slash Command Palette
│   ├── globals.css             # Design tokens, dark mode HSL variables, glassmorphism
│   └── layout.jsx              # Root layout & Google Font loaders
├── components/                 # UI Component Layer
│   ├── common/                 # GoalIcon (Anti-AI Slop vector glyph mapper)
│   ├── dashboard/              # Sidebar, Topbar (Notifications), CommandPalette
│   └── workspace/              # Interactive forms, Perplexity trust pills, Side-Canvas
├── docs/                       # Comprehensive documentation
│   └── CODEBASE_DOCUMENTATION.md # Complete file-by-file codebase documentation
├── scripts/                    # Automation, seed, and test scripts
│   ├── seed.js                 # Complete benchmark database seeder
│   ├── test-type-safety.js     # 164 automated type-safety & resilience tests
│   ├── test-milestone-cleanliness.js # 34 milestone cleanliness tests
│   └── test-finpilot-architecture.js # 20 database architecture tests
├── src/                        # Core Application Engine
│   ├── db/                     # MongoDB repositories (user, goal, portfolio, memory, session)
│   ├── engine/                 # LangGraph orchestrator, tool registry, memory engine
│   ├── lib/                    # Shared utilities & market clients
│   │   ├── finance/            # Canonical TVM, liquidity, live market engines
│   │   └── pcre/               # 12-node causal DAG & Monte Carlo simulation
│   └── tools/                  # All 20 FinPilot AI tools
├── .env.local.example          # Environment variables template
├── package.json                # Dependencies and npm scripts
└── README.md                   # This file
```

---

## 🎓 Academic Attribution & Capstone Information

- **Institution**: G H Raisoni College of Engineering (GHRCE), Nagpur
- **Department**: Artificial Intelligence & Data Science Engineering
- **Project Title**: FinPilot AI — Autonomous Financial Decision Intelligence Platform
- **Research Spec**: Based on the *Predictive Causal Reasoning Engine (PCRE)* specification submitted for IEEE conference publication.

---

## 📜 License

This project is licensed under the MIT License — feel free to explore, clone, and build upon it!
