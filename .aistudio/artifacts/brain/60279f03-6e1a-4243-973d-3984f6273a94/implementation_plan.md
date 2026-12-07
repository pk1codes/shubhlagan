# Complete Sample Profiles: 2nd Photos, Deep Compatibility & Live WhatsApp Helpline

Complete all 5 curated sample profiles on Shubh Lagan with a matching second candid lifestyle photo, refreshed ₹5L-stepped salary brackets, verified 4-pillar Deep Compatibility data (3 horoscope-matched and 2 open), and direct WhatsApp routing to the customer-care helpline (`+91 77383 38877`) so users can experience real gallery browsing, compatibility reports, and WhatsApp outreach end to end.

## User Review & Critical Decisions

> [!IMPORTANT]
> All core product decisions were confirmed during clarification. Please review the scope below and click **Proceed** to generate the 5 second photos and apply the updates.

- **Confirmed — 2nd Photo Style**: Generate a consistent second **candid lifestyle portrait** of the **same person** for each existing sample profile (using each profile's existing portrait as visual reference).
- **Confirmed — Profile Count**: Keep and complete the **existing 5 sample profiles only** (Ananya Sharma, Dr. Arjun Mehta, Meera Iyer, Kabir Malhotra, Zoya Khan).
- **Confirmed — Deep Compatibility & Salary Data**: Preserve the realistic mix (**3 profiles with Horoscope Guna Milan enabled**, **2 profiles open on horoscope**) across all 17 compatibility dimensions, and update legacy income labels to the current ₹5L-stepped brackets.
- **Confirmed — Real WhatsApp Helpline UX**: Route WhatsApp connect on all 5 sample profiles directly to **`+917738338877`** (Shubh Lagan helpline) with a pre-filled intro message identifying the profile, while keeping a clear, honest helpline note above the button.

---

## 1. Overview & Core Concept

- **What It Does**: Upgrades the 5 sample profiles from single-photo showcase cards into complete, realistic biodatas featuring dual-photo galleries, current salary steps, full 4-pillar compatibility reports (when viewed by any signed-in user who has saved their own Deep Compatibility), and one-tap direct WhatsApp messaging to the live Shubh Lagan customer-care helpline.
- **Target Audience**: First-time visitors and newly registered members exploring Discover before connecting with other real members.
- **Key Value**: Lets users immediately test every signature Shubh Lagan workflow—switching between 2 photos on cards and inside the detail sheet, inspecting Ashtakoota Guna Milan and 4-pillar compatibility rings/alignments, sorting by **Recommended**, and experiencing a genuine direct WhatsApp conversation handled by customer care instead of a dead-end generic share dialog.

---

## 2. User Experience & Visual Design

### Key User Flows
1. **Discover Card Browsing**:
   - Each of the 5 sample cards now displays the **2-photo switcher** (subtle pagination dots and tap/click toggle between the primary portrait and the candid lifestyle second photo).
   - Signed-in users with Deep Compatibility saved see the live **compatibility % badge** on each sample card and see sample profiles ranked accordingly under **Sort: Recommended**.
2. **Profile Detail & Compatibility Report**:
   - Opening any sample profile reveals the **side-by-side 2-photo portrait gallery** (`3:4` aspect ratio, clean rounded framing).
   - Directly beneath the gallery, the **Deep Compatibility Snapshot** displays either the viewer's full personalized percentage ring, 4-pillar breakdown (including expandable 36-Guna Ashtakoota Koota table on the 3 horoscope-matched profiles), "Where you align", and "Worth discussing early" highlights—or a clean trait summary + prompt to complete Deep Compatibility if the viewer hasn't filled theirs yet.
3. **Direct WhatsApp Connect via Helpline**:
   - Below the biodata, the user can review or edit their respectful intro message and tap **Connect via WhatsApp**.
   - Instead of opening a blank contact picker, WhatsApp opens a **direct chat with `+91 77383 38877`** pre-populated with the user's intro message and the sample profile's name, city, and summary so customer care can respond seamlessly.
   - If signed in, the sent intro is also logged in the user's Sent Intros history as before.

### Visual Identity & Photography Direction
- **Aesthetic Direction**: Warm, editorial, natural-light Indian portrait photography matching Shubh Lagan's crisp porcelain (`#FBFBFD`) and crimson (`#C81E4A`) aesthetic—never overly polished stock studio gloss.
- **Identity Continuity (5 Candid Lifestyle Second Photos, `3:4` portrait)**:
  - **Ananya Sharma (Mumbai · Principal Architect)**: Same woman in a warm, sunlit architectural studio with sketches and daylight.
  - **Dr. Arjun Mehta (Delhi NCR · Cardiologist)**: Same man in relaxed smart-casual linen attire at a sunlit outdoor garden cafe.
  - **Meera Iyer (Chennai · Classical Pianist & Educator)**: Same woman in natural afternoon light beside an acoustic piano in a warm South Indian home setting.
  - **Kabir Malhotra (Bengaluru · Staff Software Engineer)**: Same man at a leafy Indiranagar outdoor coffee patio in relaxed smart-casual wear.
  - **Zoya Khan (Hyderabad · Lead Product Designer)**: Same woman at a sunlit artisan cafe table with a design sketchbook and filter coffee.
- **Honest Microcopy**: Update the sample-profile WhatsApp helper note across all 13 supported languages so users clearly understand the message connects with Shubh Lagan's WhatsApp helpline (`+91 77383 38877`) for assisted replies.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Client-Only Concierge WhatsApp Field vs. Firestore Storage**
  - *Chosen Approach*: Attach `+917738338877` strictly as a client-only helpline contact field on the 5 curated sample profiles, keeping real member profiles' private WhatsApp numbers locked in Firestore's isolated private subcollection.
  - *Why*: Delivers a real, direct WhatsApp UX on sample profiles with zero changes to Firestore security rules and zero risk of exposing private user PII.
  - *Alternatives Considered*: Seeding fake user accounts into Firestore (rejected because it pollutes real member counts, moderation logs, and auth UIDs).

- **Decision 2 — Single Parallel Batch of 5 Reference-Guided Portrait Generations**
  - *Chosen Approach*: Generate all 5 second photos in one parallel batch (`3:4` aspect ratio), passing each person's existing first portrait as an identity reference.
  - *Why*: Preserves facial consistency between Photo 1 and Photo 2, stays within the 6-image generation cap, and avoids mismatched stock faces.
  - *Alternatives Considered*: Reusing generic unlinked portraits (rejected because mismatched faces immediately break user trust in matchmaking).

- **Decision 3 — Refreshing Legacy Income Brackets on Sample Profiles**
  - *Chosen Approach*: Map the 5 sample profiles from older wide brackets (`₹10–20`, `₹20–35`, `₹35–50`, `₹50 LPA+`) to matching modern ₹5L-stepped values (`₹15–20 LPA`, `₹25–30 LPA`, `₹40–45 LPA`, `₹55–60 LPA`).
  - *Why*: Keeps Discover filters, Salary sorting, and localized income formatting 100% consistent with real member profiles.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### System & Data Flow Diagram

```text
┌──────────────────────────────────────────────────────────────┐
│                Curated Sample Profiles (5)                   │
│  • 2 consistent portraits (photoUrl + new candid photoUrl2)  │
│  • Updated ₹5L-stepped annualIncome                          │
│  • Verified 17-field compatibility (3 Astro + 2 Open)        │
│  • Public concierge helpline WhatsApp (+917738338877)        │
└───────────────────────────┬──────────────────────────────────┘
                            │ merged behind real Firestore members
                            ▼
┌──────────────────────────────────────────────────────────────┐
│              Discover Feed & Recommendation Sort             │
│  • Real members ranked above sample profiles                 │
│  • Deep Compatibility (+44 pts max) boosts Recommended rank  │
│  • Profile cards show 2-photo toggle + live match % badge    │
└───────────────────────────┬──────────────────────────────────┘
                            │ tap card to open detail sheet
                            ▼
┌──────────────────────────────────────────────────────────────┐
│                   Profile Detail Sheet                       │
│  ┌──────────────────────────┐  ┌───────────────────────────┐ │
│  │  Side-by-Side 2-Photo    │  │  Deep Compatibility       │ │
│  │  3:4 Portrait Gallery    │  │  Snapshot (4 Pillars +    │ │
│  └──────────────────────────┘  │  36-Guna Ashtakoota)      │ │
│                                └───────────────────────────┘ │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │  Direct WhatsApp Composer                               │ │
│  │  • Sample profile -> wa.me/917738338877?text=<intro>    │ │
│  │  • Real member    -> gated mutual-interest flow (same)  │ │
│  │  • Signed-in click logs to user's Sent Intros           │ │
│  └─────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
```

### Data Model & State Mapping
- **Profile Shape**: Add an optional client-only helpline WhatsApp property for curated sample profiles (strictly excluded from Firestore member writes so security rules remain untouched).
- **Sample Profile Completion**:
  - Ananya Sharma: `₹25–30 LPA`, candid studio 2nd photo, full 4-pillar compatibility (`match_horoscope`, Rohini / Vrishabha / Non-Manglik), `+917738338877`.
  - Dr. Arjun Mehta: `₹40–45 LPA`, outdoor cafe 2nd photo, full 4-pillar compatibility (`match_horoscope`, Shravana / Makara / Non-Manglik), `+917738338877`.
  - Meera Iyer: `₹15–20 LPA`, piano/veranda 2nd photo, full 4-pillar compatibility (`match_horoscope`, Hasta / Kanya / Anshik Manglik), `+917738338877`.
  - Kabir Malhotra: `₹55–60 LPA`, Indiranagar coffee patio 2nd photo, 3-pillar + open astro compatibility (`open`), `+917738338877`.
  - Zoya Khan: `₹25–30 LPA`, artisan cafe sketchbook 2nd photo, 3-pillar + open astro compatibility (`open`), `+917738338877`.
- **Interactive Handlers**:
  - **2-Photo Toggle**: Card tap/dot buttons cycle between `photoUrl` and `photoUrl2`; opening the sheet renders both in a 2-column `3:4` grid with `referrerPolicy="no-referrer"`.
  - **Direct Helpline Connect**: When a sample profile includes the concierge WhatsApp number, the WhatsApp button builds a direct `wa.me/917738338877` URL containing the editable intro message plus the profile summary, while retaining the Copy Intro button, Shortlist toggle, and Sent Intros logging for signed-in users.
  - **13-Language Copy Sync**: Update the sample-profile WhatsApp note across all 13 language bundles so it accurately communicates that messages go to the Shubh Lagan WhatsApp helpline (`+91 77383 38877`).
