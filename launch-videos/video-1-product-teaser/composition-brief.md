# Hyperframes Composition Brief: FinPilot AI

## Objective
Create a short, polished, shareable product launch teaser video for FinPilot AI (Consumer FinTech demo for Product Hunt, YouTube, and GitHub).

## Output
- Composition directory: `brag-output/composition/`
- Rendered video: `brag-output/brag.mp4`
- Format: landscape — 1920x1080 (16:9)
- Duration: 20.0 seconds

## Source Material
- Project root: `c:\Users\Tuber\OneDrive\Documents\College Project`
- Primary files read:
  - `README.md`
  - `app/globals.css`
  - `app/layout.jsx`
  - `app/dashboard/workspace/page.jsx`
  - `app/dashboard/health/page.jsx`
  - `src/lib/pcre/runExperiments.js`
- Product name: FinPilot AI
- Tagline / strongest claim: "Don't just track wealth. Understand the cause and effect."
- Key UI or visual moments to recreate:
  1. The 0–100 Financial Health Ring with glowing SVG circular stroke and 5 pillar score cards.
  2. The AI Copilot chat stream with interactive Decision Card (prepayment savings vs SIP).
  3. The 12-Node PCRE Causal Shock ripple network with Monte Carlo confidence intervals.
- Copy that must appear verbatim:
  - "RBI hikes repo rate by 25 bps."
  - "What actually happens to your home loan, SIPs, and retirement?"
  - "FinPilot AI"
  - "Agentic Financial Decision Intelligence"
  - "78/100 • Holistic Financial Wellness"
  - "Predictive Causal Reasoning Engine (PCRE)"
  - "Don't just track wealth. Understand the cause and effect."

## Creative Direction
- Tone preset: `polished`
- Creative direction: Sleek & Premium Apple/Stripe-style FinTech product film
- Interpretation: Restrained elegance, deep dark mode surfaces, glowing accents (`#3edeb2` teal, `#6C63FF` indigo), smooth slow-settle transitions, and generous typography line-height for effortless readability.
- Angle: Modern personal finance is not an isolated spreadsheet; it is an interconnected ecosystem. When macroeconomic shocks hit, FinPilot doesn't guess—it models the cause-and-effect with multi-agent reasoning and causal graph simulations.
- Hook: A tense, high-contrast scenario hook: "RBI hikes repo rate by 25 bps. What actually happens to your home loan, SIPs, and retirement?"
- Outro / punchline: "FinPilot AI — Don't just track wealth. Understand the cause and effect."
- Avoid:
  - Generic SaaS buzzwords ("streamline your workflow", "all-in-one solution")
  - Abstract spinning 3D cubes or unrelated stock visuals
  - Garish cartoon emojis or low-contrast neon gradients

## Visual Identity
- Background Base: `#0A0A0F`
- Background Card: `#111117` with `border: 1px solid rgba(255, 255, 255, 0.08)`
- Primary Accent: `#6C63FF` (Indigo) / `#8781ff`
- Secondary Accent: `#3edeb2` (Emerald / Mint)
- Warning Accent: `#ffb785` (Warm Amber)
- Primary Text: `#e4e1ee`
- Secondary Text: `#c7c4d8`
- Tertiary Text: `#918fa1`
- Display Font: `Outfit`, system-ui, sans-serif
- Body Font: `Inter`, system-ui, sans-serif
- Visual references from the project:
  - Stitch design system tokens (`--bg-base`, `--bg-card`, `--primary-brand`, `--secondary`)
  - Circular SVG score gauge (`app/dashboard/health/page.jsx`)
  - Interactive decision cards (`components/workspace/DecisionReport.jsx`)

## Storyboard
Use `brag-output/brag-plan.md` as the definitive creative contract.

Scene summary:
1. **Scene 1: The Dilemma** — 0.0s to 3.2s (3.2s) — Macro Shock alert pill and the 25 bps rate hike dilemma.
2. **Scene 2: Brand Reveal** — 3.2s to 6.0s (2.8s) — FinPilot AI logo, glowing shield emblem, and core architecture badges.
3. **Scene 3: Autonomous AI Copilot** — 6.0s to 9.8s (3.8s) — Live workspace query, tool execution pill, and interactive loan Decision Card.
4. **Scene 4: 5-Pillar Health Score** — 9.8s to 13.4s (3.6s) — Circular SVG ring counting to 78/100 with 4 diagnostic pillar tiles.
5. **Scene 5: PCRE Causal Macro Shocks** — 13.4s to 17.2s (3.8s) — 12-node causal network propagating shock waves to portfolio holdings.
6. **Scene 6: Outro & Punchline** — 17.2s to 20.0s (2.8s) — Logo lockup, definitive tagline, and GitHub/Product Hunt CTA.

## Audio
- Audio role: Warm electronic bed with restrained, crisp UI accents.
- Audio arc: Opens with subtle suspense, swells into brand confidence, rhythmic precision across tool execution and health count, dramatic impact at 16.0s on the macro shock, and a clean resonant tail for the final logo lockup.
- Music: `happy-beats-business-moves-vol-1-by-ende-dot-app.mp3`
- Music treatment: Starts at 0.0s, normal volume 0.7, fades smoothly over final 0.8s.
- Music cue guidance:
  - Strong cues: 16.02s (causal shock impact), 17.02s (outro logo landing), 18.52s, 20.02s.
  - Beat grid: ~0.5s intervals (4.02s, 4.53s, 5.03s, 10.02s, 11.52s, 12.02s, 12.52s) for snappy metric card entrances.
- Audio-reactive treatment: Subtle; use music bass energy to modulate the backdrop radial ambient aura (`#6C63FF` / `#3edeb2`) and border luminance.
- SFX selection guidance:
  - Keyboard/interface tick on prompt entry (Scene 3)
  - Crisp ascending chime or harmonic notification when health score reaches 78 (Scene 4)
  - Soft air whoosh on major scene transitions
  - Deep low-frequency impact on final logo landing (Scene 6)
- Exact SFX choice: Select from `assets/sfx/` in the brag skill.
- Audio files: Copied into `brag-output/composition/assets/`

## Hyperframes Instructions
- Composition directory: `brag-output/composition/`
- Show real UI components, copy, and visual tokens from the FinPilot codebase.
- Maintain strict contrast compliance (WCAG AA).
- All scene timings sum exactly to 20.0 seconds.
- Every text element must settle with sufficient reading dwell time before scene exit.
- Run `hyperframes check` before render.
