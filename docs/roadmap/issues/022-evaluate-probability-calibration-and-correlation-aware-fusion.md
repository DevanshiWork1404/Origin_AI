# Issue 022: Evaluate Correlation-Aware Evidence Fusion and Holdout Probability Calibration

### Title

Evaluate feature selection against 41 collinear pairs and validate Platt/temperature scaling on held-out benchmark splits

### Labels

- `ECWoC 2027`
- `AI/ML`
- `research`

### Priority

**P1**: `benchmark-snapshot.json` identifies `41` highly collinear feature pairs (`|r| >= 0.75`) and marks `calibrationSupported: false`; meanwhile heuristic scores remain uncalibrated (`scoreHeuristicForensicIndex`).

### Difficulty

Research

### Problem Statement

In `src/lib/image-metrics.ts` and `src/lib/image-benchmark.ts`:

1. The feature correlation audit already flags `41` collinear pairs across RGB stats, edge metrics, Laplacian stats, 2D-FFT metrics, and SRM noise residuals on the micro-corpus.
2. Live `event_poster.png` scans showed how crisp typography or synthetic graphic layouts can trigger misleading heuristics (`28/100 Likely human-created`) when heuristic signals and VLM commentary interact poorly.
3. Until validated against `>= 50` (`>= 20` per class) held-out benchmark items (`#020`), Origin AI rightly refuses to claim calibrated probability. Once `#020` supplies a multi-source dataset, we need principled feature de-duplication, modality-conditional fusion, and empirical ECE/Brier-score calibration testing.

### Objective

Audit feature redundancy on the curated `#020` corpus (`dev`/`validation` splits only), prototype regularized/orthogonal feature fusion plus Platt/temperature scaling (`src/lib/calibration.ts`), and evaluate strictly on the frozen `holdout` split, promoting calibration only if Expected Calibration Error (ECE) and F1 measurably improve.

### Scope

1. Implement reproducible calibration utilities (`src/lib/calibration.ts`):
   - Cross-validated logistic (Platt) scaling / temperature scaling fit ONLY on `validation` logits/scores (never touching `holdout` during fitting)
   - Expected Calibration Error (ECE) and Brier Score calculations on held-out predictions
2. Run feature collinearity & ablation experiments across `#006` (native patch FFT/SRM), `#007` (JPEG ELA/DQT), and existing pixel statistics on `dev` + `validation`, eliminating double-counted collinear metrics.
3. Evaluate trained fusion + calibration parameters against frozen `holdout`:
   - If sample-size gates fail or `holdout` ECE worsens vs baseline, KEEP `calibrationSupported: false` and explicit `"Uncalibrated heuristic index"` wording in `ScoreSemantics`.
   - Record full experiment comparison artifacts comparing baseline (`v3.0.0`) vs candidate versions cleanly in `benchmark-snapshot.json` / evaluation reports.

### Acceptance Criteria

- [ ] Zero fitting or threshold tuning happens on the `holdout` split (enforced by automated test/script split assertions).
- [ ] Brier score and ECE math pass unit tests against known analytical synthetic distributions.
- [ ] Collinear signal grouping guarantees correlated measurements (`laplacianVariance`, `laplacianStdDev`, `edgeDensity`, etc.) cannot stack as independent votes.
- [ ] Production `ScoreSemantics` switches away from `"uncalibrated_heuristic"` ONLY when documented validation criteria (`>= 50` holdout decisive samples, `>= 20` per class, improved ECE) are empirically satisfied and merged with benchmark proof.

### Technical Context

- Existing files: `src/lib/image-metrics.ts`, `src/lib/image-benchmark.ts`, `src/lib/forensic-experiment.ts`, `src/lib/image-analysis.ts`, `src/lib/benchmark-snapshot.json`.
- Dependencies: **Blocked by `#020`** (`>= 120`-image licensed corpus); benefits from `#006` and `#007`.

### Testing Requirements

- Unit tests in `src/test/` verifying ECE, Brier score, strict split isolation (rejection if fit function receives `holdout` rows), and fallback to uncalibrated mode on insufficient samples.

### Constraints

- Never fabricate positive calibration results or hand-pick thresholds on test data.
- Preserve `ScoreSemantics` strict warning copy whenever calibration is unsupported for a modality (for example `vector_graphic` vs `photograph`).

### Expected Outcome

Provides a scientifically sound path from heuristic scoring to empirically audited, correlation-free forensic fusion with verified calibration metrics.

### Contributor Guidance

1. Wait for `#020` manifest readiness before running full multi-class fits, though `src/lib/calibration.ts` + unit tests can be built cleanly first.
2. Branch from `main`: `git checkout -b research/correlation-fusion-and-calibration`.
3. Attach full before/after experiment JSON diff and confusion matrices per modality in your PR.
