# FinPilot Tool Schemas

Quick reference guide for the 16+ tools available to the LangGraph AI Agent. All tools are located in `src/tools/`.

## 📋 Planning & Goals
1. `sip-planner`: Calculates future value of monthly SIPs or the required SIP for a target goal.
2. `emi-calculator`: Calculates loan EMIs, total interest, and amortization schedule.
3. `goal-planner`: Evaluates feasibility of a specific financial goal given current savings and timeframe.
4. `retirement-planner`: Calculates required retirement corpus based on current age, target age, and expenses.

## 📊 Analysis & Health
5. `health-engine`: Computes the 0-100 financial health score (Savings Rate, DTI, etc.).
6. `portfolio-analyzer`: Analyzes asset allocation (Equity/Debt/Gold) and risk metrics.
7. `risk-analyzer`: Assesses user's investment risk tolerance.
8. `budget-analyzer`: Analyzes income vs. expenses to find optimization opportunities.
9. `cash-flow-analyzer`: Projects future cash flow based on income growth and inflation.

## 💡 Advisory & Intelligence
10. `tax-planner`: Compares Old vs. New tax regime for Indian taxpayers.
11. `insurance-analyzer`: Calculates required life and health insurance coverage.
12. `knowledge-engine`: Answers conceptual personal finance questions (e.g., "What is ELSS?").
13. `market-intelligence`: Provides macroeconomic insights.
14. `scenario-simulator`: Compares "what-if" financial scenarios.

## 🌐 External & Virtual
15. `web-search`: Uses DuckDuckGo for live internet access (e.g., current repo rate, stock prices).
16. `request_interactive_input`: A virtual tool that returns a JSON schema, prompting the frontend to render an interactive form in the chat UI so the AI can collect missing structured data from the user.

## 🗄️ Live Database Tools (dbTools.js)
17. `get-user-profile`: Fetches the user's master profile, income, and expenses from MongoDB.
18. `get-user-goals`: Fetches the user's active financial goals from MongoDB.
19. `get-user-portfolio`: Fetches the user's investment holdings from MongoDB.
20. `get-financial-health`: Fetches the user's latest computed health score.
