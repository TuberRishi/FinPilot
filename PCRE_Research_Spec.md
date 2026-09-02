# — FinPilot Causal Ripple Simulator Locked Research Specification 

# (v1.0) 

— Method name for the paper: PCRE Probabilistic Causal Ripple Explainer 

Product feature name (in FinPilot): Causal Ripple Simulator / `causal-ripple-simulator` tool 

## 0. How to Read This Document 

This is a frozen scope document. Everything in Section 7 — ("Scope Freeze") is locked for the 5-day paper draft do not add, remove, or redesign anything there mid-draft, even if it seems like an improvement. New ideas go in Section 10 (Future Work) instead. 

This doc is written to be self-contained: a teammate, or an AI coding/writing assistant, should be able to read only this file and know exactly what the system does, why it's positioned the way it is, what to build, what to measure, and what to write in each paper section. 

One honest note before anything else: no paper is guaranteed acceptance — that depends on the venue and reviewers, not on how well-specified the idea is. What this document can do is remove the two most common rejection reasons (unclear novelty, unvalidated claims) so the paper is as strong as a 5- day timeline allows. Section 9 lists the specific objections a 

reviewer is likely to raise and how this design already answers them. 

This spec assumes a student-conference / workshop-track — paper or arXiv preprint, not a top-tier venue that's the realistic, honest target for an idea locked and drafted in 5 days. If you have a specific target venue with a different page limit or rigor bar, adjust Section 6 accordingly; nothing else in the design changes. 

## 1. Locked Idea Statement (use this as the seed for your Abstract) 

We propose PCRE (Probabilistic Causal Ripple Explainer), — a training-free, neuro-symbolic system that explains — rather than merely predicts how macroeconomic and sector-level shocks propagate through Indian (NSE/BSE) financial markets. PCRE combines (1) an explicit, humanauditable causal graph over Indian macro factors and sectors, (2) Monte Carlo simulation to quantify multi-hop propagation uncertainty, and (3) an LLM (Gemini) explanation layer that turns simulation statistics into plainlanguage, portfolio-personalized explanations for retail investors. Unlike prior work that trains a model to implicitly internalize ripple dynamics for price prediction, PCRE keeps the causal structure external, editable, and auditable — a deliberate design choice for a regulatory-sensitive, — retail-facing context and targets explanation quality and investor trust rather than prediction accuracy. 

— Every clause in that paragraph is deliberate see Section 3 for why. 

## 2. Research Question & Hypotheses 

RQ: Does a probabilistic (Monte Carlo), causally-structured explanation of a market shock improve perceived clarity, trustworthiness, and decision-usefulness for retail investors, compared to a deterministic single-path explanation of the same shock? 

- H1: Monte Carlo explanations will be rated higher on trustworthiness than deterministic explanations, because they communicate uncertainty honestly instead of implying false certainty. 

- H2: Monte Carlo explanations will be rated at least as high on clarity, despite containing more information (probabilities, ranges), because the Gemini explanation layer translates statistics into plain language. 

- H3 (secondary, exploratory): The underlying causal graph's directional predictions will show better-thanchance agreement with real historical sector movements following comparable real shocks (backtest). 

H1/H2 are tested by Study 2 (Section 5.2). H3 is tested by — Study 1 (Section 5.1). H3 is explicitly secondary with only 3 backtest events, it is illustrative, not statistically powered, and the paper must say so. 

## 3. Differentiation vs. FinRipple (Xu et al., — ACL Findings 2025) use this almost verbatim in Related Work 

FinRipple is the closest prior work: an LLM trained via reinforcement learning, guided by classical asset-pricing theory, on a time-varying knowledge graph, to predict ripple effects (price/return direction) following market events. It is the first paper to formally define ripple-effect prediction as an LLM task. 

— — PCRE differs on four axes simultaneously not just one which is what makes the novelty argument defensible: 

|Axis|FinRipple|PCRE|
|---|---|---|
|Task|Predict<br>price/return<br>outcome|Explain the causal<br>mechanism to a lay<br>user|
|Where causal<br>knowledge<br>lives|Implicit, learned<br>into model weights<br>via RL|Explicit, external,<br>human-auditable<br>graph|
|Uncertainty<br>handling|Point prediction<br>(trained output)|Explicit probability<br>distribution (Monte<br>Carlo)|
|Market scope|General/global,<br>company-level|India-specifc<br>(NSE/BSE), macro-<br>factor + sector<br>level|
|Training<br>requirement|Large-scale RL<br>training pipeline|Training-free—no<br>model training for<br>the ripple<br>mechanism itself|



