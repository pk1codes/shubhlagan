# Deep Compatibility Framework & Visual Match Snapshot

Add an optional, expandable **Deep Compatibility & Values** section inside **My Biodata** covering **Indian Astro Matchmaking**, **Modern Psychological Fit**, **Family Compatibility**, and **Economic Needs & Goals**—powering sharper **Recommended** rankings and an Apple-clean **Visual Couple Compatibility Snapshot** across profile detail sheets and discovery cards.

---

### User Review & Critical Decisions

> [!IMPORTANT]
> This plan reflects your confirmed choices and incorporates a full UX, privacy, and matchmaking critic review. Please review and approve to begin implementation.

- **Confirmed Decision 1 — Astro Input Style**: Support **Quick Nakshatra / Manglik** selectors alongside an optional **Birth Date, Time & Place auto-lookup helper**, plus an explicit **"Open / Not Applicable"** option for secular or multi-faith members.
- **Confirmed Decision 2 — Visual Snapshot Placement**: Present a concise **single-line compatibility summary** on discovery cards and an interactive **4-Pillar Visual Breakdown** inside the Profile Detail sheet.
- **Confirmed Decision 3 — Onboarding Integration**: House all deep compatibility selectors inside an **expandable "More Information / Deep Compatibility" drawer** inside **My Biodata** so initial onboarding stays fast while serious members can unlock sharper matches in under a minute.

---

### 1. Overview & Core Concept

- **What It Does**: Extends profile creation and match discovery beyond surface biodata (age, salary, city) into four practical, high-signal marriage compatibility dimensions:
  1. **Indian Astro Matchmaking**: Deterministic **36-Guna Ashtakoota** scoring (Varna, Vashya, Tara, Yoni, Graha Maitri, Gana, Bhakoot, Nadi) and Manglik alignment, with graceful **"Open / Flexible"** handling when astro matching is optional.
  2. **Modern Psychological Fit**: Fast visual traits for conflict resolution style, social/emotional energy, daily routine & wellness rhythm, and career-vs-couple balance.
  3. **Family Compatibility**: Post-marriage living setup (nuclear, joint, separate nearby), parental involvement style, children & parenting outlook, relocation/NRI openness, and cultural festival alignment.
  4. **Economic Needs & Compatibility**: Goes beyond raw income brackets to match financial philosophy (mindful saver, balanced, lifestyle-forward), dual-career expectations, home/asset milestones, and wedding spending outlook.
- **Target Audience & Persona**: Modern Indian brides, grooms, and involved family members comparing shortlisted partners visually without wading through dense essays.
- **Key Value**: Turns generic "Recommended" sorting into transparent, high-trust visual clarity—highlighting immediate alignments and gentle **"Worth Discussing Early"** prompts before families invest weeks in mismatched conversations.

---

### 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Expandable Deep Compatibility in My Biodata**: Below core biodata fields, an expandable card displays `Deep Compatibility & Values (Optional · Boosts Recommended)` with a visual completion meter (`0/4 Pillars Ready`). Opening it reveals 4 compact icon tabs—**Astro**, **Mindset**, **Family**, **Finances**—using 1-tap visual segmented cards (no long forms). Optional birth date/time/city fields auto-calculate **Rashi & Nakshatra** instantaneously on-device.
  2. **Scannable Card Summary (Discover Feed)**: When a signed-in viewer has filled out their profile, matching cards show **one clean unboxed metric line** below existing metadata (e.g., subtle hairline bar + `89% Fit · 28/36 Guna`, or `86% Values Fit` when astro is marked open)—preserving crisp portrait photography with zero badge clutter.
  3. **Visual Couple Compatibility Snapshot (Profile Detail Sheet)**:
     - **For Signed-In Members With Compatibility Set**: Opens with a contemporary visual card featuring an overall match ring, 4 color-coded horizontal pillar bars (**Astro**, **Mindset**, **Family**, **Finances**), an expandable 8-Koota Ashtakoota bar grid, **Instant Alignments** (check indicators), and **Worth Discussing Early** conversation starters (amber dot indicators).
     - **For Guests or Basic Profiles**: Displays the member's **Values & Lifestyle Visual Card** cleanly alongside a 1-tap prompt (`Add your preferences in My Biodata to unlock your 4-pillar couple score`).
