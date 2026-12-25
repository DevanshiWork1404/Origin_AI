# Origin AI: Open-Source Development Roadmap & ECWoC '27 Issue Plan

This roadmap prepares **MRINALPRAKASHFSD/Origin_AI** for **Elite Coders Winter of Code 2027 (ECWoC '27)**. Every finding and proposed issue below comes directly from inspecting the repository source code, database migrations, workflows, tests, and open/merged pull requests (including merged PR `#11` for open-source documentation and merged PR `#13` for security hardening).

> **Important status notes**
>
> - Wave 1 issues (`#15` through `#24`) are live in [GitHub Issues](https://github.com/MRINALPRAKASHFSD/Origin_AI/issues) covering roadmap proposals `001` to `004`, `010`, `014` to `016`, `018`, and `024`. Remaining proposals (`005` to `009`, `011` to `013`, `017`, `019` to `023`) are Waves 2 to 4 drafts awaiting Wave 1 prerequisites before publication.
> - Origin AI's forensic metrics are **uncalibrated heuristic indicators** (`calibrationSupported: false`, `PENDING_LABELED_DATASET`). Future ML/benchmark issues require strict provenance, held-out splits, and documented precision/recall/F1/FPR metrics rather than accuracy claims from unit tests.

---

## 1. Repository Implementation & Gap Analysis

### Verified Implemented Capabilities (From Source)

| Area                              | Implemented Behavior                                                                                                                                                                                                                                                                                                                                            | Key Modules                                                                                                                                                      |
| :-------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Web Application & Routing**     | TanStack Start (React 19.2) on Vite 8 / Nitro (`cloudflare-module`), file-based routing for `/`, `/analyze`, `/history`, `/scans/$id`, `/auth`, `/evaluation`                                                                                                                                                                                                   | `src/routes/`, `src/components/SiteHeader.tsx`, `vite.config.ts`                                                                                                 |
| **Text Verification**             | Validation (`200` to `20,000` chars), prompt-injection boundary wrapping (`wrapUntrustedPromptContent`), OpenAI-compatible Responses API streaming (`AI_GATEWAY_MODEL`), segment alignment, Zod validation                                                                                                                                                      | `src/lib/analysis.ts`, `src/lib/analyze.functions.ts`, `src/lib/ai-gateway.ts`, `src/lib/analysis.validation.ts`                                                 |
| **Image Verification**            | Upload safety (`10 MB` cap, `MAX_BASE64_CHARS`, magic bytes, WebP `>64 KB` tail check, `SAFE_SHARP_OPTIONS`, `<=512px` normalization), SHA-256 + 64-bit dHash, modality detection (`photograph`, `vector_graphic`, `screenshot`, etc.), pixel/entropy/Sobel/Laplacian metrics, Z-score block anomalies, CPU 64x64 2D-FFT & 3x3 SRM residual, provenance records | `src/lib/file-validation.ts`, `src/lib/image-normalization.ts`, `src/lib/image-metrics.ts`, `src/lib/forensic-compute.ts`, `src/lib/image-gateway.ts`            |
| **PDF & Markdown Exports**        | Complete client/shared Markdown & `pdf-lib` multi-page PDF reports (including all `40` verified security controls & `14` negative failure scenarios)                                                                                                                                                                                                            | `src/lib/report.ts`, `src/lib/image-verification-report.ts`, `src/lib/pdf-composer.ts`, `src/lib/image-report-pdf.ts`, `src/lib/text-report-pdf.ts`              |
| **Security & Isolation (PR #13)** | SSRF outbound URL validator, trusted header IP extraction (`extractClientIp`), security headers & CSP, cron-authenticated `/api/cleanup-assets`, `deleteScan` coordinated storage removal, additive privilege hardening `0004_security_hardening.sql`                                                                                                           | `src/lib/network-security.ts`, `src/lib/security-headers.ts`, `src/server.ts`, `src/lib/scans.server.ts`, `drizzle/migrations/0004_security_hardening.sql`       |
| **Async Asset Foundations**       | Signed private bucket (`origin-assets`) upload auth, upload quota claims, `analysis_jobs` schema, and `canTransitionJobStatus` state machine                                                                                                                                                                                                                    | `drizzle/migrations/0003_file_infrastructure.sql`, `src/lib/assets.ts`, `src/lib/assets.server.ts`, `src/lib/assets.functions.ts`, `src/lib/job-lifecycle.ts`    |
| **Research Benchmark Engine**     | Benchmark dataset loader, confusion matrix / ROC / PR / calibration readiness math, feature collinearity audit, CLI script, and `/evaluation` UI snapshot                                                                                                                                                                                                       | `src/lib/benchmark-dataset.ts`, `src/lib/image-benchmark.ts`, `src/lib/forensic-experiment.ts`, `scripts/run-forensic-benchmark.ts`, `src/routes/evaluation.tsx` |
| **Automated Test Suite**          | `20` passing Vitest files (`166` passing unit/component tests; `2` Supabase integration files skipped without `RUN_SUPABASE_INTEGRATION=1`)                                                                                                                                                                                                                     | `src/test/`                                                                                                                                                      |

### Partially Implemented, Experimental & Planned Gaps

| Status                         | Gap                                                                                                                                                                                                           | Impact & Target Issue                                                                                |
| :----------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :--------------------------------------------------------------------------------------------------- |
| **Partial / Misplaced**        | `workflows/{ci,security,release}.yml` live at repo root instead of `.github/workflows/`; ESLint scans local `.cursor/` or `.github/skills/` folders                                                           | GitHub Actions CI & CodeQL do not run on PRs (`#001`)                                                |
| **Broken / Drifted**           | `drizzle/migrations/0004_security_hardening.sql` is absent from `drizzle/migrations/meta/_journal.json`; live Supabase push/RLS verification has no automated staging check                                   | Schema drift between SQL files and Drizzle metadata (`#003`, `#023`)                                 |
| **Security Debt**              | Package audit flags `21` advisories (`vite < 8.1.7`, `zod < 4.6.6`, `seroval`, `ws`, `parse5`), and `workflows/security.yml` suppresses audit exit codes with `\|\| true`                                     | Known CVEs remain unpatched and unflagged in CI (`#004`)                                             |
| **Stale UI Copy**              | `src/routes/index.tsx` still displays `["image", "Image", "Coming soon"]` and `"Text forensics"`-only framing; `/evaluation` has no navigation entry                                                          | New visitors and contributors get inaccurate capability info (`#002`)                                |
| **Experimental / Unvalidated** | `origin-ai-repo-micro-corpus` has only `4` base assets (`16` transformed rows), `0` edited samples, `41` collinear feature pairs, and `calibrationSupported: false`; poster images can confuse VLM heuristics | Detection accuracy and calibration cannot be measured or claimed (`#020`, `#022`)                    |
| **Incomplete Infra**           | `analysis_jobs` table and `createAnalysisJob` exist, yet zero background worker executes queued jobs; Document & Video tabs stop at client-side file checks                                                   | Document and Video pipelines remain unusable end-to-end (`#010`, `#011`, `#012`)                     |
| **Forensic Signal Gaps**       | Pre-FFT resizing (`<=512px` -> `64x64` bilinear resample) damps high-frequency artifacts; no JPEG DQT/ELA, no XMP/C2PA parser, no experimental PRNU, no deterministic text stylometry, no text benchmark      | Signal discrimination limited across real cameras, edited JPEGs, and text (`#005` to `#009`, `#021`) |
| **UX & Code Health**           | `src/routes/scans.$id.tsx` spans `2,033` lines; `radialBandEnergies` & `rocCurve`/`prCurve` lack charts; `/auth` lacks password reset; guest scans aren't claimable after signup                              | Slower contributor velocity and missing self-service account/chart features (`#014` to `#018`)       |
| **Stubbed Interface**          | `RemoteGpuComputeBackend` contract exists in `src/lib/forensic-compute.ts`, but no Python/CUDA microservice implements it                                                                                     | GPU researchers lack a runnable reference backend (`#013`)                                           |

---

## 2. Prioritized Issue Backlog (24 Proposed Issues)

| ID     | Title                                                                                         | Priority | Difficulty   | Workstream          | Milestone | File                                                                                      |
| :----- | :-------------------------------------------------------------------------------------------- | :------- | :----------- | :------------------ | :-------- | :---------------------------------------------------------------------------------------- |
| `#001` | Move GitHub Actions workflows to `.github/workflows/` and fix ESLint ignore scope             | **P0**   | Beginner     | DevEx & CI          | M1        | [001](issues/001-move-github-workflows-and-fix-ci-pipeline.md)                            |
| `#003` | Sync Drizzle migration journal for `0004_security_hardening.sql` & verify RLS constraints     | **P0**   | Intermediate | Security / Backend  | M1        | [003](issues/003-sync-drizzle-journal-and-verify-live-security-migration.md)              |
| `#004` | Upgrade vulnerable dependencies (`vite`, `zod`, etc.) and remove silent `npm audit` pass      | **P0**   | Beginner     | Security & Privacy  | M1        | [004](issues/004-remediate-npm-dependency-advisories-and-add-audit-gate.md)               |
| `#010` | Build authenticated background job worker for `analysis_jobs` execution                       | **P0**   | Advanced     | Backend / Perf      | M3        | [010](issues/010-build-background-analysis-job-worker-for-queued-assets.md)               |
| `#020` | Curate open-licensed multi-class image forensic benchmark corpus (`>= 120` base images)       | **P0**   | Research     | Research / AI/ML    | M5        | [020](issues/020-curate-licensed-multiclass-image-forensic-benchmark-corpus.md)           |
| `#002` | Update homepage modality status (`Image` -> `Available`) & navigation links                   | **P1**   | Beginner     | Frontend & UX       | M1        | [002](issues/002-update-landing-page-and-nav-for-live-capabilities.md)                    |
| `#005` | Extract deterministic lexical/burstiness text stylometry before LLM scoring                   | **P1**   | Intermediate | Text / AI/ML        | M2        | [005](issues/005-add-text-stylometry-precomputation-before-llm-scoring.md)                |
| `#006` | Compute 2D-FFT and SRM residuals on native `1:1` patches before global resize                 | **P1**   | Advanced     | CV / Forensics      | M2        | [006](issues/006-build-full-resolution-multi-patch-image-spectral-and-srm-extraction.md)  |
| `#007` | Add modality-gated JPEG quantization-table inspection and Error Level Analysis                | **P1**   | Advanced     | Image / Forensics   | M2        | [007](issues/007-add-jpeg-quantization-ela-and-double-compression-forensics.md)           |
| `#008` | Parse structured EXIF, XMP, IPTC (`DigitalSourceType`), and C2PA JUMBF markers safely         | **P1**   | Intermediate | Image / Security    | M2        | [008](issues/008-parse-exif-xmp-iptc-and-c2pa-provenance-containers.md)                   |
| `#011` | Implement sandboxed `.txt`/`.md`/`.pdf` document extraction & analysis pipeline               | **P1**   | Advanced     | Document / Security | M3        | [011](issues/011-implement-pdf-and-text-document-extraction-pipeline.md)                  |
| `#017` | Implement verified guest-to-account scan claiming & user data export/purge                    | **P1**   | Intermediate | Security / Backend  | M4        | [017](issues/017-add-guest-to-account-scan-claiming-and-account-gdpr-controls.md)         |
| `#021` | Build reproducible Text Forensics benchmark & ESL/technical-prose FPR evaluation suite        | **P1**   | Research     | Research / Text     | M5        | [021](issues/021-build-reproducible-text-forensics-benchmark-and-calibration-suite.md)    |
| `#022` | Evaluate correlation-aware fusion & holdout Platt/temperature calibration                     | **P1**   | Research     | AI/ML / Research    | M5        | [022](issues/022-evaluate-probability-calibration-and-correlation-aware-fusion.md)        |
| `#023` | Automate local/staging Supabase harness for live `RUN_SUPABASE_INTEGRATION=1` RLS tests       | **P1**   | Intermediate | Testing / Security  | M1        | [023](issues/023-add-live-staging-rls-and-quota-integration-test-workflow.md)             |
| `#009` | Prototype experimental PRNU sensor noise-pattern extraction (camera attribution only)         | **P2**   | Research     | Image / Research    | M2        | [009](issues/009-extract-prnu-sensor-residual-features-for-camera-attribution.md)         |
| `#012` | Prototype MP4/WebM container validation & bounded keyframe sampling pipeline                  | **P2**   | Research     | Video / CV          | M3        | [012](issues/012-implement-video-frame-sampling-and-multimodal-verification-pipeline.md)  |
| `#013` | Build optional Python FastAPI CPU/CUDA inference service (`RemoteGpuComputeBackend`)          | **P2**   | Research     | AI/ML / Perf        | M3        | [013](issues/013-implement-reference-gpu-forensic-inference-service.md)                   |
| `#014` | Visualize 2D-FFT `radialBandEnergies` & noise residual metrics with Recharts                  | **P2**   | Beginner     | Frontend / CV       | M4        | [014](issues/014-add-radial-fft-spectrum-and-residual-charts-to-scan-reports.md)          |
| `#015` | Modularize `src/routes/scans.$id.tsx` into focused presentation components                    | **P2**   | Beginner     | Frontend / DevEx    | M4        | [015](issues/015-split-monolithic-scan-report-route-into-modular-components.md)           |
| `#016` | Add Recharts ROC, Precision-Recall, and Reliability curves to `/evaluation`                   | **P2**   | Beginner     | Frontend / Research | M4        | [016](issues/016-add-roc-pr-and-calibration-plots-to-evaluation-dashboard.md)             |
| `#018` | Add forgot-password email recovery & safe session redirect handling to `/auth`                | **P2**   | Beginner     | Frontend & UX       | M4        | [018](issues/018-add-password-reset-and-session-error-handling-on-auth-page.md)           |
| `#019` | Update `.inputValidator` deprecation warnings & add redacted structured telemetry             | **P2**   | Intermediate | Backend / Perf      | M4        | [019](issues/019-replace-deprecated-inputvalidator-and-add-structured-observability.md)   |
| `#024` | Write contributor engineering cookbooks (`docs/guides/`) for metrics, benchmarks, offline dev | **P2**   | Beginner     | DevEx & Docs        | M1        | [024](issues/024-write-architecture-onboarding-and-forensic-method-contributor-guides.md) |

---

## 3. Good First Issues Shortlist (8 Starter Issues)

These 8 issues are tightly scoped, testable without paid API keys or GPUs, and ideal for first-time ECWoC contributors:

1. **[#001 Move GitHub Actions Workflows & Fix ESLint Scope](issues/001-move-github-workflows-and-fix-ci-pipeline.md)**, Immediate CI/CodeQL activation (`P0`, Beginner).
2. **[#002 Update Homepage Live Mode Status & Navigation](issues/002-update-landing-page-and-nav-for-live-capabilities.md)**, Fixes false `"Coming soon"` label on live Image mode (`P1`, Beginner).
3. **[#004 Remediate Vulnerable Dependencies & Audit Gate](issues/004-remediate-npm-dependency-advisories-and-add-audit-gate.md)**, Patches critical/high advisories (`vite`, `zod`) (`P0`, Beginner).
4. **[#014 Add 2D-FFT Radial Spectrum Charts to Scan Reports](issues/014-add-radial-fft-spectrum-and-residual-charts-to-scan-reports.md)**, Recharts plot of already-computed `radialBandEnergies` (`P2`, Beginner).
5. **[#015 Modularize `scans.$id.tsx` Report Components](issues/015-split-monolithic-scan-report-route-into-modular-components.md)**, Clean structural split easing frontend maintenance (`P2`, Beginner).
6. **[#016 Add ROC, PR & Reliability Charts to `/evaluation`](issues/016-add-roc-pr-and-calibration-plots-to-evaluation-dashboard.md)**, Visualizes computed curve arrays already in `benchmark-snapshot.json` (`P2`, Beginner).
7. **[#018 Add Password Reset Recovery Flow to `/auth`](issues/018-add-password-reset-and-session-error-handling-on-auth-page.md)**, Adds standard Supabase password reset form (`P2`, Beginner).
8. **[#024 Write Forensic Metric & Offline Testing Cookbooks](issues/024-write-architecture-onboarding-and-forensic-method-contributor-guides.md)**, Practical guides under `docs/guides/` (`P2`, Beginner).

---

## 4. Issue Dependencies

```mermaid
flowchart LR
  I001["#001 Fix .github/workflows & ESLint"] --> I004["#004 Dependency Audit Gate"]
  I003["#003 Sync Drizzle Journal 0004"] --> I017["#017 Guest Claim & GDPR Controls"]
  I003 --> I023["#023 Live Supabase RLS Harness"]
  I015["#015 Split scans.$id.tsx"] --> I014["#014 FFT Spectrum Charts"]
  I010["#010 analysis_jobs Worker"] --> I011["#011 Document Pipeline"]
  I010 --> I012["#012 Video Keyframe Pipeline"]
  I005["#005 Text Stylometry Metrics"] --> I011
  I005 --> I021["#021 Text Benchmark Suite"]
  I006["#006 Native 1:1 Patch FFT & SRM"] --> I009["#009 Experimental PRNU"]
  I006 --> I013["#013 Optional GPU FastAPI Service"]
  I006 --> I022["#022 Collinearity Fusion & Calibration"]
  I007["#007 JPEG DQT & ELA"] --> I022
  I020["#020 Multi-Class Image Corpus"] --> I022
```

| Blocked Issue  | Prerequisite(s)                      | Reason                                                                                        |
| :------------- | :----------------------------------- | :-------------------------------------------------------------------------------------------- |
| `#004`         | `#001` (soft)                        | Hardening `.github/workflows/security.yml` assumes workflows live inside `.github/workflows/` |
| `#011`, `#012` | `#010`                               | Document and Video async pipelines execute via `analysis_jobs` queue processing               |
| `#014`         | `#015` (soft)                        | Adding charts inside extracted `ImageMetricsPanel` avoids merge conflicts on `scans.$id.tsx`  |
| `#017`         | `#003`                               | Claiming rows relies cleanly on `0004_security_hardening.sql` privilege rules                 |
| `#021`         | `#005`                               | Offline text benchmark evaluates deterministic stylometry metrics from `text-metrics.ts`      |
| `#022`         | `#020`, benefits from `#006`, `#007` | Probability calibration is statistically invalid without `>= 50` multi-class holdout images   |
| `#023`         | `#003`                               | Postgres migration test runner expects synchronized Drizzle migration journal                 |

---

## 5. Recommended GitHub Labels & Milestones

### Suggested Labels (Verify/Create in GitHub Settings)

- **Program**: `ECWoC 2027` (`#0e8a16`), `good first issue` (`#7057ff`)
- **Workstreams**: `AI/ML`, `computer vision`, `backend`, `frontend`, `security`, `research`, `testing`, `performance`, `documentation`
- **Type & Priority**: `bug`, `enhancement`, `P0`, `P1`, `P2`
- **Difficulty**: `difficulty: beginner`, `difficulty: intermediate`, `difficulty: advanced`, `difficulty: research`

### Milestones

| Milestone                                      | Scope                                                                                                                | Included Issues                                |
| :--------------------------------------------- | :------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------- |
| **M1: CI, Security Baseline & Repo Hygiene**   | Activate GitHub Actions, fix CVEs, sync SQL journal, update live mode labels, add contributor guides                 | `#001`, `#002`, `#003`, `#004`, `#023`, `#024` |
| **M2: Core Forensic Signal Quality**           | Deterministic text stylometry, native `1:1` patches, JPEG DQT/ELA, structured XMP/C2PA parsing, experimental PRNU    | `#005`, `#006`, `#007`, `#008`, `#009`         |
| **M3: Async Jobs, Multimodal & Optional GPU**  | Background worker queue, Document extraction, Video keyframe pipeline, FastAPI CUDA/CPU backend                      | `#010`, `#011`, `#012`, `#013`                 |
| **M4: UX Modularity, Visualization & Privacy** | Route modularization, FFT/ROC/PR/Calibration charts, guest claiming/GDPR purge, `/auth` recovery, redacted telemetry | `#014`, `#015`, `#016`, `#017`, `#018`, `#019` |
| **M5: Labeled Benchmarks & Calibration Audit** | `>= 120`-image multi-class licensed dataset, offline text benchmark, holdout ECE calibration validation              | `#020`, `#021`, `#022`                         |

---

## 6. Suggested Implementation Order (Parallel Waves)

1. **Wave 1 (Week 1, Unblockers & Quick Wins)**: Publish `#001`, `#002`, `#003`, `#004`, `#015`, `#018`, `#024` in parallel. None conflict heavily and `#001` activates PR checks for everyone.
2. **Wave 2 (Weeks 2 to 3, Forensic & Infra Core)**: Run `#005` (Text metrics), `#006` (Native patches), `#007` (JPEG ELA), `#008` (XMP/C2PA), `#010` (`analysis_jobs` worker), `#014`, `#016`, `#017`, `#019`, `#023` concurrently across independent files.
3. **Wave 3 (Weeks 4 to 6, Multimodal & Corpus)**: Launch `#011` (Documents), `#012` (Video), `#013` (Optional GPU service), `#020` (Licensed image dataset), and `#021` (Text benchmark).
4. **Wave 4 (Weeks 7+, Scientific Evaluation)**: Execute `#009` (PRNU evaluation) and `#022` (Feature ablation & holdout calibration audit) against the frozen `#020` benchmark corpus.

---

## 7. Contributor Onboarding & PR Workflow

1. **Read core policies first**: Review [CONTRIBUTING.md](../../CONTRIBUTING.md), [CODE_OF_CONDUCT.md](../../CODE_OF_CONDUCT.md), [SECURITY.md](../../SECURITY.md), and [ASSET_ATTRIBUTION.md](../ASSET_ATTRIBUTION.md).
2. **Verify locally without paid keys**:
   ```bash
   npm ci
   npm run lint
   npx tsc --noEmit
   CI=true npm run test
   npm run build
   ```
   (Only `VITE_SUPABASE_*` public placeholders are required for `npm run build`.)
3. **Claim one scoped issue**: Comment on the published GitHub issue and wait for maintainer assignment to avoid duplicated PRs.
4. **Branch cleanly from `main`**: Name branches `<type>/<short-issue-slug>` (e.g., `feat/jpeg-dqt-and-ela-forensics`).
5. **Preserve Origin AI's forensic & security guarantees**:
   - Never treat uncalibrated heuristic scores as statistical probabilities.
   - Gate camera-only or format-only signals with `MetricApplicabilityEntry`.
   - Include unit/regression tests for all changed behavior; never write destructive tests against live databases or commit credentials.
6. **Submit a focused PR**: Use `.github/pull_request_template.md`, link `Closes #<issue>`, summarize verified command outputs, and address maintainer review feedback cleanly.
