# Issue 018: Add Password Reset Request and Recovery Flow in `/auth`

### Title

Add forgot-password email recovery and safe session redirect validation to `src/routes/auth.tsx`

### Labels

- `good first issue`
- `ECWoC 2027`
- `frontend`
- `enhancement`

### Priority

**P2**: `src/routes/auth.tsx` currently offers email/password sign-in and sign-up only, leaving signed-up users with no in-app way to recover a forgotten password.

### Difficulty

Beginner

### Problem Statement

In `src/routes/auth.tsx`, users can toggle between `"Sign in"` and `"Create account"`, with client-side minimum password length (`minLength={8}` added in PR #13). However, if a user forgets their password, there is no `"Forgot password?"` mode using `supabase.auth.resetPasswordForEmail`, nor a recovery UI state to submit a new password when returning from a Supabase password-recovery link.

### Objective

Add a self-service password reset request and recovery-update flow inside `src/routes/auth.tsx` without introducing open-redirect or account-enumeration leaks.

### Scope

1. Add a third view mode (`"reset"`) in `src/routes/auth.tsx` accessible from a `"Forgot password?"` link on the Sign-in form:
   - Accepts email address and calls `supabase.auth.resetPasswordForEmail(email, { redirectTo })` using an explicit same-origin callback URL (`${window.location.origin}/auth?mode=update-password`).
   - Displays a neutral confirmation message regardless of whether the email exists (`"If an account matches that address, a reset link has been sent."`) to prevent account enumeration.
2. Support the password recovery callback state (`PASSWORD_RECOVERY` auth event or `?mode=update-password` with an active recovery session) allowing the user to enter and confirm a new password (`minLength={8}`) via `supabase.auth.updateUser({ password })`.
3. Validate any post-login or reset redirect target so only relative same-origin paths (`/...`, rejecting `//evil.com` or `https://...`) are ever navigated.

### Acceptance Criteria

- [ ] Clicking `"Forgot password?"` opens the reset request form cleanly with accessible labels and keyboard focus.
- [ ] Reset submission displays non-enumerating status copy on success and maps rate-limit/network errors safely.
- [ ] Recovery update form enforces `minLength={8}` and password confirmation match before calling `updateUser`.
- [ ] Open-redirect attempts in query params are ignored safely, defaulting to `/analyze`.

### Technical Context

- Existing files: `src/routes/auth.tsx`, `src/integrations/supabase/client.ts`.
- Dependencies: None.

### Testing Requirements

- Component tests in `src/test/` mocking `supabase.auth.resetPasswordForEmail`, `supabase.auth.updateUser`, mismatched passwords, and unsafe redirect target sanitization.

### Constraints

- Do not bypass Supabase email rate limits or expose raw internal auth error stack traces.
- Keep existing sign-in/sign-up layout and dark styling consistent.

### Expected Outcome

Registered users can recover lost passwords directly inside `/auth` while preserving anti-enumeration and redirect safety.

### Contributor Guidance

1. Branch from `main`: `git checkout -b feat/auth-password-recovery`.
2. Read `src/routes/auth.tsx` completely (`< 120` lines) before adding state transitions.
3. Verify Supabase dashboard Redirect URL allowlist notes in `docs/deployment.md`.
