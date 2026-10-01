# Hyperframes Composition Brief: FinPilot AI (The Financial War Room)

## Objective
Create an electrifying, ultra-polished 20.0-second launch video for FinPilot AI, showcasing its autonomous multi-agent reasoning, interactive Generative UI, PCRE Causal DAG shock simulation, and 5-pillar Financial Fortress Score.

## Output
- Composition directory: `brag-output/composition/`
- Rendered video: `brag-output/brag.mp4`
- Web preview route: `public/brag/index.html`
- Format: `landscape` — 1920x1080 (16:9)
- Duration: 20.0 seconds (600 frames at 30 FPS)

## Source Material
- Project root: `c:/Users/Tuber/OneDrive/Documents/College Project`
- Key files referenced:
  - `src/engine/langGraphOrchestrator.js` (LangGraph ReAct agent & tools)
  - `src/lib/pcre/causalGraph.json` & `ripplePropagation.js` (12-node causal DAG)
  - `components/workspace/InteractiveUI.jsx` (Generative UI cards)
  - `app/dashboard/health/page.jsx` (5-pillar health score & trajectory)
  - `app/globals.css` (design system tokens)
- Product name: FinPilot AI
- Strongest claim: "Don't just watch your wealth. Master the cause and effect."
- Verbatim copy:
  - "Your money isn't static. Why is your financial plan?"
  - "Excel doesn't know inflation just ate your 2030 retirement."
  - "1,000 Monte Carlo iterations • 62.5% Directional Accuracy"
  - "Financial Fortress Score: 88/100"

## Creative Direction
- Tone preset: `cinematic`
- Creative direction: The Financial War Room: High-tech autonomous intelligence command center for Indian retail wealth.
- Interpretation: Deep OLED dark mode (`#06070B`), luminous cyber-emerald (`#10B981`), electric violet (`#8B5CF6`), solar amber warning telemetry, generous letter spacing, rapid yet legible holds, synchronized to driving 114.84 BPM electronic music.
- Angle: Exposing the blind spots of static financial spreadsheets and unleashing autonomous multi-agent AI and causal macro shock modeling.
- Hook: A shattered spreadsheet wireframe with a flashing amber HUD warning scanner (`[SYS: SPREADSHEET BLIND SPOT DETECTED]`).
- Outro: Clean centered FinPilot AI brand mark with glowing wings and high-status badges.
- Avoid: Generic SaaS tropes, low-contrast washed-out elements, slow unreadable transitions.

## Visual Identity
- Background Base: `#06070B`
- Card Surface: `#0F121C` with `1px solid rgba(255, 255, 255, 0.08)`
- Primary Accent: `#8B5CF6` (Neon Violet) / `#6366F1` (Electric Indigo)
- Secondary Accent: `#10B981` (Cyber Emerald) / `#06B6D4` (Teal)
- Warning Accent: `#F59E0B` (Solar Amber) / `#EF4444` (Crimson)
- Text Primary: `#F3F4F6`
- Text Secondary: `#9CA3AF`
- Display Font: `Outfit`, -apple-system, sans-serif
- Body Font: `Inter`, -apple-system, sans-serif

## Storyboard
1. **Scene 1: The Savage Hook (0.0s – 3.2s)** — Amber scanner pulse, shattering spreadsheet wireframe, kinetic typography slam ("Your money isn't static. Why is your financial plan?").
2. **Scene 2: Brand Awakening (3.2s – 6.2s)** — FinPilot AI glowing crest, subtitle, and 3 architecture chips snapping in on the beat grid.
3. **Scene 3: Autonomous Copilot & Generative UI (6.2s – 10.2s)** — Real-world query typing, LangGraph tool invocation pill, interactive loan prepayment decision card settling into place.
4. **Scene 4: PCRE Causal Shockwave (10.2s – 14.5s)** — Glowing 12-node causal network, crude oil shock propagating through inflation and RBI repo rates to personal portfolio, 1,000 Monte Carlo iterations HUD.
5. **Scene 5: Financial Fortress Score (14.5s – 17.5s)** — Sweeping cyan-emerald SVG circle counting to 88/100 ("FORTRESS TIER"), 4 telemetry diagnostic cards locking in.
6. **Scene 6: Outro & Call to Action (17.5s – 20.0s)** — High-status logo lockup, memorable punchline, social and GitHub badges, smooth audio fade.

## Audio
- Audio role: High-energy electronic groove with crisp, motion-matched UI accents.
- Music track: `assets/music/happy-beats-business-moves-vol-11-by-ende-dot-app.mp3` (114.84 BPM)
- Music treatment: High energy, subtle ducking under prompt typing, bass drop on causal ripple and score count-up, clean fade-out at 19.5s–20.0s.
- Music cue guidance:
  - Strong cues: 1.60s (hook line 2), 3.70s (logo title), 5.80s (chips lock), 8.96s (decision card drop), 12.65s (PCRE ripple), 15.28s (score 88 chime), 17.91s (outro logo slam).
  - Beat grid: 4.23s, 4.75s, 5.28s (architecture chips); 15.5s, 15.8s, 16.1s, 16.4s (diagnostic metrics).
- SFX files:
  - `assets/sfx/ui/switch1.ogg` & `assets/sfx/ui/switch7.ogg` (chip arrivals and mode switches)
  - `assets/sfx/keyboard/keypress-001.wav` (typewriter keystroke ticks)
  - `assets/sfx/interface/drop_001.ogg` (generative card snap)
  - `assets/sfx/interface/bong_001.ogg` / electric whoosh (causal wave ripple)
  - `assets/sfx/impact/impactBell_heavy_000.ogg` (achievement bell chime on score settle)
- Restraint rule: Audio must feel like high-end FinTech software, never noisy or repetitive.

## Hyperframes Instructions
- Maintain strict deterministic rendering compatibility via `window.__renderFrame(t)` from t=0.0 to t=20.0 (30 FPS).
- Ensure high-contrast WCAG-compliant text over dark backgrounds.
- Provide interactive browser playback controls (play/pause, seek scrubber, audio toggle) for the User Preview Gate at `http://localhost:3000/brag/index.html`.
- When `?export=true` is passed, render in headless 1920x1080 export mode for Playwright frame capture.
