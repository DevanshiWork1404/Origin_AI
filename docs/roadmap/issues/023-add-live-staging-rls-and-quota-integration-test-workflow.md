# Issue 023: Automate Live Supabase Migration, RLS, and Quota Concurrency Integration Tests

### Title

Create reproducible local/staging Supabase harness for `RUN_SUPABASE_INTEGRATION=1` RLS and quota tests

### Labels

- `ECWoC 2027`
- `testing`
- `security`
- `backend`

### Priority

**P1**: `quota.integration.test.ts` and `file-infrastructure.integration.test.ts` skip in default test runs because no reproducible local/CI Supabase harness applies `0000` to `0004` migrations and exercises live Postgres RLS + RPC concurrency.

### Difficulty

Intermediate

### Problem Statement

Right now, `CI=true ./node_modules/.bin/vitest run` executes `20` unit/component test files cleanly, while `quota.integration.test.ts` and `file-infrastructure.integration.test.ts` (3 integration tests) always skip unless `RUN_SUPABASE_INTEGRATION=1` and live credentials are manually supplied. As a result, SQL changes in `drizzle/migrations/0000..0004.sql` (including PR #13's `0004_security_hardening.sql` privilege revocations, `claim_scan_quota` race guards, `claim_upload_quota`, `transition_analysis_job`, and `origin-assets` storage policies) are not automatically tested against an actual PostgreSQL engine in CI.

### Objective

Provide a repeatable test harness (`scripts/test-supabase-integration.sh` + expanded security assertions) using local Supabase CLI containers or disposable CI staging credentials so every database migration, RLS policy, and concurrent quota claim is verified against real Postgres.

### Scope

1. Expand `src/test/quota.integration.test.ts` and `src/test/file-infrastructure.integration.test.ts` (gated safely behind `RUN_SUPABASE_INTEGRATION=1`) to verify:
   - `anon` and `authenticated` roles CANNOT `INSERT` or `UPDATE` `public.scans` directly (`0004_security_hardening.sql` enforcement)
   - User A cannot `SELECT` or `DELETE` User B's `scans`, `file_assets`, or `origin-assets` objects via PostgREST or Storage APIs
   - Concurrent `claim_scan_quota` calls exceeding per-minute/per-day caps atomically fail without over-issuing quota
   - `transition_analysis_job` rejects invalid state jumps at SQL level
2. Add `scripts/test-supabase-integration.sh` + `supabase/config.toml` (or documented Docker/Supabase CLI local startup applying `drizzle/migrations/*.sql` sequentially in order) with automatic cleanup.
3. Document step-by-step usage in `docs/database.md` and `CONTRIBUTING.md` (strictly using local/disposable test instances, never production URLs or keys).

### Acceptance Criteria

- [ ] Running the documented local Supabase integration script applies migrations `0000` through `0004` on a fresh Postgres instance cleanly with zero SQL errors.
- [ ] All integration tests in `quota.integration.test.ts` and `file-infrastructure.integration.test.ts` pass (`0` skipped) when executed via the harness.
- [ ] Standard `CI=true npm test` continues passing smoothly without Docker/network when `RUN_SUPABASE_INTEGRATION` is unset.
- [ ] Zero real Supabase project IDs or secret keys exist anywhere in scripts or test files.

### Technical Context

- Existing files: `src/test/quota.integration.test.ts`, `src/test/file-infrastructure.integration.test.ts`, `drizzle/migrations/0000..0004.sql`, `docs/database.md`.
- Dependencies: Coordinates with `#003` (`drizzle/migrations/meta/_journal.json` parity).

### Testing Requirements

- Capture full test pass logs against local `supabase start` or ephemeral staging Postgres during PR review.
- Verify cleanup leaves no stray test rows if run against a disposable staging project.

### Constraints

- NEVER point integration scripts at production Supabase databases.
- Keep unit tests fast and isolated from Docker requirements when `RUN_SUPABASE_INTEGRATION` is unset.

### Expected Outcome

SQL migrations, Postgres triggers, RLS isolation, and atomic quota RPCs receive real database-level regression testing instead of unit mocks alone.

### Contributor Guidance

1. Branch from `main`: `git checkout -b test/supabase-rls-integration-harness`.
2. Inspect `src/test/quota.integration.test.ts` and `src/test/file-infrastructure.integration.test.ts` first to match existing env variable conventions.
3. Test locally with `supabase start` (or PostgreSQL container) before submitting.
