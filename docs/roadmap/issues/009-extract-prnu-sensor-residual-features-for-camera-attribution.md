# Issue 009: Prototype Experimental PRNU Sensor Noise-Pattern Extraction for Camera Attribution

### Title

Implement experimental PRNU noise-pattern extraction separated from AI-generation scoring

### Labels

- `ECWoC 2027`
- `computer vision`
- `research`
- `enhancement`

### Priority

**P2**: Camera/source attribution (PRNU sensor pattern analysis) is conceptually distinct from AI-generation detection and is not yet implemented beyond a coarse 3x3 high-pass noise residual.

### Difficulty

Research

### Problem Statement

`src/lib/forensic-compute.ts` provides a 3x3 isotropic high-pass residual (`computeNoiseResidualCpu`), which reflects general edge-suppressed local noise energy rather than Photo-Response Non-Uniformity (PRNU) sensor fingerprints. README and research goals require distinguishing camera/sensor attribution experiments from AI-generation detection and avoiding universal sensor assumptions on screenshots or vector artwork.

### Objective

Prototype an experimental Wiener/wavelet-style local noise residual (`src/lib/prnu-experimental.ts`) gated strictly to camera `photograph` modalities, clearly tagged `experimental` / unvalidated, and evaluated for separation between physical camera shots and synthetic renders without altering default production verdicts.

### Scope

1. Implement local adaptive Wiener noise-residual estimation (for example Mihcak-style local variance shrinkage in `3x3`/`5x5` neighborhoods on the green/luminance plane plus zero-mean column/row pattern subtraction for linear banding removal) in `src/lib/prnu-experimental.ts`.
2. Compute deterministic summary observables: spatial pattern energy, row/column fixed-pattern ratio, and normalized cross-correlation (NCC) stability across disjoint `256x256` crops when native crops are available (`#006`).
3. Restrict applicability strictly to `modality === "photograph"` with minimum pixel resolution (`>= 512x512`); mark `vector_graphic`, `screenshot`, `scanned_document`, and small thumbnails as `not_applicable` or `insufficient_data`.
4. Tag provenance explicitly as `experimental_unvalidated` so it does not alter live scan `ai_likelihood` scores until validated on a multi-camera reference corpus (`#020`).

### Acceptance Criteria

- [ ] Experimental PRNU residual statistics run deterministically on CPU for `photograph` images without exceeding memory limits.
- [ ] Non-photographic inputs (`screenshot`, `vector_graphic`) return `not_applicable` and `null` numerical outputs.
- [ ] Production heuristic scoring (`scoreHeuristicForensicIndex` in `src/lib/image-metrics.ts`) remains unchanged until empirical validation (`#022`) proves signal gain.
- [ ] Research notes document device-fingerprint limitations (resizing, JPEG recompression, and modern computational photography multi-frame denoising destroy PRNU).

### Technical Context

- Existing files: `src/lib/forensic-compute.ts`, `src/lib/image-metrics.ts`, `src/lib/image-analysis.ts`.
- Dependencies: Benefits from `#006` (native `1:1` patches) and `#020` (multi-camera labeled benchmark dataset).

### Testing Requirements

- Unit tests on synthetic fixed-pattern multiplicative sensor noise vs flat/noise-free vector graphic vs compressed synthetic image.
- Verify no impact on existing `image-metrics.test.ts` heuristic output baselines.

### Constraints

- Do not fabricate camera-model attribution claims from single images without reference dark-frame/flat-field camera profiles.
- Keep CPU execution dependency-free or strictly within existing TypeScript runtime limits.

### Expected Outcome

Establishes a reproducible research module for physical camera attribution experiments cleanly separated from AI-generation scoring and backed by documented applicability rules.

### Contributor Guidance

1. Branch from `main`: `git checkout -b research/experimental-prnu-residual`.
2. Read `src/lib/forensic-compute.ts` and `src/lib/image-metrics.ts` applicability patterns carefully before writing code.
3. Include literature assumptions and failure cases in module docstrings and PR notes.
