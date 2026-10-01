# The Empty Pen Diagnostic Checklist
> Heuristic Code Patterns & Smells for Detecting Hollow Features, Disconnected Flows, and Illusionary Architecture.

Use this checklist during **Step 1 & Step 2** of the `empty-pen-auditor` workflow. Run ripgrep/searches and manual code audits across these 5 categories.

---

## Category 1: The "Empty Pen" (Hollow Features & Dead-Ends)

An **Empty Pen** is any UI or feature that exists to *look* functional or check a box, but possesses no actual substance, transactionality, or permanence.

### 1.1 Input Void / Dropped Parameters
- **Symptom:** UI forms collect user input (text, numbers, checkboxes), but the API route or mutation handler omits fields during destructuring or database insertion.
- **How to detect:**
  - Compare the state in the frontend form (e.g. `formData = { name, email, role, phone, budget }`) against the API route payload:
    ```javascript
    // Form sends: { name, email, role, phone, budget }
    // API route extracts:
    const { name, email } = await req.json(); // ⚠️ role, phone, budget silently dropped!
    ```
  - Check Onboarding flows: Does the app ask 10 questions during onboarding and then throw away 8 of them?

### 1.2 Phantom / Cosmetic Settings
- **Symptom:** Settings or preferences dropdowns exist (e.g., Currency: USD/EUR/INR, Theme, Notification preferences), but changing them changes nothing in the app.
- **How to detect:**
  - Search for references to the setting key across the codebase.
  - If a setting (e.g. `currency`) is stored in the user profile, grep for `profile.currency`. If it is never used in calculation formulas, formatting helpers, or display components, it is a phantom setting.

### 1.3 Ghost Doors & Identity Schizophrenia
- **Symptom:** Authentication screens (Login, Signup, Forgot Password, JWT tokens, bcrypt) exist, but the database repositories hardcode a single tenant or static user ID (`master_user`, `admin`, `default_user`).
- **How to detect:**
  - Inspect repository files and queries: Look for hardcoded IDs:
    ```javascript
    const query = { userId: 'master_user' }; // Hardcoded single-user
    ```
  - Check route middleware: Is auth check bypassed (`return NextResponse.next()`) despite login pages existing?
  - Test registration: If a new user signs up, do they see their own empty account, or do they see the hardcoded master user's data?

### 1.4 Static "Progress" Trackers
- **Symptom:** Goal trackers, progress bars, streaks, or level badges that can never change because there is no write mechanism, increment function, or time-decay logic.
- **How to detect:**
  - Check if the entity has a ledger or transaction log. If an entity only has `current` and `target` with no history array or deposit/progress API, it's a static display masquerading as a tracker.

---

## Category 2: Disconnected Islands (Broken Financial & Data Realities)

### 2.1 The "Thin Air" Dilemma (No Balance or Inventory Conservation)
- **Symptom:** Users can perform resource-consuming actions (invest money, allocate budget, spend credits, purchase inventory) without debiting an actual balance or pool.
- **How to detect:**
  - When an asset/goal increases, does another balance decrease?
  - When an asset is sold/deleted, do proceeds go into a cash/reserve balance, or do they vanish?
  - Check formula for Net Worth / Total Balance: Does it only sum active investments while ignoring liquid cash?

### 2.2 Budget & Capacity Collisions
- **Symptom:** Two or more independent features compete for the same user resource without cross-validation.
- **How to detect:**
  - Sum the recurring commitments across modules (e.g. Goal SIPs + Portfolio SIPs + Loan EMIs).
  - Compare this sum against the user's declared Surplus / Disposable Income (`income - expenses`).
  - If Total Commitments > Surplus, does the UI warn the user, or do both modules display green success badges?

