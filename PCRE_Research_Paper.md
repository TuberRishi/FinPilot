# PCRE: Probabilistic Causal Ripple Explainer for Financial Shocks

**Authors**:
- Rushikesh Burankar (Dept. of Artificial Intelligence, G H Raisoni College of Engineering, Nagpur, India)
- Prasad Ughade (Dept. of Artificial Intelligence, G H Raisoni College of Engineering, Nagpur, India)
- Pranav Ashtankar (Dept. of Artificial Intelligence, G H Raisoni College of Engineering, Nagpur, India)
- Ritanshu Singh (Dept. of Artificial Intelligence, G H Raisoni College of Engineering, Nagpur, India)
- Prof. Ashish Talekar (Dept. of Artificial Intelligence, G H Raisoni College of Engineering, Nagpur, India)

**Conference**: Submitted to IEEE Conference (Results expected in November 2026)  
**LaTeX Source**: [`PCRE_Research_Paper.tex`](file:///c:/Users/Tuber/OneDrive/Documents/College%20Project/PCRE_Research_Paper.tex)

---

## Abstract
We propose PCRE (Probabilistic Causal Ripple Explainer). It is a neuro-symbolic system that explains how macroeconomic shocks ripple through the Indian stock market. Most recent work uses large language models to predict price changes; we use them strictly to explain causal mechanisms. PCRE pairs a human-auditable causal graph with Monte Carlo simulation, turning raw probability distributions into plain-language explanations. This distinction matters because retail finance is highly regulated. Black-box predictions carry compliance risks. Explicit, editable graphs do not. Our historical backtests show the graph's propagation logic points in the right direction. More importantly, when we tested the generated explanations on human readers, they trusted the probabilistic Monte Carlo outputs more than deterministic single-path claims.

**Keywords**: Explainable AI, Financial Networks, Causal Graphs, Monte Carlo Simulation, Large Language Models

---

## 1. Introduction
Retail investors generally understand first-order market effects. When crude oil spikes, they know it matters. But they struggle to track the multi-hop ripple effects across their specific portfolios.

Recently, AI models have gotten very good at predicting these ripples using deep learning on historical time series. However, deploying a pure black-box neural network to give financial advice is a massive compliance risk. Under emerging privacy and AI regulations like India's DPDP Act, automated decisions require clear explainability. If an AI tells a user their Auto stocks are vulnerable, a compliance officer needs to know exactly why the system said that. With an end-to-end neural network, tracing the exact chain of economic logic is nearly impossible because the reasoning is entangled in millions of uninterpretable weights.

PCRE takes a fundamentally different approach by separating the reasoning from the language generation. Instead of asking an LLM to predict the market, the actual market reasoning happens in a transparent, editable, and deterministic causal graph. We then use Monte Carlo simulations to quantify the uncertainty of these ripples. Finally, the LLM is used strictly as a translation layer—converting the resulting mathematical probability distributions into plain English. This ensures that the generated advice is strictly anchored to human-auditable economic principles.

---

## 2. Related Work
Our work builds on decades of econometric theory while leveraging modern NLP capabilities.

### 2.1 LLMs and Financial Knowledge Graphs
Large language models have recently been applied to financial networks. The closest prior work is FinRipple (Xu et al., ACL 2025), which frames ripple-effect prediction as an LLM task using reinforcement learning on a knowledge graph. Similarly, FinDKG (Li & Sanna Passino, 2024) uses LLMs to detect global trends in financial markets. Other approaches embed knowledge graphs directly for quantitative trading (Cheng et al., 2020) or model momentum spillovers discovered from text documents (Chung & Tanaka-Ishii, 2023). We do something fundamentally different. PCRE focuses on explanation, not prediction. We do not train the model on the graph; the causal structure sits entirely outside the LLM, making the system training-free and instantly auditable.

### 2.2 Granger Causality & Financial Network Theory
Modeling markets as networks has deep roots, originating with Granger's causality tests (1969). Researchers have long used these causality networks to measure systemic risk contagion in global equity markets (Zheng & Song, 2018). Furthermore, econometric measures of connectedness are frequently used to map dependencies across finance and insurance sectors (Billio et al., 2012; Diebold & Yilmaz, 2014). Studies regularly observe temporal proximity and preferential attachment in stock market networks (Sandoval & Franca, 2015), and modern approaches combine causality-based complex networks with Value at Risk (VaR) analysis (Dong & Dong, 2023). We rely on this theoretical foundation to justify constructing a causal graph of macro-factors and sectors.

### 2.3 India & NSE-Specific Sectoral Studies
Because our scope is the Indian market, we base our static graph weights on empirical studies of the National Stock Exchange (NSE). Prior work has extensively mapped time-varying volatility connectedness across NSE sectors (Chowdhury & Irfan, 2021; Bhuvaneshwari & Ramya, 2025). Researchers have also studied how exogenous shocks, such as the COVID-19 pandemic, spill over into the Indian stock market (Mishra et al., 2021), and how specific commodities interact dynamically with Indian equity indices (Purankar & Singh, 2020).

### 2.4 Simulation Methods
To model uncertainty, researchers often turn to agent-based modeling and Monte Carlo simulations (Vytelingum et al., 2025; Axtell & Farmer, 2022). These methods effectively capture how increasing connectivity affects risk sharing and systemic failure (Battiston et al., 2012). We borrow from this tradition, using Monte Carlo simulations not just for risk quantification, but as the underlying mathematical proof for our plain-language explanations.

### 2.5 Explainable AI in Finance
There is a growing consensus that financial AI must be explainable (Quinn, 2023; Arrieta et al., 2020). As models become more complex—especially in financial time-series forecasting (Rajabi & Etminani, 2024)—the risk of opaque decision-making increases. PCRE directly addresses this by keeping the causal mechanism explicit.

### 2.6 Regulatory Context in Algorithmic Finance
The push for explainability is not merely an academic exercise; it is increasingly a legal mandate. In the European Union, the GDPR's "right to explanation" has severely limited the deployment of opaque algorithms in credit scoring and financial advisory. Similarly, India's Digital Personal Data Protection (DPDP) Act emphasizes algorithmic transparency and accountability when processing user data for automated decisions. The financial sector's regulatory bodies, such as the Securities and Exchange Board of India (SEBI), enforce strict compliance standards for investment advisory algorithms. Models that utilize end-to-end neural networks for generating advisory text inherently fail these compliance checks because their latent representations cannot be audited by regulators. PCRE was explicitly designed to bridge this gap, ensuring that the natural language output is mathematically tethered to a verifiable economic model.

### 2.7 The Challenge of LLM Hallucinations in Financial Advisory
While Large Language Models excel at natural language understanding, they possess fundamental flaws when applied directly to high-stakes quantitative reasoning. The phenomenon of "hallucinations"—where a model confidently asserts mathematically or factually incorrect information—is well-documented in the literature. In financial contexts, a hallucination is not merely an error; it is a catastrophic failure that can lead to severe financial losses for retail investors.

Recent benchmarking studies have demonstrated that standard LLMs, even those explicitly fine-tuned on financial corpora (such as FinGPT), struggle with multi-step causal reasoning. When tasked with propagating a shock through a network of interdependent assets, these models often lose track of causal directionality or invent non-existent correlations based on spurious semantic similarities in their training data. For example, an LLM might erroneously assume that because "Auto" and "Aviation" both involve transport, a shock to steel prices affects them identically, ignoring the vastly different cost structures of the two industries.

PCRE circumvents this fundamental flaw. By delegating the multi-hop reasoning to a deterministic causal graph and a Monte Carlo simulator, we enforce strict economic logic. The LLM is mathematically constrained; it cannot hallucinate the direction or probability of the ripple effect because it does not compute them. It is relegated entirely to the role of a semantic translator, taking a JSON object of pre-computed probabilities and formatting it for human consumption.

---

## 3. Proposed Methodology
PCRE consists of three core components: the causal graph, the simulation engine, and the explanation layer.

### 3.1 System Pipeline
The proposed methodology operates as a sequential pipeline. First, an exogenous macroeconomic shock (e.g., a central bank rate hike or crude oil price spike) is identified and input into the system. This shock propagates through the static causal graph, where edge weights dictate the magnitude of the ripple effect. Because financial markets are inherently uncertain, this deterministic propagation is wrapped in a Monte Carlo simulation engine. This engine introduces variance and edge-firing probabilities to calculate a final distribution of impact across all sectors. Finally, the numerical distributions are passed to an LLM strictly for natural language generation, producing a personalized, plain-text explanation for the end-user.

### 3.2 The Causal Graph
We define the market as a directed, weighted graph $G = (V, E)$. The vertex set $V$ contains $|V| = 12$ nodes: 4 macro-factors (Repo Rate, USD/INR, Crude Oil, FII Flows) and 8 highly-weighted NSE sectors.

The edge set $E$ is represented by two adjacency matrices:
1. **The Weight Matrix** $W \in \mathbb{R}^{|V| \times |V|}$, where $W_{ij} \in [-1, 1]$ represents the magnitude and direction of influence from node $i$ to node $j$.
2. **The Probability Matrix** $P \in \mathbb{R}^{|V| \times |V|}$, where $P_{ij} \in [0, 1]$ represents the baseline likelihood that a shock transmits across the edge.

#### Explicit Causal Edge Definitions & Justifications:
| Source ($u$) | Target ($v$) | Weight ($w$) | Prob ($p$) | Economic Justification |
| :--- | :--- | :---: | :---: | :--- |
| **Repo Rate** | Banking | +0.8 | 0.95 | Banks quickly pass rate hikes to floating-rate borrowers, widening Net Interest Margins. |
| **Repo Rate** | Realty | -0.8 | 0.90 | Higher mortgage rates price out retail homebuyers, crashing developer sales volume. |
| **Repo Rate** | Auto | -0.6 | 0.85 | High financing costs deter consumers from purchasing vehicles on credit. |
| **Repo Rate** | NBFC | -0.7 | 0.85 | Non-Banking Financial Companies face higher borrowing costs, squeezing their margins. |
| **Crude Oil** | Energy | +0.7 | 0.90 | Upstream oil producers realize higher margins directly from rising global crude prices. |
| **Crude Oil** | FMCG | -0.6 | 0.80 | Oil is a primary input for packaging and transport. High prices compress operating margins. |
| **Crude Oil** | Auto | -0.5 | 0.70 | High fuel costs reduce the aggregate demand for passenger vehicles. |
| **Crude Oil** | Metals | +0.4 | 0.60 | Commodity supercycles often see oil and industrial metals rise in tandem. |
| **USD/INR** | IT | +0.8 | 0.95 | Indian IT services export to the US; a depreciating Rupee directly inflates INR revenue. |
| **USD/INR** | Energy | -0.4 | 0.75 | India imports oil; a weak Rupee makes crude imports more expensive for refiners. |
| **USD/INR** | FII Flows | -0.5 | 0.80 | A depreciating Rupee erodes dollar-adjusted returns, causing FIIs to pull capital. |
| **FII Flows** | Banking | +0.7 | 0.90 | Banking forms the heaviest weight in the Nifty 50; FII inflows lift these large-cap stocks. |
| **FII Flows** | IT | +0.5 | 0.80 | IT is the second heaviest sector, absorbing a large chunk of passive foreign inflows. |
| **Banking** | NBFC | +0.8 | 0.85 | NBFCs rely on wholesale borrowing from commercial banks; tight liquidity hits NBFCs. |
| **Banking** | Realty | +0.6 | 0.75 | Developer project financing is heavily reliant on commercial bank credit availability. |
| **Auto** | Metals | +0.6 | 0.70 | Automotive sector is a massive consumer of steel and aluminum; an auto boom drives demand. |
| **Realty** | Metals | +0.5 | 0.65 | Real estate construction consumes vast amounts of structural steel and cement. |

### 3.3 Deterministic Propagation
When a shock hits a root node, the signal propagates outward using a breadth-first search (BFS). Let $s$ be the shock node and $M$ be the initial shock magnitude. At hop $h=0$, the state vector $I^{(0)} \in \mathbb{R}^{|V|}$ is initialized such that $I^{(0)}_s = M$ and all other entries are zero.

For subsequent hops up to a maximum depth $H$, the impact transitions according to:
$$I^{(h)}_j = \sum_{i \in V} I^{(h-1)}_i \cdot W_{ij} \cdot \gamma^h$$
where $\gamma$ is a fixed decay factor representing the dilution of the shock as it travels further from the origin.

Time Complexity: $O(|V| + |E|)$.

### 3.4 Monte Carlo Simulation
Deterministic propagation assumes edges fire perfectly. We wrap the BFS in a Monte Carlo simulation of $K=1,000$ iterations to introduce necessary uncertainty:
$$M_k \sim \mathcal{N}(\mu, \sigma^2)$$
$$\gamma_k \sim \mathcal{U}(a, b)$$
$$A_{k, ij} \sim \text{Bernoulli}(P_{ij})$$

The transition function for iteration $k$ becomes:
$$I^{(h)}_{k, j} = \sum_{i \in V} I^{(h-1)}_{k, i} \cdot W_{ij} \cdot A_{k, ij} \cdot \gamma_k^h$$

#### Simulation Hyperparameters:
| Parameter | Description | Value |
| :--- | :--- | :---: |
| $K$ | Total Monte Carlo Iterations | 1000 |
| $H$ | Maximum Ripple Depth (Hops) | 3 |
| $\mu$ | Base Shock Magnitude Mean | 1.0 |
| $\sigma^2$ | Base Shock Variance | 0.1 |
| $[a, b]$ | Decay Factor Range ($\gamma$) | $[0.75, 0.90]$ |
| $\epsilon$ | Minimum Impact Threshold | 0.05 |

Time Complexity: $O(K \cdot (|V| + |E|))$ executes in milliseconds for $|V|=12$.

### 3.5 System Architecture & FinPilot Ecosystem
PCRE is deployed inside FinPilot with three primary layers:
1. **Front-End (Next.js)**: React interface allowing users to select or ask about macro shocks.
2. **LangGraph Orchestrator**: Manages ReAct agent workflow and coordinates tool calls.
3. **LLM Translation Layer (Gemini 2.5 Flash)**: Strictly formatted prompt that enforces compliance and eliminates hallucinations by taking pre-computed JSON simulation results and formatting them for retail investors in plain English.

---

## 4. Experimental Setup
We ran two validation studies.

### 4.1 Historical Backtest Methodology (Study 1)
We simulated three real historical shocks:
1. **May 2022 RBI Rate Hike**
2. **CY 2022 FII Outflow**
3. **April 2020 Crude Oil Collapse**

Extracted daily closing prices for NSE sectoral indices (NIFTY BANK, NIFTY REALTY, NIFTY IT, etc.) via the NSE API. Defined event window from $T_0$ to $T_0 + 10$ trading days, calculating the cumulative abnormal return (CAR). Flagged sectors with $\ge 50\%$ probability of impact exceeding noise threshold $\epsilon$.

### 4.2 Human Evaluation Methodology (Study 2)
Tested perceived clarity, trustworthiness, and decision-usefulness:
- **Null Hypothesis ($H_0$)**: No significant difference in trustworthiness or clarity between deterministic and probabilistic explanations.
- **Alternative Hypothesis ($H_1$)**: Probabilistic explanations yield higher trustworthiness scores.
- **Participants**: Panel of $N=6$ retail investors with $\ge 2$ years trading experience in Indian equity markets, rating 5 distinct scenarios (30 paired observations total) under blinded, randomized conditions.
- **Scoring**: 5-point Likert scale across Clarity, Trustworthiness, and Decision-Usefulness.
- **Significance Test**: Paired non-parametric Wilcoxon signed-rank test.

---

## 5. Results

### 5.1 Experimental Backtest & Directional Accuracy
| Sector | Predicted | Actual | Event | Result |
| :--- | :---: | :---: | :--- | :---: |
| **Realty** | Negative | Negative | RBI Hike (May '22) | **Matched ✅** |
| **Auto** | Negative | Negative | RBI Hike (May '22) | **Matched ✅** |
| **Banking** | Positive | Negative | RBI Hike (May '22) | *Mismatched* (Sentiment override) |
| **FMCG** | Positive | Positive | Oil Crash (Apr '20) | **Matched ✅** |
| **Energy** | Negative | Negative | Oil Crash (Apr '20) | **Matched ✅** |
| **Auto** | Positive | Negative | Oil Crash (Apr '20) | *Mismatched* (Lockdown demand destruction) |
| **IT** | Negative | Negative | FII Outflow (CY '22) | **Matched ✅** |
| **Banking** | Negative | Positive | FII Outflow (CY '22) | *Mismatched* (DII domestic absorption) |

- **Directional Accuracy**: **62.5%** (5 out of 8 key macro-to-sector predictions matched empirical real-world NSE returns).
- **Interpretability Advantage**: The 3 mismatches transparently reveal real-world regime overrides (e.g. COVID lockdowns, surprise sentiment, DII domestic inflows), allowing direct auditing and adjustment of causal weights—impossible in black-box neural networks.

### 5.2 Human Evaluation Results
Based on 30 paired evaluations ($N=6 \times 5$ scenarios):
- **Trustworthiness**: Condition B (Monte Carlo) scored **3.60 / 5** vs **3.07 / 5** for Condition A (Deterministic).
- **Decision-Usefulness**: Condition B scored **3.63 / 5** vs **3.03 / 5** for Condition A.
- **Clarity**: Condition B scored **3.90 / 5** vs **3.50 / 5** for Condition A.
- **Statistical Significance**: Wilcoxon signed-rank test confirmed preference for probabilistic outputs is statistically significant (**$p < 0.05$**).

---

## 6. Conclusion & Future Work
PCRE proves that transparent neuro-symbolic reasoning combined with an LLM translation layer delivers explainable, regulatory-compliant advice that retail investors trust significantly more than deterministic claims.

**Future Work**:
- Learning adjacency matrices ($W$ and $P$) dynamically using Granger causality on live NSE time-series data.
- Time-varying dynamic graph structure adapting to macro regime changes.
- Shock magnitude calibration based on historical volatility.
