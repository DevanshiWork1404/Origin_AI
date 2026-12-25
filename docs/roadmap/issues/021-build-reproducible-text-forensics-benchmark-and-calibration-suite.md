# Issue 021: Build Reproducible Text Forensics Benchmark & False-Positive Evaluation Suite

### Title

Create offline labeled evaluation framework and runner for Text Forensics (`analyzeText` + stylometry)

### Labels

- `ECWoC 2027`
- `research`
- `AI/ML`
- `testing`

### Priority

**P1**: While image forensics has `image-benchmark.ts`, `forensic-experiment.ts`, and `/evaluation`, Text Forensics (`analyzeText`) currently has zero labeled benchmark dataset, false-positive rate tracking, or regression suite.

### Difficulty

Research

### Problem Statement

Origin AI analyzes both text and images, yet all benchmark evaluation machinery (`image-benchmark.ts`, `forensic-experiment.ts`, `scripts/run-forensic-benchmark.ts`) covers images exclusively. Text-based AI detectors are notoriously prone to false positives on ESL writing, formal academic prose, legal/technical documentation, and edited drafts. Without a labeled text benchmark measuring FPR across writing registers, prompt or model changes (`AI_GATEWAY_MODEL`) can quietly degrade reliability without detection.

### Objective

Build a modular text benchmark framework (`src/lib/text-benchmark.ts` + `scripts/run-text-benchmark.ts`) that measures deterministic stylometry features (`#005`) and optional mocked/live-gated LLM predictions across labeled human, AI, and mixed text categories.

### Scope

1. Define a schema (`src/lib/text-benchmark.ts`) supporting labeled text samples (`human_academic`, `human_esl`, `human_casual`, `ai_generated`, `human_ai_edited`) with documented provenance, license (`CC0`/`CC-BY`/open corpora), word count, and split (`dev`, `validation`, `holdout`).
2. Compute accuracy, precision, recall, F1, false-positive rate per human subcategory (explicitly isolating ESL and technical prose), abstention (`inconclusive`) rate, and `mean` predicted score per class.
3. Support two execution modes in `scripts/run-text-benchmark.ts`:
   - **Offline deterministic mode (default in CI)**: Evaluates `#005` stylometry discriminability & parsing contracts with zero external API keys.
   - **Optional provider eval mode (`--run-llm`)**: Runs gated rate-limited evaluation against a configured test gateway key for comparing `AI_GATEWAY_MODEL` versions.
4. Surface summary availability clearly in `src/routes/evaluation.tsx` (`"Text Benchmark: Offline stylometry baseline"` vs `PENDING_LABELED_CORPUS` until populated).

### Acceptance Criteria

- [ ] `scripts/run-text-benchmark.ts` runs deterministically offline with zero network calls by default and exports structured JSON artifacts matching experiment versioning rules.
- [ ] Metrics break down false-positive rates specifically for non-native English (ESL) and technical/legal human writing alongside general prose.
- [ ] Unit tests verify precision/recall/FPR calculations, abstention handling (`inconclusive`), and invalid schema rejection.
- [ ] Documentation explicitly states that text-based AI detection has high domain shift and cannot prove plagiarism or academic misconduct.

### Technical Context

- Existing files: `src/lib/analysis.ts`, `src/lib/analyze.functions.ts`, `src/lib/image-benchmark.ts`, `src/lib/forensic-experiment.ts`, `src/routes/evaluation.tsx`.
- Dependencies: Pairs with `#005` (`src/lib/text-metrics.ts`).

### Testing Requirements

- Vitest unit tests in `src/test/` covering text metric aggregation, confusion matrix edge cases, and empty/malformed text benchmark items.

### Constraints

- Do not include copyrighted books, student essays, or private user scans in benchmark fixtures.
- Never run unthrottled bulk LLM calls in default `npm test` or CI runs.

### Expected Outcome

Maintainers gain a reproducible way to audit text model prompts, stylometry features, and false-positive disparities before shipping text-detector changes.

### Contributor Guidance

1. Branch from `main`: `git checkout -b research/text-forensics-benchmark-suite`.
2. Reuse evaluation math patterns from `src/lib/image-benchmark.ts` rather than reimplementing confusion matrices inconsistently.
3. Include only open-licensed or synthetic self-authored sample texts in repo fixtures.
