# Issue 013: Build Optional Python/CUDA Reference Forensic Inference Microservice (`RemoteGpuComputeBackend`)

### Title

Implement optional FastAPI GPU/CPU forensic inference microservice matching `RemoteGpuInferenceResponse`

### Labels

- `ECWoC 2027`
- `AI/ML`
- `performance`
- `research`

### Priority

**P2**: `src/lib/forensic-compute.ts` defines `RemoteGpuComputeBackend` and `FORENSIC_GPU_SERVICE_URL`, but no backend service actually implements the HTTP contract yet.

### Difficulty

Research

### Problem Statement

In `src/lib/forensic-compute.ts`, `RemoteGpuComputeBackend` is wired to accept a remote service returning `RemoteGpuInferenceResponse` (`frequencySpectrum`, `noiseResidual`, `cnnArtifactScore`, `vitBackboneScore`), while `defaultCpuComputeBackend` handles CPU-first execution. Without a runnable reference service under a separate `services/forensic-gpu/` directory, contributors with GPUs (or researchers testing CNN/ViT forensic checkpoints) have no reference server, Dockerfile, or contract validation test to build against.

### Objective

Create a standalone, optional Python microservice (`services/forensic-gpu/`) implementing the exact JSON schema of `RemoteGpuInferenceResponse` with automatic CPU fallback and optional PyTorch CUDA support, keeping CPU-first TypeScript execution as the default for web deployments.

### Scope

1. Scaffold `services/forensic-gpu/` with:
   - `app.py` (FastAPI `/analyze` endpoint + `/health` capability probe reporting `deviceName`, CUDA availability, and loaded model versions)
   - Token auth validation + strict input size/pixel bounds matching Origin AI server limits
   - Deterministic NumPy/PyTorch implementations of dense `256x256` 2D-FFT spectral features and SRM high-pass residual extraction matching CPU semantics
   - Pluggable interface for loading locally evaluated CNN/ViT artifact checkpoints (defaulting to `null` / `not_measured` if no validated weights are configured, never returning random/untrained weights as real scores)
2. Add Docker / CPU-only dev startup instructions in `services/forensic-gpu/README.md`.
3. Update or validate `RemoteGpuComputeBackend` client calls in `src/lib/forensic-compute.ts` (including SSRF guard compatibility via `validateExternalEndpointUrl` and graceful fallback to `cpu-ts-v1` when offline/unconfigured).

### Acceptance Criteria

- [ ] Running the Python service locally on CPU (no GPU required) passes automated FastAPI schema and numerical parity tests against `computeFrequencySpectrum2dCpu` / `computeNoiseResidualCpu`.
- [ ] When `FORENSIC_GPU_SERVICE_URL` is unset or unreachable, the main TypeScript app runs identically on `cpu-ts-v1` with zero errors.
- [ ] If no trained CNN/ViT checkpoint is mounted, `cnnArtifactScore` and `vitBackboneScore` return `null` rather than synthetic numbers.
- [ ] Service rejects oversized payloads, invalid MIME/dimensions, and unauthenticated requests (`401`/`413`).

### Technical Context

- Existing files: `src/lib/forensic-compute.ts`, `src/lib/network-security.ts`, `src/routes/evaluation.tsx`, `src/test/forensic-benchmark.test.tsx`.
- Dependencies: Coordinates cleanly with `#006` (native `256x256` patch FFT alignment) and `#020` (benchmark datasets for any future CNN/ViT model evaluation).

### Testing Requirements

- `pytest` unit/API contract tests inside `services/forensic-gpu/tests/` verifying schema parity, auth check, and CPU-vs-TypeScript FFT/SRM numerical tolerance (`< 1e-3`).
- Vitest contract test mocking `RemoteGpuInferenceResponse` fallback behavior in `src/test/`.

### Constraints

- Do NOT require CUDA, PyTorch, or Python to install/build/test the root Node/Bun web application (`npm ci && npm run build`).
- Never bundle unlicensed or copyrighted third-party model weights into Git.
- Ensure SSRF protection in `validateExternalEndpointUrl` intentionally documents local dev vs production HTTPS endpoint requirements.

### Expected Outcome

Contributors and labs can experiment with GPU-accelerated spectral, CNN, and ViT detectors modularly while everyday laptops continue running Origin AI purely on CPU.

### Contributor Guidance

1. Branch from `main`: `git checkout -b research/optional-gpu-forensic-service`.
2. Inspect `RemoteGpuInferenceResponse` in `src/lib/forensic-compute.ts` first so field names and rounding match identically.
3. Keep Python dependencies isolated inside `services/forensic-gpu/requirements.txt` or `pyproject.toml`.
