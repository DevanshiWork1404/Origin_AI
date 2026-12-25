# Issue 003: Register Security Migration `0004` in Drizzle Journal and Verify Database Hardening

### Title

Sync Drizzle migration journal for `0004_security_hardening.sql` and validate RLS & trigger constraints

### Labels

- `ECWoC 2027`
- `security`
- `backend`
- `bug`

### Priority

**P0**: `drizzle/migrations/0004_security_hardening.sql` was added in PR #13, but `drizzle/migrations/meta/_journal.json` only tracks migrations `0000` through `0003`, creating drift risk if Drizzle or contributor scripts apply migrations.

### Difficulty

Intermediate

### Problem Statement

The repository manages Postgres tables, RLS policies, quota RPCs, and storage rules across `drizzle/migrations/0000_migration.sql` through `0004_security_hardening.sql`. However, `drizzle/migrations/meta/_journal.json` ends at entry `idx: 3` (`0003_file_infrastructure`), leaving `0004_security_hardening` unregistered. In addition, `drizzle/schema.ts` is currently an empty placeholder and there is no automated verification check ensuring `0004` SQL privileges (`REVOKE INSERT, UPDATE ON public.scans FROM anon, authenticated`, private bucket `CHECK`, `touch_file_assets_updated_at` trigger) match the live Supabase instance or database documentation.

### Objective

Bring Drizzle migration metadata into full sync with all five SQL files, add deterministic static/contract checks for the migration sequence, and document exact non-destructive push/verification steps for maintainers.

### Scope

1. Update `drizzle/migrations/meta/_journal.json` (and snapshot metadata if used by Drizzle Kit) so `0004_security_hardening` is properly indexed in sequence (`idx: 4`).
2. Inspect `docs/database.md` and `drizzle/schema.ts`: clarify the authoritative SQL migration source (`drizzle/migrations/*.sql`) and document how to apply `0004_security_hardening.sql` to an existing Supabase project without data loss.
3. Add a Vitest unit test inspecting `drizzle/migrations/*.sql` and `_journal.json` to ensure:
   - Every `.sql` migration file in `drizzle/migrations/` has a matching journal entry.
   - Protected tables (`scan_quota_claims`, `file_assets`, `analysis_jobs`, `file_upload_quota_claims`) retain explicit `REVOKE ALL ... FROM PUBLIC, anon, authenticated` guards.
   - Direct client `INSERT`/`UPDATE` on `public.scans` remains revoked.

### Acceptance Criteria

- [ ] `drizzle/migrations/meta/_journal.json` lists `0000_migration` through `0004_security_hardening` in chronological order.
- [ ] Automated test verifies parity between `.sql` files in `drizzle/migrations/` and `_journal.json`.
- [ ] `docs/database.md` documents the verification query to confirm `0004_security_hardening` triggers, constraints, and `pg_catalog` grants on Supabase.
- [ ] All existing Vitest suites and TypeScript checks pass.

### Technical Context

- Existing files: `drizzle/migrations/0000_migration.sql` .. `0004_security_hardening.sql`, `drizzle/migrations/meta/_journal.json`, `drizzle/schema.ts`, `docs/database.md`, `src/lib/scans.server.ts`.
- Dependencies: Relates to `#023` (live staging RLS integration workflow).

### Testing Requirements

- New Vitest migration-contract test checking `_journal.json` completeness and security SQL assertions.
- If a disposable local/staging Supabase instance is available (`RUN_SUPABASE_INTEGRATION=1`), confirm `0004` applies idempotently.

### Constraints

- Never modify already-applied `0000` to `0003` migrations destructively.
- Never commit database passwords, service-role keys, or live project URLs in test fixtures or docs.

### Expected Outcome

Contributors and deployment pipelines have consistent, journal-tracked SQL migrations with zero silent security drift between `0003` and `0004`.

### Contributor Guidance

1. Branch from `main`: `git checkout -b fix/sync-drizzle-journal-and-migration-tests`.
2. Inspect `drizzle/migrations/meta/_journal.json` and `drizzle/migrations/0004_security_hardening.sql`.
3. Add the missing entry, write the migration verification test in `src/test/`, and run `CI=true ./node_modules/.bin/vitest run`.