|Axis|FinRipple|PCRE|
|---|---|---|
|End user|Market analyst /<br>trading context|Retail investor,<br>inside a personal<br>fnance assistant|



Critical framing for the paper: do not claim PCRE "beats" — FinRipple that would require reproducing FinRipple's RL training and prediction benchmark, which is out of scope for 5 days and would be dishonest to claim otherwise. Instead, claim PCRE addresses a different, complementary task (explanation for lay users vs. prediction for analysts) that FinRipple's own framing does not cover. This is a scopedifferentiation novelty claim, which is standard and does not require head-to-head benchmarking. 

Why "training-free + explicit graph" is a real contribution, not just a limitation dressed up: in a retail-finance context under DPDP Act 2023 / RBI data-handling expectations, an auditable, inspectable causal structure is a genuine advantage over an opaque RL-trained model — a compliance officer or a skeptical user can literally look at the graph and see why the system said what it said. Tie this explicitly to explainable-AI-in-finance literature in your Introduction. 

## 4. System Definition (Methodology section source material) 

### 4.1 Causal Graph 

Formally, `G = (V, E)` : 

- `V` = 12 nodes = 4 macro-factor nodes ( `repo_rate` , `usd_inr` , `crude_oil` , `fii_flows` ) ∪ 8 sector nodes 

- ( `banking` , `nbfc` , `auto` , `realty` , `it` , `fmcg` , `energy` , `metals` ) 

- `E` = directed weighted edges `(u` → `v, weight w` ∈ 

- `[0,1], fireProbability p` ∈ `[0,1])` 

