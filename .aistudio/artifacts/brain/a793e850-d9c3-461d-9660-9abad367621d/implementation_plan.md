# Discover "Grooms / Brides" Toggle & Continuity Plan

Refine the Discover **"Who are you hoping to meet?"** selector by removing the **All** option so users toggle cleanly between **Grooms** and **Brides**, defaulting first-time visitors to **Grooms**, persisting explicit selections across visits in local storage, and automatically aligning once to the opposite gender if a newly signed-in member creates a biodata without ever having toggled manually.

## User Review & Critical Decisions

> [!IMPORTANT]
> All product preferences were confirmed during clarification. Review the summary below and click **Proceed** to apply these changes.

- **Confirmed — Filter & Empty-State Reset**: Clicking **Reset** (in More Filters) or the empty-state reset button preserves the active **Grooms** or **Brides** selection and clears only secondary filters (search text, age range, religion, mother tongue, marital status, diet, verified only).
- **Confirmed — Smart One-Time Opposite-Gender Alignment**: If a user has **never** manually tapped the Grooms/Brides toggle and signs in with (or saves) a biodata, Discover automatically switches once to the opposite gender (`Brides` for a Groom, `Grooms` for a Bride). Any manual tap always takes precedence and is remembered.
- **Confirmed — Persistence Scope**: Persist only the user's explicit **Grooms / Brides** choice in browser `localStorage` (not the Sort dropdown), with graceful fallback to **Grooms** if storage is unavailable or contains an invalid value.

---

## 1. Overview & Core Concept

- **What It Does**: Replaces the 3-way **All / Grooms / Brides** segmented control on Discover with a focused 2-way **Grooms / Brides** control that matches real marriage-search intent and remembers the user's choice between sessions.
- **Target Audience**: First-time visitors exploring Discover and returning members browsing matches across sessions.
- **Key Value**: Eliminates irrelevant mixed-gender cards on first load, removes the awkward "All" state from reset buttons, and provides seamless continuity across page reloads and repeat visits.

---

## 2. User Experience & Visual Design

### Key User Flows
1. **Brand-New Visitor (No Saved Choice)**:
   - Opens Discover → **Grooms** is selected by default in the segmented toggle (`Grooms | Brides`).
   - Only Groom profiles appear immediately.
2. **Manual Switch & Continuity**:
   - User taps **Brides** (or **Grooms**) → Discover updates immediately and saves that explicit choice to `localStorage`.
   - Reloading the page, closing the tab, or returning later restores that exact selection immediately on first paint (zero flicker).
3. **New Member Creates or Signs Into a Biodata (Never Manually Toggled)**:
   - A new Groom signs in (or saves his own biodata as `Groom`) without ever having tapped the toggle → Discover detects no manual override exists and automatically switches once to **Brides** so he sees relevant matches right away.
   - If a Bride signs in without having toggled, Discover keeps **Grooms**.
   - Once the user explicitly taps either toggle button, their manual choice is saved and never overwritten by auto-alignment.
4. **Resetting Filters & Empty State**:
   - If secondary filters (city, age, religion, etc.) yield zero results, tapping **Reset** or the empty-state reset button clears those secondary filters while keeping the active **Grooms** or **Brides** tab selected.

### Visual & Interaction Polish
- **Segmented Control**: Keeps the existing crisp Apple-inspired `#F2F2F7` pill tray with `#FFFFFF` elevated active segment (`#1D1D1F` active text, `#6E6E73` inactive text), now cleanly balanced as a 2-button control (**Grooms** first, **Brides** second).
- **Accessibility**: Add `role="group"` with an accessible label tied to the "Who are you hoping to meet?" heading and `aria-pressed` on each toggle button.
- **No Unnecessary Churn**: All 13 language translations for `Grooms` and `Brides` already exist and remain intact.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Client `localStorage` vs. Firestore Preference Storage**
  - *Chosen Approach*: Store the explicit selection in `localStorage` under a dedicated versioned key (wrapped in safe `try/catch` for private-browsing/iframe environments).
  - *Why*: Works identically for signed-out visitors and signed-in members, initializes synchronously on first render with zero layout shift, and requires zero Firestore reads, writes, or security-rule changes.
  - *Alternatives Considered*: Persisting in Firestore (rejected because guests have no UID, it adds latency before first render, and increases database quota usage).