### 2.3 Unsafe Falsy Masking Anti-Pattern (`||` vs `??`)
- **Symptom:** When a user legitimately deletes data, resets balances to 0, or has 0 items, the UI treats `0` as falsy and displays hardcoded mock demo data.
- **How to detect:**
  - Look for patterns like:
    ```javascript
    const netWorth = totalValue || 580000;      // ⚠️ 0 becomes 580,000!
    const activeGoals = goalsCount || 3;       // ⚠️ 0 becomes 3!
    const items = list.length > 0 ? list : DEMO_MOCK_ITEMS; // ⚠️ Clean empty state impossible!
    ```
  - Replace with nullish coalescing `??` or explicit `list.length === 0` empty-state UI cards.

---

## Category 3: Code & Architecture Contract Audit

### 3.1 Single Source of Truth (SSOT) Divergence
- **Symptom:** The exact same business metric (e.g. Health Score, Risk Level, Credit Score, Net Worth) is computed in two different places using different formulas or weights.
- **How to detect:**
  - Grep for formula names (e.g. `healthScore`, `calculateRisk`, `netWorth`).
  - Check if an API route computes it one way for the UI, while an AI tool or background worker computes it another way.

### 3.2 Thread-Blocking & Event Loop Freezes
- **Symptom:** Node.js server routes calling synchronous child processes or heavy CPU tasks.
- **How to detect:**
  - Search for `execSync`, `spawnSync`, `fs.readFileSync` inside Next.js API route handlers or server actions.
  - Check if external API calls lack timeouts or fallback error boundaries.

### 3.3 Public Unauthenticated Cron/Admin Gateways
- **Symptom:** Heavy batch endpoints or AI generation routes (`/api/cron/...`, `/api/admin/...`) exposed to public POST/GET requests without secret tokens or authentication.
- **How to detect:**
  - Check `app/api/cron/` or administrative webhooks. Does the handler verify an `Authorization: Bearer <CRON_SECRET>` header?

### 3.4 Zombie Directories & Duplicate Singletons
- **Symptom:** Multiple copies of database connectors or abandoned legacy folders from previous project phases.
- **How to detect:**
  - Check for multiple `mongodb.js`, `db.ts`, or duplicate repository folders (`src/lib/repositories/` vs `src/db/`).
  - Grep for directory names in codebase imports: If an entire folder (e.g. `src/data/`) has 0 references, it is dead weight.

---

## Category 4: Customer Mental Model & Cognitive Overload

### 4.1 Misleading Financial / Domain Terminology
- **Symptom:** Conflating everyday living expenses with debt or using technical terms incorrectly.
- **How to detect:**
  - Does the app divide total living expenses by income and label it "Debt-to-Income (DTI)"? (DTI is strictly Loan EMIs / Income).
  - Does the app treat 15-year locked-in retirement funds (like PPF in India) as liquid emergency cash?

### 4.2 Academic / Algorithm Overload
- **Symptom:** Dumping complex statistical outputs (e.g. Monte Carlo p5/p95 confidence intervals, DAG hop propagation matrices) directly onto non-technical end users without a plain-language translation or recommended action.
- **How to detect:**
  - Ask: *"Can an average non-technical user immediately tell what button to click or what real-world decision to make from this card?"* If the answer is no, it's academic bloat.

### 4.3 AI Memory Black Box
- **Symptom:** The AI system extracts facts about the user into long-term storage, but the user has no UI to edit, audit, or delete inaccurate memories.
- **How to detect:**
  - Inspect the Settings/Memory page: Are memory facts rendered as read-only text without delete or edit buttons?

---

## Category 5: The Viva / Stakeholder Defense Matrix

Anticipate the 5 most lethal questions an examiner, interviewer, or technical investor will ask:
1. **The Live Data Attack:** *"Where does your live data come from? If an external API is down or not connected, how does the app behave?"*
2. **The Math / Definition Attack:** *"Why did you calculate [Metric X] this way? That contradicts standard industry definitions."*
3. **The SSOT Discrepancy Attack:** *"Why does Page A show Score X, while the AI Chat reports Score Y for the same user?"*
4. **The Security & Auth Attack:** *"Why is there a login screen if your database queries hardcode a static tenant?"*
5. **The Heuristic vs AI Defense:** *"Are these model weights/rules learned from empirical data or hardcoded heuristics?"*
