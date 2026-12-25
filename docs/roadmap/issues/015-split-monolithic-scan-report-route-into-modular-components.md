# Issue 015: Modularize `src/routes/scans.$id.tsx` Into Cohesive Presentation Components

### Title

Refactor 2,000+ line `scans.$id.tsx` route into focused report, taxonomy, and export components

### Labels

- `good first issue`
- `ECWoC 2027`
- `frontend`
- `enhancement`

### Priority

**P2**: `src/routes/scans.$id.tsx` has grown to `2,033` lines combining route data loading, text forensic views, image forensic views, evidence taxonomy rendering, PDF/Markdown export triggers, and security matrix composition, slowing contributor PRs and causing merge conflicts.

### Difficulty

Beginner

### Problem Statement

Every frontend enhancement to scan reports currently touches `src/routes/scans.$id.tsx` (`2,033` lines). Mixing route loader/error handling, text passage highlighting, image pixel/spectral displays, and download button handlers in a single file makes code reviews harder and increases conflict risk among multiple ECWoC contributors working on report features (`#014`, `#017`, accessibility improvements).

### Objective

Split `src/routes/scans.$id.tsx` into focused, strictly typed components under `src/components/reports/` with zero functional or visual regressions.

### Scope

1. Extract cleanly scoped presentational/container components from `src/routes/scans.$id.tsx`:
   - `ReportExportMenu.tsx` (Download PDF Report / Download Markdown Report loading/error/disable states)
   - `TextScanReportView.tsx` (passage segments, text signals, limitations)
   - `ImageMetricsPanel.tsx` (metadata/file properties, modality badge, applicability table, anomalies)
   - `EvidenceTaxonomySection.tsx` (directly measured vs interpretative vs potential indicators vs unavailable)
2. Keep `src/routes/scans.$id.tsx` focused on route definition, `getScan` fetching, top-level error/not-found states, and assembling the extracted sections plus `ImageSecurityVerificationSection`.
3. Verify zero regressions in PDF export, Markdown export, security matrix rendering, and accessibility.

### Acceptance Criteria

- [ ] `src/routes/scans.$id.tsx` shrinks substantially (target `< 450` lines) with clear module boundaries.
- [ ] Visual appearance, DOM semantics, aria attributes, and download actions (`Download PDF Report`, `Download Markdown Report`) behave identically before and after refactor.
- [ ] All existing tests (`image-security-matrix.test.tsx`, `app-routing.test.tsx`, etc.) pass without relaxed assertions.
- [ ] TypeScript strict mode (`tsc --noEmit`) and ESLint (`npx eslint src/`) report 0 errors.

### Technical Context

- Existing files: `src/routes/scans.$id.tsx`, `src/components/ImageSecurityVerificationSection.tsx`, `src/lib/image-report-pdf.ts`, `src/lib/text-report-pdf.ts`, `src/lib/report.ts`.
- Dependencies: Makes `#014` cleanly pluggable and reduces PR conflicts across frontend contributors.

### Testing Requirements

- Run full `CI=true ./node_modules/.bin/vitest run`, `npx tsc --noEmit`, `npx eslint src/`, and `npm run build`.
- Add unit tests for `ReportExportMenu` loading/duplicate-click lock and error handling.

### Constraints

- Do NOT alter PDF layout, security matrix data (`40` controls / `14` failure scenarios), or backend data contracts.
- Do NOT redesign UI styling during this structural extraction.

### Expected Outcome

Contributors gain clean, single-responsibility report modules that are easy to read, test, and extend in parallel.

### Contributor Guidance

1. Branch from `main`: `git checkout -b refactor/modularize-scan-report-route`.
2. Move pure view subtrees piece by piece and verify `npx tsc --noEmit` after each extraction.
3. Preserve all existing `data-testid` or ARIA labels tested in `src/test/`.
