# Issue 007: Implement Modality-Gated JPEG Quantization Table Inspection and Error Level Analysis (ELA)

### Title

Add JPEG quantization-table parsing and controlled Error Level Analysis (ELA) for JPEG uploads

### Labels

- `ECWoC 2027`
- `computer vision`
- `enhancement`

### Priority

**P1**: The forensic pipeline identifies JPEG files by MIME/magic bytes only and cannot inspect JPEG quantization tables or spatial compression-level disparities (re-compression / splicing artifacts).

### Difficulty

Advanced

### Problem Statement

`src/lib/image-normalization.ts` re-encodes normalized images to PNG/raw RGB buffers for Sharp analysis, discarding original JPEG bitstream structures (`SOF0`/`DQT` markers) and offering no controlled re-compression residual (Error Level Analysis). For edited or composited JPEGs (spliced overlays saved at different compression histories), compression-domain inconsistencies are among the most informative classical forensic signals, whereas applying JPEG assumptions to PNG screenshots or lossless logos would be invalid.

### Objective

Build a pure-JS JPEG container marker/DQT parser plus a Sharp-backed Error Level Analysis module gated strictly to `image/jpeg` inputs, exposing measurable outputs and provenance records.

### Scope

1. Implement a bounds-checked JPEG bitstream parser (`src/lib/jpeg-forensics.ts`) operating on validated raw upload bytes to extract:
   - Number of `DQT` quantization tables and `64`-entry luminance/chrominance quantization matrices
   - Estimated encoder quality proxy (`Q` factor estimation) and chroma subsampling (`4:4:4`, `4:2:2`, `4:2:0`)
   - Non-standard vs standard IJG Annex-K quantization table match indicator
2. Implement deterministic ELA (`computeErrorLevelResidual` via Sharp re-encode at `Q=90` or `Q=95` and pixel-wise absolute luminance delta on `8x8` blocks) returning block variance, max-to-median block error ratio, and hotspot bounding boxes when localized block Z-scores exceed an explicit threshold.
3. Wire applicability gating in `src/lib/image-metrics.ts`:
   - `applicable` for `image/jpeg` photographs / mixed-media
   - `not_applicable` with clear explanation for `PNG`, `WEBP`, and `vector_graphic` / `screenshot` uploads (never fabricate ELA numbers for non-JPEG inputs)
4. Surface findings safely in `EvidenceTaxonomy` (`directlyMeasuredCharacteristics` for DQT metrics, `potentialForensicIndicators` for localized compression mismatch, with explicit caveat that single re-saves after cropping do not prove AI generation).

### Acceptance Criteria

- [ ] Pure TypeScript JPEG marker parser handles truncated, malformed, or padded `FF` markers safely without infinite loops or out-of-bounds reads.
- [ ] For JPEG uploads, luminance/chroma DQT matrices (or summary hash/quality estimate) and ELA block stats are measured deterministically with `MetricProvenanceRecord`.
- [ ] PNG and WebP uploads report JPEG DQT/ELA as `not_applicable` rather than computing meaningless delta noise.
- [ ] ELA detects a synthetic high-quality region pasted onto a heavily compressed JPEG fixture in unit tests.

### Technical Context

- Existing files: `src/lib/file-validation.ts`, `src/lib/image-normalization.ts`, `src/lib/image-metrics.ts`, `src/lib/image-analysis.ts`, `src/lib/image-verification-report.ts`.
- Dependencies: None (uses existing `sharp` dependency and pure `Uint8Array` parsing).

### Testing Requirements

- Unit tests using real JPEG fixtures (`Q=95`, `Q=65`, spliced composite JPEG, plus malformed truncated `FF D8` buffers and a PNG control fixture).
- Verify all `40` security matrix invariants and report exporters continue passing.

### Constraints

- Do not trust EXIF/MIME claims alone; require verified JPEG magic bytes (`FF D8 FF`).
- Cap Sharp re-encode work to the bounded normalized dimension limits (`<= 1024px`) so crafted JPEGs cannot cause CPU timeouts.

### Expected Outcome

Origin AI gains real compression-domain forensic instrumentation for manipulated/spliced JPEGs while preserving strict modality boundaries for lossless PNGs and graphics.

### Contributor Guidance

1. Branch from `main`: `git checkout -b feat/jpeg-dqt-and-ela-forensics`.
2. Inspect `src/lib/file-validation.ts` for how binary headers are safely walked today.
3. Implement `src/lib/jpeg-forensics.ts` with fuzz/malformed-buffer unit tests before integrating into `image-metrics.ts`.
