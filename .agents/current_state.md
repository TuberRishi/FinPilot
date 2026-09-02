# FinPilot — Current State

## 📅 Last Updated: August 19, 2026 (evening)

## 📌 Current Phase Status
**Phase 9: Causal Intelligence Research (IN PROGRESS — tool integrated, paper pending)**
**Phase 10: Dashboard Wiring & UI Polish (COMPLETED ✅)**

## 🐛 Recent Bugs & Fixes
- **Bug (pre-existing)**: `npm run build` failed because `src/db/userRepository.js` had no default export, but the Phase 6 auth routes (`login`, `register`, `onboarding`, `profile`) all used `import UserRepository from ...` (default import with class-based `.connect()` / `.collection` pattern).
- **Fix**: Added a backward-compatible `class UserRepository` default export to `userRepository.js` that wraps `getDb()` for the auth routes. The existing named exports (`getUserProfile`, `updateUserProfile`, etc.) remain unchanged for single-user-mode usage.

- **Bug (older)**: The `/login` and `/onboarding` pages were hanging on the loading spinner after a successful backend API call. 
- **Cause**: Next.js `router.push()` performs soft navigation. Because we protect the `/dashboard` using `middleware.js` that checks HTTP-only cookies, the soft navigation didn't force the browser to send the newly generated JWT cookie to the middleware, causing an infinite redirect loop / hanging state.
- **Fix**: Replaced `router.push('/dashboard')` with `window.location.href = '/dashboard'` in both `app/login/page.jsx` and `app/onboarding/page.jsx`. This forces a hard reload, ensuring the middleware evaluates the new cookie.

## 🏗 What was built this session:
1. **Causal Ripple Simulator Tool (Phase 9)**:
   - Built `src/tools/causalRippleSimulator.tool.js` — the 16th financial module (20 tools total including 4 DB tools).
   - Bridges existing `src/lib/pcre/` modules (causalGraph.json, monteCarloSimulation.js, ripplePropagation.js) into the LangGraph agent pipeline.
   - Accepts `shockNode`, `shockDirection`, and `magnitude` inputs.
   - Runs 1000 Monte Carlo iterations over the 12-node causal graph (locked defaults from PCRE spec).
   - Returns per-sector probability of impact, mean impact, confidence intervals [p5, p95], and a deterministic comparison.
   - Registered in `src/tools/index.js` and available to the AI via the LangChain Tool Bridge.
   - **Build verified**: `npm run build` passes with 20 registered tools and 27 pages.

2. **UserRepository Default Export Fix**:
   - Added backward-compatible `class UserRepository` default export to `src/db/userRepository.js`.
   - Fixes a pre-existing build error affecting all 4 auth API routes.

## 📊 Tool Registry (20 tools total)
| # | Tool ID | Category |
|---|---------|----------|
| 1 | sip-planner | calculation |
| 2 | emi-calculator | calculation |
| 3 | goal-planner | calculation |
| 4 | health-engine | analysis |
| 5 | portfolio-analyzer | analysis |
| 6 | tax-planner | calculation |
| 7 | risk-analyzer | analysis |
| 8 | budget-analyzer | analysis |
| 9 | cash-flow-analyzer | analysis |
| 10 | retirement-planner | calculation |
| 11 | insurance-analyzer | analysis |
| 12 | knowledge-engine | knowledge |
| 13 | market-intelligence | knowledge |
| 14 | scenario-simulator | calculation |
| 15 | web-search | knowledge |
| 16 | **causal-ripple-simulator** | **analysis** ← NEW |
| 17 | get-user-profile | database |
| 18 | get-user-goals | database |
| 19 | get-user-portfolio | database |
| 20 | get-financial-health | database |

## 🚀 Immediate Next Steps (For the NEXT SESSION)
When the next session begins, the agent should:
1. **PCRE Paper Work**: Run the Study 1 backtest script (`src/lib/pcre/runExperiments.js`) and begin drafting the paper per the 5-day schedule in `PCRE_Research_Spec.md`.
2. **Test the tool live**: Start `npm run dev`, open the AI Workspace, and ask a causal question (e.g., "What happens if oil prices rise?") to verify the AI invokes the `causal-ripple-simulator` tool.
3. **Phase 10 — Dashboard Wiring**: The Dashboard Home (`app/dashboard/page.jsx`) is already wired to live MongoDB data — verify this visually and do a QA pass.
4. **Visual QA** the existing features via browser:
   - Settings page memory block
   - Goals and Portfolio interactions
   - AI Workspace Interactive Forms and markdown rendering
5. **Run `npm run build`** regularly to catch regressions.
