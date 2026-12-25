# Contributing to Origin AI

Thank you for your interest in contributing to Origin AI, including participants in **Elite Coders Winter of Code 2027 (ECWoC '27)** and independent open-source contributors.

Origin AI welcomes contributions across TypeScript engineering, digital forensics, UI/UX, documentation, automated testing, security verification, and benchmark research.

---

## Ways to Contribute

| Track                           | Examples of High-Impact Work                                                                                           |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Digital Forensics & Compute** | Spectral/noise residual metrics, transformation stress tests, calibration methods, CPU compute optimizations           |
| **Benchmark & Datasets**        | Verified CC0/permissive multi-source manifests (`src/lib/benchmark-dataset.ts`), generator coverage, robustness slices |
| **Backend & Security**          | Upload boundary hardening, quota atomicity tests, schema validation, error sanitization                                |
| **Frontend & Accessibility**    | Keyboard navigation, responsive report tables, PDF layout polish, `/evaluation` visualization improvements             |
| **Testing & QA**                | Unit tests, React Testing Library interactions, regression fixtures, edge-case coverage                                |
| **Documentation & Attribution** | Setup troubleshooting, architecture diagrams, forensic methodology notes, asset attribution updates                    |

---

## Development Setup

### Prerequisites

- **Node.js 22+** or **Bun 1.2+** (the repository uses `bun.lock` and supports npm or bun commands)
- Git
- _(Optional for live scans)_ A Supabase project (PostgreSQL + `origin-assets` storage bucket) and an AI Gateway key. You can run unit tests, the offline forensic benchmark CLI, and UI component tests locally **without** Supabase credentials or a GPU.

### Local Setup

1. Fork [MRINALPRAKASHFSD/Origin_AI](https://github.com/MRINALPRAKASHFSD/Origin_AI) and clone your fork:

   ```bash
   git clone https://github.com/YOUR-USERNAME/Origin_AI.git
   cd Origin_AI
   ```

2. Install dependencies:

   ```bash
   npm install
   # or
   bun install
   ```

3. Copy the environment template if running the full server locally:

   ```bash
   cp .env.example .env
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

---

## Contribution Workflow

1. **Explore first**: Review the [README](README.md), [Architecture Guide](docs/architecture.md), and the [ECWoC '27 Development Roadmap](docs/roadmap/README.md) before proposing overlapping work.
2. **Claim or open an issue**: Browse [GitHub Issues](https://github.com/MRINALPRAKASHFSD/Origin_AI/issues) (`ECWoC 2027` and `good first issue` labels track live Wave 1 tasks). Comment on an unassigned issue to request assignment and wait for maintainer confirmation before starting substantial work, or file a new issue using the appropriate template.
3. **Create a scoped branch**: Use Conventional Commit prefixes:
   - `feat/` for user-facing capabilities
   - `fix/` for bug fixes
   - `research/` for forensic metrics and benchmark experiments
   - `docs/` for documentation and attribution updates
   - `test/` for test coverage
   - `refactor/` or `chore/` for cleanup and maintenance
4. **Preserve safety and scientific honesty**:
   - Keep API keys, service-role keys, and database operations strictly server-side.
   - Never represent uncalibrated heuristic scores as statistical probabilities.
   - Preserve CPU-only fallback for any forensic metric or compute helper.
   - Record source and license details in [Asset Attribution](docs/ASSET_ATTRIBUTION.md) for any new fixture or graphic.
5. **Run verification checks locally** before opening a PR.
6. **Open a Pull Request** targeting the appropriate base branch and fill out the PR checklist cleanly.

---

## Quality Gates

Run the verification suite before submitting your pull request:

```bash
# 1. Check formatting on tracked files
npx prettier --check README.md docs/ src/ scripts/*.ts test/fixtures/benchmark-manifest.json

# 2. Lint source files
npx eslint src/

# 3. Verify TypeScript types
npx tsc --noEmit

# 4. Run unit and component tests
npm run test

# 5. Run offline forensic benchmark (CPU, no network required)
npm run benchmark -- --include-transforms

# 6. Verify production build
npm run build
```

---

## Commit & Documentation Style

- Use [Conventional Commits](https://www.conventionalcommits.org/) (`feat(scope): ...`, `fix(scope): ...`, `docs(scope): ...`, `test(scope): ...`).
- Write clearly and concisely in plain English. Lead with what changed and why, state empirical limits honestly, and keep technical identifiers exact.
