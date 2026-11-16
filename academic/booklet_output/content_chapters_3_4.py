import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from builder_core import (
    add_body_paragraph, add_bullet_point, add_math_equation,
    add_chapter_title, add_section_heading, add_subsection_heading,
    add_caption, add_image_with_caption,
    style_styled_table, set_table_borders, set_cell_margins, set_cell_shading,
    COLOR_TEXT_MAIN, COLOR_PRIMARY_BLUE, HEX_HEADER_BG, HEX_ROW_ALT
)
import os

def render_chapter_3(doc):
    """Renders Chapter 3: Methodology (The 8-Stage Engine, ReAct Loop, PCRE Math, Memory, SSOT Health)."""
    add_chapter_title(doc, "3", "METHODOLOGY")
    
    add_section_heading(doc, "3.1", "The 8-Stage Cognitive Decision Engine")
    add_body_paragraph(
        doc,
        'When an investor submits a query to FinPilot AI (such as "Can I afford a Rs 1.2 Crore home loan in 5 years while keeping my retirement SIP on a Rs 1.5 Lakh salary?"), the request passes through an 8-stage execution pipeline:',
        space_after=6
    )
    
    stages = [
        ("Stage 1: Query Ingestion & Token Normalization", "The API gateway at /api/chat ingests the user message and checks for prompt injection patterns. Our normalizer then standardizes Indian financial terms into integer values. Expressions like '1.2 Cr', '45L', and '15k' become 12000000, 4500000, and 15000. This gives our math tools clean numerical inputs."),
        ("Stage 2: Dynamic Context Assembly (Dual-Tier Memory)", "Before invoking the language model, the server queries MongoDB for the user's financial profile: monthly income, expenses, liquid cash balance, tax regime, active goals, and holdings. It also fetches long-term biographical facts from the memories collection, assembling this live snapshot directly into the system prompt."),
        ("Stage 3: Intent Classification & ReAct Initialization", "The LangGraph orchestrator starts an execution thread with the assembled prompt. Google Gemini 1.5 Flash inspects the query and determines the required action: a basic factual explanation, a deterministic math calculation, a database mutation (BUY/SELL or goal deposit), or a macroeconomic causal simulation."),
        ("Stage 4: Autonomous Tool Selection", "Gemini examines the Zod schemas of our 22 registered Model Context Protocol (MCP) tools. If the query requires math or live data, the model outputs a structured tool_call containing the tool name and exact JSON arguments. It does not attempt to calculate the numbers itself."),
        ("Stage 5: Deterministic Tool Execution via LangChain Bridge", "Our tool bridge intercepts the tool call, validates arguments against Zod schemas, and runs the designated JavaScript or Python module. Calculations run in isolated code outside the language model to prevent calculation drift."),
        ("Stage 6: Observation & Reflective Multi-Hop Loop", "The tool output returns as a structured JSON Observation. LangGraph appends this result to the message state. Gemini examines the observation. If answering the question requires another step (such as checking whether remaining bank cash can absorb an EMI deficit), the model loops back and triggers another tool."),
        ("Stage 7: Synthesis & Decision Composition", "Once all necessary tool data is collected, Gemini compiles a structured Decision Report in Markdown. The report includes an Executive Summary, Key Findings, Projections Table, Actionable Recommendations, and a clear explanation of the underlying reasoning."),
        ("Stage 8: Generative UI & Memory Persistence", "If a tool needs missing input parameters, the engine emits an interactive UI payload (InteractiveUI.jsx) with sliders and dropdowns directly in chat. Simultaneously, background routines scan the dialogue for new personal facts and store them in MongoDB.")
    ]
    
    for title, desc in stages:
        add_body_paragraph(doc, desc, bold_prefix=f"{title}: ", space_after=6)
        
    # Diagram 3.1: Full-Stack System Architecture
    diag2_path = r"presentation_assets\diagram_2_system_architecture.jpg"
    add_image_with_caption(
        doc, diag2_path,
        "Figure 3.1: Full-Stack 5-Tier Layered System Architecture Topology of FinPilot AI.",
        width_inches=5.8
    )
    
    add_section_heading(doc, "3.2", "The LangGraph ReAct Cycle: StateGraph & Dynamic Routing")
    add_body_paragraph(
        doc,
        'At the center of our execution engine is the ReAct (Reasoning and Acting) loop, built using @langchain/langgraph. Traditional sequential chains follow fixed sequences that break whenever a step fails. LangGraph represents the agent as a stateful graph with cyclic loops. This lets the agent self-correct after tool errors and pursue multi-step reasoning.'
    )
    add_body_paragraph(
        doc,
        'Our execution cycle operates across two primary computational nodes and conditional routing edges:',
        space_after=4
    )
    add_bullet_point(
        doc,
        'Ingests the current conversation state, including message history, system prompt, and intermediate tool outputs. Gemini 1.5 Flash evaluates the state and generates an internal thought. If external information or computation is needed, it emits one or more structured tool calls. If the answer is complete, it generates the final conversational response.',
        bold_prefix="1. Agent Node (Reasoning): "
    )
    add_bullet_point(
        doc,
        'When tool calls are detected, execution moves to the Action node. The LangChain tool bridge matches the tool identifier against the registry, executes the deterministic algorithm, packages the output into a ToolMessage, and writes it back to the state.',
        bold_prefix="2. Action Node (Tool Execution): "
    )
    add_bullet_point(
        doc,
        'Inspects the output of the Agent node. If tool calls are present, it routes to the Action node. After the Action node finishes, it unconditionally routes back to the Agent node for reflection. If no tool calls are emitted, it routes to END, streaming the final decision report to the user.',
        bold_prefix="3. Conditional Routing Edge: "
    )
    
    # Diagram 3.2: ReAct Loop
    diag3_path = r"presentation_assets\diagram_3_react_loop.jpg"
    add_image_with_caption(
        doc, diag3_path,
        "Figure 3.2: LangGraph Cyclic ReAct State-Machine Execution Loop in FinPilot AI.",
        width_inches=5.8
    )
    
    # Diagram 3.3: Sequence Diagram
    seq_path = r"booklet_output\assets\diagrams\fig_3_3_sequence_diagram.png"
    add_image_with_caption(
        doc, seq_path,
        "Figure 3.3: End-to-End Sequence & Data Flow Diagram for Multi-Hop Financial Query.",
        width_inches=5.8
    )
    
    add_subsection_heading(doc, "3.2.1", "LangGraph State Channels & Edge Routing Logic")
    add_body_paragraph(
        doc,
        'The state machine in src/engine/langGraphOrchestrator.js manages conversation progress through three formal state channels:\n'
        '• messages: An append-only list of chat objects (HumanMessage, AIMessage, ToolMessage) holding user dialogue and tool observations.\n'
        '• userContext: A live snapshot of user finances queried from MongoDB, containing monthly income, living expenses, liquid cash balance, active tax regime, and composite health score.\n'
        '• activeGoalId: An optional identifier indicating whether the conversation is currently addressing a specific savings goal.'
    )
    add_body_paragraph(
        doc,
        'The shouldContinue conditional edge checks the latest message from the Agent node. If tool_calls are present, execution branches to the Action node. Otherwise, it routes to the graph END. To prevent runaway recursion or infinite loops from ambiguous queries, we enforce a strict limit of 10 hops per turn. If the agent reaches 10 iterations, the graph terminates tool execution and directs Gemini to answer using the data gathered so far.'
    )
    
    add_section_heading(doc, "3.3", "Model Context Protocol (MCP) Tool Integration Architecture")
    add_body_paragraph(
        doc,
        'We organized all system capabilities around the Model Context Protocol (MCP) design pattern. Every calculation, database query, and external simulation lives in an isolated, self-describing module adhering to a standard base contract (src/engine/baseTool.js).'
    )
    add_body_paragraph(
        doc,
        'Every MCP tool implements four mandatory components:',
        space_after=4
    )
    add_bullet_point(doc, 'A unique kebab-case string (such as sip-planner or tax-planner) and a category classification (Calculation, Analysis, Database, Market, Causal).', bold_prefix="1. Metadata & Identifier: ")
    add_bullet_point(doc, 'A concise explanation of the tool’s capability, input parameters, and financial context, used by Gemini to select the right tool.', bold_prefix="2. Natural-Language Description: ")
    add_bullet_point(doc, 'A strict, type-safe schema defined via the Zod library specifying argument types, defaults, and boundary validations to prevent malformed inputs from reaching execution code.', bold_prefix="3. Input Schema (Zod Validation): ")
    add_bullet_point(doc, 'An isolated execution function (execute(params)) that implements the deterministic financial algorithm or database query, returning a clean JSON result.', bold_prefix="4. Asynchronous Handler: ")
    add_body_paragraph(
        doc,
        'The langchainToolBridge.js utility converts each registered MCP tool into a LangChain DynamicStructuredTool at startup. This modular setup allows us to add new financial calculators or APIs without modifying the underlying agent orchestrator.'
    )
    
    add_section_heading(doc, "3.4", "Predictive Causal Reasoning Engine (PCRE) Mathematical Formulation")
    add_body_paragraph(
        doc,
        'Our paper accepted at ICAIMLC 2026 introduces the theoretical core of this work: the Predictive Causal Reasoning Engine (PCRE). Instead of relying on black-box neural predictions, PCRE uses a calibrated causal graph to track how macro shocks travel through Indian equities.'
    )
    
    add_subsection_heading(doc, "3.4.1", "Formal Representation of the Macroeconomic Causal DAG")
    add_body_paragraph(
        doc,
        'The macroeconomic network is modeled as a weighted Directed Acyclic Graph (DAG):'
    )
    add_math_equation(doc, "G = (V, E, W, P)", eq_number="3.1")
    add_body_paragraph(
        doc,
        'Where:\n'
        '• V is the set of |V| = 12 nodes, comprising 4 root macroeconomic drivers and 8 National Stock Exchange (NSE) sector indices:\n'
        '   - Root Macro Drivers: Repo Rate (RBI Policy), USD/INR Exchange Rate, Brent Crude Oil, Foreign Institutional Investor (FII) Flows.\n'
        '   - Downstream Sector Indices: Nifty Bank, Nifty Financial Services (NBFC), Nifty Auto, Nifty Realty, Nifty IT, Nifty FMCG, Nifty Energy, Nifty Metal.\n'
        '• E ⊆ V × V is the set of 17 directed causal transmission edges.\n'
        '• W: E → [-1.0, 1.0] assigns the directional elasticity weight W_ij from node i to node j.\n'
        '• P: E → [0.0, 1.0] defines the empirical transmission firing probability P_ij, modeling transmission friction in real markets.'
    )
    
    # Diagram 3.4: PCRE Causal DAG
    diag5_path = r"presentation_assets\diagram_5_pcre_causal_dag.jpg"
    add_image_with_caption(
        doc, diag5_path,
        "Figure 3.4: Predictive Causal Reasoning Engine (PCRE) 12-Node Causal DAG.",
        width_inches=5.8
    )
    
    add_subsection_heading(doc, "3.4.2", "Causal Edge Specifications & Economic Transmission Rationale")
    add_body_paragraph(
        doc,
        'Table 3.1 details all 17 calibrated causal edges in PCRE, along with their source, target, elasticity weight, firing probability, and verified economic rationale:',
        space_after=8
    )
    
    edges_pcre = [
        ("Repo Rate", "Nifty Bank", "+0.8", "0.95", "Commercial banks quickly raise floating lending rates while lagging deposit rate hikes, widening Net Interest Margins (NIM)."),
        ("Repo Rate", "Nifty Realty", "-0.8", "0.90", "Higher mortgage rates directly increase homebuyer EMIs, suppressing residential property sales volume and developer cash flows."),
        ("Repo Rate", "Nifty Auto", "-0.6", "0.85", "Over 75% of passenger vehicles in India are purchased via retail financing; interest rate hikes dampen vehicle sales."),
        ("Repo Rate", "Nifty NBFC", "-0.7", "0.85", "Non-Banking Financial Companies face higher wholesale commercial borrowing costs, compressing lending spreads."),
        ("Brent Crude Oil", "Nifty Energy", "+0.7", "0.90", "Upstream oil exploration and production corporations realize direct gross margin expansion from elevated crude prices."),
        ("Brent Crude Oil", "Nifty FMCG", "-0.6", "0.80", "Petroleum derivatives are critical inputs for packaging and logistics; crude spikes inflict severe gross margin compression."),
        ("Brent Crude Oil", "Nifty Auto", "-0.5", "0.70", "Elevated retail fuel prices increase the total cost of vehicle ownership, dampening consumer discretionary demand."),
        ("Brent Crude Oil", "Nifty Metal", "+0.4", "0.60", "Global commodity supercycles typically correlate energy and industrial metal demand during global expansion phases."),
        ("USD/INR Rate", "Nifty IT", "+0.8", "0.95", "Indian IT services derive over 60% of revenue in US Dollars; Rupee depreciation directly inflates Rupee-denominated revenues."),
        ("USD/INR Rate", "Nifty Energy", "-0.4", "0.75", "India imports >85% of crude requirements; currency weakness inflates import bills for downstream refiners."),
        ("USD/INR Rate", "FII Flows", "-0.5", "0.80", "A depreciating Rupee erodes dollar-adjusted returns for foreign funds, prompting tactical capital repatriation."),
        ("FII Flows", "Nifty Bank", "+0.7", "0.90", "Banking forms the largest weight in the Nifty 50; foreign fund inflows lift large-cap commercial banking equities."),
        ("FII Flows", "Nifty IT", "+0.5", "0.80", "Information Technology represents the second-largest sector allocation for passive and active foreign funds."),
        ("Nifty Bank", "Nifty NBFC", "+0.8", "0.85", "NBFCs rely extensively on wholesale credit from commercial banks; banking liquidity directly dictates NBFC credit growth."),
        ("Nifty Bank", "Nifty Realty", "+0.6", "0.75", "Real estate construction financing is heavily dependent on commercial bank project lending availability."),
        ("Nifty Auto", "Nifty Metal", "+0.6", "0.70", "Automotive manufacturing is a primary industrial consumer of sheet steel and aluminum alloys."),
        ("Nifty Realty", "Nifty Metal", "+0.5", "0.65", "Commercial and residential construction absorbs significant structural steel and rebar volumes.")
    ]
    
    tbl_pcre = doc.add_table(rows=len(edges_pcre) + 1, cols=5)
    tbl_pcre.alignment = WD_TABLE_ALIGNMENT.CENTER
    col_w_pcre = [1.2, 1.2, 0.7, 0.7, 2.9]
    style_styled_table(tbl_pcre, col_w_pcre, [WD_ALIGN_PARAGRAPH.LEFT, WD_ALIGN_PARAGRAPH.LEFT, WD_ALIGN_PARAGRAPH.CENTER, WD_ALIGN_PARAGRAPH.CENTER, WD_ALIGN_PARAGRAPH.LEFT], font_size=8.5, line_spacing=1.0, pad_v=30, pad_h=70)
    
    headers_pcre = ["Source (u)", "Target (v)", "Weight (W)", "Prob (P)", "Economic Transmission Rationale"]
    for i, h in enumerate(headers_pcre):
        tbl_pcre.rows[0].cells[i].paragraphs[0].text = h
        tbl_pcre.rows[0].cells[i].paragraphs[0].runs[0].font.bold = True
    for idx, r_data in enumerate(edges_pcre):
        r = tbl_pcre.rows[idx + 1]
        for c_idx, val in enumerate(r_data):
            r.cells[c_idx].paragraphs[0].text = val
            
    add_caption(doc, "Table 3.1: PCRE 12-Node Causal Graph Edge Specifications, Elasticity Weights & Firing Probabilities.", is_table=True)
    
    add_subsection_heading(doc, "3.4.3", "Deterministic Signal Propagation & Stochastic Monte Carlo Engine")
    add_body_paragraph(
        doc,
        'When an external shock hits a root macroeconomic variable s with initial magnitude M, the signal travels across the DAG using breadth-first search (BFS). At hop h = 0, state vector I^(0) has I^(0)_s = M and all other node impacts set to zero.'
    )
    add_body_paragraph(
        doc,
        'For subsequent hops up to maximum depth H = 3, the impact propagates according to:'
    )
    add_math_equation(doc, "I^{(h)}_j = Σ_{i ∈ V} [ I^{(h-1)}_i · W_ij · γ^h ]", eq_number="3.2")
    add_body_paragraph(
        doc,
        'where γ ∈ [0.75, 0.90] is a distance decay factor representing signal loss over multi-hop economic paths.'
    )
    add_body_paragraph(
        doc,
        'To account for real market friction, PCRE wraps signal propagation in a Monte Carlo simulation of K = 1,000 iterations. In each iteration k:\n'
        '1. The shock magnitude is drawn from a normal distribution: M_k ~ N(μ, σ^2) with μ = 1.0 and σ^2 = 0.1.\n'
        '2. The decay factor is sampled uniformly: γ_k ~ U(0.75, 0.90).\n'
        '3. Each causal edge fires based on an independent Bernoulli trial: A_{k, ij} ~ Bernoulli(P_ij).'
    )
    add_body_paragraph(
        doc,
        'The interventional impact on sector j in iteration k is formulated as:'
    )
    add_math_equation(doc, "I^{(h)}_{k, j} = Σ_{i ∈ V} [ I^{(h-1)}_{k, i} · W_ij · A_{k, ij} · γ_k^h ]", eq_number="3.3")
    add_body_paragraph(
        doc,
        'The final empirical mean impact μ_j, sample variance σ_j^2, and empirical 95% confidence intervals are computed across all K iterations:'
    )
    add_math_equation(doc, "μ_j = (1 / K) Σ_{k=1}^K I_{k, j},        σ_j^2 = [1 / (K - 1)] Σ_{k=1}^K (I_{k, j} - μ_j)^2", eq_number="3.4")
    
    # Diagram 3.5: Monte Carlo Confidence Bounds
    mc_path = r"booklet_output\assets\diagrams\fig_3_5_monte_carlo.png"
    add_image_with_caption(
        doc, mc_path,
        "Figure 3.5: Stochastic Monte Carlo Signal Propagation & 95% Confidence Bounds.",
        width_inches=5.8
    )
    
    # Table 3.2: Monte Carlo Hyperparameters
    mc_headers = ["Hyperparameter", "Mathematical Symbol", "Calibrated Value", "Statistical Role & Distribution"]
    mc_widths = [1.8, 1.4, 1.3, 2.2]
    mc_rows = [
        ("Simulation Iterations", "K", "1,000", "Sample size balancing statistical convergence and latency"),
        ("Max Traversal Depth", "H", "3 hops", "Limits multi-hop propagation to economically meaningful paths"),
        ("Base Decay Factor", "γ", "U(0.75, 0.90)", "Uniform distribution modeling economic friction per hop"),
        ("Shock Disturbance", "ε", "N(0.0, 0.05)", "Gaussian perturbation capturing real-world market noise"),
        ("Confidence Alpha", "α", "0.05 (95% CI)", "Empirical 2.5th and 97.5th percentile tail risk thresholds")
    ]
    
    tbl_mc = doc.add_table(rows=len(mc_rows) + 1, cols=4)
    tbl_mc.alignment = WD_TABLE_ALIGNMENT.CENTER
    style_styled_table(tbl_mc, mc_widths, [WD_ALIGN_PARAGRAPH.LEFT, WD_ALIGN_PARAGRAPH.CENTER, WD_ALIGN_PARAGRAPH.CENTER, WD_ALIGN_PARAGRAPH.LEFT], font_size=9.0, line_spacing=1.05, pad_v=35, pad_h=70)
    
    for i, h in enumerate(mc_headers):
        tbl_mc.rows[0].cells[i].paragraphs[0].text = h
        tbl_mc.rows[0].cells[i].paragraphs[0].runs[0].font.bold = True
    for idx, r_data in enumerate(mc_rows):
        r = tbl_mc.rows[idx + 1]
        for c_idx, val in enumerate(r_data):
            r.cells[c_idx].paragraphs[0].text = val
            
    add_caption(doc, "Table 3.2: Monte Carlo Simulation Hyperparameters & Distribution Boundaries.", is_table=True)
    
    add_subsection_heading(doc, "3.4.4", "Empirical Calibration of Causal Elasticity Weights")
    add_body_paragraph(
        doc,
        'The directional elasticity weights W_ij in Table 3.1 were calibrated using monetary policy reports from the Reserve Bank of India (RBI Bulletin, 2024) and historical sector return regressions from 2018 to 2024. For instance:\n'
        '• Repo Rate -> Nifty Bank (+0.8, P=0.95): Reflects rapid repricing of external benchmark lending rates (EBLR) against slower adjustments in fixed-rate retail deposits, widening bank net interest margins in the medium term.\n'
        '• Repo Rate -> Nifty Realty (-0.8, P=0.90): Reflects the high sensitivity of urban Indian home purchases to floating home loan rates.\n'
        '• USD/INR -> Nifty IT (+0.8, P=0.95): Represents direct foreign revenue translation gains, as major Indian IT services exporters generate over 60% of their billing in US dollars while paying salaries in rupees.'
    )
    
    add_section_heading(doc, "3.5", "Dual-Tier Memory Architecture")
    add_body_paragraph(
        doc,
        'Financial planning falls apart if a system forgets user constraints from five minutes ago. As shown in Figure 3.6, FinPilot tackles this with a two-tier memory setup:'
    )
    add_bullet_point(
        doc,
        'A dynamic in-memory buffer assembled at query runtime. Queries MongoDB for the user\'s live net worth, cash balance, active SIPs, and risk profile, injecting these figures directly into the LLM system prompt. This guarantees that Gemini is always grounded in the latest telemetry without manual re-entry.',
        bold_prefix="Tier 1 (Short-Term Working Context): "
    )
    add_bullet_point(
        doc,
        'An asynchronous semantic memory extraction pipeline. After conversational turns, background agents scan the dialogue for permanent financial facts (such as \'User prefers debt over equity due to upcoming marriage in 2027\' or \'User has a fixed car EMI of Rs 18,500 expiring in Oct 2026\'). Extracted facts are stored in the memories collection in MongoDB with confidence scores and timestamps.',
        bold_prefix="Tier 2 (Long-Term Persistent Facts): "
    )
    
    # Diagram 3.6: Dual-Tier Memory
    mem_path = r"booklet_output\assets\diagrams\fig_3_6_dual_tier_memory.png"
    add_image_with_caption(
        doc, mem_path,
        "Figure 3.6: Dual-Tier Memory System Architecture (Short-Term Injection + Long-Term Persistence).",
        width_inches=5.8
    )
    
    add_subsection_heading(doc, "3.5.1", "Asynchronous Semantic Fact Extraction & Validation Pipeline")
    add_body_paragraph(
        doc,
        'To prevent memory extraction from degrading conversational latency, Tier-2 fact processing runs asynchronously after each message response:\n'
        '1. Entity Recognition: A lightweight prompt evaluates recent dialogue turns to extract permanent biographical attributes (risk preferences, upcoming major life expenses, fixed debt liabilities, and retirement horizons).\n'
        '2. Structured Validation: Extracted facts must match the MongoDB memories schema: { userId, key, value, category, confidence, createdAt }.\n'
        '3. Confidence Thresholding: Each extracted fact is assigned a confidence score between 0.0 and 1.0. Only facts scoring >= 0.85 are persisted, preventing speculative or ephemeral comments from polluting the user profile.\n'
        '4. Deduplication & Conflict Resolution: If a new fact updates an older record (such as an increased monthly salary), the system updates the value and timestamp, maintaining an accurate and compact context window.'
    )
    
    doc.add_page_break()

