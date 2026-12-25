# Cold-Start Onboarding & Execution Prompt — Fresh AI Agent

Gunakan prompt di bawah ini untuk **AI agent yang baru** (tanpa riwayat percakapan sebelumnya) dengan workspace dibuka di `D:\metamorf-ui-lab`.

```text
You are onboarding cold onto an active, high-craft web engineering project: **Metamorf UI Lab** at `D:\metamorf-ui-lab`.

### 1. Project Context (Read Carefully — You Are Taking Over From a Previous Agent)
- **What this project is:** An interactive "Living UI Museum & 3D Sandbox" built with **Vite + React 19 + TypeScript (strict) + Tailwind CSS v4 + Three.js (`@react-three/fiber`, `@react-three/drei`) + Motion + Lenis + View Transitions API**. One cohesive responsive web app transforms radically across **16 design paradigms** (surfaces, typography, hover/scroll motion, procedural 3D sculpture, 4 functional mini-apps, Split-Screen Theme X-Ray `#xray`, Theme Remix Lab + CSS/Tailwind/JSON Exporter `#inspector`, and zero-KB Procedural Web Audio Sound).
- **Current Git State:**
  - `main` holds the released **Phase 1** (8 themes).
  - `feat/phase-2-lab` (currently checked out) already has **Phase 2 functionally complete** (16 themes, X-Ray, Remix Lab, 3 Exporters, Sound) — `tsc`, `npm run build`, and all functional checks pass with 0 console errors.
  - **HOWEVER**, a live visual audit found that **7 of the 16 themes** (`liquid-glass` [WEAK], plus `neobrutalism`, `claymorphism`, `neumorphism`, `flat-editorial`, `paper-craft`, `material-three` [MEDIUM]) look visually too polite/understated and fail to unmistakably define their namesake aesthetic, and **2 mobile UI bugs** were found at `375×812`.
- **STRICT GIT GOVERNANCE RULE:**
  - Verify you are on branch **`feat/phase-2-lab`** (`git status` / `git branch`).
  - Commit your work cleanly ONLY on **`feat/phase-2-lab`**.
  - **NEVER switch to `main`, NEVER commit/merge to `main`, and NEVER run `git push` to GitHub.** The reviewing agent (Antigravity) will re-audit your work and exclusively handle merging & pushing to `main`.

### 2. Mandatory Reading Before Writing Any Code
Read these files in `D:\metamorf-ui-lab` in order:
1. `AGENTS.md` (repo rules & strict Git governance)
2. `DESIGN.md` & `PHASE2_DESIGN.md` (Zero-Tolerance Anti-AI-Slop rules + theme specs)
3. `PHASE2_VISUAL_OVERHAUL.md` (**YOUR PRIMARY MISSION SPEC** — exact visual elevation blueprint for the 7 themes with GitHub references + exact 2 mobile UI bugs to fix)
4. `PHASE2_REVIEW_CHECKLIST.md` (audit rubric)
5. Inspect the existing implementation in `src/themes/registry.ts`, `src/styles/themes.css`, `src/styles/globals.css`, `src/components/chrome/AmbientBackdrop.tsx`, `src/components/chrome/MobileThemeSheet.tsx`, and `src/components/controls/ThemeSelect.tsx`.

### 3. Non-Negotiable Aesthetic & Engineering Guardrails (Automatic FAIL If Violated)
- **ZERO CSS COLOR GRADIENTS:** Do NOT introduce `linear-gradient`, `radial-gradient`, `conic-gradient`, `bg-gradient-*`, or `bg-clip-text` anywhere in `src/` or compiled `dist/`.
- **ZERO NEON OUTLINES / GLOWS:** Do NOT introduce colored blurred `box-shadow` or `text-shadow` glows anywhere.
- **ZERO AI SLOP:** No purple/pink/cyan dark SaaS gradients, no sparkle icons, no buzzword copy.
- **ZERO REGRESSIONS:** Keep the **9 themes already rated STRONG** (`swiss`, `industrial-cyber`, `pixel-retro`, `retro-terminal`, `skeuomorphism`, `bauhaus`, `blueprint`, `risograph`, `art-deco`) completely intact, and preserve all Phase 2 features (`#xray`, `Remix Lab`, 3 Exporters, `Sound`, `findTokenDrift()` passing cleanly in dev).

### 4. Your Deliverables on `feat/phase-2-lab`
1. **Fix the 2 Mobile (`375×812`) UI Bugs** detailed in `PHASE2_VISUAL_OVERHAUL.md`:
   - Prevent the floating bottom `Switch` pill from occluding the search input when `MobileThemeSheet` is open.
   - Eliminate duplicate `<select>` chevrons (`▼ ⌄`) and 2-line wrapping in `#xray` and `Remix Lab`.
2. **Execute the Visual Identity Overhaul for all 7 Themes** detailed in `PHASE2_VISUAL_OVERHAUL.md`:
   - **Priority #1 — `liquid-glass`:** Bold high-contrast solid architectural backdrop blocks behind glass panes (inspired by `PallavAg/liquid-glass-web-react` / `dpawlikowski/liquid-glass` — zero gradients!), translucent frosted/smoked glass buttons & controls (no flat opaque black pills!), sharp double specular rim catchlights, and optional subtle non-destructive SVG `feDisplacementMap` optical rim/refraction layer while maintaining `>= 4.5:1` WCAG AA text contrast.
   - **Priority #2 — `neobrutalism`:** Unmistakable Gumroad / `ekmas/neobrutalism-components` energy — `3px` `#000000` borders everywhere, `6px 6px 0 #000` card shadows (`10px 10px 0 #000` hero stage), bold dot-grid cream canvas, and high-contrast solid pop-color Live Lab cards (`#FFDE59`, `#FFFFFF`, `#A7F3D0`, `#BAE6FD`) scoped safely to the Neobrutalism palette.
   - **`claymorphism`:** Inflated `34px` matte clay cards with unmistakable chunky double inner-pillow highlights/shadows.
   - **`neumorphism`:** Higher-clarity carved limestone paired highlights & deep recessed wells so relief is unmistakable at normal viewing distance.
   - **`flat-editorial`:** True zero-border, zero-shadow full-bleed solid color-blocked tiles so it looks completely distinct from `swiss`.
   - **`paper-craft`:** Multi-sheet stacked solid paper shadows, subtle organic card tilt (straightening on hover, respecting reduced motion), and pure-CSS solid drafting-tape corner accents.
   - **`material-three`:** Clear Material You tonal container elevation stepping (`surface` → `surface-container` → `surface-container-highest` + `primary-container` pill chips/buttons).
3. **Self-Verify Thoroughly:**
   - `npx tsc --noEmit` (0 errors, strict, 0 `any` / `@ts-ignore`) and `npm run build` (0 errors/warnings).
   - Confirm **0 CSS gradients** in both `src/` and `dist/`, and **0 neon glows**.
   - Visually inspect all 7 upgraded themes at Desktop (`1440×900`) and verify both Mobile (`375×812`) bugfixes + `#xray` + `Remix Lab` with **0 console errors** and `>= 4.5:1` WCAG AA contrast.
4. **Commit cleanly on `feat/phase-2-lab` ONLY** (do NOT touch `main` or push) and provide a concise summary of changes, verification outputs, and any caveats for Antigravity's final re-audit and merge to `main`.
```
