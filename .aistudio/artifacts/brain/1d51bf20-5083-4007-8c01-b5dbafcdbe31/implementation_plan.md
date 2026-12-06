# Shubh Lagan — Input Ergonomics & Matrimony Copy Overhaul

Redesign the biodata form and app-wide copy so families and marriage seekers use effortless tap controls, India-first phone entry, and warm, everyday matrimonial language instead of awkward text inputs or developer jargon.

### User Review & Critical Decisions

> [!IMPORTANT] All four product directions below were confirmed during discovery and govern this plan directly.

- **Confirmed Decision 1 (Age & Height)**: Replace typed number and quote-heavy text fields with a `- / +` stepper for **Age** (`21–70`) and a clean **Height** dropdown showing both feet/inches and centimetres (e.g., `5'6" (168 cm)`).
- **Confirmed Decision 2 (Annual Income)**: Replace the coarse salary dropdown with a `- / +` stepper moving in **₹5 Lakh per annum steps**, while keeping quick access to `Prefer not to say` and `Homemaker / Studying`.
- **Confirmed Decision 3 (WhatsApp Number)**: Default the phone entry to **India (`+91`)** alongside a clean country-code dropdown for common NRI destinations (`USA/Canada +1`, `UK +44`, `UAE +971`, `Singapore +65`, `Australia +61`, etc.) paired with a plain mobile number box.
- **Confirmed Decision 4 (App-Wide Copy Cleanup)**: Strip developer and technical wording across every screen—including photo compression stats (`~35 KB`, `4.2 MB → 58 KB`), `EXIF`/`DNG (RAW)` jargon, Play Store/service-worker engineering copy, and technical security/notification wording—in all 13 Indian languages.

### 1. Overview & Core Concept

- **What It Does**: Upgrades profile creation, Discover filtering, profile viewing, notifications, and trust pages so every interaction feels natural for Indian brides, grooms, and parents.
- **Target Audience / Persona**: Indian marriage seekers and families across India and the NRI diaspora, including parents filling out biodatas on mobile phones in their preferred regional language.
- **Key Value**: Eliminates formatting friction (no typing `5'6"` or `+91` manually, no guessing salary brackets) and removes distracting technical clutter so the interface stays focused on finding a life partner.

### 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Age Stepper (`21–70`)**: Users tap `−` or `+` buttons flanking a crisp tabular readout (`27 yrs`) in `My Biodata`; Discover's age filter range also switches from tiny typed number boxes to friendly stepped controls.
  2. **Height Dropdown (`4'6"` – `6'8"`)**: Users open a familiar selector displaying `5'6" (168 cm)` so neither Indian families nor NRI users have to convert units or type quote marks. Existing custom height strings hydrate gracefully.
  3. **Salary Stepper (`₹5 Lakh` annual steps)**:
     - Centered `- / +` stepper (`min-h-[44px]` buttons) cycling cleanly through `Under ₹5 Lakhs / yr`, `₹5–10 Lakhs / yr`, `₹10–15 Lakhs / yr`, `₹15–20 Lakhs / yr` ... up to `₹95–100 Lakhs / yr` and `₹1 Cr+ / yr`.
     - Compact 1-tap secondary toggles or step positions right alongside it for `Prefer not to say` and `Homemaker / Studying` so users never have to step past them repeatedly.
  4. **India-First WhatsApp Input**:
     - Left compact `<select>` pre-selected to `🇮🇳 +91 (India)`, followed by major NRI codes (`+1`, `+44`, `+971`, `+65`, `+61`, `+49`, `+966`, `+974`, `+64`, `+60`, `+977`).
     - Right `inputMode="numeric"` phone field accepts a plain 10-digit number (`98765 43210`), automatically cleaning spaces, leading zeroes, or accidentally pasted `+91` prefixes.
  5. **Calm, Human Copy Everywhere**:
     - Photo upload cards drop `"Compressed in-browser"`, file extension lists, `"3:4"`, `"~35 KB"`, `"EXIF"`, and `"4.2 MB → 58 KB"`, replacing them with a gentle single sentence: *"Add 1 or 2 clear portrait photos. Location details are removed automatically for your privacy."*
     - The bottom app card drops service-worker, Web App Manifest, Digital Asset Links, and Bubblewrap developer copy, becoming a simple *"Save App to Your Phone"* prompt.
     - Notification banners, birth-date Kundali helper descriptions, profile sheet labels (`Annual Income` instead of `Annual Income (Economic)`), and privacy/security summaries use warm, everyday family language across all 13 supported Indian languages.

- **Visual Identity & Theme**:
  - *Aesthetic Direction*: Warm, Apple-clean minimalist matrimonial stationery consistent with the existing Shubh Lagan surface system—calm neutral off-white canvas, pure white elevated cards, and focused crimson accents strictly on primary calls to action.
  - *Color Palette & Mood*: Preserves existing tokens (`#FBFBFD` canvas, `#FFFFFF` structural surfaces, `#F2F2F7` segmented controls, `#1D1D1F` primary ink, `#6E6E73` secondary text, `#C81E4A` primary action accent, `#15803D` WhatsApp/confirmation green).
  - *Typography & Hierarchy*: Keeps the existing display/body font pairing with `tabular-nums` on every numeric readout (Age stepper, Height cm, Salary stepper, and WhatsApp digits) so stepping values never causes horizontal jitter.
  - *Component Styling & Layout*: Every stepper button, selector, and phone control respects a minimum `44px × 44px` touch hitbox for thumb ergonomics (`375px`–`430px` mobile up to `1440px` multi-column desktop), single-line `whitespace-nowrap` labels, and hairline borders (`border-black/10`) without static pill clutter.