- **Visual Identity & Theme**:
  - *Aesthetic Direction*: Warm Apple-editorial minimalism—visual meters, proportional bars, and crisp typographic contrast instead of cluttered scoreboards or text walls.
  - *Color Palette & Mood*: `#FBFBFD` off-white page surface, `#F2F2F7` segmented tracks, `#FFFFFF` elevated cards with `1px` `rgba(0,0,0,0.06)` borders, `#1D1D1F` primary ink, `#C81E4A` signature crimson accent, `#15803D` semantic green for alignments, and `#B45309` subtle amber for discussion prompts.
  - *Typography & Hierarchy*: Display scores in `tabular-nums` semibold sans/display type (`24px–28px`), crisp `12px–13px` unboxed visual bar labels, balanced wrapping across all 13 Indian scripts, and strict single-line segmented controls (`whitespace-nowrap`).
  - *Component Styling & Layout*: Minimum `44px` mobile touch targets across all tap-cards and pillar tabs, compact 2-column visual trait grids inside detail sheets, and responsive accordion transitions.
- **Interactive Feedback & Motion**: Tapping any pillar tab or birth auto-calculator updates Nakshatra/Rashi and the completion meter immediately (`<= 200ms`); expanding the Ashtakoota breakdown animates smoothly without shifting modal scroll position.

---

### 3. Key Product Decisions & Trade-Offs (Critic Review)

- **Decision 1 — Compute Birth Chart Attributes Locally Without Storing Raw Birth Time Publicly (Privacy Critic Catch)**
  - *Chosen Approach*: When a user optionally enters Birth Date, Time, and City to find their Nakshatra & Rashi, compute Moon longitude/Nakshatra/Rashi **100% locally in-browser** and save only derived compatibility attributes (`nakshatra`, `rashi`, `manglikStatus`) on the public profile. Raw exact birth date/time is never persisted to public profile documents.
  - *Why*: Exact birth date, time, and birthplace constitute sensitive identity and astrological PII. Deriving the Moon sign/Nakshatra locally delivers instant horoscopic accuracy with zero extra privacy exposure or external paid API dependencies.
  - *Alternatives Considered*: Storing raw birth timestamps publicly or calling third-party astrology APIs—rejected due to privacy leakage, latency, and recurring API costs.

- **Decision 2 — Graceful "Open / Not Applicable" Astro Handling Across Faiths (Inclusivity Critic Catch)**
  - *Chosen Approach*: Include an explicit **"Open / Horoscope Optional"** setting in the Astro pillar. If either member selects it (common among Sikh, Muslim, Christian, secular, or flexible Hindu/Jain users), the overall compatibility percentage dynamically re-weights **Mindset + Family + Finances** so Astro shows `"Astro: Open / Optional"` rather than dragging the match percentage down.
  - *Why*: Penalizing members who don't match horoscopes would distort **Recommended** rankings and alienate non-astrology users.
  - *Alternatives Considered*: Treating missing astro data as `0/36 Guna`—rejected because it produces misleadingly low scores between otherwise ideal couples.

- **Decision 3 — Anti-Slop Visual Snapshot vs. Text Walls or Badge Clutter (Design Critic Catch)**
  - *Chosen Approach*: Limit discovery cards to **one subtle visual metric line** and reserve rich visual comparisons (overall harmony ring, 4 proportional bars, expandable 8-Koota meters, and concise alignment/discussion strips) for the Profile Detail modal.
  - *Why*: Multi-pill clusters or mini dashboards on feed cards degrade photography and feel cluttered on mobile (`375px`). Progressive disclosure keeps browsing serene while giving couples an engaging visual snapshot when they tap in.
  - *Alternatives Considered*: Showing 4 mini progress bars directly on every grid card—rejected for mobile visual density and card height bloat.

- **Decision 4 — Match Economic Mindset Instead of Raw Income Alone (Domain Critic Catch)**
  - *Chosen Approach*: Score Economic Compatibility across **savings vs. lifestyle philosophy**, **career/income expectation (dual-income vs. flexible vs. single-earner)**, **housing/asset priority**, and **wedding budget outlook**, complemented gently by financial parity context.
  - *Why*: Two partners with identical ₹25 LPA incomes still clash if one follows strict early-retirement saving while the other prefers lifestyle spending, or if their dual-income expectations differ.
  - *Alternatives Considered*: Scoring economic compatibility strictly by comparing salary brackets—rejected because income level alone rarely predicts financial harmony.

- **Decision 5 — Strict Backward-Compatible Optional Schema (Security & Migration Critic Catch)**
  - *Chosen Approach*: Group all deep compatibility fields under a single optional structured `compatibility` object with strict server-side key allowlists, enum validation, and zero breaking changes to existing profile records that lack deep compatibility yet.
  - *Why*: Existing published profiles and sample profiles must continue loading, editing, and passing strict security validation seamlessly without forcing immediate migration.
  - *Alternatives Considered*: Making all 15 new compatibility fields mandatory top-level keys—rejected because it would break legacy profiles and raise onboarding friction.

