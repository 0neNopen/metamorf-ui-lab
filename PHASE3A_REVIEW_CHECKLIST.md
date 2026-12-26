# Phase 3A Senior Audit & Review Checklist — Metamorf UI Lab

This checklist extends [`PHASE2_REVIEW_CHECKLIST.md`](./PHASE2_REVIEW_CHECKLIST.md) and is the exact rubric Antigravity will use to audit **`feat/phase-3a-spatial-3d`** before merging into `main`.

---

## 1. Git Governance & Zero Regressions [BLOCKER]
- [ ] **[BLOCKER] Feature Branch Only:** All work committed cleanly on `feat/phase-3a-spatial-3d`. Branch `main` was NOT touched, merged, or pushed.
- [ ] **[BLOCKER] Documentation Preserved:** Zero `.md` specification files deleted or clobbered.
- [ ] **[BLOCKER] Zero Phase 1–2.5 Regressions:** All 16 themes, 4 mini-apps, `#xray`, `#inspector` (3 exporters + Remix Lab), Mobile Sheet pill hide, single `<select>` chevron, and Procedural Sound continue passing cleanly.

## 2. Anti-AI-Slop & Visual Craft [BLOCKER]
- [ ] **[BLOCKER] Zero CSS Color Gradients:** Scanning `src/` and `dist/` for `linear-gradient`, `radial-gradient`, `conic-gradient`, `bg-gradient`, `bg-clip-text` returns **0 matches**.
- [ ] **[BLOCKER] Zero Neon Outlines / Glows:** Zero blurred colored shadows or neon bloom anywhere (including inside Full-Screen 3D Wireframe / Normals / Compare modes).
- [ ] **[BLOCKER] Poster-Depth Hero Readability:** Monumental wordmark behind the 3D sculpture looks unmistakably like an exhibition poster without reducing contrast below WCAG AA (`>= 4.5:1`) on any foreground text or CTA across all 16 themes.

## 3. Phase 3A Spatial 3D Features [BLOCKER]
- [ ] **[BLOCKER] Single Persistent `<Canvas>`:** Entering and exiting Full-Screen Mode (`F` or `Inspect 3D`), switching themes inside Full-Screen, and toggling `Compare 3D` NEVER creates a second WebGL context or loses WebGL state (`webglcontextlost` count = 0).
- [ ] **[BLOCKER] Full-Screen Museum Mode (`F` / `Inspect 3D`):**
  - Expands cleanly to `100vw × 100dvh` from ANY scroll position (`#hero`, `#lab`, `#xray`, `#inspector`), locks background scroll, and exits cleanly via `Esc` or `F` restoring prior scroll position.
  - `OrbitControls` orbits/zooms smoothly; `Reset View` restores framing; `Hide HUD [H]` toggles HUD cleanly.
- [ ] **[BLOCKER] Exploded View (`0% → 100%`) Across ALL 16 Sculptures:** Every single one of the 16 artifacts cleanly separates multiple distinct geometric parts at `100%` and returns seamlessly to its exact resting pose at `0%` with zero React re-renders per frame.
- [ ] **[BLOCKER] 4 Render Modes (`Material | Wireframe | Clay | Normals`):** All 4 modes switch cleanly without turning invisible shadow floors into giant squares and restore original materials cleanly with zero leaks.
- [ ] **[BLOCKER] Studio Key Light Azimuth (`0°–360°`):** Visibly rotates directional studio lighting & cast shadows in real time.
- [ ] **[BLOCKER] 3D Split-Shader Cutaway (`Compare 3D`):** Slicing any 2 themes side-by-side in 3D space works cleanly via `THREE.Plane` clipping with smooth slider drag and clean teardown when turned off.
- [ ] **[BLOCKER] Synth-Reactive Coupling & Material Click Physics:**
  - Playing Mini-App A (`Synth Console`) subtly animates the 3D sculpture via mutable ref (0 re-renders).
  - Clicking directly on the 3D sculpture triggers visible material-appropriate tactile impulse (and theme sound when sound is on) without fighting `OrbitControls` dragging.

## 4. Build, Performance, Accessibility & Responsiveness [BLOCKER]
- [ ] **[BLOCKER] Strict TypeScript & Build:** `npx tsc --noEmit` (0 errors, 0 `any`, 0 `@ts-ignore`) and `npm run build` (0 errors/warnings).
- [ ] **[BLOCKER] Zero Console Errors:** 0 runtime/WebGL console errors across Hero, Full-Screen 3D, Exploded View, Render Modes, Compare 3D, and theme switches.
- [ ] **[BLOCKER] Desktop (`1440×900`) & Mobile (`375×812`):** Zero horizontal overflow (`scrollWidth <= innerWidth`), clean Full-Screen HUD usability on mobile (touch-friendly sliders `>= 44px`), and full `prefers-reduced-motion` support.
