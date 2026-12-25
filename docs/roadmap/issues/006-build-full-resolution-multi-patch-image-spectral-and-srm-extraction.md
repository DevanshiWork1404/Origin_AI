# Issue 006: Add Native-Resolution Multi-Patch 2D-FFT and SRM Spectral Extraction Without Downsampling Loss

### Title

Compute 2D-FFT and SRM noise residuals on native `1:1` high-variance patches before global downsampling

### Labels

- `ECWoC 2027`
- `computer vision`
- `research`
- `enhancement`

### Priority

**P1**: `src/lib/image-normalization.ts` resizes images above `512px` before metric extraction and `src/lib/forensic-compute.ts` bilinearly resamples luminance onto a `64x64` grid, which attenuates generator upsampling checkerboard frequencies and camera micro-textures.

### Difficulty

Advanced

### Problem Statement

Currently, `extractRealImageMetrics` receives the normalized `<=512px` raster produced by `src/lib/image-normalization.ts`, and `computeFrequencySpectrum2dCpu` in `src/lib/forensic-compute.ts` bilinearly resamples that luminance buffer onto a `64x64` grid before running Radix-2 2D-FFT. While useful for scale-consistent coarse summaries, resizing and bilinear resampling blur out high-frequency spatial residuals (such as transposed-convolution periodic peaks, diffusion decoder artifacts, and native sensor grain). As a result, high-resolution images lose their finest forensic signal before computation even begins.

### Objective

Extract native `1:1` pixel-resolution `256x256` patches directly from the decoded un-resized image buffer (within strict memory and decompression-bomb safety bounds), compute multi-patch 2D-FFT spectra and 3x3 SRM residuals alongside the existing global metrics, and record patch provenance explicitly.

### Scope

1. Update `src/lib/image-normalization.ts` to extract bounded deterministic `1:1` native luminance patches (for example, center `256x256` patch plus top-2 highest spatial-variance `256x256` patches when original dimensions exceed `256px`), keeping existing `MAX_DECOMPRESSED_PIXELS` and `SAFE_SHARP_OPTIONS` limits intact.
2. Extend `src/lib/forensic-compute.ts` with a `256x256` native-patch FFT path (Reusing existing Cooley-Tukey Radix-2 2D-FFT implementation on `patchSize = 256` instead of bilinear downsampling when patch dimensions match `256x256`).
3. Aggregate patch spectra (mean/max high-frequency energy ratio, spectral roll-off, azimuthal peak ratio, and `8` radial energy bands) into `FrequencySpectrum2dResult` or an explicit additive `nativePatchMetrics` provenance block without breaking existing serialized report schemas.
4. Keep small images (`< 256px`) handled cleanly (`insufficient_data` for native `256x256` patch analysis, falling back transparently to existing global `64x64` computation).

### Acceptance Criteria

- [ ] For images `>= 512px`, native `256x256` spectral and SRM residual values are computed without intermediate bilinear scaling.
- [ ] Pure synthetic `256x256` checkerboard test patterns preserve sharp Nyquist/half-Nyquist spectral spikes in the native patch spectrum that were previously damped by `64x64` resampling.
- [ ] Memory limits (`MAX_DECOMPRESSED_PIXELS` in `src/lib/image-normalization.ts`) and processing time stay bounded under `150 ms` per image on CPU.
- [ ] Legacy scans missing `nativePatchMetrics` still render and export to PDF/Markdown cleanly.

### Technical Context

- Existing files: `src/lib/image-normalization.ts`, `src/lib/forensic-compute.ts`, `src/lib/image-metrics.ts`, `src/lib/image-analysis.ts`, `src/lib/image-verification-report.ts`.
- Dependencies: Improves feature discrimination for `#020` (Benchmark Corpus) and `#022` (Feature Fusion).

### Testing Requirements

- Unit tests comparing `64x64` resampled vs `256x256` native 2D-FFT on a synthetic periodic checkerboard and Gaussian noise patch inside `src/test/image-metrics.test.ts` or a dedicated test file.
- Regression test verifying images smaller than `256x256` set native-patch applicability to `insufficient_data` without throwing.

### Constraints

- Do not relax `SAFE_SHARP_OPTIONS` (`limitInputPixels`, `sequentialRead`) or dimension guards (`MAX_IMAGE_DIMENSION`).
- Do not block the Cloudflare Nitro worker with synchronous multi-second loops on huge inputs; cap patch extraction count deterministically.

### Expected Outcome

Frequency-domain and SRM residual signals retain high-frequency forensic detail on high-resolution uploads, making downstream benchmark evaluation measurably more informative.

### Contributor Guidance

1. Branch from `main`: `git checkout -b feat/native-patch-fft-srm`.
2. Inspect `computeFrequencySpectrum2dCpu` in `src/lib/forensic-compute.ts` and `normalizeImageForAnalysis` in `src/lib/image-normalization.ts` first.
3. Add deterministic patch selection tests before tuning output shapes.
