# Shadiya Security Specification

## 1. Data Invariants

1. **Identity Ownership**: A user may only create, update, or delete `/profiles/{profileId}` when `profileId == request.auth.uid` and `request.resource.data.uid == request.auth.uid`, with a verified email (`request.auth.token.email_verified == true`).
2. **PII Isolation**: Email addresses and WhatsApp phone numbers are never stored in `/profiles/{profileId}`. They live exclusively in `/profiles/{profileId}/private/contact`, readable and writable only by `profileId == request.auth.uid`.
3. **Published-Only Discovery**: `list` queries on `/profiles` explicitly enforce `resource.data.isPublished == true` (or owner read) in Firestore Rules rather than delegating filtering to the client.
4. **Verified Flag Integrity**: Clients cannot forge `isVerified: true` on `/profiles/{profileId}` unless `request.auth.token.email_verified == true`.
5. **Relational & State Integrity on Interests**:
   - An interest in `/interests/{interestId}` can only be created when `fromUid == request.auth.uid`, `fromUid != toUid`, `exists(/databases/$(database)/documents/profiles/$(toUid))`, `status == 'pending'`, and `toWhatsapp == ''`.
   - Only `toUid` may accept or decline a `'pending'` interest, and once `'accepted'` or `'declined'` (terminal states), the status is locked.
   - Only `fromUid` or `toUid` may read (`get` or `list`) an interest document.
6. **Temporal Integrity**: `createdAt` and `updatedAt` must equal `request.time`, and `createdAt` and `uid`/`fromUid`/`toUid` are immutable after creation.
7. **Deep Compatibility & Birth Privacy**: The optional `compatibility` map on `/profiles/{profileId}` allows only the 17 allowlisted enum fields (derived Nakshatra/Rashi/Manglik, mindset, family, economic preferences) and rejects shadow keys or raw birth timestamps (`birthDate`, `birthTime`, `birthPlace`).
8. **Developer Safety Override & Immutable Audit Log**: Only a Google-authenticated user with `email_verified == true` and `email.lower() == 'punam.kapoor@gmail.com'` can invoke the instant `flagTier: 2` override on `/moderation_state/{targetId}` or read/create `/moderation_logs/{logId}`. Logs are strictly append-only (`update` and `delete` denied), and normal community reporters cannot forge `moderatedByDeveloper` or `moderatorNote`.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Unauthenticated Profile Creation**: Unauthenticated client attempts `create` on `/profiles/attacker123`. Expected: `PERMISSION_DENIED`.
2. **Identity Spoofing on Profile**: Authenticated user `uidA` attempts `create` on `/profiles/uidA` with `uid: "uidB"`. Expected: `PERMISSION_DENIED`.
3. **Shadow / Ghost Field Injection**: Authenticated user `uidA` attempts `create` on `/profiles/uidA` with extra field `role: "admin"` or `isAdmin: true`. Expected: `PERMISSION_DENIED`.
4. **Unverified Email Forgery**: User with `email_verified: false` attempts `create` on `/profiles/uidA` with `isVerified: true`. Expected: `PERMISSION_DENIED`.
5. **PII Snooping on Private Contact**: Authenticated user `uidB` attempts `get` on `/profiles/uidA/private/contact`. Expected: `PERMISSION_DENIED`.
6. **Unpublished Profile Scraping**: User `uidB` attempts `list` on `/profiles` without filtering to `isPublished == true` (or tries reading unpublished profile). Expected: `PERMISSION_DENIED`.
7. **Resource Poisoning / Oversized Bio**: User `uidA` attempts `create` on `/profiles/uidA` with a 5,000-character `bio` (> 400). Expected: `PERMISSION_DENIED`.
8. **Path Poisoning on Document ID**: User attempts `create` on `/users/uidA/shortlists/bad$id!with/invalid`. Expected: `PERMISSION_DENIED`.
9. **Client Timestamp Forgery**: User `uidA` attempts `create` on `/profiles/uidA` with backdated `createdAt` not equal to `request.time`. Expected: `PERMISSION_DENIED`.
10. **Orphaned Interest Creation**: User `uidA` attempts `create` on `/interests/uidA_nonexistent` targeting a `toUid` that does not exist in `/profiles`. Expected: `PERMISSION_DENIED`.
11. **Self-Acceptance State Shortcutting**: Sender `uidA` creates an interest with `status: "accepted"` directly or updates their own sent interest to `"accepted"`. Expected: `PERMISSION_DENIED`.
12. **Terminal State Tampering**: User `uidB` attempts to mutate an already `"accepted"` or `"declined"` interest back to `"pending"` or alter `fromUid`. Expected: `PERMISSION_DENIED`.
