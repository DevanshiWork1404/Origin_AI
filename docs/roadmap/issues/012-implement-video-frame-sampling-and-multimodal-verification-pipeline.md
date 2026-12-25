# Issue 012: Prototype Video Container Inspection and Bounded Keyframe Sampling Pipeline

### Title

Implement server-side MP4/WebM validation, bounded keyframe sampling, and frame-consistency inspection for Video uploads

### Labels

- `ECWoC 2027`
- `computer vision`
- `backend`
- `research`

### Priority

**P2**: `src/lib/assets.ts` and `src/routes/analyze.tsx` define Video upload rules (`200 MB`, MP4/WebM), yet video verification has no server validation, frame sampler, or temporal pipeline.

### Difficulty

Research

### Problem Statement

The `Video` tab in `src/routes/analyze.tsx` validates basic browser file metadata up to `200 MB`, but nothing validates container headers (`ftyp` for MP4, EBML `1A 45 DF A3` for WebM) server-side, extracts bounded keyframes, checks temporal pixel/spectral stability across frames, or stores honest video verification limitations. Because Origin AI targets Cloudflare Nitro at build time (`vite.config.ts`), running heavy multi-minute video transcoding inside synchronous web requests is infeasible and unsafe.

### Objective

Design and implement an experimental asynchronous Video pipeline running inside the `#010` background worker (or delegated `#013` compute service) that validates container headers, samples a small bounded set of keyframes, runs existing image metrics per frame, and reports temporal drift honestly without claiming definitive deepfake detection.

### Scope

1. Extend `src/lib/file-validation.ts` with magic-byte container validation for MP4 (`ftyp` box) and WebM (EBML header) so renamed non-video files are rejected pre-processing.
2. Define a bounded video frame-extraction contract (`src/lib/video-analysis.ts` + worker adapter) sampling up to `K` keyframes (e.g., `5 to 8` frames max) without storing uncleaned temp files or running unbounded memory allocations.
3. Compute per-frame normalized metrics (`extractRealImageMetrics`) plus cross-frame summary variance (luminance jumps, Sharp Laplacian deltas, spectral consistency) and record explicit `MetricProvenanceRecord` items.
4. Expose an experimental `"Video Frame Consistency"` report view or job status view clearly marked `EXPERIMENTAL / NOT VALIDATED FOR DEEPFAKE DETECTION`.

### Acceptance Criteria

- [ ] Container magic-byte validation rejects spoofed `.mp4` / `.webm` binaries cleanly.
- [ ] Sampled keyframes share identical decompression-bomb limits (`MAX_DECOMPRESSED_PIXELS`) as single-image uploads.
- [ ] Video scan outputs distinguish measured per-frame image statistics from unavailable temporal/audio-sync deepfake signals (`not_measured`).
- [ ] No temporary frame buffers remain uncleaned after job completion or error.

### Technical Context

- Existing files: `src/lib/assets.ts`, `src/lib/assets.functions.ts`, `src/lib/file-validation.ts`, `src/lib/image-metrics.ts`, `src/routes/analyze.tsx`.
- Dependencies: Depends on `#010` (async `analysis_jobs` worker); optionally integrates with `#013` (Python compute worker with `ffmpeg`/OpenCV/PyAV).

### Testing Requirements

- Unit tests for MP4 `ftyp` and WebM EBML header validation, malformed container rejection, and multi-frame metric aggregation logic using deterministic synthetic frame pixel buffers.

### Constraints

- Keep video decoding optional/modular so standard Node/Cloudflare web deployments without `ffmpeg` cleanly fail or route to configured worker queues rather than crashing app startup.
- Do not fabricate lip-sync, audio-deepfake, or optical-flow metrics when those analyzers are absent.

### Expected Outcome

Establishes a bounded, security-hardened foundation for asynchronous video forensics grounded in per-frame provenance instead of exaggerated deepfake claims.

### Contributor Guidance

1. Branch from `main`: `git checkout -b research/video-container-and-keyframe-pipeline`.
2. Coordinate carefully with `#010` so upload -> `analysis_jobs` queuing requires zero schema breakage.
3. Explicitly document system/runtime prerequisites (such as worker container tools) in `docs/`.
