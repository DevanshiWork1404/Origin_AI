# Issue 017: Add Guest-to-Account Scan Claiming and Self-Service Data Export / Deletion Controls

### Title

Implement verified guest-scan claiming on sign-in and user-initiated scan data export & account purge

### Labels

- `ECWoC 2027`
- `backend`
- `security`
- `enhancement`

### Priority

**P1**: `src/routes/history.tsx` explicitly warns that existing guest scans are not transferred after creating an account, and signed-in users have no self-service way to export all their scan data or delete their account and storage assets.

### Difficulty

Intermediate

### Problem Statement

Guest users run scans identified via a browser `localStorage` UUID (`src/lib/guest.ts`) hashed to `guest_token_hash` on `public.scans` and `public.file_assets`. When a guest signs up or logs in via `src/routes/auth.tsx`, `src/routes/history.tsx` explains that `"existing guest scans are not moved automatically"`. While single-scan deletion (`deleteScan` in `src/lib/scans.functions.ts`) coordinates storage deletion after PR #13, there is no bulk JSON export or full account/history purge flow for privacy compliance.

### Objective

Add two authenticated server operations plus clear UI actions in `src/routes/history.tsx`: (1) claiming verified browser guest scans into the signed-in user's account safely, and (2) exporting personal scan records or deleting all user-owned scans and stored assets.

### Scope

1. Implement `claimGuestScans` server function (`src/lib/scans.functions.ts`):
   - Require valid authenticated `userId` (`optionalUserId()`).
   - Validate `guestToken` with `isUuid` and compute `sha256(\`guest:${guestToken}\`)`.
   - Transfer only unowned rows (`user_id IS NULL AND guest_token_hash = expectedHash`) in `public.scans` and `public.file_assets` to `user_id = userId`, clearing `guest_token_hash = null` via `admin()` after ownership verification.
2. Add optional prompt or single-click `"Import guest scans from this browser"` banner in `src/routes/history.tsx` when signed in and a local guest token exists with unmigrated scans.
3. Add `exportUserScans` (returns sanitized JSON bundle of the user's own `scans` without exposing internal IP hashes or secret tokens) and `deleteAllUserScans` (coordinating `origin-assets` storage object cleanup before removing `scans`/`file_assets` rows).

### Acceptance Criteria

- [ ] Only an authenticated user possessing the exact raw `guestToken` matching `guest_token_hash` can claim those unowned rows (`user_id IS NULL`).
- [ ] Attacker passing another user's `userId` or guessed/invalid `guestToken` cannot claim or view another account's rows (`IDOR` regression tests pass).
- [ ] `exportUserScans` strips internal `ip_hash` and `guest_token_hash` fields before returning JSON to the client.
- [ ] Deleting user scan history deletes paired `origin-assets` objects from Supabase Storage as well as database rows.

### Technical Context

- Existing files: `src/lib/scans.functions.ts`, `src/lib/scans.server.ts`, `src/lib/guest.ts`, `src/routes/history.tsx`, `src/test/scan-ownership.test.ts`, `src/test/asset-ownership.test.ts`.
- Dependencies: Relies on `0004_security_hardening.sql` privilege isolation (`#003`).

### Testing Requirements

- Add ownership/authorization Vitest tests in `src/test/scan-ownership.test.ts` verifying invalid UUID rejection, non-null `user_id` protection (cannot steal already-owned scans), and IP-hash redaction on export.

### Constraints

- Keep `user_id` and `guest_token_hash` mutations strictly inside `service_role` server functions (`0004_security_hardening.sql` revokes direct client `UPDATE`/`INSERT`).
- Do not auto-claim silently without verifying token validity; keep failure states clear and safe.

### Expected Outcome

Users transitioning from guest exploration to signed-in accounts keep their investigation history across devices and can export or purge their stored records cleanly.

### Contributor Guidance

1. Branch from `main`: `git checkout -b feat/guest-scan-claim-and-data-export`.
2. Review `deleteScan` and `ownsScan` in `src/lib/scans.functions.ts` and `src/lib/scans.server.ts` to reuse exact ownership semantics.
3. Add negative security tests proving an authenticated user cannot claim rows already owned by another `user_id`.
