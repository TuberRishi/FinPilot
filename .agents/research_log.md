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

### Experiments to Run
1. **Define the Graph Schema**: How do we represent a user's financial DAG in JSON?
2. **Causal Inference Tool**: Create a new LangChain tool (`causal-reasoner.tool.js`) that takes the DAG and a proposed action, and calculates the downstream effects.
3. **Integration**: Connect this to the existing Scenario Simulator.

### Literature & Papers
- Need to review papers on Do-Calculus (Judea Pearl) applied to deterministic financial modeling.
- Need to review LLM agent causal reasoning capabilities (how well can Gemini traverse a DAG?).
