# Issue 002: Update Landing Page and Navigation to Reflect Live Image & Evaluation Capabilities

### Title

Update homepage mode badges, copy, and header navigation to match implemented features

### Labels

- `good first issue`
- `ECWoC 2027`
- `bug`
- `frontend`

### Priority

**P1**: The homepage currently tells users that Image analysis is `"Coming soon"`, even though full image upload, pixel/spectral analysis, and reporting are live in `/analyze`.

### Difficulty

Beginner

### Problem Statement

In `src/routes/index.tsx`, the `modes` array still labels `Image` as `"Coming soon"`, the hero badge reads `"Case file · Text forensics"`, the headline focuses solely on `"text"`, and the footer reads `"Images, video & documents, coming next"`. Meanwhile, `src/routes/analyze.tsx`, `src/lib/image-analyze.functions.ts`, and `src/routes/scans.$id.tsx` already ship a working image verification pipeline, and `src/routes/evaluation.tsx` hosts the internal research benchmark dashboard without any link in `src/components/SiteHeader.tsx`.

### Objective

Align landing page copy and navigation with the application's actual implemented features while keeping unreleased modes (`Video`, `Document`) accurately marked as upcoming.

### Scope

1. Update `src/routes/index.tsx`:
   - Change the `modes` entry for `"image"` from `"Coming soon"` to `"Available"` and allow clicking `"Text"` or `"Image"` mode items to navigate to `/analyze?mode=text` or `/analyze?mode=image`.
   - Keep `"video"` and `"document"` clearly labeled `"Coming soon"`.
   - Update hero/subtitle/step copy and footer text so they cover both text and image verification without exaggerating video or document support.
2. Review `src/components/SiteHeader.tsx` and footer links to decide whether `/evaluation` should appear as a subtle `"Benchmark"` or `"Research"` navigation link clearly marked experimental.
3. Update or add component/routing tests in `src/test/app-routing.test.tsx`.

### Acceptance Criteria

- [ ] Homepage (`src/routes/index.tsx`) shows `Text` and `Image` as `"Available"`, while `Video` and `Document` remain `"Coming soon"`.
- [ ] Clicking the `Image` quick entry opens `/analyze?mode=image`.
- [ ] Copy across `src/routes/index.tsx` matches Origin AI's cautious evidentiary tone (no false certainty or accuracy claims).
- [ ] Mobile and desktop header layout in `src/components/SiteHeader.tsx` stays clean without horizontal overflow.
- [ ] Routing/component tests verify the updated status labels and links.

### Technical Context

- Existing files: `src/routes/index.tsx`, `src/components/SiteHeader.tsx`, `src/routes/analyze.tsx`, `src/routes/evaluation.tsx`, `src/test/app-routing.test.tsx`.
- Keep brand identity sourced from `src/lib/brand.ts` (`BRAND.name`).
- Dependencies: None.

### Testing Requirements

- Update `src/test/app-routing.test.tsx` (or add focused assertions) verifying `"Available"` appears for both Text and Image and `"Coming soon"` remains for Video and Document.
- Run `npx tsc --noEmit`, `npx eslint src/`, and `CI=true ./node_modules/.bin/vitest run`.

### Constraints

- Do not change visual theme tokens, Tailwind dark palette, or typography scales (`index.css`).
- Do not claim Video or Document analysis pipelines are live.

### Expected Outcome

Visitors and first-time contributors see accurate product status immediately on `/` and can jump directly into image or text analysis.

### Contributor Guidance

1. Branch from `main`: `git checkout -b fix/homepage-live-modes-and-nav`.
2. Edit `src/routes/index.tsx` and `src/components/SiteHeader.tsx`, then update `src/test/app-routing.test.tsx`.
3. Verify responsive layout at 390px and 1280px widths in a local dev server (`npm run dev`), then open a PR.
