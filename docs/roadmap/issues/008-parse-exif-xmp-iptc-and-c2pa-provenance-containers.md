# Issue 008: Parse Structured EXIF, XMP, IPTC, and C2PA Provenance Containers Safely

### Title

Replace boolean `hasExif` check with structured, bounds-checked EXIF/XMP/IPTC and C2PA manifest inspection

### Labels

- `ECWoC 2027`
- `computer vision`
- `security`
- `enhancement`

### Priority

**P1**: `src/lib/image-normalization.ts` currently inspects only `Boolean(metadata.exif)` and ignores embedded XMP `DigitalSourceType` tags (`trainedAlgorithmicMedia`), camera software strings, and C2PA Content Credentials JUMBF segments.

### Difficulty

Intermediate

### Problem Statement

Social platforms routinely strip metadata, while AI generators increasingly write standardized XMP/IPTC fields (such as `http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia`) or C2PA Content Credentials (`jumb` / `c2pa` boxes). Right now, Origin AI collapses all container metadata into a single `hasExif` boolean, missing explicit synthetic provenance markers when present and missing camera make/model/software fields during forensic inspection.

### Objective

Extract sanitized metadata provenance indicators (EXIF camera/lens/software summary, XMP/IPTC `DigitalSourceType` indicators, and C2PA JUMBF presence detection) cleanly from verified image buffers with strict parser safety and clear non-proof interpretation rules.

### Scope

1. Create `src/lib/metadata-forensics.ts` (using zero-eval, length-bounded parsing over EXIF/XMP XML/PNG `iTXt`/`tEXt`/WebP `EXIF`/`XMP ` chunks and Sharp's `metadata.exif`/`metadata.xmp`/`metadata.iptc` buffers):
   - Extract sanitized ASCII/UTF-8 camera make, model, software, and color-space tags (stripped of control characters and wrapped safely against prompt/XSS injection).
   - Detect standard IPTC/XMP AI provenance assertions (`trainedAlgorithmicMedia`, `compositeWithTrainedAlgorithmicMedia`, common generator software tokens reported purely as provenance indicators, not verdicts).
   - Detect presence of C2PA Content Credentials (`c2pa` JUMBF UUID box) cleanly and mark cryptographic signature verification as `"present_unverified_signature"` unless a C2PA trust-store verifier is wired.
2. Integrate parsed metadata fields into `ImageFileProperties` (`src/lib/image-analysis.ts`) and `EvidenceTaxonomy` (`directlyMeasuredCharacteristics` + `contextualObservations`).
3. Keep explicit forensic caveats: stripped EXIF does not prove AI origin, and presence of camera EXIF strings can be forged unless cryptographically signed.

### Acceptance Criteria

- [ ] PNG, JPEG, and WebP chunks containing XMP `trainedAlgorithmicMedia` or camera EXIF tags are extracted accurately and deterministically.
- [ ] Malformed, nested, or oversized XML/XMP payloads (XML bombs / entity expansion / multi-megabyte comment chunks) are rejected or capped safely without using unsafe XML DOM entity expansion.
- [ ] Parsed strings are sanitized before inclusion in LLM context, HTML UI, Markdown reports, and `pdf-lib` PDF reports.
- [ ] Stripped images clearly record `"No EXIF/XMP/C2PA provenance markers detected (common after messaging or web re-encoding)"` rather than treating absence as AI evidence.

### Technical Context

- Existing files: `src/lib/image-normalization.ts`, `src/lib/image-analysis.ts`, `src/lib/network-security.ts`, `src/lib/image-verification-report.ts`, `src/lib/image-report-pdf.ts`.
- Dependencies: None.

### Testing Requirements

- Unit tests covering PNG `tEXt`/`iTXt` XMP metadata, JPEG `APP1` EXIF/XMP, WebP `VP8X`/`EXIF`, synthetic C2PA JUMBF marker detection, XML entity-expansion payload defense, and control-character sanitization.

### Constraints

- Do not add heavy XML parsers vulnerable to XXE / Billion Laughs attacks; use bounded regex/UTF-8 scanning or strict non-expanding tag readers capped by byte size (`<= 256 KB` metadata scan limit).
- Never claim cryptographic C2PA authenticity verification unless full COSE/X.509 trust-chain validation is implemented.

### Expected Outcome

Origin AI surfaces structured provenance tags (such as standard IPTC `trainedAlgorithmicMedia` or camera metadata) transparently while hardening metadata parsing against malformed uploads.

### Contributor Guidance

1. Branch from `main`: `git checkout -b feat/structured-exif-xmp-c2pa-parser`.
2. Inspect `metadata` fields returned by `sharp` in `src/lib/image-normalization.ts`.
3. Write targeted binary fixtures in `src/test/` covering JPEG/PNG/WebP edge cases and verify sanitization across PDF/Markdown exports.
