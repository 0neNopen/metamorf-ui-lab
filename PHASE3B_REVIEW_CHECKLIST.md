# Phase 3B Senior Audit & Review Checklist — Metamorf UI Lab

This checklist extends [`PHASE3A_REVIEW_CHECKLIST.md`](./PHASE3A_REVIEW_CHECKLIST.md) and is the exact rubric Antigravity will use to audit **`feat/phase-3b-pro-tools`** before merging into `main`.

---

## 1. Git Governance & Zero Regressions [BLOCKER]
- [ ] **[BLOCKER] Feature Branch Only:** All work committed cleanly on `feat/phase-3b-pro-tools`. Branch `main` was NOT touched, merged, or pushed.
- [ ] **[BLOCKER] Zero New Heavy Dependencies:** No `html2canvas`, `dom-to-image`, or bloated packages added.
- [ ] **[BLOCKER] Zero Phase 1–3A Regressions:** All 16 themes, Poster Hero, Full-Screen 3D Museum (`F`), Exploded View, 4 Render Modes, Compare 3D, Synth-to-3D, X-Ray, Remix Lab, 3 Code Exporters, and Procedural Sound continue working cleanly.

## 2. Anti-AI-Slop & Visual Craft [BLOCKER]
- [ ] **[BLOCKER] Zero CSS or Canvas Gradients:** Scanning `src/` and `dist/` for `linear-gradient`, `radial-gradient`, `conic-gradient`, `bg-gradient`, `bg-clip-text`, `createLinearGradient`, `createRadialGradient`, `createConicGradient` returns **0 matches**.
- [ ] **[BLOCKER] Zero Neon Outlines / Glows:** Zero blurred colored shadows or neon glows across all new Phase 3B UI (`TimeMachineSection`, `MuseumLoupe`, `Poster` controls, `StressMode` switcher).

## 3. Phase 3B Features [BLOCKER]
- [ ] **[BLOCKER] 1842–2026 Design History Time-Machine Scrubber (`#timeline`):**
  - All 16 themes accurately ordered chronologically by numeric `year` (`1842` → `2026`).
  - Clicking, dragging/scrubbing, and keyboard arrow navigation switch themes smoothly and stay synced with active theme (`?theme=`, Dock, Command Palette).
  - Zero horizontal page overflow on Mobile (`375×812`).
- [ ] **[BLOCKER] Museum Loupe / Live Design X-Ray Overlay (`G` + TopBar toggle):**
  - Toggles cleanly via `G` key and TopBar button; exits cleanly via `G` or `Esc`.
  - Shows calibrated grid guide + live element bounding highlight + floating telemetry card (dimensions, computed font family/size, radius/border, live resolved WCAG 2.1 contrast ratio) positioned cleanly inside viewport bounds.
  - Zero React re-render storm on pointer move; works cleanly on touch/mobile (`375×812`).
- [ ] **[BLOCKER] Exhibition Specimen Poster PNG Generator (`#inspector`):**
  - Supports both `Portrait (1080×1350)` and `Landscape (1600×900)` formats.
  - Captures live 3D sculpture snapshot on demand without permanently enabling `preserveDrawingBuffer: true`, renders active theme (and active Remix!) tokens + loaded fonts + HEX swatches + WCAG ratios cleanly, and downloads a valid non-empty PNG with 0 console errors.
- [ ] **[BLOCKER] Real-World Stress Test Mode (`#lab`):**
  - Switches cleanly across `Normal`, `Long Copy`, `Error Storm`, and `Dense Data`.
  - All 4 widgets update meaningfully and survive extreme copy/errors/data with **0 horizontal overflow** at both Desktop (`1440×900`) and Mobile (`375×812`).

## 4. Build, Performance, Accessibility & Responsiveness [BLOCKER]
- [ ] **[BLOCKER] Strict TypeScript & Build:** `npx tsc --noEmit` (0 errors, strict, 0 `any`, 0 `@ts-ignore`) and `npm run build` (0 errors/warnings).
- [ ] **[BLOCKER] Zero Console Errors:** 0 runtime/WebGL console errors across all 4 new Phase 3B features and existing zones.
- [ ] **[BLOCKER] Desktop (`1440×900`) & Mobile (`375×812`):** Zero horizontal overflow (`scrollWidth <= innerWidth`), touch targets `>= 44px`, WCAG AA contrast `>= 4.5:1`, and `prefers-reduced-motion` support.
