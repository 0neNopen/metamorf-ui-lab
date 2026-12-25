---
name: metamorf-ui-lab-builder
description: Execution skill and engineering guardrails for building Metamorf UI Lab — an interactive 8-theme 3D web museum & live sandbox with zero AI slop, zero CSS gradients, and zero neon outlines.
---

# Agent Execution Skill — Metamorf UI Lab

Follow this skill strictly from start to finish when building `Metamorf UI Lab` inside `D:\metamorf-ui-lab`.

## 1. Mandatory Pre-Read Order
Before writing any code or installing packages, read ALL project specifications in order:
1. [`PRD.md`](./PRD.md) — Functional requirements, 4 zones, mini-apps, acceptance criteria.
2. [`DESIGN.md`](./DESIGN.md) — Strict Anti-AI-Slop rules, exact 8 theme palettes, typography, motion, 3D materials.
3. [`ARCHITECTURE.md`](./ARCHITECTURE.md) — Exact tech stack, directory structure, ThemeDefinition contract, View Transitions & R3F performance contract.
4. [`REVIEW_CHECKLIST.md`](./REVIEW_CHECKLIST.md) — The exact audit rubric a senior AI reviewer will run against your work.

---

## 2. Hard Engineering & Aesthetic Guardrails

### Aesthetic Guardrails (Automatic Rejection If Violated)
- **ZERO CSS color gradients:** Do NOT use `linear-gradient`, `radial-gradient`, `conic-gradient`, `bg-gradient-to-*`, or `bg-clip-text` anywhere in CSS or JSX.
  - *Exception:* A monochrome subtle horizontal scanline repeating pattern for `retro-terminal` using pure solid `#000000` alpha stripes (`rgba(0,0,0,0.18)`) is permitted ONLY if implemented via an inline SVG pattern or clean solid repeating stripe — **never color gradients**. Even cleaner: use a tiny inline SVG `<pattern>` for CRT scanlines, cyber dot-grid, and paper grain so `grep -rn "gradient" src/` returns **ZERO matches**!
- **ZERO neon outline glows:** Never use colored blurred `box-shadow` glows or `text-shadow` glows.
- **ZERO hardcoded theme conditionals in widgets:** UI components (`AudioSynthWidget`, `AuthControlWidget`, `MetricsWidget`, `AnatomyDeckWidget`, `TokenInspector`) MUST style themselves via CSS Custom Properties (`var(--bg-surface)`, `var(--border-color)`, `var(--radius-card)`, `var(--shadow-card)`, etc.) and declarative `activeTheme.motion` config — NOT scattered `if (themeId === 'cyberpunk')` styling hacks.
- **NO placeholder fluff:** Every button, slider, tab, form, scrubber, stack card, command palette entry, and CSS copy button must genuinely work.

### Technical & Performance Guardrails
- **React Three Fiber Performance:**
  - Mount ONE persistent `<Canvas>` in the Hero Stage.
  - Read scroll progress inside `useFrame` via a mutable React `ref` (`scrollProgressRef.current`), NEVER via React state updated on scroll events.
  - Clamp `dpr={[1, 1.5]}` and pause rendering (`frameloop="demand"`) when the hero canvas is scrolled out of view via `IntersectionObserver`.
  - Wrap `<Canvas>` in an Error Boundary + clean SVG geometric fallback if WebGL fails.
- **View Transitions API:**
  - Capture pointer coordinates `(clientX, clientY)` on theme clicks (default to viewport center for keyboard triggers), set `--vt-x`, `--vt-y`, `--vt-radius` on `document.documentElement`, and run `document.startViewTransition()` cleanly.
  - Respect `prefers-reduced-motion: reduce` everywhere (disable ripple, Lenis inertia, and heavy transforms).
- **TypeScript Strictness:**
  - `strict: true` in `tsconfig.json`. Zero `@ts-ignore`, zero `any` types.

---

## 3. Recommended Build Sequence

Execute cleanly in modular phases, verifying as you go:

1. **Phase A — Scaffold & Tooling:**
   - Initialize Vite + React + TypeScript in `D:\metamorf-ui-lab` (preserve all existing `.md` docs and `.git`!).
   - Install Tailwind CSS v4 (`tailwindcss`, `@tailwindcss/vite`), `motion`, `three`, `@types/three`, `@react-three/fiber`, `@react-three/drei`, `lenis`, `lucide-react`.
   - Load the 6 curated Google Fonts cleanly in `index.html`.
2. **Phase B — Core Token & Theme Engine:**
   - Build `src/themes/types.ts`, `src/themes/registry.ts` (all 8 themes with exact tokens from `DESIGN.md`), and `src/styles/themes.css` + `src/styles/view-transitions.css`.
   - Build `src/context/ThemeContext.tsx` with `?theme=` URL sync, `localStorage` persistence, keyboard shortcuts (`1–8`, `R`, `Ctrl+K`), and View Transitions circular ripple.
3. **Phase C — Adaptive Motion Primitives & Smooth Scroll:**
   - Build `src/hooks/useLenisScroll.ts` (exposing `scrollProgressRef` without re-renders) and `src/components/motion/` (`ThemeCard`, `ThemeButton`, `KineticText` with scramble/editorial/stepped modes).
4. **Phase D — Metamorphic 3D Hero Stage:**
   - Build `src/components/scene/MetamorphicScene.tsx` and the 8 procedural artifact presets (`src/components/scene/artifacts/`), plus `WebGLErrorBoundary.tsx` and offscreen pause hook.
   - Build `src/components/sections/HeroStage.tsx` with asymmetric editorial layout.
5. **Phase E — Live Component Anatomy (4 Functional Mini-Apps) + Token Inspector:**
   - Build Zone 2 widgets (`AudioSynthWidget`, `AuthControlWidget`, `MetricsWidget`, `AnatomyDeckWidget`) in a responsive 12-column asymmetric layout.
   - Build Zone 3 (`TokenInspector`) with live contrast ratio calculation + 1-click Copy CSS Variables.
   - Build Zone 4 (`StudioFooter`) + Persistent Navigation (`TopBar`, `FloatingThemeDock`, `MobileThemeSheet`, `CommandPalette`).
6. **Phase F — Strict Self-Audit & Verification:**
   - Run `npx tsc --noEmit` and `npm run build` — verify 0 errors.
   - Run static anti-slop scan: verify **0 CSS gradient matches** (`linear-gradient`, `radial-gradient`, `conic-gradient`, `bg-gradient`), **0 neon glow shadows**, **0 `any` types**, **0 console errors**.
   - Launch dev server and inspect ALL 8 themes visually at `1440x900` (Desktop) and `375x812` (Mobile), testing every interactive widget, theme ripple, `Ctrl+K`, and CSS copy button.
   - Complete every check in [`REVIEW_CHECKLIST.md`](./REVIEW_CHECKLIST.md) (and [`PHASE2_REVIEW_CHECKLIST.md`](./PHASE2_REVIEW_CHECKLIST.md) when executing Phase 2).
   - **GIT RULE (STRICT):** Work and commit ONLY on your local feature branch (e.g., `feat/phase-2-lab`). **DO NOT switch to `main`, DO NOT merge to `main`, and DO NOT `git push` to GitHub.** Leave the feature branch clean and committed locally so the reviewing agent (Antigravity) can audit, merge, and push to `main`.
