# The 4-Pillar AI Slop & UI Flaws Diagnostic Checklist

Use this checklist during **Step 1 (Audit)** of the `stitch-ui-architect` workflow. Run ripgrep/grep searches against the target codebase to detect concrete code evidence for each flaw before interviewing the user.

---

## Pillar 1: AI Slop Markers (Tacky Decorative Overkill)
These anti-patterns are classic hallmarks of AI-generated code where the model compensates for poor structural hierarchy by adding superficial decoration.

| Anti-Pattern | Detection Regex / Search Pattern | Why It's a Flaw | Clean Human Alternative |
| :--- | :--- | :--- | :--- |
| **Raw Unicode Emojis in Data Cards** | Grep for emojis: `[\u{1F300}-\u{1F9FF}]` (e.g. `✈️`, `🚗`, `🏠`, `🛡️`, `🎯`, `✅`, `💡`) in `.jsx`, `.tsx`, `.vue`, `.html` | Looks amateurish, renders inconsistently across OSs (Windows vs iOS vs Android), clashes with dark fintech themes. | Vector glyphs (Lucide React, Material Symbols) enclosed in soft tinted badge containers (`rgba(color, 0.12)` bg, 22% border). |
| **Floating Gradient Orbs & Animated Blobs** | `radial-gradient`, `filter: blur`, `animate-pulse`, `keyframes float`, `@keyframes pulse` on static background divs | Distracts from data, creates rendering lag, feels like a generic 2023 AI landing page template. | Solid, flat surface hierarchy (`bg-base` #0A0A0F → `bg-surface` #111117 → `bg-elevated` #1A1A22) with 1px borders. |
| **Excessive Glassmorphism** | `backdrop-filter: blur`, `-webkit-backdrop-filter` | Poor readability against busy backgrounds, high GPU paint overhead, feels dated and muddy. | Crisp, solid background colors with 1px subtle borders (`#1F1F2A`). |
| **Neon Glow Shadows** | `box-shadow:.*0 0 (15|20|25|30|40|50)px`, `drop-shadow` with bright accent colors | Causes visual vibration, cheapens brand credibility, looks like a gaming rig rather than professional software. | Flat design (zero box-shadow on cards); reserve subtle elevation shadows only for floating overlays (menus, modals). |
| **Rainbow / Gradient Text** | `background-clip: text`, `-webkit-background-clip: text`, `linear-gradient` on headings | Drastically reduces legibility on dark modes, prevents clean font rendering, screams "AI generated". | High-contrast solid typography (`text-primary` #F5F5F7 for headings, `text-secondary` #9CA3AF for body). |

---

## Pillar 2: Layout & Responsiveness Flaws
Functional breakages where desktop views leak into mobile or layout containers are improperly anchored.

| Flaw | How to Spot in Code | Real-World Impact | Fix / Target Architecture |
| :--- | :--- | :--- | :--- |
| **Document Scroll Leaks on Conversational / Full-Screen Views** | Shared `<Footer />` rendered globally in layout, no `overflow: hidden` on chat view | On mobile/desktop, the entire browser window scrolls, pushing sticky inputs 60-150px above the bottom. | Viewport lock (`height: 100vh; overflow: hidden;`), omit footer on chat route, confine scrolling strictly to message stream. |
| **Centered Header Controls on Wide Screens** | Header navigation (e.g. hamburger `[☰]`, new chat `[✎]`) trapped inside a `max-width: 800px; margin: 0 auto;` reading column | On desktop displays (1440px+), controls appear near the middle of the screen instead of anchored to the window margin. | Decouple topbar controls from reading column; pin drawer controls to far top-left (`left: 20px`), center title/status independently. |
| **Bottom Navigation Collisions** | Sticky/fixed inputs or modals with hardcoded `bottom: 0` without safe-area or tabbar offsets | Input fields or action buttons get occluded by mobile navigation bars or device home indicators. | Set bottom offset to `calc(var(--bottom-nav-height) + env(safe-area-inset-bottom, 0px))` with 0px dead space. |
| **Data Table / Stat Card Mobile Breakages** | Grid columns hardcoded to `grid-template-columns: repeat(4, 1fr)` or table without horizontal scroll wrapper | Severe horizontal overflow on 360px–390px screens; stat badges wrap awkwardly across multiple lines. | Responsive grid collapsing (`repeat(2, 1fr)` or single column on mobile), `white-space: nowrap` on badges, touch table scrolling. |

---

## Pillar 3: Information Architecture & Typographic Hierarchy
Readability and visual order issues that make interfaces feel noisy or unstructured.

| Issue | Detection in Code | Problem | Modern Pattern |
| :--- | :--- | :--- | :--- |
| **Low Contrast Body Text** | Text colors like `#4B5563` on dark `#111117` backgrounds (contrast ratio < 4.5:1) | Causes eye strain, fails WCAG AA accessibility standards. | Strict token scale: `text-primary` (95% luminance), `text-secondary` (70%), `text-tertiary` (50% for subtle labels only). |
| **Lack of Typographic Scale** | Headings, card titles, and body text all sharing similar font sizes (e.g. 14px–16px) with only bold weight | Flat visual rhythm; users cannot quickly scan sections. | Formal type scale (Display 36-48px, Headline 20-24px, Title 16-18px, Body 14px, Label 11-12px uppercase). |
| **Misaligned Financial / Tabular Data** | Financial numbers rendered in proportional sans fonts without tabular alignment | Columns of currency figures wobble horizontally; impossible to compare at a glance. | `font-variant-numeric: tabular-nums;` or dedicated monospace/tabular font (Geist / Inter Tabular / JetBrains Mono). |
| **Uneven Card Heights in Grid** | Cards with variable content lacking flex column expansion (`display: flex; flex-direction: column; justify-content: space-between;`) | Cards in the same grid row end at jagged vertical positions. | Equalized flex column cards with anchored footers. |

---

## Pillar 4: Component Hygiene & Design Token Discipline
Code-level debt that prevents scaling or cohesive theming.

| Issue | Detection in Code | Problem | Clean Solution |
| :--- | :--- | :--- | :--- |
| **Ad-Hoc Hardcoded Color Values** | Inline styles or CSS with `#3edeb2`, `rgba(108,99,255,0.1)`, `rgb(...)` instead of CSS variables | Changing a brand color requires editing dozens of component files; dark mode breaks unpredictably. | Unify all colors in CSS custom properties (`--bg-base`, `--primary`, `--border-subtle`). |
| **Inconsistent Border Radii** | Mixing `border-radius: 4px`, `8px`, `16px`, `24px`, `9999px` randomly across cards and inputs | Visual dissonance; interface feels cobbled together from different UI libraries. | Systematic radius tokens: `radius-xs` (4px), `radius-sm` (6px), `radius-md` (8px), `radius-lg` (12px max). Never exceed 12px for cards. |
| **Mismatched Icon Libraries** | Importing Lucide, Feather, FontAwesome, Material Icons, and SVG paths together | Inconsistent stroke widths, bounding boxes, and visual weights. | Standardize on a single icon library (e.g. Lucide React at 1.5px stroke, or Material Symbols Outlined). |
| **Irregular Button / Input Heights** | Buttons spanning 32px, 37px, 44px, 50px across different forms | Form inputs do not align with action buttons. | Standardize vertical heights: `sm` (36px), `md` (40px), `lg` (44px). |
