# Product Requirements Document (PRD) — Metamorf UI Lab

- **Product Name:** Metamorf UI Lab
- **Version:** 1.0 (Phase 1 — Core 8-Theme Foundation)
- **Repository Location:** `D:\metamorf-ui-lab`
- **Target Architecture:** Vite + React + TypeScript + Tailwind CSS v4 + Three.js (`@react-three/fiber`, `@react-three/drei`) + Motion + Lenis
- **Design Standard:** Museum-grade editorial craft — **Zero AI Slop, Zero CSS Color Gradients, Zero Neon Outlines** (see [`DESIGN.md`](./DESIGN.md))

---

## 1. Product Vision & Problem Statement

Most multi-theme web demos are shallow landing pages that only toggle CSS background/text colors while keeping identical rounded cards, identical hover effects, and generic placeholder text.

**Metamorf UI Lab** solves this by acting as a **Living Interactive UI Museum & Functional Sandbox**: one cohesive web application whose entire physical identity—surfaces, borders, shadows, typography, scroll choreography, hover physics, and a real-time 3D centerpiece—transforms completely across **8 maximally contrasting design paradigms**.

---

## 2. Target Audience & Value Proposition

1. **Frontend Engineers & Design Technologists:** Explore real-world implementation of a strict Design Token Contract, View Transitions API circular ripple, adaptive motion physics, and procedural Three.js material swapping.
2. **UI/UX Designers:** Inspect typography pairings, tactile surfaces, elevation mechanics, and copy production-ready CSS custom properties from any active theme in 1 click.
3. **Portfolio / Showcase Visitors:** Experience an unforgettable, high-craft, responsive interactive playground that proves real design & engineering mastery without generic AI templates.

---

## 3. Scope — Phase 1 (Must-Ship MVP)

### 3.1 The 8 Curated Anti-Slop Themes
Phase 1 ships **8 maximally contrasting themes** (designed for declarative expansion to 20–24 themes in Phase 2):
1. `swiss` — **Swiss International** *(Default initial theme on first load)*
2. `neobrutalism` — **Archival Neobrutalism**
3. `liquid-glass` — **Optical Liquid Glass** *(Zero-gradient physical refraction edition)*
4. `claymorphism` — **Tactile Ceramic Clay**
5. `industrial-cyber` — **Industrial Hardware HUD** *(Braun/Akira-inspired, zero neon glow)*
6. `pixel-retro` — **Archival 16-Bit Cartridge**
7. `paper-craft` — **Archival Print & Tactile Zine**
8. `retro-terminal` — **Hardware Amber CRT** *(Monochrome IBM/DEC terminal, zero neon blur)*

### 3.2 Information Architecture & Functional Zones (Non-Landing Page)

The application is structured as a continuous, smooth-scrolling interactive studio with **4 functional zones** plus a persistent **Theme Navigation System**:

#### A. Persistent Navigation & Theme Switcher
- **Top Studio Bar:** Displays brand mark (`METAMORF // LAB`), active theme badge (Name + Era), keyboard shortcut triggers (`Ctrl+K` / `Cmd+K` Command Palette, `R` Randomize), and a quick link to the Token Inspector.
- **Desktop Floating Theme Dock:** Docked at bottom center with all 8 themes, tactile hover physics matching the active theme, color-swatch preview dots (3 solid dots per theme), and clear active state indicator.
- **Mobile Theme Switcher (`< 768px`):** Compact floating bottom pill showing current theme + "Switch" button that opens a clean, accessible bottom sheet listing all 8 themes without obstructing the 3D stage or interactive widgets.
- **Command Palette (`Ctrl+K` / `Cmd+K`):** Fuzzy search across all themes by name, era, or visual trait; arrow-key navigation + Enter to activate; Escape to close.
- **State Persistence & Shareable URL:** Sync active theme with `?theme=<id>` URL query parameter and `localStorage` (URL query takes precedence over `localStorage`, which falls back to `swiss`).

#### B. Zone 1 — Metamorphic 3D Hero Stage (Scroll-Driven)
- Full-bleed responsive stage pairing bold, asymmetric **editorial typography** with a real-time **Metamorphic 3D Artifact** (`@react-three/fiber` + `three`).
- **Interactive 3D Behavior:**
  - Smooth cursor parallax / gentle pointer-driven rotation.
  - Scroll-coupled camera & rotation choreography driven via Lenis scroll progress ref (zero React re-renders per frame).
  - **Theme Metamorphosis:** Switching themes seamlessly swaps the 3D artifact's geometry preset, physical material, and lighting rig to authentically embody the active aesthetic (details in [`DESIGN.md`](./DESIGN.md)).
- Includes concise theme metadata (Era, Surface Paradigm, Motion Profile) and direct scroll/jump affordance into the Live Lab.

#### C. Zone 2 — Live Component Anatomy (4 Functional Mini-Apps)
Real interactive widgets—**not static mockups**—that physically transform their layout geometry, borders, elevation, typography, and interaction physics per theme:
1. **Mini Audio / Synth Console (Visual Playback Engine):**
   - Functional Play/Pause toggle, Prev/Next preset selector (4 curated synthetic compositions), interactive timeline scrubber, volume slider, and animated multi-bar canvas/CSS visualizer responding to play state and volume.
   - Zero external MP3 files required in Phase 1.
