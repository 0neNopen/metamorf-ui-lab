# Phase 3B Technical Architecture — Pro Tools & Viral Engine

## 1. Architectural Invariants

1. **Zero New Runtime Dependencies Required:** All 4 Phase 3B features MUST be built cleanly using native Web APIs (`CanvasRenderingContext2D`, `getComputedStyle`, `document.fonts.ready`, `requestAnimationFrame`, `Blob` / `URL.createObjectURL`) + existing packages (`lucide-react`, `motion`). Do **NOT** add bloated libraries like `html2canvas` or `dom-to-image`.
2. **Zero FPS / Re-Render Regressions:**
   - Museum Loupe (`G`) tracks pointer hover via `requestAnimationFrame` + imperative DOM positioning (no `setState` per mousemove pixel!).
   - Poster 3D snapshot captures on demand via a synchronous `captureRef.current()` callback wired inside `MetamorphicScene` (renders one clean frame & calls `gl.domElement.toDataURL('image/png')`) — NEVER leave `preserveDrawingBuffer: true` enabled permanently on WebGL!
3. **Zero CSS Gradients / Zero Neon Glows:** Even inside Canvas 2D Poster generation, use **solid curated architectural color blocks, crisp hairline rules, and typography** — NEVER `createLinearGradient` / `createRadialGradient`!

---

## 2. Proposed Module Additions & Extensions

```text
src/
├── themes/
│   ├── types.ts                      # Add `year: number` to ThemeDefinition
│   └── registry.ts                   # Populate accurate historical `year` for all 16 themes + export `CHRONOLOGICAL_THEMES`
├── context/
│   ├── SpatialStageContext.tsx       # Add `captureSnapshotRef: RefObject<(() => string | null)>` to SpatialSignals
│   └── StudioSettingsContext.tsx     # Optional or local state in App for `loupeActive` (non-persisted session tool)
├── data/
│   ├── stress.ts                     # Strongly-typed StressMode ('normal' | 'long-copy' | 'error-storm' | 'dense-data')
│   │                                 #   presets for Synth, Access, Anatomy Deck, and Telemetry widgets
│   ├── compositions.ts               # Export stress-mode compatible track variants
│   └── telemetry.ts                  # Export dense-data / error-storm datasets
├── lib/
│   ├── loupe.ts                      # Pure DOM style resolver: resolves effective opaque background by walking
│   │                                 #   ancestor chain + computes WCAG 2.1 ratio via src/themes/contrast.ts
│   └── poster.ts                     # Pure Canvas 2D museum specimen poster generator (1080x1350 & 1600x900 PNG,
│                                     #   0 Canvas gradients, crisp typography + live 3D snapshot + solid swatches)
├── components/
│   ├── chrome/
│   │   ├── TopBar.tsx                # Add Loupe toggle icon button (`G`, aria-pressed)
│   │   └── MuseumLoupe.tsx           # Live box-model highlight, grid overlay, & floating WCAG/typography telemetry HUD
│   ├── sections/
│   │   ├── TimeMachineSection.tsx    # NEW chronological 1842–2026 analog ruler scrubber across all 16 themes
│   │   ├── LiveLabSection.tsx        # Add StressMode segmented toggle + pass `stressMode` cleanly to all 4 widgets
│   │   └── StudioFooter.tsx          # Update keyboard shortcuts legend (`F`, `G`, `[ / ]`, `1–8`, `R`, `M`, `Ctrl+K`, `Esc`)
│   ├── inspector/
│   │   └── InspectPanel.tsx          # Add Exhibition Poster PNG generator UI (Portrait / Landscape + Download button)
│   └── scene/
│       └── MetamorphicScene.tsx      # Wire `spatial.captureSnapshotRef.current = () => { gl.render(scene, camera); return gl.domElement.toDataURL('image/png'); }`
```

---

## 3. Critical Engineering Details

### 3.1 On-Demand 3D Snapshot Without `preserveDrawingBuffer`
Inside `CameraRig` (or a small helper inside `MetamorphicScene.tsx` with access to `useThree`):
```ts
useLayoutEffect(() => {
  spatial.captureSnapshotRef.current = () => {
    try {
      gl.render(scene, camera);
      return gl.domElement.toDataURL('image/png');
    } catch {
      return null;
    }
  };
  return () => {
    spatial.captureSnapshotRef.current = () => null;
  };
}, [spatial, gl, scene, camera]);
```
- Because `gl.render(scene, camera)` runs synchronously right before `toDataURL()` in the same JS turn, the WebGL drawing buffer is guaranteed populated without the GPU bandwidth penalty of `preserveDrawingBuffer: true`!
- In `poster.ts`, load the returned data URL into an `HTMLImageElement` and draw it cleanly centered into the poster's framed stage cell (with graceful geometric fallback if `null`).

### 3.2 Effective Background Resolution for Museum Loupe (`src/lib/loupe.ts`)
- Elements often have `background-color: rgba(0, 0, 0, 0)`.
- `resolveEffectiveBackground(el)` walks up `el.parentElement` collecting non-transparent `backgroundColor` layers and composites them from back to front over `document.documentElement`'s `--bg-canvas` using alpha blending, then feeds `(computedColor, effectiveBg)` into `contrastRatio()` from `src/themes/contrast.ts`!
- Ignore pointer targets inside `.loupe-overlay` (`pointer-events: none`) and skip `<canvas>` / `<html>` / `<body>` gracefully (showing canvas/stage metadata instead of misleading contrast).

### 3.3 Clean Poster Typography & Zero Canvas Gradients (`src/lib/poster.ts`)
- Always `await document.fonts.ready` before drawing text onto the offscreen `<canvas>` so the active theme's real display, body, and mono fonts render crisply (no system Arial fallback!).
- Strictly **ZERO** `createLinearGradient`, `createRadialGradient`, or `createConicGradient` calls in `poster.ts`.
- Use solid curated surfaces (`bgCanvas`, `bgSurface`, `accentPrimary`, `accentSecondary`), crisp `1px–3px` borders matching the theme's `borderWidth`, solid color chips with HEX + WCAG contrast values, and clean multi-line word wrapping for long titles/remix names.

### 3.4 Stress Test Data Isolation (`src/data/stress.ts`)
- Keep `stressMode` cleanly scoped to `#lab` (`LiveLabSection` passes `stressMode` prop to `AudioSynthWidget`, `AuthControlWidget`, `AnatomyDeckWidget`, and `MetricsWidget`).
- Switching back to `Normal` immediately restores default state cleanly with zero leftover validation errors or layout shifts.
