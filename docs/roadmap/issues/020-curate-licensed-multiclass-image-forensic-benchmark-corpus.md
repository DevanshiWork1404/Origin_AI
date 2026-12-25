# Issue 020: Curate Open-Licensed Multi-Class Image Forensic Benchmark Corpus (>= 120 Base Images)

### Title

Build a documented, permissively licensed multi-source benchmark corpus across Human, AI, and Edited classes

### Labels

- `ECWoC 2027`
- `research`
- `AI/ML`
- `testing`

### Priority

**P0**: The existing micro-corpus (`origin-ai-repo-micro-corpus@1.0.0`) contains only 4 repo base images (`16` transformed rows), leaving `calibrationSupported: false`, zero `edited` samples, and invalid generalization claims (`PENDING_LABELED_DATASET`).

### Difficulty

Research

### Problem Statement

`src/lib/benchmark-dataset.ts` and `test/fixtures/benchmark-manifest.json` currently validate the benchmark runner pipeline over just `4` repository images (`2` distinct AI vs human assets expanded across JPEG/scale transforms to `16` items). Consequently:

- Every evaluation metric in `src/lib/benchmark-snapshot.json` explicitly flags `sampleCount < 50` and `calibrationSupported: false`.
- There are zero authentic smartphone/DSLR natural camera photographs with verified provenance, zero `edited` (spliced/inpainted) ground-truth items, and known failure cases like crisp promotional graphic typography (`event_poster.png`) need balanced representation across `photograph`, `vector_graphic`, `screenshot`, and `digital_illustration` modalities.

### Objective

Establish a reproducible, legally vetted benchmark manifest (`>= 120` unique base images, yielding balanced `dev` / `validation` / `holdout` splits with `>= 30` samples per primary class) with complete provenance, license attribution, generator/camera metadata, and leakage checks.

### Scope

1. Extend `src/lib/benchmark-dataset.ts` schema/validation if needed (for external manifest downloading/checksum verification via SHA-256 so large multi-hundred-image datasets do NOT bloat Git history with gigabytes of raw binaries).
2. Curate an open-licensed manifest (`datasets/benchmark-v2-manifest.json` + automated integrity verifier script) covering at least:
   - **Human photographs (`>= 30` base images)**: CC0/CC-BY camera photos (varying lighting, ISO, cameras, PNG/JPEG/WebP).
   - **Human graphics/screenshots/posters (`>= 20` base images)**: Real non-AI UI captures, open-source diagrams, typography posters (critical negative controls against poster false positives).
   - **AI-generated (`>= 40` base images)**: Documented open-research synthetic images from `>= 3` distinct generator families (e.g., Flux, Stable Diffusion, Midjourney/DALL-E with verified origin).
   - **AI-edited / Manipulated (`>= 30` base images)**: Documented inpainted, spliced, or region-edited images labeled `groundTruth: "edited"` (separated cleanly from pure generation).
3. Enforce strict leakage hygiene in validation tests: transformations of the same `sourceImageId` (`JPEG_Q75`, `RESIZE_50PCT`, `CENTER_CROP`) MUST stay inside the exact same split (`dev`, `validation`, or `holdout`), never leaking across train/eval splits.
4. Record every dataset source, license URL, and copyright attribution in `docs/ASSET_ATTRIBUTION.md`.

### Acceptance Criteria

- [ ] Dataset manifest validates `>= 120` unique base assets with `100%` SHA-256 checksums, verified licenses (`CC0`, `CC-BY`, `MIT`, or public domain), and `0` missing provenance fields.
- [ ] Leakage check fails loudly if derived transforms of one `baseAssetId` span multiple dataset splits.
- [ ] Re-running `scripts/run-forensic-benchmark.ts` on the new corpus outputs honest precision, recall, F1, FPR, FNR, and stratified class/modality/transform breakdowns (including true failure cases).
- [ ] No large binary dataset files are committed into the core application repo; fetch/verify scripts operate reproducibly via documented external sources.

### Technical Context

- Existing files: `src/lib/benchmark-dataset.ts`, `src/lib/image-benchmark.ts`, `src/lib/forensic-experiment.ts`, `scripts/run-forensic-benchmark.ts`, `test/fixtures/benchmark-manifest.json`, `docs/ASSET_ATTRIBUTION.md`.
- Dependencies: Direct prerequisite for `#022` (Feature Fusion & Probability Calibration) and empirically evaluating `#006`, `#007`, `#009`.

### Testing Requirements

- Manifest schema validation tests, cross-split leakage unit tests, and reproducible SHA-256 verification script checks.

### Constraints

- NEVER scrape copyrighted images or include unclear-license assets.
- Do not tune heuristics on `holdout`; freeze `holdout` strictly for final unbiased measurement.
- Keep `benchmarks/` reproducible on CPU without requiring GPU hardware.

### Expected Outcome

Origin AI moves from a `16`-row structural micro-corpus to a scientifically defensible multi-class image benchmark capable of testing false-positive rates across real cameras, posters, and multiple AI generators.

### Contributor Guidance

1. Branch from `main`: `git checkout -b research/licensed-multiclass-benchmark-corpus`.
2. Verify every source dataset's exact license (`CC0`/`CC-BY`) before adding URLs or hashes to the manifest.
3. Document class balance, transformation parameters, and known domain gaps honestly.