def render_chapter_4(doc):
    """Renders Chapter 4: Data Collection, Tools & Platform Used."""
    add_chapter_title(doc, "4", "DATA COLLECTION, TOOLS & PLATFORM USED")
    
    add_section_heading(doc, "4.1", "Indian Retail Investor Survey & Empirical Findings")
    add_body_paragraph(
        doc,
        'We surveyed 30 salaried retail investors across Nagpur, Pune, and Bengaluru to understand where everyday financial planning breaks down. The responses confirmed widespread frustration with existing tools:'
    )
    add_bullet_point(doc, '73.3% of respondents reported trading speculative equities without an established 6-month emergency fund or long-term retirement target, directly validating the SEBI 2023 loss statistics.', bold_prefix="Survey Q1 (Trading vs. Investing Focus): ")
    add_bullet_point(doc, '66.7% admitted to liquidating mutual funds or stocks during sudden market drawdowns (such as the 2022 rate hike cycle) due to a complete lack of causal explanation regarding why their portfolio fell.', bold_prefix="Survey Q2 (Panic Selling during Shocks): ")
    add_bullet_point(doc, '80.0% stated that choosing between the Old Tax Regime and New Simplified Tax Regime was confusing and done through trial-and-error single-point calculators on bank websites.', bold_prefix="Survey Q3 (Tax Planning Friction): ")
    add_bullet_point(doc, '93.3% expressed high willingness to use an autonomous AI copilot provided that every mathematical calculation was deterministic and transparent, with zero robotic hallucinations.', bold_prefix="Survey Q4 (Algorithmic Trust & Automation): ")
    
    add_subsection_heading(doc, "4.1.1", "Demographic Profile of Survey Cohort")
    add_body_paragraph(
        doc,
        'The survey cohort (N = 30) comprised salaried technology and banking professionals across Tier-1 and Tier-2 Indian urban clusters:\n'
        '• Geographic Distribution: Pune (36.7%), Bengaluru (33.3%), and Nagpur (30.0%).\n'
        '• Age Demographics: 22-26 years (40.0%), 27-32 years (43.3%), and 33-40 years (16.7%), capturing the primary demographic entering Indian equity markets.\n'
        '• Income Profile: Median monthly net post-tax salary was Rs 82,000 (interquartile range: Rs 55,000 to Rs 1,35,000).\n'
        '• Brokerage Platform Adoption: Groww (46.7%), Zerodha (36.7%), and AngelOne (16.6%), confirming broad reliance on discount mobile brokerages with gamified interfaces.'
    )
    
    add_section_heading(doc, "4.2", "Single Source of Truth (SSOT) 4-Pillar Financial Health Engine")
    add_body_paragraph(
        doc,
        'Instead of forcing users to check three different websites for emergency funds, debt ratios, and savings rates, FinPilot calculates a single composite health score (0 to 100) via src/engine/healthScore.js. It measures four vital dimensions:',
        space_after=6
    )
    
    # Diagram 4.1: Financial Health Radar
    radar_path = r"booklet_output\assets\diagrams\fig_4_1_health_radar.png"
    add_image_with_caption(
        doc, radar_path,
        "Figure 4.1: Financial Health Score Canonical 4-Pillar Radar & Weighting Distribution.",
        width_inches=5.8
    )
    
    # Table 4.1: Canonical 4-Pillar Financial Health Metric Scoring Criteria
    health_headers = ["Pillar Name", "Pillar Weight", "Evaluation Metric & Formula", "Scoring Tier Thresholds", "Financial Health Impact"]
    health_widths = [1.5, 0.8, 1.8, 1.5, 1.1]
    health_rows = [
        ("Emergency Fund (EF)", "30%", "Months of fixed expenses = Cash / Monthly Expenses", ">=6 mos: 100 pts\n3-5 mos: 70 pts\n<3 mos: 30 pts", "Guarantees liquidity cushion against sudden job loss or medical crises"),
        ("Debt-to-Income (DTI)", "25%", "DTI % = Total Monthly Debt EMIs / Post-Tax Monthly Income", "<=20%: 100 pts\n21-35%: 70 pts\n>35%: 20 pts", "Prevents debt trap and ensures repayment capacity during rate hike cycles"),
        ("Savings Rate (SR)", "25%", "SR % = Monthly Invested Surplus / Post-Tax Monthly Income", ">=30%: 100 pts\n15-29%: 70 pts\n<15%: 25 pts", "Drives compound wealth accumulation and early financial independence"),
        ("Asset Diversification (DIV)", "20%", "Herfindahl-Hirschman Index across Equity, Debt, Gold, Cash", "HHI < 0.35: 100 pts\n0.35-0.55: 70 pts\n>0.55: 30 pts", "Eliminates single-asset concentration risk and dampens drawdowns")
    ]
    
    tbl_health = doc.add_table(rows=len(health_rows) + 1, cols=5)
    tbl_health.alignment = WD_TABLE_ALIGNMENT.CENTER
    style_styled_table(tbl_health, health_widths, [WD_ALIGN_PARAGRAPH.LEFT, WD_ALIGN_PARAGRAPH.CENTER, WD_ALIGN_PARAGRAPH.LEFT, WD_ALIGN_PARAGRAPH.LEFT, WD_ALIGN_PARAGRAPH.LEFT], font_size=9.0, line_spacing=1.05, pad_v=35, pad_h=70)
    
    for i, h in enumerate(health_headers):
        tbl_health.rows[0].cells[i].paragraphs[0].text = h
        tbl_health.rows[0].cells[i].paragraphs[0].runs[0].font.bold = True
    for idx, r_data in enumerate(health_rows):
        r = tbl_health.rows[idx + 1]
        for c_idx, val in enumerate(r_data):
            r.cells[c_idx].paragraphs[0].text = val
            
    add_caption(doc, "Table 4.1: Canonical 4-Pillar Financial Health Metric Scoring Criteria & Tier Definitions.", is_table=True)
    
    add_section_heading(doc, "4.3", "Hardware Infrastructure & Runtime Environment Requirements")
    add_body_paragraph(
        doc,
        'FinPilot AI was developed and tested across both development workstation environments and production-grade Linux server instances. Table 4.2 documents the complete hardware and software specifications.'
    )
    
    # Table 4.2: Hardware Specs
    hw_headers = ["Subsystem / Layer", "Component / Specification", "Minimum Requirement", "Production Calibrated Configuration", "Selection Justification"]
    hw_widths = [1.4, 1.4, 1.1, 1.5, 1.3]
    hw_rows = [
        ("Processor / Compute", "CPU Architecture", "Quad-Core x86_64", "AMD Ryzen 7 / Intel Core i7 (8 Cores)", "Ensures rapid multi-threaded Monte Carlo matrix sampling (<200 ms)"),
        ("System Memory", "Host RAM", "8 GB DDR4", "16 GB DDR4/DDR5 Dual-Channel", "Accommodates Next.js compilation, in-memory caches, and Node event loop"),
        ("Primary Storage", "Persistent Disk", "256 GB SSD", "512 GB NVMe M.2 Solid State Drive", "Sub-millisecond MongoDB B-Tree disk index lookups and asset loads"),
        ("Host Operating System", "System Environment", "Windows 10 / Ubuntu 20.04", "Windows 11 / Ubuntu 22.04 LTS", "Cross-platform compatibility via Node.js runtime environment"),
        ("Runtime Engine", "Node.js Environment", "v18.0.0 LTS", "v20.18.0 LTS (Active Long-Term Support)", "Native fetch API, V8 engine optimizations, and LangGraph stability")
    ]
    
    tbl_hw = doc.add_table(rows=len(hw_rows) + 1, cols=5)
    tbl_hw.alignment = WD_TABLE_ALIGNMENT.CENTER
    style_styled_table(tbl_hw, hw_widths, [WD_ALIGN_PARAGRAPH.LEFT, WD_ALIGN_PARAGRAPH.LEFT, WD_ALIGN_PARAGRAPH.CENTER, WD_ALIGN_PARAGRAPH.LEFT, WD_ALIGN_PARAGRAPH.LEFT], font_size=9.0, line_spacing=1.05, pad_v=35, pad_h=70)
    
    for i, h in enumerate(hw_headers):
        tbl_hw.rows[0].cells[i].paragraphs[0].text = h
        tbl_hw.rows[0].cells[i].paragraphs[0].runs[0].font.bold = True
    for idx, r_data in enumerate(hw_rows):
        r = tbl_hw.rows[idx + 1]
        for c_idx, val in enumerate(r_data):
            r.cells[c_idx].paragraphs[0].text = val
            
    add_caption(doc, "Table 4.2: Development, Server Infrastructure, and Client Runtime Environment Specifications.", is_table=True)
    
    doc.add_page_break()
    
    # Table 4.2: Hardware Specs
    hw_headers = ["Subsystem / Layer", "Component / Specification", "Minimum Requirement", "Production Calibrated Configuration", "Selection Justification"]
    hw_widths = [1.4, 1.4, 1.1, 1.5, 1.3]
    hw_rows = [
        ("Processor / Compute", "CPU Architecture", "Quad-Core x86_64", "AMD Ryzen 7 / Intel Core i7 (8 Cores)", "Ensures rapid multi-threaded Monte Carlo matrix sampling (<200 ms)"),
        ("System Memory", "Host RAM", "8 GB DDR4", "16 GB DDR4/DDR5 Dual-Channel", "Accommodates Next.js compilation, in-memory caches, and Node event loop"),
        ("Primary Storage", "Persistent Disk", "256 GB SSD", "512 GB NVMe M.2 Solid State Drive", "Sub-millisecond MongoDB B-Tree disk index lookups and asset loads"),
        ("Host Operating System", "System Environment", "Windows 10 / Ubuntu 20.04", "Windows 11 / Ubuntu 22.04 LTS", "Cross-platform compatibility via Node.js runtime environment"),
        ("Runtime Engine", "Node.js Environment", "v18.0.0 LTS", "v20.18.0 LTS (Active Long-Term Support)", "Native fetch API, V8 engine optimizations, and LangGraph stability")
    ]
    
    tbl_hw = doc.add_table(rows=len(hw_rows) + 1, cols=5)
    tbl_hw.alignment = WD_TABLE_ALIGNMENT.CENTER
    style_styled_table(tbl_hw, hw_widths, [WD_ALIGN_PARAGRAPH.LEFT, WD_ALIGN_PARAGRAPH.LEFT, WD_ALIGN_PARAGRAPH.CENTER, WD_ALIGN_PARAGRAPH.LEFT, WD_ALIGN_PARAGRAPH.LEFT], font_size=9.0, line_spacing=1.05, pad_v=35, pad_h=70)
    
    for i, h in enumerate(hw_headers):
        tbl_hw.rows[0].cells[i].paragraphs[0].text = h
        tbl_hw.rows[0].cells[i].paragraphs[0].runs[0].font.bold = True
    for idx, r_data in enumerate(hw_rows):
        r = tbl_hw.rows[idx + 1]
        for c_idx, val in enumerate(r_data):
            r.cells[c_idx].paragraphs[0].text = val
            
    add_caption(doc, "Table 4.2: Development, Server Infrastructure, and Client Runtime Environment Specifications.", is_table=True)
    
    doc.add_page_break()
