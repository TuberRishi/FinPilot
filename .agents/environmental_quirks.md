# Environmental Quirks & Known Issues

This file documents persistent environment bugs, local setup issues, and workarounds. Check here before spending hours debugging an environment issue.

## 1. Windows ACL NUL Error on `npm run build`
**Symptom:** Running `npm run build` via terminal commands within the agent sandbox often fails with:
`error executing cascade step: CORTEX_STEP_TYPE_RUN_COMMAND: opening NUL for ACL write: Access is denied.`
**Cause:** A quirk with Windows file permissions and the internal sandbox standard output handling.
**Workaround:** Rely on `npm run dev` and visual browser verification. If a production build is absolutely necessary, ask the user to run `npm run build` manually in a native terminal window.

## 2. Next.js Soft Navigation Caching (JWT Cookies)
**Symptom:** The `/login` and `/onboarding` pages hang on the loading spinner after successful submission.
**Cause:** Next.js `router.push()` performs soft navigation. Because we protect the `/dashboard` using `middleware.js` that checks HTTP-only cookies, the soft navigation didn't force the browser to send the newly generated JWT cookie to the middleware, causing an infinite redirect loop.
**Workaround:** We replaced `router.push('/dashboard')` with `window.location.href = '/dashboard'` in auth/onboarding pages to force a hard reload and ensure the middleware evaluates the new cookie. Do not revert this to `router.push()`.

## 3. UI Testing — User Does It, Not the Agent
**Rule:** NEVER use the Browser Subagent for visual QA or UI testing. It burns too many tokens.
**Instead:** When UI verification is needed, tell the user exactly what to check (page URL, expected elements, interactions to test) and ask them to report back. The agent should focus on code changes, builds, and non-visual verification only.

## 4. Global Layout Footers & Viewport Leaks on App-Style Views
**Symptom:** AI chat input bar floats 50-70px above the bottom of the screen, or the entire page scrolls vertically when typing/scrolling messages.
**Cause:** Shared layouts in Next.js App Router (e.g., `app/dashboard/layout.jsx`) render global elements like `<Footer />` across all nested routes. On conversational views that require a `100vh` lock, the footer pushes total page height past `100vh`, enabling browser window scroll and displacing sticky/fixed elements.
**Workaround:** Always implement client-side route checking in `layout.jsx` to conditionally suppress footers (`isWorkspace = pathname === '/dashboard/workspace'`), and enforce a CSS guard: `body:has(.ws-container) .dashboard-footer { display: none !important; }` and `body:has(.ws-container) { overflow: hidden !important; }`.

## 5. `npm` / `npx` Commands in Sandbox Require BypassSandbox
**Symptom:** Running `npm run build` or `npx` commands inside the default sandbox environment may fail or hang due to network and filesystem ACL isolation in Windows.
**Cause:** Next.js build trace collection and package execution require unisolated filesystem access and standard process pipes.
**Workaround:** Always specify `BypassSandbox: true` when running `npm run build` or `npx` commands using the `run_command` tool.

## 6. Google GenAI / Gemini Content Block Array vs String
**Symptom:** `TypeError: a.match is not a function` or similar method errors (`.split()`, `.trim()`, `.replace()`) in route handlers or orchestrators.
**Cause:** In `@langchain/google-genai` with Gemini models, the assistant's response content is frequently structured as an array of content blocks (e.g., `[{ type: "text", text: "..." }]`) rather than a primitive string, especially when tool calls or multimodal reasoning are involved.
**Workaround:** Never assume `message.content` or AI outputs are primitive strings. Always pass content through `normalizeContentToString(content)` in `src/engine/langGraphOrchestrator.js` before performing string operations, regex parsing, or markdown rendering.

## 7. ReactMarkdown & HTML Phrasing Restrictions (Hydration Errors)
**Symptom:** Console errors like `In HTML, <pre> cannot be a descendant of <p>` or `<p> cannot contain a nested <div>`.
**Cause:** HTML5 phrasing content specifications strictly forbid block elements (`<div>`, `<pre>`) inside `<p>`. When ReactMarkdown paragraphs wrap interactive widgets like `<CitationPill />` whose popover contains `<div>` or `<pre>`, the browser parser automatically closes `<p>`, causing a mismatch with React virtual DOM.
**Workaround:** Always render markdown paragraphs via `<div className="paragraph-block">` instead of `<p>` in ReactMarkdown `components.p`, and ensure popovers within text streams use `<span>` styled with `display: 'block' | 'flex'` and monospace `<span>` with `whiteSpace: 'pre-wrap'` instead of raw `<pre>`.

## 8. Node.js CLI & One-Liner Scripts Must Explicitly Call `process.exit(0)`
**Symptom:** Background terminal tasks remain listed as running in the Antigravity task runner indefinitely (e.g. "1 task running" for hours) even though console output concluded in seconds.
**Cause:** Importing `src/tools/index.js` or `src/db/` initializes MongoDB's `MongoClient` connection pool and heartbeat monitors. In Node.js, active connection handles and keep-alive timers prevent the event loop from naturally draining.
**Workaround & Permanent Guard:**
1. In `src/lib/mongodb.js`, use `serverSelectionTimeoutMS: 5000` and `connectTimeoutMS: 5000`, and export `closeDb()`.
2. Any test runner, seed script, or inline command (`node -e "..."`) that imports tools or database repositories MUST close DB connections and terminate with `process.exit(0)` (e.g. `.then(() => process.exit(0))`).

## 9. MongoDB Server Selection Timeout (`Server selection timed out after 5000 ms`)
**Symptom:** Saving profile in Settings (`PUT /api/profile`) or updating AI memory (`PUT /api/memory`) fails with `"Server selection timed out after 5000 ms"`.
**Cause:** The local MongoDB service (`mongod`) on Windows is stopped or not running on `mongodb://localhost:27017/`. While `GET` endpoints fall back to `DEFAULT_PROFILE` / `DEFAULT_MEMORY` gracefully, `PUT` write endpoints attempt to write to MongoDB and hit the `serverSelectionTimeoutMS: 5000` guard.
**Workaround & Fix:**
1. Start the Windows MongoDB service: run `net start MongoDB` in an Administrator terminal, or open `services.msc` and start **MongoDB Server (MongoDB)**.
2. In the UI, the Settings page displays an amber warning banner if MongoDB is offline and provides a "Retry Connection" button once the service is started.
3. API route error handlers in `app/api/profile/route.js` and `app/api/memory/route.js` translate raw driver timeouts into user-friendly diagnostic guidance.