---

### 4. Technical Architecture & Data Strategy

- **Architecture & Component Diagram**:

```
┌────────────────────────────────────────────────────────────────────────┐
│                    Expandable Onboarding (My Biodata)                  │
│  [ Astro (Nakshatra / Local Birth Lookup / Open) ]                     │
│  [ Mindset (Conflict, Social, Routine, Work-Life) ]                    │
│  [ Family (Living, Elders, Kids, Relocation, Traditions) ]             │
│  [ Finances (Money Style, Dual-Career, Assets, Wedding) ]              │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ Validates & persists optional
                                    │ `compatibility` map (no raw DOB/TOB PII)
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│               4-Pillar Compatibility & Ashtakoota Engine               │
│  • Local Moon/Nakshatra/Rashi Solver (when birth details given)        │
│  • 36-Guna Ashtakoota + Manglik Matrix (8 Koota sub-scores)            │
│  • Psychological + Family + Economic Weighted Match Calculators        │
│  • Dynamic Re-weighting (when Astro = Open or partial data exists)     │
│  • Generates Alignments + "Worth Discussing Early" Prompts             │
└───────┬──────────────────────────┬───────────────────────────┬─────────┘
        │                          │                           │
        ▼                          ▼                           ▼
┌───────────────────┐ ┌─────────────────────────┐ ┌──────────────────────┐
│ Recommended Sort  │ │  Discovery Card Line    │ │ Couple Visual Sheet  │
│ Blends core traits│ │ Single hairline summary │ │ Harmony ring, 4 bars,│
│ + 4-pillar match  │ │ ("89% Fit · 28/36 Guna")│ │ 8-Koota drawer &     │
│ without penalizing│ │ when viewer has profile │ │ alignment highlights │
│ unexpanded users  │ └─────────────────────────┘ └──────────────────────┘
└───────────────────┘
```

- **Data Model & State**:
  - **Extended Profile Compatibility Object (Optional)**:
    - *Astro*: `astroPreference` (`match_horoscope` | `open`), `nakshatra` (27 Janma Nakshatras or `unspecified`), `rashi` (12 Rashis or `unspecified`), `manglik` (`non_manglik` | `anshik` | `manglik` | `unsure`).
    - *Psychological*: `conflictStyle`, `socialEnergy`, `dailyRhythm`, `lifeBalance`.
    - *Family*: `livingSetup`, `elderInvolvement`, `childrenView`, `relocationOpenness`, `traditionStyle`.
    - *Economic*: `moneyStyle`, `careerExpectation`, `assetPriority`, `weddingOutlook`.
  - **Computed Compatibility Result (Ephemeral Client State)**:
    - `overallPercent` (0–100), `availablePillars`, `astroScore` (`gunaTotal / 36`, `kootas[8]`, `manglikNote`, `isApplicable`), `psychPercent`, `familyPercent`, `economicPercent`, `alignments[]`, and `discussEarly[]`.
  - **13-Language Localization**: All pillar titles, astro terms (27 Nakshatras, 12 Rashis, 8 Kootas), option labels, alignments, and discussion prompts translated across all 13 supported languages.
- **Interactive Component & State Mapping**:
  - **My Biodata Accordion Toggle & Tabs**: Expanding reveals pillar tabs; selecting options updates form state cleanly and recalculates completion (`X/4 Pillars`). Entering optional birth date/time/city auto-populates `rashi` and `nakshatra` via an inline `"Calculate Nakshatra"` control without transmitting raw birth timestamps to Firestore.
  - **Save & Validation Handler**: Sanitizes and validates every enum strictly on both client and Firestore security rules before persisting (`compatibility` remains optional so users can save basic biodata at any time).
  - **Curated Profiles Enrichment**: Sample community profiles include realistic deep compatibility profiles across Hindu, Jain, Sikh, and Muslim personas so anyone testing the app immediately experiences authentic visual compatibility breakdowns (including Ashtakoota Guna matching and `"Astro: Open / Optional"` scenarios).
  - **Recommended Sort Integration**: Blends existing core match signals (mother tongue, city/hometown, religion, age parity, verification) with the computed 4-pillar compatibility percentage (`+0` to `+40` weighted boost proportional to populated pillars) so matches with strong astro, psychological, family, and financial fit naturally surface at the top of **Recommended**.
- **Security & Rules Integrity**:
  - Update the Firestore entity blueprint, security specification, unit tests, and security rules together so `compatibility` keys, enum values, and size limits are strictly validated (`hasOnly` + enum allowlists) on both create and update, followed by ESLint security verification and rules deployment.
