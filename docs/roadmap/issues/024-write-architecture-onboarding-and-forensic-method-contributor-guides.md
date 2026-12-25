# Issue 024: Write Contributor Engineering Cookbooks for Forensic Metrics, Benchmarks, and Mocked Dev Setup

### Title

Add practical developer guides for authoring forensic metrics, running benchmark scripts, and developing offline

### Labels

- `good first issue`
- `ECWoC 2027`
- `documentation`

### Priority

**P2**: The repository has strong high-level docs (`README.md`, `CONTRIBUTING.md`, `docs/architecture.md`), but lacks step-by-step cookbooks showing new contributors how to add a modality-aware metric or run tests/benchmarks offline without paid API keys.

### Difficulty

Beginner

### Problem Statement

First-time ECWoC contributors opening `src/lib/image-metrics.ts` (`1,436` lines), `src/lib/forensic-compute.ts` (`532` lines), or `scripts/run-forensic-benchmark.ts` face non-obvious architectural conventions: `MetricProvenanceRecord` fields, `MetricApplicabilityStatus` gating rules, correlation-aware scoring rules, server-only `.server.ts` module boundaries, and Cloudflare Nitro SSR constraints. Without focused how-to guides under `docs/guides/`, contributors risk breaking SSR builds, introducing uncalibrated confidence claims, or assuming they need live Groq/Supabase keys to write tests.

### Objective

Author concise, code-verified contributor cookbooks under `docs/guides/` linked from `CONTRIBUTING.md` and `docs/architecture.md`.

### Scope

1. Create `docs/guides/adding-forensic-metrics.md`:
   - Step-by-step walkthrough matching `src/lib/image-metrics.ts` and `src/lib/image-analysis.ts`: defining `MetricProvenanceRecord`, wiring `MetricApplicabilityEntry`, guarding non-camera modalities (`vector_graphic`, `screenshot`, `scanned_document`), separating raw metrics from heuristic score contributions, and writing fixture unit tests.
2. Create `docs/guides/running-benchmarks-offline.md`:
   - Verified commands (`npm run benchmark` / `npx tsx scripts/run-forensic-benchmark.ts`, dataset schema in `src/lib/benchmark-dataset.ts`, split hygiene, inspecting `benchmark-snapshot.json`, viewing `/evaluation` locally).
3. Create `docs/guides/local-dev-without-secrets.md`:
   - Explaining exactly which workflows work zero-secret (`npm test`, `npm run lint`, `npm run build`, `/evaluation`, metric unit tests) vs which require Supabase or `AI_GATEWAY_API_KEY`, plus how to mock gateway providers cleanly in tests (`src/test/ai-gateway.test.ts`).
4. Cross-link the new guides cleanly in `CONTRIBUTING.md`.

### Acceptance Criteria

- [ ] Every file path, TypeScript type, npm script, and command cited in `docs/guides/` is verified directly against `package.json` and `src/`.
- [ ] Formatting passes `npx prettier --check docs/ CONTRIBUTING.md`.
- [ ] Contains zero real API keys, tokens, or speculative future features presented as existing behavior.
- [ ] Clear, concrete technical prose free of fluff.

### Technical Context

- Existing files: `CONTRIBUTING.md`, `docs/architecture.md`, `src/lib/image-metrics.ts`, `src/lib/image-analysis.ts`, `scripts/run-forensic-benchmark.ts`, `package.json`.
- Dependencies: Accelerates contributor onboarding across `#005` to `#009`, `#014`, `#016`, and `#020` to `#022`.

### Testing Requirements

- Run every documented CLI command locally in a clean check shell to confirm exact output and exit codes.
- Run `npx prettier --check .` to ensure Markdown formatting matches repository configuration.

### Constraints

- Do not modify application logic or `src/` files in this documentation PR.
- Follow MIT attribution rules (`docs/ASSET_ATTRIBUTION.md`) if including any diagram or asset.

### Expected Outcome

First-time contributors can set up, write compliant forensic metrics/tests offline, and submit cleanly scoped PRs with fewer review round-trips.

### Contributor Guidance

1. Branch from `main`: `git checkout -b docs/contributor-forensic-cookbooks`.
2. Verify every referenced symbol name in `src/lib/` before finalizing the Markdown files.
3. Keep examples compact and runnable.
