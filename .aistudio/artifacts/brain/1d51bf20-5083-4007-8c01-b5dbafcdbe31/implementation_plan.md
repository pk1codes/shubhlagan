# Developer Kill Switch & Closed-Loop Moderation

A single-tap safety override exclusively for verified developer account `punam.kapoor@gmail.com` inside the Profile Detail sheet, paired with an immutable Firestore audit record and direct in-app notice to the profile owner with a 24-hour fix-and-appeal path.

---

### User Review & Critical Decisions

> [!IMPORTANT]
> Confirmed choices from our clarification round are locked into this design. No admin dashboard or extra navigation tabs will be added.

- **Confirmed Placement**: Kill Switch appears **only inside the Profile Detail sheet** when signed in as verified `punam.kapoor@gmail.com`, leaving the main Discover grid completely unchanged.
- **Confirmed Enforcement**: Stopping a profile hides it **immediately across all users' Discover feeds** and blocks new outgoing interest requests, while letting the owner fix the issue and appeal once after **24 hours** (unless they re-offend after an earlier appeal).
- **Confirmed Restore Path**: **Take-down only inside the app**; any manual early override or restoration is done directly in Firebase Console.
- **Confirmed Loop Closure & Record**: Every take-down saves a **reason + optional guidance note** shown directly to the profile owner and writes an **append-only audit log document** in Firestore.

---

### 1. Overview & Core Concept

- **What It Does**: Adds an inline *"Stop Profile Display"* action inside Profile Detail strictly gated to verified `punam.kapoor@gmail.com`, plus an immediate in-app pause notice with moderator feedback for the affected member.
- **Target Audience**:
  - **Developer Moderator (`punam.kapoor@gmail.com`)**: Instant safety intervention on any member profile directly while browsing.
  - **Affected Member**: Clear visibility into why their profile was paused, what to fix, and when they can appeal.
- **Key Value**: Stops inappropriate photos or abusive profiles in seconds without maintaining an admin console, extra servers, or paid infrastructure.

---

### 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Developer Take-Down Flow**:
     - Sign in with verified `punam.kapoor@gmail.com` -> open any member's Profile Detail sheet -> scroll to the footer safety bar -> tap **Stop Profile Display**.
     - An inline confirmation drawer opens inside the sheet with a 1-tap reason selector (defaulting to *Inappropriate or misleading photo*) and an optional short note to the poster.
     - Tapping **Confirm Instant Stop** atomically hides the profile, logs the audit record, and closes the sheet with a confirmation message.
  2. **Closed-Loop Poster Experience**:
     - Whenever a signed-in member's profile is paused (`flagTier === 2`), an immediate top status banner appears across the app—plus full guidance inside My Biodata—showing the category, the developer's note (if provided), and a 24-hour countdown timer.
     - After 24 hours, the member can replace flagged photos or wording and tap **Request Republish** once. If flagged/stopped again after an appeal, the profile stays locked for manual Console review.
- **Visual Identity & Theme**:
  - Follows the existing light surface system (`#FBFBFD` canvas, `#FFFFFF` cards, `#1D1D1F` primary ink, `#6E6E73` secondary ink) with `#C81E4A` reserved strictly for the destructive confirm button and safety alert accents.
  - Zero badge clutter; normal users never see the developer control.

---

### 3. Key Product Decisions & Trade-Offs

- **Decision 1: Reuse Existing `moderation_state` Filtering + Add Append-Only `moderation_logs`**
  - *Chosen Approach*: Set `moderation_state` (`flagTier: 2`) and write a dedicated immutable `moderation_logs` entry inside one atomic Firestore batch.
  - *Why*: Every active Discover listener already hides `flagTier >= 2` in real time, and a separate append-only log guarantees history is preserved in Firebase Console even if the user later appeals after 24 hours.
  - *Alternatives Considered*: Mutating the member's `profiles` document directly (`isPublished: false`) was rejected because the owner could re-toggle publish in 1 second without serving the 24-hour fix-and-appeal cooldown.
- **Decision 2: Server-Enforced Moderator Rule Instead of UI-Only Hiding**
  - *Chosen Approach*: Enforce `request.auth.token.email_verified == true && request.auth.token.email == 'punam.kapoor@gmail.com'` inside Firestore security rules for both the instant `flagTier: 2` override and read access to `moderation_logs`.
  - *Why*: Prevents any client tampering or spoofing by unverified accounts, while keeping normal community safety voting rules untouched.
- **Decision 3: In-App Cross-Tab Pause Banner for Zero-Cost Loop Closure**
  - *Chosen Approach*: Surface a persistent, clear status banner whenever the signed-in owner is paused—even before they visit My Biodata—displaying the reason and developer guidance note.
  - *Why*: Eliminates Firebase Blaze email/push server costs while ensuring the poster sees exactly what happened and how to resolve it the moment they open the app.

---

### 4. Technical Architecture & Data Strategy *(Technical Reference)*

- **Architecture & Component Diagram**:

```text
┌──────────────────────────────────────────────────────────────────────┐
│                   Authenticated Client Session                       │
│   Signed in as punam.kapoor@gmail.com (emailVerified === true)       │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ opens member profile
                                ▼
┌──────────────────────────────────────────────────────────────────────┐
│               Profile Detail Sheet (Inline Action)                   │
│  [Stop Profile Display] ──► Select Reason + Optional Guidance Note   │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ atomic writeBatch()
          ┌─────────────────────┴─────────────────────┐
          ▼                                           ▼
┌───────────────────────────────┐     ┌────────────────────────────────┐
│   moderation_state/{uid}      │     │   moderation_logs/{logId}      │
│ • flagTier = 2 (instant hide) │     │ • targetId, targetName, city   │
│ • lastReason, moderatorNote   │     │ • reason, note, action         │
│ • appealCount preserved / 0   │     │ • moderatorUid & email         │
│ • locked if repeat post-appeal│     │ • createdAt (immutable log)    │
└──────────┬────────────────────┘     └────────────────────────────────┘
           │ real-time onSnapshot
           ├──────────────────────────────────────────┐
           ▼                                          ▼
┌───────────────────────────────┐     ┌────────────────────────────────┐
│    All Discover Viewers       │     │     Affected Poster Session    │
│ Profile disappears instantly  │     │ • Cross-tab Pause Banner       │
│ Interests blocked server-side │     │ • Reason + Note in My Biodata  │
│                               │     │ • 24h Cooldown -> 1-Time Appeal│
└───────────────────────────────┘     └────────────────────────────────┘
```

- **Data Model & State**:
  - **`ModerationState`** (extended): Keeps `targetId`, `reportCount`, `flagTier`, `appealCount`, `quarantinedAt`, `locked`, `lastReason`, `updatedAt`, plus optional `moderatorNote` (up to 240 chars) and `moderatedByDeveloper` boolean.
  - **`ModerationLog`** (new append-only collection): Stores `targetId`, `targetName`, `targetCity`, `reason`, `note`, `action` (`"kill_switch_pause"`), `moderatorUid`, `moderatorEmail`, and server `createdAt`. Strictly readable/creatable only by verified `punam.kapoor@gmail.com`; updates and deletes denied.
- **Security Rules & Validation Mapping**:
  - Add a verified-email developer gate alongside the existing community reporter and 24-hour owner-appeal branches in Firestore rules, then validate with the security rules linter and deploy via Firebase RPC.
  - Add localized notice/button strings across all 13 Indian languages so both the moderator note label and cross-tab pause banner match the poster's chosen language.
