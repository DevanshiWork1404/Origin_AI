# Issue 014: Visualize 2D-FFT Radial Spectrum and Noise Residuals on Image Scan Reports

### Title

Add Recharts 2D-FFT radial frequency band and residual summary charts to image scan report view

### Labels

- `good first issue`
- `ECWoC 2027`
- `frontend`
- `enhancement`

### Priority

**P2**: `radialBandEnergies` (8 radial FFT bins) and noise residual metrics are already computed and saved in scan reports, yet `src/routes/scans.$id.tsx` displays only flat numbers without visual plots despite `recharts` already being installed.

### Difficulty

Beginner

### Problem Statement

`forensic-compute.ts` calculates an `8`-bin normalized radial frequency spectrum (`radialBandEnergies`), `spectralRollOff`, `azimuthalPeakRatio`, and SRM `noiseResidualMetrics`. Currently, users and investigators viewing `/scans/$id` see raw text/tables for pixel properties without a visual frequency profile plot, leaving Recharts unused in the scan details interface.

### Objective

Add a clean, dark-theme `recharts` bar/area chart displaying `radialBandEnergies` (and a companion SRM residual metric strip when `status === "measured"`) inside the image forensic details section of `/scans/$id`.

### Scope

1. Create a reusable client-safe component `src/components/ForensicSpectrumChart.tsx` taking `spectralMetrics` and `noiseResidualMetrics`:
   - Plot the 8 radial frequency bands (`Band 0: DC/Low` -> `Band 7: High/Nyquist`) with accessible labels, tabular values on hover tooltip, and restrained lime/neutral styling matching Origin AI's palette.
   - Render an explicit `"Not measured / Insufficient data"` state when `spectralMetrics?.status !== "measured"` (for example, legacy scans or tiny thumbnails).
   - Include a clear caption stating that radial FFT energy describes spatial frequency distribution of the analyzed raster and does not independently establish AI or human origin.
2. Integrate the component cleanly into `src/routes/scans.$id.tsx`.
3. Add component rendering tests covering both `"measured"` and missing/legacy data states.

### Acceptance Criteria

- [ ] Measured image scans render the 8-band FFT chart responsively at desktop (`1280px`) and mobile (`390px`) widths without horizontal overflow.
- [ ] Legacy scans missing `spectralMetrics` render a clean `"Not measured"` notice without runtime errors or crash boundaries.
- [ ] Chart uses existing `recharts` (`2.15.4`) dependency without adding new charting packages.
- [ ] Visual copy avoids interpreting high or low frequency peaks as automatic proof of AI generation.

### Technical Context

- Existing files: `src/routes/scans.$id.tsx`, `src/lib/forensic-compute.ts`, `src/lib/image-analysis.ts`, `package.json` (`recharts`).
- Dependencies: Coordinates smoothly with `#015` (modularizing `scans.$id.tsx`).

### Testing Requirements

- Component tests in `src/test/` checking rendered accessible labels, 8-band data mapping, and safe fallback when `spectralMetrics` is `undefined` or `"not_measured"`.

### Constraints

- Handle SSR safely (`ResponsiveContainer` or client-mount guard if needed during TanStack Start SSR).
- Preserve Origin AI's restrained dark aesthetic (`bg-card`, `border-border`, lime accent).

### Expected Outcome

Investigators viewing an image scan get immediate visual feedback on radial frequency decay alongside measured pixel statistics.

### Contributor Guidance

1. Branch from `main`: `git checkout -b feat/fft-spectrum-chart-component`.
2. Inspect `radialBandEnergies` shape in `src/lib/forensic-compute.ts` and `src/routes/scans.$id.tsx`.
3. Keep the chart component standalone in `src/components/ForensicSpectrumChart.tsx` so it stays easy to test and review.
