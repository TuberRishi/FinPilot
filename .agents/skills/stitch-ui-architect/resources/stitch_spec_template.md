# [Product Name] — Google Stitch Design Specification Template
> Complete instructions to recreate [Product Name]'s UI in Google Stitch. Contains four parts:
> 1. **Design System Configuration** (Stitch API parameters)
> 2. **DESIGN.md Content** (upload to Stitch for design context)  
> 3. **Per-Screen Prompts** (copy-paste into Stitch's screen generator)
> 4. **Code Implementation Roadmap** (guide for translating Stitch screens into codebase)

---

## Part 1: Stitch Design System Configuration
Use these exact parameters when calling `create_design_system` in Stitch:
```
Display Name: [Product Name]
Color Mode: [DARK / LIGHT]
Headline Font: [GEIST / INTER / OUTFIT / ROBOTO]
Body Font: [INTER / GEIST / ROBOTO]
Label Font: [GEIST / INTER]
Roundness: [ROUND_EIGHT / ROUND_SIXTEEN / ROUND_ZERO]
Custom Color (seed): [Hex Code, e.g. #6C63FF]
Color Variant: [TONAL_SPOT / VIBRANT / NEUTRAL]
Override Neutral Color: [Hex Code, e.g. #111117]
Override Primary Color: [Hex Code, e.g. #6C63FF]
Override Secondary Color: [Hex Code, e.g. #2DD4A8]
Override Tertiary Color: [Hex Code, e.g. #F59E0B]
```

### Typography Scale:
| Level | Font Family | Size | Weight | Line Height | Letter Spacing |
|---|---|---|---|---|---|
| display-lg | [Headline Font] | 48px | 700 | 1.1 | -0.03em |
| display-md | [Headline Font] | 36px | 700 | 1.15 | -0.02em |
| display-sm | [Headline Font] | 28px | 600 | 1.2 | -0.01em |
| headline-lg | [Headline Font] | 24px | 600 | 1.25 | -0.01em |
| headline-md | [Headline Font] | 20px | 600 | 1.3 | 0 |
| title-lg | [Headline Font] | 18px | 600 | 1.35 | 0 |
| title-md | [Body Font] | 16px | 600 | 1.4 | 0 |
| body-lg | [Body Font] | 16px | 400 | 1.6 | 0 |
| body-md | [Body Font] | 14px | 400 | 1.6 | 0 |
| body-sm | [Body Font] | 13px | 400 | 1.5 | 0 |
| label-lg | [Label Font] | 14px | 500 | 1.3 | 0.02em |
| label-md | [Label Font] | 12px | 500 | 1.3 | 0.04em |
| label-sm | [Label Font] | 11px | 500 | 1.2 | 0.06em |
| code | JetBrains Mono | 13px | 400 | 1.5 | 0 |

---

## Part 2: DESIGN.md Content
Upload this markdown content to Stitch via `upload_design_md` to define the app's identity, visual constraints, and design philosophy:

```markdown
# [Product Name] — Design System

## Product Identity
[1-2 paragraphs detailing what the product does, who it is for, its core technical stack, and the target market. State clearly that the design should look like a real, polished, professional product — not a school project or generic template.]

## Design Philosophy
### Core Principles
1. **Clean over clever**: No gratuitous decoration. Every pixel must earn its place.
2. **Content-first**: Data and text are the stars. Let numbers, content, and charts speak.
3. **Systematic spacing**: Strict 4px base unit grid. Generous whitespace between sections.
4. **Quiet confidence**: The design should feel expensive without being loud. Flat solid surfaces, thin 1px borders, zero box-shadows except for floating overlays.
5. **Zero AI aesthetics**: No rainbow gradients, no floating particles, no glassmorphism, no "glow" neon shadows, no animated orbs.

### What to AVOID
- Glassmorphism / frosted glass / backdrop-filter blur panels
- Floating gradient orbs, animated blobs, or particles in the background
- Gradient text or rainbow accent colors
- Excessive glow / neon box-shadows
- Floating bounce animations on static content
- Oversized rounded corners (keep <= 12px for cards)
- Emojis as primary iconography in data-dense views

### What to EMBRACE
- Flat, solid background surfaces with clear hierarchy (base -> surface -> elevated)
- Thin, subtle 1px borders for card separation
- Focused 2-color accent palette (primary brand + accent for positive/state indicators)
- Tight, purposeful typography with clear visual hierarchy
- Single vector icon family (e.g. Lucide React at 1.5px stroke, or Material Symbols Outlined)
- Data tables, metric cards, and progress bars that feel native to high-end SaaS dashboards
- Micro-interactions: subtle border color transitions and background hover shifts

## Color System
### Dark Mode (Primary)
| Token | Hex | Usage |
|---|---|---|
| bg-base | #0A0A0F | Main app background |
| bg-surface | #111117 | Cards, panels, sidebar |
| bg-elevated | #1A1A22 | Inputs, nested cards, table rows on hover |
| bg-hover | #22222D | Hover states |
| border-subtle | #1F1F2A | Default card and panel borders |
| border-strong | #2D2D3A | Emphasized borders, focus rings |
| text-primary | #F5F5F7 | Headings, primary content |
| text-secondary | #9CA3AF | Body text, descriptions |
| text-tertiary | #6B7280 | Labels, captions, placeholders |
| primary | [Primary Hex] | Primary buttons, active states, key links |
| primary-hover | [Primary Hover] | Hover state of primary buttons |
| primary-subtle | rgba(..., 0.1) | Primary tinted container backgrounds |
| accent (success) | #2DD4A8 | Positive states, success badges |
| warning | #F59E0B | Caution alerts, moderate thresholds |
| danger | #EF4444 | Critical alerts, negative returns, errors |

## Typography
- **Headings**: [Headline Font] (weight 600-700)
- **Body**: [Body Font] (weight 400-500)
- **Code/Mono**: JetBrains Mono
- **Numbers/Data**: [Font] Tabular Figures (`font-variant-numeric: tabular-nums`)

## Iconography
- **Icon Library**: [Lucide React / Material Symbols Outlined]
- **Style**: Outlined, 1.5px stroke width
- **Default Sizes**: 16-18px for inline, 20px for card headers, 24px for page headers
- **Color**: Matches text-secondary by default, primary or accent when active

## Spacing & Layout
- **Base unit**: 4px
- **Content max-width**: 1200px, centered (or full viewport for workspaces)
- **Section gap**: 24px between major sections
- **Card padding**: 16px-24px
- **Input height**: 40px
- **Button heights**: 36px (sm), 40px (md), 44px (lg)

## Component Patterns
### Cards
- Background: bg-surface
- Border: 1px solid border-subtle
- Border radius: 8px (max 12px)
- No box-shadow (flat)
- Hover: border-color transitions to border-strong

### Buttons
- Primary: solid bg-primary, white text, 8px radius, no shadow
- Secondary/Ghost: transparent bg, 1px border-subtle, text-secondary
- Destructive: bg-danger for irreversible actions

### Inputs
- Background: bg-elevated
- Border: 1px solid border-subtle
- Focus: border-color -> primary, 2px ring in primary-subtle
- Border radius: 8px
- Placeholder: text-tertiary
```

---

## Part 3: Per-Screen Generation Prompts
*Copy-paste each prompt below directly into Stitch's `generate_screen_from_text` tool. Generate in sequential order. Device type: DESKTOP.*

### Screen 1: [Screen Title, e.g. Landing Page]
```
Design a premium, minimal [Screen Title] for "[Product Name]" — [1-sentence description].
LAYOUT (top to bottom):
1. TOP NAV BAR (56px):
   - Left: Logo mark + "[Product Name]" wordmark
   - Right: Navigation links or primary CTA button
2. HERO / MAIN CONTENT:
   ...
3. ...
STYLE CONSTRAINTS:
- Background: solid bg-base, NO orbs, NO gratuitous gradients, NO animated blobs
- Flat cards, 1px subtle borders, no box-shadows
- Consistent Lucide vector icons in tinted containers
```

[Repeat for Screen 2, Screen 3, ... through all discovered routes]

---

## Part 4: Code Implementation & Refactoring Roadmap
Step-by-step instructions to translate the generated Stitch specifications into the codebase:
1. **Design Tokens**: Update CSS custom properties in `globals.css` / theme config to match Stitch tokens.
2. **Eliminate Slop**: Remove background orbs, frosted glass classes, and emoji literals across views.
3. **Typography & Layout**: Standardize font imports, fix viewport lock on app-style routes, dock input bars.
4. **Component Alignment**: Update cards, buttons, and tables to use the unified 1px border and flat elevation tokens.