This graph already exists as `causalGraph.json` (built and tested in a prior session — 17 edges, weights and fireprobabilities hand-assigned from domain knowledge and cross-checked against the NSE sectoral-linkage literature in the Related Work table, e.g. banking's central role matches empirical findings in Torri et al. 2024 and the NSE sectoralcorrelation literature). 

#### Locked limitation to state explicitly in the paper: edge 

weights are hand-assigned, not learned via Granger causality. This is Section 7's single most important "OUT of scope" item — see there for exact wording to use. 

### — 4.2 Deterministic Propagation (pseudocode 

### matches ripplePropagation.js ) 

```
function propagate(graph, shockNode, magnitude,
maxHops=3, decayFactor=0.7):
```

```
    impact = { shockNode: magnitude }
    frontier = [(shockNode, magnitude)]
    visited = { shockNode }
```

```
    for hop in 0..maxHops-1:
        nextFrontier = []
        for (node, signal) in frontier:
            for edge in outgoing_edges(node):
                transmitted = signal * edge.weight
* (decayFactor ^ hop)
```

```
                if abs(transmitted) < 0.001:
continue
                impact[edge.to] += transmitted
                if edge.to not in visited:
                    nextFrontier.append((edge.to,
transmitted))
                    visited.add(edge.to)
        frontier = nextFrontier
    return impact
```

### — 4.3 Monte Carlo Procedure (pseudocode matches monteCarloSimulation.js ) 

```
function runMonteCarloRipple(graph, shockNode,
meanMagnitude, stdDev,
```

```
                              iterations=1000,
maxHops=3, decayRange=[0.5,0.8]):
```

```
    samples = {}  # nodeId -> list of impact
values across runs
```

```
    repeat iterations times:
```

```
        magnitude = sampleNormal(meanMagnitude,
stdDev)
```

```
        decayFactor = sampleUniform(decayRange[0],
decayRange[1])
```

```
        impact = propagate(graph, shockNode,
magnitude, maxHops, decayFactor,
```

```
useFireProbability=true)   # each edge fires per
its fireProbability
```

```
        for each node in graph:
samples[node].append(impact[node] or 0)
```

```
    for each node: nodeStats[node] = {
        meanImpact: mean(samples[node]),
        p5: 5th percentile(samples[node]),
```

```
        p95: 95th percentile(samples[node]),
        probabilityAffected: fraction of samples
with |value| >= 0.05
    }
    return nodeStats
```

Locked defaults: 1000 iterations, `maxHops=3` , `decayRange= [0.5, 0.8]` , `affectedThreshold=0.05` . Do not change these — mid-draft if you re-run experiments with different values, that's a new experiment, not a bug fix. 

### — 4.4 LLM Explanation Layer Gemini, not Fin-R1 

Explicit, locked decision: this feature uses Gemini (already integrated in FinPilot's ReAct loop) for explanation generation, not Fin-R1. Fin-R1 fine-tuning is a separate, months-long track owned independently within the team. Swapping Fin-R1 in as the explanation layer once fine-tuning is complete is listed as — future work (Section 10) it is not required for, and must not block, this paper. 

— Locked prompt template (Condition B Monte Carlo): 

```
SYSTEM: You are FinPilot's market-ripple
explainer. Given a shock and simulation
statistics, produce a concise, plain-language
explanation for a retail investor.
```

```
Do not invent numbers not present in the input. If
the user's portfolio holdings
```

```
are provided, discuss those sectors first. State
probability and direction, not
certainty. Note this is a proof-of-concept
simulation with hand-assigned causal
weights, not a financial prediction.
```

```
USER: Shock: {shockLabel} ({direction}, magnitude=
```

##### `{magnitude})` 

```
Simulation: {iterations} Monte Carlo runs over a
{maxHops}-hop causal graph
```

##### `Per-sector results:` 

- `{sector}: {probabilityAffected*100}% probability of impact, mean effect` 

```
  {meanImpact}, range [{p5}, {p95}]
```

- `... (repeat per affected sector, sorted by probabilityAffected descending)` 

```
User holdings (if available): {list of held
sectors}
```

```
Task: Explain in 3-5 sentences what this means for
the user.
```

Condition A (deterministic) prompt is identical except the simulation section is replaced with a single-run result (no probability/range, since a deterministic run has no distribution) and the instruction line about "state probability, — not certainty" is removed (there is no probability to state this is the whole point of the comparison). 

### 4.5 Integration Point in FinPilot 

`causal-ripple-simulator` is registered as a tool in the existing LangGraph/Gemini ReAct pipeline (same pattern as the other 15 tools), taking `{shockNode, shockDirection, magnitude}` and returning `{success, data: {shock, iterations, affectedSectors}}` . For this paper, the user's portfolio cross-reference (personalization) is a nice-to-have — for the demo but not required for the paper's two studies both studies operate on the simulator's raw output, independent of any specific user's holdings. 

## 5. Evaluation Protocol 

### — 5.1 Study 1 Historical Backtest (quantitative, supports H3) 

Three real, verified events, one shock each, reference magnitude = 1.0 for all three (see note below): 

|#|Event|Date|Shock node|Direction|Verifed<br>detail|
|---|---|---|---|---|---|
|1|RBI off-<br>cycle<br>repo<br>rate<br>hike|May<br>4,<br>2022|`repo_rate`|increase|+40 bps to<br>4.40%—<br>frst hike<br>since Aug<br>2018,<br>unanimous<br>MPC vote|
|2|Record<br>FII<br>equity<br>outfow<br>year|CY<br>2022|`fii_flows`|decrease|Net<br>$17.02B<br>pulled<br>from<br>Indian<br>equities—<br>a record<br>year at the<br>time|



|#|Event|Date|Shock node|Direction|Verifed<br>detail|
|---|---|---|---|---|---|
||||||WTI crude|
||COVID-||||briefy|
|3|19<br>crude<br>oil price|April<br>2020|`crude_oil`|decrease|went<br>negative<br>amid|
||collapse||||demand<br>collapse|



#### Honest calibration note (state this explicitly in Methodology, 

don't hide it): PCRE does not yet map real-world event magnitude (e.g., exact bps, exact $ outflow) to a calibrated shock-magnitude value. All three backtest events use the same reference magnitude (1.0). Magnitude calibration against historical volatility is listed as future work (Section 10). This is a stated limitation, not an oversight — say so directly in the paper. 

#### Procedure: 

1. For each event, run `runMonteCarloRipple(graph, shockNode, {meanMagnitude:1.0 (or -1.0), stdDev:0.3}, {iterations:1000})` . 

2. Flag sectors with `probabilityAffected >= 0.5` as "predicted affected." 

3. Pull each flagged sector's real NSE sectoral index return over the 10 trading days following the event date (via yfinance — verify exact index tickers at implementation time, e.g. Nifty Bank, Nifty Auto, Nifty Realty, Nifty IT, Nifty FMCG, Nifty Energy, Nifty Metal). 

4. Metric — Directional Accuracy = (# flagged sectors where `sign(meanImpact) == sign(real 10-day return)` ) / (# 

flagged sectors), computed per event and pooled across all three. 

— Report this as illustrative, not statistically powered n=3 events is a pilot validation, and the paper must say so explicitly in Limitations. Do not compute a p-value on 3 events; report the raw hit rate and discuss it qualitatively. 

### — 5.2 Study 2 Human Evaluation (qualitative, supports H1/H2) 

Five locked scenarios (chosen for variety across macro vs. sector origin): 

1. `repo_rate` increase (magnitude 1.0) 

2. `crude_oil` increase (magnitude 1.2) 

3. `fii_flows` decrease (magnitude 1.0) 

4. `usd_inr` increase / rupee depreciation (magnitude 1.0) 

5. `banking` decrease — a sector-originated shock, e.g. framed as "a major bank reports a spike in bad loans" (magnitude 1.0) 

Design: for each scenario, generate two Gemini explanations — Condition A (deterministic, Section 4.4) and Condition B — (Monte Carlo, Section 4.4) 10 explanations total. Present them to raters blind and in randomized order/labeling ("Explanation 1" / "Explanation 2", condition identity hidden). 

Raters: ~10 people (classmates, faculty, team members eligible if they don't know which condition is which). Each rates all 5 scenario pairs → 50 paired judgments total. 

#### Rubric — 1–5 Likert per explanation, three axes: 

- 

- Clarity "This explanation was easy to understand." 

- 

- Trustworthiness "I would trust this explanation's assessment of risk." 

- 

- Decision-usefulness "This would help me decide what to do with my investments." 

Analysis: compute mean score per condition per axis; run a — Wilcoxon signed-rank test (paired, non-parametric 

appropriate given n=10 raters) comparing Condition A vs. Condition B on each axis. Report means, the test statistic, and p-value per axis in a results table. 

## 6. Paper Structure & Section Word-Count Targets (~4000 words / ~6 pages) 

|Section|Target<br>length|Source|
|---|---|---|
|Abstract|150–<br>200<br>words|Section 1|
|1. Introduction|~500<br>words|Motivate: retail investors see<br>1st-order effects, miss multi-<br>hop; gap between prediction-<br>focused prior work and<br>explanation needs|
|2. Related Work|~450<br>words|Reuse literature table from<br>earlier session (FinRipple,|



|Section|Target<br>length|Source|
|---|---|---|
|||FinDKG, Granger-causality<br>network papers, NSE sectoral<br>papers)|
|3. Methodology|~900<br>words|Section 4 (graph,<br>propagation, Monte Carlo,<br>Gemini layer, integration)|
|4. Experimental<br>Setup|~400<br>words|Section 5 (both studies'<br>protocols)|
|5. Results|~450<br>words|Two tables: backtest<br>directional accuracy; human<br>eval Likert scores + Wilcoxon<br>results|
|6. Discussion|~300<br>words|Interpret H1/H2/H3<br>outcomes, whatever they turn<br>out to be—including if a<br>hypothesis isnotsupported,<br>say so honestly|
|7. Limitations &<br>Threats to<br>Validity|~300<br>words|Section 7 below, condensed|
|8. Future Work|~200<br>words|Section 10 below, condensed|
|9. Conclusion|~150<br>words|Restate contribution, not<br>results|



## — 7. Scope Freeze What's IN vs. OUT for this paper 

IN (locked, build/measure exactly this): 

- Static, 12-node, hand-assigned causal graph (already built) 

- Deterministic BFS+decay propagation, 3 hops (already built) 

- Monte Carlo: Normal-distributed magnitude, Uniform decay, Bernoulli edge-firing, 1000 iterations (already built) 

- Gemini (not Fin-R1) as explanation layer 

- Single-user scope, no new database persistence 

- Exactly 3 named backtest events (Section 5.1), reference magnitude 1.0 for all 

- Exactly 5 named human-eval scenarios (Section 5.2), ~10 raters, 3-axis Likert, Wilcoxon signed-rank 

- Directional accuracy as the sole backtest metric — no Brier score, no calibration curves 

OUT (explicitly deferred — do not add mid-draft even if it seems better): 

- Granger-causality-learned or otherwise data-derived edge weights 

- Time-varying / dynamic graph structure 

- Fin-R1 as the explanation model 

- Multi-user support, production database persistence 

- More than 3 backtest events or formal statistical 

- significance testing on the backtest 

- More than 5 human-eval scenarios or a larger rater pool 

- Compound / simultaneous multi-node shocks 

- Agent-based modeling 

- Any direct empirical comparison/benchmark against FinRipple's reported numbers 

If mid-draft you find yourself wanting to add something from — the OUT list, it goes in Section 10 (Future Work) instead that's precisely what that section is for. 

## 8. 5-Day Schedule (paper drafting, assumes system code already exists from prior integration work) 

|Day|Tasks|
|---|---|
|Day<br>1|Write backtest script (Section 5.1 procedure), pull<br>yfnance sector index data for the 3 events, compute<br>directional accuracy. Draft Methodology section in<br>parallel.|
|Day<br>2|Generate the 10 paired explanations (Section 5.2),<br>build a blind rating form (Google Form isfne), send to<br>~10 raters. Draft Introduction + Related Work (reuse<br>existing literature table).|
|Day<br>3|Collect rater responses (give raters a same-day<br>turnaround ask). Compute Wilcoxon signed-rank stats<br>per axis. Draft Results + Discussion once numbers<br>exist.|
|Day<br>4|Draft Limitations, Future Work, Abstract, Conclusion.<br>Full read-through for consistency with this spec—|



|Day|Tasks|
|---|---|
||check nothing drifted from Section 7. Fix<br>citations/formatting.|
|Day<br>5|Proofread, format to target venue template,fnalize,<br>submit / prepare for seminar presentation of the<br>same material.|



## — 9. Reviewer Risk Table anticipated objections and how this design already answers them 

|Likely objection|Why it won't sink the paper|
|---|---|
|"n=3 backtest<br>events isn't<br>statistically<br>rigorous"|Explicitly framed as an illustrative pilot<br>validation (Section 5.1), not a<br>statistical claim—full backtesting<br>(N=50+) is named future work, not a<br>gap you missed.|
|"Edge weights are<br>hand-assigned, not<br>learned"|Stated upfront as a limitation, cross-<br>checked qualitatively against<br>published NSE sectoral-linkage<br>fndings, with Granger-causality<br>learning explicitly scoped as the next<br>phase.|
|"Human eval<br>sample (n=10) is<br>small"|Framed as a pilot study; uses an<br>appropriately conservative non-<br>parametric test (Wilcoxon) instead of<br>overclaiming with a t-test on small n;|



|Likely objection|Why it won't sink the paper|
|---|---|
||conclusions stated as "suggestive," not<br>"proven."|
|"Isn't this just<br>FinRipple again?"|Section 3's four-axis differentiation<br>table, cited explicitly in Related Work—<br>different task (explanation vs.<br>prediction), different mechanism<br>(symbolic+simulation vs. RL-trained),<br>different market, different training<br>requirement.|
|"Why not just train<br>a proper<br>probabilistic model<br>instead of Monte<br>Carlo over hand-<br>set weights?"|Training-free/auditable design is a<br>stated, deliberate choice for a<br>regulatory-sensitive retail-fnance<br>context (DPDP Act / RBI expectations)<br>—not a shortcut, a design decision,<br>with the tradeoff named explicitly.|



## 10. Future Work / Post-Paper Implementation Roadmap (not for this week) 

- Learn edge weights via Granger causality on real NSE sectoral time series (methodology already identified in the — 

- literature review see the Granger-causality network papers in Related Work) 

- Time-varying graph structure (cf. FinDKG's rollingsnapshot approach) 

- Swap Gemini for fine-tuned Fin-R1 once that track completes, and re-run Study 2 to see if explanation quality changes 

- Scale backtest to 50+ historical events with proper statistical testing 

- Multi-user personalization at production scale (ties into the existing 16 → 5 tool consolidation and MongoDB persistence work, tracked separately) 

- Calibrate shock magnitude to real event severity (e.g., normalize against historical distribution of repo rate changes, FII flow volumes, crude price moves) instead of a flat reference magnitude 

## 11. Naming & Terminology (glossary — use these terms consistently everywhere) 

- Shock: the single input event (a `{node, direction, magnitude}` triple) that starts a propagation. 

- Hop: one step of propagation outward from the shock node along graph edges. 

- Decay: the per-hop multiplicative weakening of the propagated signal. 

- Edge weight: fixed strength of influence from one node to – 

- another (0 1). 

- Fire probability: per-edge probability that the edge – 

- transmits any signal at all in a given Monte Carlo run (0 1). 

- 

- Directional accuracy: backtest metric fraction of 

- flagged sectors whose simulated impact sign matched 

the real historical movement sign. 

PCRE: the paper's name for the overall method (Sections 1–4). "Causal Ripple Simulator" is the in-product feature name — use PCRE in the paper, the product name in the demo/seminar. 