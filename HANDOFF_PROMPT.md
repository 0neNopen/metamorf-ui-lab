# Phase 3A Handoff Prompt — Copy & Paste to Your Execution AI Agent

Salin seluruh teks di dalam blok kode di bawah ini dan tempel ke AI agent eksekutor pilihan Anda (baik agen yang sama maupun agen baru — prompt ini 100% *cold-start self-contained*!) dengan workspace dibuka di `D:\metamorf-ui-lab`:

```text
You are onboarding onto **Metamorf UI Lab** at `D:\metamorf-ui-lab` to implement **Phase 3A: Spatial 3D Revolution**.

### 1. Project Context & Current Git State
- **What this project is:** An interactive, zero-AI-slop "Living UI Museum & 3D Sandbox" built with **Vite + React 19 + TypeScript (strict) + Tailwind CSS v4 + Three.js (`@react-three/fiber`, `@react-three/drei`) + Motion + Lenis + View Transitions API**.
- **Already Released on `main` (Phases 1, 2 & 2.5 verified & merged):**
  - 16 unmistakably distinct anti-slop UI themes (`swiss`, `neobrutalism`, `liquid-glass`, `claymorphism`, `industrial-cyber`, `pixel-retro`, `paper-craft`, `retro-terminal`, `skeuomorphism`, `neumorphism`, `flat-editorial`, `material-three`, `bauhaus`, `blueprint`, `risograph`, `art-deco`), each with its own procedural 3D sculpture, palette, typography, motion curve, and SVG backdrop.
  - 4 working mini-apps (`AudioSynthWidget`, `AuthControlWidget`, `AnatomyDeckWidget`, `MetricsWidget`), Split-Screen Theme X-Ray (`#xray`), Token Inspector + Remix Lab + 3 Exporters (`#inspector`), and zero-KB Procedural Web Audio Sound.
- **STRICT GIT GOVERNANCE RULE (MANDATORY):**
  1. Verify you are on clean `main` (`git status` / `git branch`), then immediately create and switch to:
     `git checkout -b feat/phase-3a-spatial-3d`
  2. Work and commit cleanly ONLY on **`feat/phase-3a-spatial-3d`**.
  3. **NEVER commit directly to `main`, NEVER merge into `main`, and NEVER run `git push` to GitHub.** The reviewing agent (Antigravity) exclusively audits, merges, and pushes to `main`.

### 2. Mandatory Pre-Read Before Writing Any Code
Read these specification files in `D:\metamorf-ui-lab`:
1. `AGENTS.md` & `SKILL.md` (rules, guardrails, strict Git governance)
2. `DESIGN.md` & `PHASE2_DESIGN.md` (Zero-Tolerance Anti-AI-Slop rules)
3. `PHASE3A_PRD.md` (**YOUR PRIMARY MISSION SPEC**)
4. `PHASE3A_ARCHITECTURE.md` (**EXACT 3D & ZERO-RERENDER CONTRACTS**)
5. `PHASE3A_REVIEW_CHECKLIST.md` (**EXACT AUDIT RUBRIC YOU WILL BE GRADED AGAINST**)
6. Inspect the existing 3D & Hero modules: `src/components/sections/HeroStage.tsx`, `src/components/scene/MetamorphicScene.tsx`, `src/components/scene/stage.tsx`, `src/components/scene/Exhibit.tsx`, `src/components/scene/artifacts/`, and `src/components/widgets/AudioSynthWidget.tsx`.

### 3. Non-Negotiable Rules (Automatic FAIL If Violated)
- **ZERO CSS COLOR GRADIENTS:** 0 matches for `linear-gradient`, `radial-gradient`, `conic-gradient`, `bg-gradient-*`, `bg-clip-text` in both `src/` and `dist/`.
- **ZERO NEON OUTLINES / GLOWS:** 0 blurred colored shadows or neon bloom anywhere (including 3D wireframe/normals/compare modes).
- **ONE PERSISTENT `<Canvas>`:** Never mount a second WebGL `<Canvas>` when expanding to Full-Screen Mode or enabling 3D Split Compare. Keep the exact same `<Canvas>` mounted across inline Hero and `fixed inset-0` Full-Screen Mode.
- **ZERO RE-RENDERS PER FRAME:** `explodeRef`, `lightAzimuthRef`, `splitRatioRef`, `synthPulseRef`, and `clickImpulseRef` MUST use mutable refs read inside `useFrame`.
- **ZERO REGRESSIONS & DO NOT BUILD PHASE 3B YET:** Preserve all 16 themes, 4 mini-apps, `#xray`, `#inspector`, Remix Lab, and Sound intact. Preserve all `.md` files. Keep `PHASE3B_ROADMAP.md` items out of Phase 3A.

