# Phase 3B Handoff Prompt — Copy & Paste to Your Execution AI Agent

Salin seluruh teks di dalam blok kode di bawah ini dan tempel ke AI agent eksekutor pilihan Anda (100% *cold-start self-contained*, cocok untuk agen yang sama maupun baru) dengan workspace dibuka di `D:\metamorf-ui-lab`:

```text
You are onboarding onto **Metamorf UI Lab** at `D:\metamorf-ui-lab` to implement **Phase 3B: Pro Tools & Viral Engine**.

### 1. Project Context & Current Git State
- **What this project is:** An interactive, zero-AI-slop "Living UI Museum & 3D Sandbox" built with **Vite + React 19 + TypeScript (strict) + Tailwind CSS v4 + Three.js (`@react-three/fiber`, `@react-three/drei`) + Motion + Lenis + View Transitions API**.
- **Already Released on `main` (Phases 1, 2, 2.5 & 3A verified & merged):**
  - 16 distinct anti-slop UI themes, Poster-Depth Full-Bleed Hero, Full-Screen 3D Museum Mode (`F`) with 360° OrbitControls, Exploded View (`0–100%`) across all 16 sculptures, 4 Render Modes, Studio Light Azimuth, 3D Split-Shader Cutaway (`Compare 3D`), Synth-Reactive & Click Physics, 4 working mini-apps, Split-Screen Theme X-Ray (`#xray`), Token Inspector + Remix Lab + 3 Code Exporters (`#inspector`), and zero-KB Procedural Web Audio Sound.
- **STRICT GIT GOVERNANCE RULE (MANDATORY):**
  1. Verify you are on clean `main` (`git status` / `git branch`), then immediately create and switch to:
     `git checkout -b feat/phase-3b-pro-tools`
  2. Work and commit cleanly ONLY on **`feat/phase-3b-pro-tools`**.
  3. **NEVER commit directly to `main`, NEVER merge into `main`, and NEVER run `git push` to GitHub.** The reviewing agent (Antigravity) exclusively audits, merges, and pushes to `main`.

### 2. Mandatory Pre-Read Before Writing Any Code
Read these specification files in `D:\metamorf-ui-lab`:
1. `AGENTS.md` & `SKILL.md` (rules, guardrails, strict Git governance)
2. `DESIGN.md` & `PHASE2_DESIGN.md` (Zero-Tolerance Anti-AI-Slop rules)
3. `PHASE3B_PRD.md` (**YOUR PRIMARY MISSION SPEC**)
4. `PHASE3B_ARCHITECTURE.md` (**EXACT ZERO-DEPENDENCY & PERFORMANCE CONTRACTS**)
5. `PHASE3B_REVIEW_CHECKLIST.md` (**EXACT AUDIT RUBRIC YOU WILL BE GRADED AGAINST**)
6. Inspect key existing files: `src/themes/registry.ts`, `src/themes/contrast.ts`, `src/context/SpatialStageContext.tsx`, `src/components/scene/MetamorphicScene.tsx`, `src/components/chrome/TopBar.tsx`, `src/components/sections/LiveLabSection.tsx`, `src/components/inspector/InspectPanel.tsx`, and `src/hooks/useKeyboardShortcuts.ts`.

### 3. Non-Negotiable Rules (Automatic FAIL If Violated)
- **ZERO CSS OR CANVAS GRADIENTS:** 0 matches for `linear-gradient`, `radial-gradient`, `conic-gradient`, `bg-gradient-*`, `bg-clip-text`, `createLinearGradient`, `createRadialGradient`, `createConicGradient` in `src/` and `dist/`.
- **ZERO NEON OUTLINES / GLOWS:** 0 blurred colored shadows or neon glows anywhere.
- **ZERO BLOAT DEPENDENCIES:** Build everything with native Web APIs (`CanvasRenderingContext2D`, `getComputedStyle`, `document.fonts.ready`, `requestAnimationFrame`) + existing packages. Do NOT install `html2canvas` or similar heavy libraries.
- **ZERO `preserveDrawingBuffer` PENALTY:** Capture live 3D snapshots for the Poster PNG on demand via a synchronous `gl.render(scene, camera)` + `toDataURL('image/png')` ref callback inside `MetamorphicScene`.
- **ZERO REGRESSIONS & PRESERVE ALL DOCS:** Preserve all `.md` files and keep Phases 1–3A 100% intact.

### 4. Phase 3B Deliverables on `feat/phase-3b-pro-tools`
1. **1842–2026 Design History Time-Machine Scrubber (`TimeMachineSection.tsx`):**
   - Add numeric `year` to all 16 themes in `src/themes/registry.ts` and export `CHRONOLOGICAL_THEMES` (`1842` Blueprint → `2026` Liquid Glass).
   - Build a tactile, accessible analog-ruler chronological scrubber where clicking, dragging, or keyboard stepping switches themes smoothly (synced with URL, Dock, and micro-sound detent when Sound is on), with zero overflow on Mobile (`375×812`).
2. **Museum Loupe / Live Design X-Ray Overlay (`G` shortcut + `TopBar` toggle — `MuseumLoupe.tsx` & `src/lib/loupe.ts`):**
   - Toggles a non-blocking calibrated column-grid overlay + live hovered-element box-model highlight + floating telemetry card showing pixel dimensions, computed font family/size/weight, border-radius/border-width, and **live resolved WCAG 2.1 contrast ratio** (walking ancestors for transparent backgrounds).
   - Uses `requestAnimationFrame` + imperative refs (0 React re-render storm on pointermove), supports tap-to-inspect on mobile, and exits cleanly via `G` or `Esc`.
3. **Downloadable Exhibition Specimen Poster Generator (`src/lib/poster.ts` + UI in `InspectPanel.tsx`):**
   - Portrait (`1080×1350`) and Landscape (`1600×900`) PNG generator using pure Canvas 2D (0 Canvas gradients!) composing the active theme (or active Remix!) palette, live on-demand 3D sculpture snapshot, loaded webfonts (`await document.fonts.ready`), HEX swatches + WCAG ratios, typography specs, and `METAMORF // LAB` archival footer stamp.
4. **Real-World Stress Test Mode (`#lab` — `src/data/stress.ts` + `LiveLabSection.tsx` + 4 widgets):**
   - Segmented mode toggle (`Normal` | `Long Copy` | `Error Storm` | `Dense Data`) updating all 4 mini-apps cleanly to prove real-world production durability with **0 horizontal overflow** across all 16 themes on Desktop (`1440×900`) and Mobile (`375×812`).
5. **Update `StudioFooter`:** Reflect all active shortcuts (`1–8`, `[ / ]`, `F`, `G`, `R`, `M`, `Ctrl+K`, `Esc`).

### 5. Self-Verification Before Handoff
1. Run `npx tsc --noEmit` (0 errors, strict, 0 `any` / `@ts-ignore`) and `npm run build` (0 errors/warnings).
2. Confirm **0 CSS/Canvas gradients** in `src/` and `dist/`, and **0 neon glows**.
3. Visually verify Desktop (`1440×900`) and Mobile (`375×812`) across Time-Machine Scrubber, Museum Loupe (`G`), Poster PNG generation (`Portrait` + `Landscape` non-empty valid PNGs), and all 4 Stress Test modes across multiple contrasting themes (`swiss`, `neobrutalism`, `liquid-glass`, `blueprint`, `retro-terminal`) with **0 console errors**.
4. Commit cleanly in logical commits on **`feat/phase-3b-pro-tools`** ONLY (**DO NOT commit/merge/push to `main` or `origin`**) and report a concise summary + verification results + caveats for Antigravity's audit.
```