- **Interactive Feedback & Motion**:
  - Disabled boundary cues at `21` / `70` years and min/max income steps.
  - Immediate visual state settling (`<= 150ms`) on stepper taps and clean validation messages written in everyday language.

### 3. Key Product Decisions & Trade-Offs

- **Decision 1 (Expanding Income Validation Safely in Firestore Rules)**:
  - *Chosen Approach*: Update the database validation rules and schema blueprint to accept the granular 5-Lakh annual tiers (e.g., `₹10–15 LPA`, `₹15–20 LPA`, ..., `₹95–100 LPA`, `₹1 Cr+`) **while keeping all 8 legacy income strings valid**, and display localized user-friendly phrasing (`₹10–15 Lakhs / yr`) in the interface.
  - *Why*: Existing live profiles in Firestore and curated sample profiles continue loading and saving without migration breakage, while new biodatas benefit from 5-Lakh precision and accurate "Sort: Salary" ranking.
  - *Alternatives Considered*: Keeping only the 7 coarse legacy buckets and faking 5L steps purely in UI labels—rejected because saving `₹10–15 LPA` or `₹25–30 LPA` genuinely requires persisted accuracy.

- **Decision 2 (Preserving Canonical Height Storage)**:
  - *Chosen Approach*: Store compact height values such as `"5'6\""` while rendering human-friendly dropdown labels `"5'6\" (168 cm)"`.
  - *Why*: Passes existing server-side length and safety rules (`2–16` characters) with zero migration needed and keeps Discover cards compact and consistent.

- **Decision 3 (India +91 Split Input vs. E.164 Storage)**:
  - *Chosen Approach*: Manage country code + local mobile digits separately in UI state, then parse and assemble standard `+[code][digits]` format on load and save.
  - *Why*: Majority Indian users only type their 10-digit mobile number once, NRI users get a familiar country dropdown, and private contact storage plus WhatsApp deep links remain 100% compatible.

- **Decision 4 (13-Language Parity on Copy Cleanup)**:
  - *Chosen Approach*: Update English and all 12 regional Indian language dictionaries together across the UI, notification, compatibility, and legal translation sets.
  - *Why*: Ensures technical jargon (`EXIF`, `KB`, `Service Worker`, `Bubblewrap`, `DNG`) does not linger when families switch to Hindi, Marathi, Tamil, Punjabi, or any other language.

### 4. Technical Architecture & Data Strategy *(Technical Reference)*

- **Architecture & Component Flow**:

```
┌──────────────────────────────────────────────────────────────────────┐
│                         My Biodata & Discover                        │
│                                                                      │
│  ┌──────────────┐  ┌───────────────┐  ┌──────────────┐  ┌─────────┐ │
│  │ Age Stepper  │  │ Height Select │  │ Salary 5L    │  │ +91 /   │ │
│  │  − [27] +    │  │  5'6" (168cm) │  │  − [15-20L] +│  │ NRI Tel │ │
│  └──────┬───────┘  └───────┬───────┘  └──────┬───────┘  └────┬────┘ │
└─────────┼──────────────────┼─────────────────┼───────────────┼──────┘
          │                  │                 │               │
          ▼                  ▼                 ▼               ▼
┌──────────────────────────────────────────────────────────────────────┐
│                   Form Normalization & Sort Logic                    │
│  • Clamps Age (21–70) & assembles E.164 WhatsApp (+919876543210)     │
│  • Maps Salary strings ↔ numeric Lakh score for "Sort: Salary"       │
│  • Strips EXIF/KB UI notices while keeping silent device compression │
└─────────────────────────────────┬────────────────────────────────────┘
                                  │
                                  ▼
┌──────────────────────────────────────────────────────────────────────┐
│              Cloud Firestore & Deployed Security Rules               │
│  • Public Profile Doc: canonical height + validated 5L/legacy income │
│  • Private Contact Doc: standard E.164 WhatsApp number               │
│  • 13-Language Localization Layer: warm, jargon-free strings         │
└──────────────────────────────────────────────────────────────────────┘
```

- **Data Model & State**:
  - `Profile.annualIncome`: Expanded enum/rule allowlist covering `Prefer not to say`, `Homemaker / Studying`, `Under ₹5 LPA`, `5L` increments from `₹5–10 LPA` through `₹95–100 LPA`, `₹1 Cr+`, plus legacy ranges (`₹10–20 LPA`, `₹20–35 LPA`, `₹35–50 LPA`, `₹50 LPA+`) for full backward compatibility.
  - `PrivateContact.whatsappNumber`: Continues storing normalized international E.164 numbers (`+91...`, `+1...`, `+44...`); UI hydrates longest matching country prefix on load and validates local digit length before saving.
  - Dynamic income parser in sorting utilities extracts numeric Lakh bounds from any legacy or 5L step string so `Sort: Salary` orders matches accurately without manual map maintenance.

- **Interactive Component & State Mapping**:
  - *Age Stepper*: `−` / `+` buttons adjust age within `[21, 70]` (and Discover `minAge` / `maxAge` stay coupled so `minAge <= maxAge`).
  - *Height Selector*: Hydrates existing profile height strings cleanly and writes canonical feet-inches format (`4'6"`–`6'8"`).
  - *Salary Stepper*: Quick status selector (`Salary` vs `Prefer not to say` vs `Homemaker / Studying`) or integrated stepper starts at `₹5–10 LPA` / `Under ₹5 LPA` and increments/decrements in ₹5 Lakh steps, automatically syncing the localized display label and persisted token.
  - *WhatsApp Split Control*: Country `<select>` defaults to `+91`; typing or pasting `+91 98765-43210` in the numeric field strips punctuation and duplicate country prefixes cleanly.
  - *Security Rules Sync & Verification*: After updating schema definitions and security rules, verify with security-rules ESLint and deploy rules before finalizing the build check.
