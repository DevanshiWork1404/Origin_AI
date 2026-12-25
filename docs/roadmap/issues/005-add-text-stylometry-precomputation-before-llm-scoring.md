# Issue 005: Add Deterministic Text Stylometry Pre-Computation Before LLM Scoring

### Title

Extract deterministic lexical, syntactic, and burstiness stylometry metrics alongside LLM text analysis

### Labels

- `ECWoC 2027`
- `AI/ML`
- `backend`
- `enhancement`

### Priority

**P1**: Text verification (`src/lib/analyze.functions.ts`) currently relies exclusively on an LLM judgment with zero directly measured local textual statistics.

### Difficulty

Intermediate

### Problem Statement

In `src/lib/analyze.functions.ts` and `src/lib/ai-gateway.ts`, text submissions (`200` to `20,000` characters) are sent directly to the configured OpenAI-compatible Responses API model (`AI_GATEWAY_MODEL`), which produces subjective `ai_likelihood`, `signals`, `segments`, and `limitations`. Unlike the image pipeline (`src/lib/image-metrics.ts`), text analysis lacks deterministic, reproducible quantitative measurements (such as sentence-length variance, type-token ratio, Shannon character/token entropy, hapax legomena ratio, and punctuation/function-word distributions) and cannot distinguish measured text statistics from LLM commentary.

### Objective

Build a pure, browser-safe TypeScript stylometry extractor (`src/lib/text-metrics.ts`) that computes reproducible text statistics prior to or alongside LLM analysis, records provenance and measurement limitations, and stores structured quantitative evidence without claiming stylometry alone proves authorship.

### Scope

1. Create `src/lib/text-metrics.ts` computing deterministic metrics for any validated text input:
   - Character count, word count, sentence count, paragraph count
   - Sentence length mean, standard deviation, min/max, and coefficient of variation (burstiness proxy)
   - Moving-average Type-Token Ratio (MATTR) or length-normalized lexical diversity + hapax legomena ratio
   - Shannon character entropy and unigram word entropy
   - Repeated n-gram (`3`-gram / `4`-gram) ratio and punctuation density
2. Define explicit applicability and limitation rules (for example, texts near `200` characters have high sampling variance and return `insufficient_data` or explicit caveats for sentence variance).
3. Attach these measured metrics to text scan metadata / report generation (`src/lib/report.ts` and `src/lib/text-report-pdf.ts`) under a `"Directly Measured Text Statistics"` section, clearly separated from the uncalibrated LLM assessment.
4. Keep `src/lib/analysis.ts` backward-compatible for existing persisted text scans that lack `textMetrics`.

### Acceptance Criteria

- [ ] `extractTextMetrics(text)` is 100% deterministic, handles Unicode/punctuation safely, and runs in `< 10 ms` for `20,000`-character texts.
- [ ] Short inputs (`< 5` sentences) explicitly flag high variance / limited statistical power instead of reporting inflated certainty.
- [ ] `report.ts` and `text-report-pdf.ts` display directly measured stylometric metrics while preserving full backward compatibility with legacy scans.
- [ ] Documentation and UI copy explicitly warn that stylometric regularity can occur in formal human writing, translated text, or edited prose and is not standalone proof of AI generation.

### Technical Context

- Existing files: `src/lib/analysis.ts`, `src/lib/analyze.functions.ts`, `src/lib/ai-gateway.ts`, `src/lib/analysis.validation.ts`, `src/lib/report.ts`, `src/lib/text-report-pdf.ts`.
- Dependencies: Feeds deterministic features into `#021` (Text Forensics Benchmark Suite).

### Testing Requirements

- Unit tests in `src/test/` verifying exact math (entropy, MATTR, sentence variance) on synthetic repetitive vs varied prose, non-ASCII text, single-sentence edge cases, and report compatibility when `textMetrics` is absent.

### Constraints

- Do not call external APIs inside `src/lib/text-metrics.ts`.
- Do not feed unvalidated or raw stylometric thresholds as calibrated AI probabilities.
- Preserve existing `wrapUntrustedPromptContent` prompt-injection isolation in `src/lib/analyze.functions.ts`.

### Expected Outcome

Text scan reports gain reproducible, inspectable quantitative text features alongside LLM explanations, enabling future text benchmarking and false-positive auditing.

### Contributor Guidance

1. Branch from `main`: `git checkout -b feat/deterministic-text-stylometry`.
2. Model your module conventions after `src/lib/image-metrics.ts` and `src/lib/analysis.ts`.
3. Write unit tests first for all edge cases and verify `text-report-pdf.ts` handles both old and new scan records.
