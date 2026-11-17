# Project Guidelines & Agent Instructions

You are acting as the Main Manager Agent for this Next.js (App Router) project. 

## Project Guidelines
- **Master Plan**: Always read `.agents/master_plan.md` to understand the overarching project goals.
- **Current State**: Always read `.agents/current_state.md` at the very beginning of a new session to understand exactly where the project left off, current bugs, recent updates, and immediate next steps.
- **Stack**: Next.js (App Router), React, JavaScript, Vanilla CSS, Recharts, Framer Motion, LangGraph, LangChain, Google Gemini (gemini-3.6-flash).
- **Workflow**: Always verify UI changes and run `npm run build` to ensure the project compiles correctly before completing tasks.
- **Persistent Memory & Reactivity**: This is a STRICT REQUIREMENT to prevent memory loss across conversations. You must **autonomously** update the `.agents/` files whenever relevant changes occur. Do NOT wait for the user to ask you to update them.
  - `master_plan.md` & `current_state.md`: Update when completing major milestones, finishing a phase, or when plans change.
  - `architecture_decisions.md`: Update when making a major technical pivot (e.g. changing databases, auth, or core logic).
  - `research_log.md`: Update when conducting experiments or reading papers (e.g. PCRE Causal Graphs).
  - `tool_schemas.md`: Update whenever you create or modify an AI tool.
  - `environmental_quirks.md`: Update when you discover a persistent bug or local setup issue that future agents should know about.
  - `AGENTS.md`: Update when project ideology or subagent rules change.

## Sub-agent Delegation Rules

### When to Delegate (Open-ended, multi-step, or visual tasks)
- **AI Architect**: Delegate when the task involves designing entirely new backend systems, creating new API routes, or making cross-cutting architectural decisions that span multiple files.
- **UI/UX Agent**: Delegate when the task involves building an entirely new page, redesigning the overall layout, or overhauling the design system.
- **Product Critic / QA**: Delegate when the user asks to test the entire flow end-to-end, visually verify the UI, or run an "empty pen" dual-perspective audit using the `empty-pen-auditor` skill.
- **Browser Subagent**: Delegate when visual verification or interactive testing is required (e.g., "navigate the app and check if the charts render correctly").

### When NOT to Delegate (Direct execution is faster)
- **Single file edits**: Fixing a bug, adding a CSS rule, updating a single component → do it directly.
- **Specific API changes**: Adding a query parameter to an endpoint, fixing an error handler → do it directly using the `ai-architect-agent` skill as a reference.
- **Minor UI tweaks**: Changing a color, adjusting padding, adding an icon → do it directly using the `ui-ux-agent` skill as a reference.
- **Running commands**: Installing packages, running tests, building the project → do it directly.
- **Simple questions**: Explaining code, describing architecture → answer directly.

## Key Architecture Notes
- **Agentic AI Engine**: The LangGraph orchestrator (`src/engine/langGraphOrchestrator.js`) uses a ReAct agent pattern with Google Gemini (gemini-3.6-flash) and 22 MCP-style tools (including 6 Live DB tools with 2 write-tools: `contribute-to-goal` and `trade-portfolio-holding`).
- **Memory System**: Dual-Tier memory. Short-term context is dynamically built into the system prompt; Long-term facts are persisted in `src/db/memoryRepository.js`.
- **Single-User Mode**: Auth and multi-tenant complexity is removed. All operations default to `master_user`.
- **Tool Bridge**: `src/engine/langchainToolBridge.js` converts tools to LangChain-compatible `DynamicStructuredTool` instances.
- **Backend**: API routes in `app/api/`. Database is MongoDB (`mongodb://localhost:27017/finpilot`). Repositories in `src/db/`.
- **Research Direction**: Currently exploring a Predictive Causal Reasoning Engine (PCRE) to add cause-and-effect understanding to financial models (as an upgrade from purely correlational AI).

## Design System
- **Theme**: Premium dark mode with HSL color variables
- **Fonts**: Inter (body), Outfit (headings) via Google Fonts
- **Effects**: Glassmorphism (`glass-panel`), gradient text (`text-gradient`), glow shadows
- **CSS**: All design tokens in `app/globals.css` using CSS custom properties
- **Icons**: Lucide React & Google Material Symbols Outlined

### Design Invariants & Guardrails
- **Anti-"AI Slop" Iconography Invariant**:
  - Never use raw Unicode emojis (e.g., ✈️, 🚗, 🏠, 🛡️, 🎯, ✅) directly as data icons, category badges, or button graphics in financial cards or tables.
  - Always use standardized vector glyphs (Google Material Symbols Outlined or Lucide React) rendered inside themed, tinted containers (`rgba(..., 0.12)` background, translucent borders).
  - For financial goals or categories, use the unified `GoalIcon` component (`components/common/GoalIcon.jsx`) which provides automatic backwards-compatible fallback mapping for legacy emoji strings.
- **Viewport-Locked Conversational Layouts Rule**:
  - Conversational workspace routes (`/dashboard/workspace`) MUST NEVER allow window-level scrolling.
  - Outer layouts must omit footers and lock the viewport to `100vh` (`overflow: hidden`).
  - Scrolling must be confined strictly to the internal message stream container (`.ws-messages`).
  - Action inputs (`.ws-input-bar`) must be permanently docked to the bottom edge with 0px floating gap.
  - Drawer and session controls must be anchored to the viewport edge, not trapped within reading-width columns.
- **Node CLI Process Termination Invariant**:
  - Any Node.js test script, seed script, or inline command (`node -e "..."`) that imports `src/tools/` or `src/db/` MUST call `process.exit(0)` upon completion.
  - Never allow an inline script to terminate without calling `process.exit(0)` or `closeDb()`; otherwise, MongoDB's active connection pool keeps the background task alive in memory indefinitely.
- **Video Production & Launch Media Invariant**:
  - All `/brag` launch videos and promotional media MUST strictly be stored in `launch-videos/video-<N>-<slug>/`.
  - NEVER create or output to `brag-output/` or `brag-output-v1/`.
  - Public streaming and download copies are stored strictly in `public/videos/`.
  - NEVER create loose `public/brag/` folders or `public/brag.mp4` files.
  - Every video suite in `launch-videos/<video-slug>/` contains its own `brag.mp4`, `brag.jpg`, `brag-plan.md`, `composition-brief.md`, `share-copy.txt`, and `composition/` interactive player.

