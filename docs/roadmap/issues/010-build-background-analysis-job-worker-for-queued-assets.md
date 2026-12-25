# Issue 010: Build Asynchronous Background Worker for `analysis_jobs` Queue Execution

### Title

Implement authenticated background job processor and polling/dispatch loop for `analysis_jobs`

### Labels

- `ECWoC 2027`
- `backend`
- `enhancement`
- `performance`

### Priority

**P0**: `drizzle/migrations/0003_file_infrastructure.sql`, `src/lib/assets.functions.ts`, and `src/lib/job-lifecycle.ts` already define `file_assets`, `analysis_jobs`, and `transition_analysis_job`, yet no worker polls or executes queued jobs.

### Difficulty

Advanced

### Problem Statement

Origin AI already provisions signed private uploads (`createAssetUpload`), upload completion verification (`completeAssetUpload`), state transitions (`canTransitionJobStatus` in `src/lib/job-lifecycle.ts`), and `analysis_jobs` creation (`createAnalysisJob` in `src/lib/assets.functions.ts`). However, once a job enters the `queued` state, nothing claims, executes, retries, or marks it `completed`, `completed_with_limitations`, or `failed`. Meanwhile, image analysis executes synchronously inside `analyzeImage` without using `analysis_jobs`, and upcoming document (`#011`) and video (`#012`) workflows are completely blocked without an execution worker.

### Objective

Implement an authenticated server worker endpoint and lease/claim mechanism for `analysis_jobs` that safely claims `queued` jobs, dispatches by `asset_kind`, updates progress/error state atomically, and enforces strict timeouts and retry limits.

### Scope

1. Add an additive SQL migration (`0005_job_worker_claims.sql`, also registered in `drizzle/migrations/meta/_journal.json`) providing an atomic `claim_next_analysis_job(p_worker_id text, p_lease_seconds int)` RPC (using `FOR UPDATE SKIP LOCKED` or equivalent atomic update) so concurrent workers cannot double-execute the same job.
2. Create `src/lib/job-worker.server.ts` + authenticated route `/api/process-jobs` protected with constant-time shared cron/worker bearer auth (`src/integrations/supabase/cron-auth.ts` or dedicated `JOB_WORKER_SECRET` verified cleanly like `CLEANUP_CRON_SECRET`).
3. Route dispatched jobs by `job_type` / `asset_kind` (supporting pluggable handlers for `document`, `video`, and optional async `image`), enforcing max retries (`3`), dead-letter failure transitions (`failed`), and safe sanitized `failure_code` / `failure_message` persistence without leaking internal stack traces.
4. Add a non-sensitive job-status polling helper or server function enhancement in `src/lib/assets.functions.ts` enforcing `ownsAsset` authorization.

### Acceptance Criteria

- [ ] Concurrent calls to claim jobs never claim the same `analysis_jobs` row twice.
- [ ] Worker endpoint rejects unauthenticated or malformed bearer requests with `401`/`403` using constant-time secret comparison.
- [ ] Every state transition respects `src/lib/job-lifecycle.ts` (`queued -> processing -> completed | completed_with_limitations | failed`).
- [ ] Timed-out or crashed leases can be safely reclaimed after lease expiry without permanent `processing` deadlocks.
- [ ] Server tests verify unauthorized rejection, valid job transition lifecycle, and retry cap enforcement.

### Technical Context

- Existing files: `drizzle/migrations/0003_file_infrastructure.sql`, `src/lib/assets.functions.ts`, `src/lib/assets.server.ts`, `src/lib/job-lifecycle.ts`, `src/lib/assets.ts`, `src/integrations/supabase/cron-auth.ts`, `src/server.ts`.
- Dependencies: Unblocks `#011` (Document extraction) and `#012` (Video frame sampling).

### Testing Requirements

- Unit/server tests covering job claim concurrency mocks, invalid state transitions (`assertJobTransition`), auth header rejection, and retry exhaustion.

### Constraints

- Keep `analysis_jobs` and `file_assets` `REVOKE ALL FROM PUBLIC, anon, authenticated` intact; workers operate solely via `service_role`.
- Never execute arbitrary user-supplied filenames or unsanitized binary bytes in child shells.
- Work within Cloudflare Nitro worker execution time limits cleanly (design chunked/time-bounded job execution).

### Expected Outcome

Queued asynchronous uploads gain a secure, atomic execution backbone ready for document and video verification pipelines.

### Contributor Guidance

1. Branch from `main`: `git checkout -b feat/analysis-jobs-worker`.
2. Inspect `src/server.ts`, `src/integrations/supabase/cron-auth.ts`, and `src/lib/assets.server.ts` to match existing server conventions.
3. Include SQL migration review notes and Vitest tests for every failure/transition boundary.
