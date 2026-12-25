# Issue 016: Add ROC, Precision-Recall, and Calibration Reliability Plots to `/evaluation`

### Title

Visualize computed `rocCurve`, `prCurve`, and `calibration.bins` charts on the `/evaluation` research dashboard

### Labels

- `good first issue`
- `ECWoC 2027`
- `frontend`
- `research`

### Priority

**P2**: `src/lib/benchmark-snapshot.json` and `src/lib/image-benchmark.ts` compute full ROC points, PR points, and calibration reliability bins, yet `src/routes/evaluation.tsx` only displays scalar totals and slice tables.

### Difficulty

Beginner

### Problem Statement

`src/lib/image-benchmark.ts` outputs `curves.rocCurve`, `curves.prCurve`, and `calibration.bins` (expected vs empirical AI rate per probability bin), serialized inside `src/lib/benchmark-snapshot.json` and typed via `ExperimentRunArtifact`. On `src/routes/evaluation.tsx`, researchers can see scalar ROC-AUC and slice metrics, but cannot visually inspect ROC curves, Precision-Recall trade-offs, or calibration reliability diagrams without reading raw JSON.

### Objective

Add interactive Recharts visualizations for ROC curve (with random-chance diagonal reference), Precision-Recall curve, and Calibration Reliability Diagram on `src/routes/evaluation.tsx`, clearly respecting `calibration.calibrationSupported` warnings.

### Scope

1. Create `src/components/EvaluationCharts.tsx` using installed `recharts`:
   - **ROC Curve**: plots `fpr` vs `tpr` across thresholds plus dashed `y = x` baseline, showing `rocAuc` in subtitle (`N/A` if `null`).
   - **Precision-Recall Curve**: plots `recall` vs `precision` across thresholds showing `prAuc`.
   - **Reliability Diagram**: plots `meanPredictedProb` vs `empiricalAiRate` across `calibration.bins` with ideal calibration diagonal and sample-count tooltips; renders a clear `"Experimental / Uncalibrated (insufficient validation samples)"` badge when `calibrationSupported === false`.
2. Mount `EvaluationCharts` cleanly inside `src/routes/evaluation.tsx`.
3. Add Vitest component tests confirming charts handle both populated `benchmark-snapshot.json` data and empty/null edge cases safely.

### Acceptance Criteria

- [ ] ROC, PR, and Reliability charts render cleanly in dark theme on desktop and mobile viewports.
- [ ] Hover tooltips show threshold, FPR/TPR, precision/recall, and bin sample count `n`.
- [ ] When `calibrationSupported === false` (as in the current `16`-row micro-corpus), the UI clearly cautions that points are exploratory and not production calibration.
- [ ] TypeScript strict mode, ESLint, and existing `forensic-benchmark.test.tsx` tests pass.

### Technical Context

- Existing files: `src/routes/evaluation.tsx`, `src/lib/image-benchmark.ts`, `src/lib/forensic-experiment.ts`, `src/lib/benchmark-snapshot.json`, `src/test/forensic-benchmark.test.tsx`.
- Dependencies: Visualizes outputs improved later by `#020` and `#022`.

### Testing Requirements

- Extend `src/test/forensic-benchmark.test.tsx` (or add a dedicated test file) checking fallback behavior when `rocCurve` or `bins` are empty or `rocAuc` is `null`.

### Constraints

- Retain the amber experimental warning banner at the top of `/evaluation`.
- Do not extrapolate smooth fitted curves from sparse bins; plot actual measured points honestly.

### Expected Outcome

Researchers and contributors can visually inspect detector trade-offs and calibration behavior directly in `/evaluation` before tuning weights or thresholds.

### Contributor Guidance

1. Branch from `main`: `git checkout -b feat/evaluation-roc-pr-calibration-charts`.
2. Inspect `RocCurvePoint`, `PrCurvePoint`, and `CalibrationBin` types in `src/lib/image-benchmark.ts`.
3. Ensure `recharts` renders cleanly under SSR/Vitest JSDOM (provide fixed height or `ResponsiveContainer` test mocks matching repo conventions).