### 4. Phase 3A Deliverables on `feat/phase-3a-spatial-3d`
1. **Poster-Depth Full-Bleed Hero (`HeroStage.tsx`):** Full-bleed viewport exhibition poster composition where a monumental theme display wordmark sits at `z-0` *behind* the interactive 3D sculpture (`z-10`), with crisp, WCAG AA (`>= 4.5:1`) foreground studio metadata, spec ledger, and CTAs (`Inspect 3D [F]`, `Enter the lab`, `Copy its CSS`) at `z-20` — responsive and clean at `375px`, `768px`, and `1440px`.
2. **Full-Screen Museum Pedestal Mode (`F` shortcut / `Inspect 3D` button / TopBar trigger):**
   - Expands the single persistent `<Canvas>` to `100vw × 100dvh` from any scroll position, locks background scroll, and exits cleanly via `Esc` or `F` restoring prior scroll position.
   - Includes a theme-styled, collapsible floating **Museum HUD** (`Hide HUD [H]`):
     - **360° `OrbitControls`** with smooth damping + `Reset View`.
     - **Exploded View Disassembly Slider (`0% → 100%`):** Implement `<ExplodePart>` in `stage.tsx` and wire distinct sub-parts across **ALL 16 procedural sculptures** so every sculpture disassembles cleanly like a CAD/museum diagram at `100%` and returns seamlessly to its exact resting pose at `0%`.
     - **Render Mode Switcher (`Material` | `Wireframe` | `Clay` | `Normals`):** Safe material swapper using a `WeakMap` (ignoring shadow floors/helpers), with clean disposal & restoration.
     - **Studio Key Light Azimuth Dial (`0°–360°`):** Orbits directional studio lights live around Y axis in `Exhibit.tsx`.
     - **3D Split-Shader Cutaway (`Compare 3D`):** Uses `gl.localClippingEnabled = true` + mirrored `THREE.Plane` instances inside the single `<Canvas>` to slice Active Theme A (left) vs any Partner Theme B (right) live via a draggable split slider (`0%–100%`).
     - Supports `[` / `]`, `1–8`, and `R` live inside Full-Screen Mode!
3. **Cross-Widget Synth-Reactive Coupling & Material Click Physics:**
   - Bridge `AudioSynthWidget` play state & live beat energy into `MetamorphicScene` via a shared mutable `synthPulseRef` (subtle breathing/harmonic response, disabled under `prefers-reduced-motion` or `speed === 0`).
   - Clicking directly on the 3D sculpture (ignoring drags `>= 5px`) triggers theme-authentic tactile physics (squash-stretch for clay/neumo/M3, quantized snap for brutal/pixel/bauhaus/flat, mechanical detent for skeuo/hardware/blueprint/deco/swiss, flutter for paper/riso, harmonic surge for glass/terminal) + fires the theme's micro-sound if enabled.

### 5. Self-Verification Before Handoff
1. Run `npx tsc --noEmit` (0 errors, strict, 0 `any` / `@ts-ignore`) and `npm run build` (0 errors/warnings).
2. Confirm **0 CSS gradients** in `src/` and `dist/`, and **0 neon glows**.
3. Visually test Desktop (`1440×900`) and Mobile (`375×812`) across Poster-Depth Hero (spot-checking light, dark, glass, and pop-color themes), Full-Screen Mode (`F`), Exploded View (`0% → 100%`) across all 16 sculptures, all 4 Render Modes, Light Azimuth, `Compare 3D` clipping, Synth-to-3D pulse, and sculpture click physics with **0 console errors** and **0 `webglcontextlost`** events.
4. Commit cleanly in logical commits on **`feat/phase-3a-spatial-3d`** ONLY (**DO NOT commit/merge/push to `main` or `origin`**) and report a concise summary + verification results + caveats for Antigravity's audit.
```