- **Decision 2 — Strict 2-State Gender Filter Type**
  - *Chosen Approach*: Narrow the Discover gender filter from `'All' | 'Bride' | 'Groom'` to `'Bride' | 'Groom'` everywhere in the Discover filter pipeline and recommendation sort context.
  - *Why*: Makes it impossible at compile time for any reset handler or future edit to accidentally reintroduce `'All'` and leave both buttons deselected.
  - *Alternatives Considered*: Leaving `'All'` in the type and only hiding the button (rejected because reset handlers could drift back into an invalid visual state).

- **Decision 3 — Distinguishing Auto-Default vs. Explicit User Choice**
  - *Chosen Approach*: Only write to `localStorage` when the user **explicitly taps** Grooms or Brides. Absence of a saved key signals "no manual choice yet", enabling the one-time opposite-gender alignment when `myProfile` loads.
  - *Why*: Ensures a Groom who lands on the default **Grooms** view and signs in immediately is thoughtfully switched to **Brides**, while a parent or member who explicitly chose **Grooms** or **Brides** always gets their exact choice respected.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### State & Continuity Flow Diagram

```text
┌─────────────────────────────────────────────────────────────┐
│                    App Initialization                       │
│  Read saved gender preference from localStorage (try/catch) │
│    • 'Bride' or 'Groom' found -> use saved + mark manual    │
│    • Missing / invalid        -> default 'Groom' (auto)     │
└───────────────────────────┬─────────────────────────────────┘
                            │
        ┌───────────────────┴───────────────────┐
        ▼                                       ▼
┌──────────────────────────────┐  ┌─────────────────────────────┐
│  User Taps Grooms / Brides   │  │  myProfile Loads / Saves    │
│  • Update filters.gender     │  │  • If NO manual choice yet  │
│  • Mark manual override true │  │    and not yet auto-aligned │
│  • Save to localStorage      │  │    -> set opposite gender   │
└──────────────┬───────────────┘  └──────────────┬──────────────┘
               └───────────────┬─────────────────┘
                               ▼
┌─────────────────────────────────────────────────────────────┐
│               Discover Filtering & Reset                    │
│  • Always filters profiles strictly by filters.gender       │
│  • Reset & Empty-State Reset keep filters.gender unchanged  │
│    and clear only city/age/religion/tongue/status/diet/ver  │
└─────────────────────────────────────────────────────────────┘
```

### Data Model & Interactive Handlers
- **Filter State**: Narrow `filters.gender` to `'Bride' | 'Groom'`, initialized via a pure helper that safely reads `localStorage` and falls back to `'Groom'`.
- **Manual Toggle Handler**: Clicking **Grooms** or **Brides** updates `filters.gender`, flags the user as having made an explicit choice, and writes `'Groom'` or `'Bride'` to `localStorage`.
- **One-Time Profile Alignment Effect**: Watches `myProfile?.gender`; if no explicit choice exists in state/storage and alignment hasn't run for that profile, updates `filters.gender` to `myProfile.gender === 'Groom' ? 'Bride' : 'Groom'` without overwriting storage.
- **Filter Reset Handlers**: Both the **Reset** button inside More Filters and the **Empty-State Reset** button preserve `prev.gender` while resetting all secondary filters to their clean defaults.
- **Sort Context Cleanup**: Update the recommendation scorer's `genderFilter` typing to `'Bride' | 'Groom'` (removing the now-unreachable `'All'` branch cleanly).
