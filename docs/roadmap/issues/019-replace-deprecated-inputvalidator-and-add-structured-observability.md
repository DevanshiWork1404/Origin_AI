# Issue 019: Update Deprecated Server Function Validators and Add Redacted Structured Telemetry

### Title

Migrate `.inputValidator` deprecation warnings and add request-correlated, redacted operational telemetry

### Labels

- `ECWoC 2027`
- `backend`
- `enhancement`

### Priority

**P2**: Production builds currently emit TanStack Start `.inputValidator` deprecation warnings across server functions, while `src/lib/client-error-reporting.ts` only prints raw `console.error` calls without structured correlation or secret-redaction guarantees.

### Difficulty

Intermediate

### Problem Statement

Running `npm run build` logs deprecation notices for `.inputValidator(...)` across `scans.functions.ts`, `analyze.functions.ts`, `assets.functions.ts`, and `image-analyze.functions.ts`. At the same time, server errors across `scans.server.ts`, `ai-gateway.ts`, and `image-gateway.ts` log ad-hoc `console.error` strings without a shared request correlation ID or centralized redactor guaranteeing API keys, `guestToken`s, `Bearer` headers, or signed Supabase storage URLs are never logged verbatim.

### Objective

Adopt the current non-deprecated TanStack Start server-function validation signature and introduce a tiny, strict zero-PII structured telemetry/redaction utility used consistently across server handlers and `client-error-reporting.ts`.

### Scope

1. Inspect installed `@tanstack/react-start` server function typing and update `.inputValidator(...)` call sites in `scans.functions.ts`, `analyze.functions.ts`, `assets.functions.ts`, and `image-analyze.functions.ts` so `npm run build` produces zero validator deprecation warnings.
2. Create `src/lib/telemetry.ts` providing:
   - Short random request correlation IDs per server invocation (safe to display in user support error messages without leaking infrastructure)
   - Recursive redaction helper stripping keys/patterns matching `authorization`, `apikey`, `token`, `secret`, `password`, `signedUrl`, `gsk_`, `sb_secret_`, and IP addresses before structured JSON logging
3. Wire `src/lib/telemetry.ts` cleanly into `scans.server.ts`, `analyze.functions.ts`, `image-analyze.functions.ts`, `assets.server.ts`, and `src/lib/client-error-reporting.ts`.

### Acceptance Criteria

- [ ] `npm run build` emits zero TanStack `.inputValidator` deprecation warnings.
- [ ] Unit tests prove `redactLogContext` scrubs `Bearer ...`, `gsk_...`, `sb_secret_...`, signed storage query tokens, and `guestToken` fields recursively.
- [ ] User-facing errors remain sanitized while server logs include structured `{ event, requestId, errorCode, durationMs }` fields.
- [ ] `npx tsc --noEmit`, `npx eslint src/`, and `CI=true ./node_modules/.bin/vitest run` pass with zero regressions.

### Technical Context

- Existing files: `src/lib/scans.functions.ts`, `src/lib/analyze.functions.ts`, `src/lib/assets.functions.ts`, `src/lib/image-analyze.functions.ts`, `src/lib/scans.server.ts`, `src/lib/client-error-reporting.ts`, `src/lib/error-capture.ts`.
- Dependencies: None.

### Testing Requirements

- Unit tests for redaction patterns, circular object safety, and duration/request-ID helpers.
- Verify no behavioral changes to `analyzeText`, `analyzeImage`, or `scans.functions.ts` inputs/outputs.

### Constraints

- Do not add heavy observability SDK bloat incompatible with Cloudflare Workers bundle size limits.
- Never log raw user text prompts, uploaded image bytes, or secrets.

### Expected Outcome

Clean build logs, debuggable support correlation IDs, and enforceable secret-redaction guarantees across client and server error paths.

### Contributor Guidance

1. Branch from `main`: `git checkout -b chore/server-validator-and-redacted-telemetry`.
2. Check `@tanstack/react-start` version in `package.json` and its `createServerFn` `.validator` vs `.inputValidator` typings in `node_modules/@tanstack/react-start` before editing.
3. Run `npm run build` and check output carefully to confirm deprecation warnings are gone.