2. **Interactive Auth & Control Matrix:**
   - Tabbed Sign-In / Preferences panel with live controlled inputs, real-time validation states (valid/error feedback), theme-styled toggle switches, range slider, radio/segmented controls, and tactile submit feedback.
3. **Interactive Telemetry & Bento Metrics Widget:**
   - Timeframe switcher (`24H`, `7D`, `30D`) updating dataset smoothly.
   - Interactive bar/column visualization with hover tooltips showing exact figures and animated KPI counters triggered on viewport entry and dataset switch.
4. **Interactive Card Stack (Design Anatomy Deck):**
   - Clickable / draggable stack of 4 cards explaining the **History**, **Surface Rules**, **Typography**, and **Motion Physics** of the currently active theme, with visible stack depth and next/previous controls.

#### D. Zone 3 — Live Token Inspector & 1-Click CSS Export
- Displays the active theme's live resolved Design Tokens:
  - Solid color swatches with HEX values and live contrast ratio readout.
  - Active Display / Body / Mono font families and radii/border/shadow specs.
  - **1-Click "Copy CSS Variables"** button with tactile copied confirmation state, exporting a clean, immediately usable `:root { ... }` CSS block.

#### E. Zone 4 — Editorial Footer & Phase Roadmap Index
- Clean, grounded studio footer showing active theme summary, keyboard shortcuts cheat sheet (`1–8` quick switch, `R` randomize, `Ctrl+K` palette), and preview tags of upcoming Phase 2 themes (marked as planned/disabled so users see the extensible museum roadmap).

---

## 4. Core Interactive & Technical Requirements

| ID | Requirement | Acceptance Criteria |
| :--- | :--- | :--- |
| **FR-01** | **View Transitions Circular Ripple** | Clicking any theme switcher button sets `--vt-x`, `--vt-y`, `--vt-radius` from pointer coordinates and invokes `document.startViewTransition()` for a `500ms` circular clip-path reveal. Gracefully falls back on unsupported browsers and disables ripple when `prefers-reduced-motion: reduce`. |
| **FR-02** | **Adaptive Motion Personality** | Each theme defines distinct transition curves and hover behaviors (`editorial`, `snappy`, `fluid`, `bouncy`, `technical`, `stepped`, `tactile`, `instant`). Hovering cards/buttons visibly feels different across themes. |
| **FR-03** | **Smooth Scroll Choreography** | Lenis smooth scroll drives section entrance reveals and 3D camera/object progress smoothly at 60fps without jank. Automatically bypassed when `prefers-reduced-motion: reduce`. |
| **FR-04** | **Single Persistent WebGL Canvas** | One `<Canvas>` mounts for the 3D Hero Stage (no context destruction on theme switch), uses adaptive `dpr={[1, 1.5]}`, pauses via `frameloop="demand"` when scrolled out of viewport, and includes a React Error Boundary + non-WebGL SVG fallback. |
| **FR-05** | **Strict Design Token Architecture** | Zero scattered `if (theme === '...')` color/radius styling inside UI components. All presentation flows from `src/themes/registry.ts` + CSS Custom Properties (`[data-theme="..."]`). |
| **FR-06** | **Full Responsiveness** | Zero horizontal overflow, zero overlapping floating docks, and clean touch targets (`>= 44px`) verified at `375px` (mobile), `768px` (tablet), and `1280px–1440px` (desktop). |
| **FR-07** | **Accessibility & Contrast** | All primary text achieves `>= 4.5:1` WCAG AA contrast on all 8 themes. Full keyboard navigation (`Tab`, `Enter`, `Escape`, `Ctrl+K`, `1–8`, `R`) with visible focus rings. |

---

## 5. Non-Goals (Explicitly Deferred to Phase 2)

Do **not** implement these in Phase 1 (keep Phase 1 focused, fast, and pristine):
- Themes 9–24 (design the registry so they can be added declaratively later, but ship exactly the 8 Phase-1 themes).
- Split-Screen "Theme X-Ray" before/after slider comparator.
- Theme Remix / "Frankenstein Mode" customizer.
- Web Audio API sound effects synthesis.
- Rust WASM compiler or backend server/database.

---

## 6. Verification & Definition of Done

Before declaring work complete, the executing agent MUST verify:
1. `npm run build` and `npx tsc --noEmit` succeed with **0 errors and 0 warnings**.
2. Zero violations of [`DESIGN.md`](./DESIGN.md) Anti-AI-Slop rules (grep check confirms zero unauthorized CSS gradients, zero neon glow shadows, zero cliché placeholders).
3. All 8 themes visually verified via browser/screenshot check across **Desktop (`1440x900`)** and **Mobile (`375x812`)** viewports.
4. All 4 mini-apps, Command Palette (`Ctrl+K`), URL query persistence (`?theme=...`), View Transitions switcher, and Copy CSS button verified interactively with zero console errors.
5. Every item in [`REVIEW_CHECKLIST.md`](./REVIEW_CHECKLIST.md) passes.
