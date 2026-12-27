# METAMORF // LAB

**One interactive web application. Sixteen radically distinct design paradigms. Zero CSS gradients, zero neon glows.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-metamorf--ui--lab.vercel.app-111111?style=for-the-badge)](https://metamorf-ui-lab.vercel.app)
[![React 19](https://img.shields.io/badge/React-19-111111?style=for-the-badge)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-111111?style=for-the-badge)](https://www.typescriptlang.org)
[![Three.js](https://img.shields.io/badge/Three.js-R3F-111111?style=for-the-badge)](https://threejs.org)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind-v4-111111?style=for-the-badge)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-D61F1F?style=for-the-badge)](./LICENSE)

<p align="center">
  <img src="./docs/media/demo-themes.gif" alt="Metamorf UI Lab live theme switching demo across 16 design paradigms with View Transitions ripple and procedural 3D sculptures" width="100%" />
</p>

> **Live Production:** **[https://metamorf-ui-lab.vercel.app](https://metamorf-ui-lab.vercel.app)** — open any theme directly via URL query (e.g. [`?theme=liquid-glass`](https://metamorf-ui-lab.vercel.app/?theme=liquid-glass), [`?theme=neobrutalism`](https://metamorf-ui-lab.vercel.app/?theme=neobrutalism), [`?theme=industrial-cyber`](https://metamorf-ui-lab.vercel.app/?theme=industrial-cyber), or [`?theme=blueprint`](https://metamorf-ui-lab.vercel.app/?theme=blueprint)).

---

## Overview

**Metamorf UI Lab** is an interactive UI design museum and real-time 3D sandbox built to explore how typography, surface geometry, elevation physics, scroll choreography, sound, and WebGL materials transform the exact same underlying web application across **184 years of graphic, industrial, and digital design history (1842–2026)**.

Every theme adheres to a strict **Anti-Slop Craft Standard**:
- **Zero CSS or Canvas color gradients** (`linear-gradient`, `radial-gradient`, `conic-gradient`, `bg-clip-text`)
- **Zero neon outline glows** or blurred colored shadows
- **Strict Design Token Contract** — every interactive widget adapts purely through CSS custom properties (`[data-theme="..."]`) and declarative motion profiles
- **WCAG 2.1 AA/AAA Contrast Verified** across all 16 presets and live remixes

---

## Visual Showcase

### 16 Distinct Identities — Poster-Depth Full-Bleed Hero
Monumental edge-to-edge typography sits behind a real-time procedural 3D sculpture that cuts across the display wordmark like an architectural exhibition poster.

<p align="center">
  <img src="./docs/media/showcase-grid.png" alt="Four contrasting Poster-Depth Heroes: Swiss International, Archival Neobrutalism, Optical Liquid Glass, and Industrial Hardware HUD" width="100%" />
</p>

### Full-Screen 3D Museum Mode (`F`) — Exploded View & 3D Split-Shader Cutaway
Expand the single persistent WebGL `<Canvas>` into a `100vw × 100dvh` CAD/museum pedestal featuring **360° OrbitControls**, an **Exploded View slider (`0–100%`)** wired across all 16 sculptures, **4 Render Modes** (`Material`, `Wireframe`, `Clay`, `Normals`), a **360° Studio Key Light Azimuth dial**, and a **3D Split-Shader Cutaway** slicing any two themes side by side with camera-aligned clipping planes.

<p align="center">
  <img src="./docs/media/museum-3d-cutaway.png" alt="Full-Screen 3D Museum Mode showing 70% Exploded View and 50% 3D Split-Shader Cutaway comparing Archival Neobrutalism and Optical Liquid Glass" width="100%" />
</p>

### Split-Screen Theme X-Ray (`#xray`)
Compare any two of the 16 themes live on identical synchronized UI anatomy behind a draggable vertical divider using nested `[data-theme]` scopes.

<p align="center">
  <img src="./docs/media/xray-comparator.png" alt="Split-Screen Theme X-Ray comparing Cyanotype Architectural Blueprint against Archival Neobrutalism" width="100%" />
</p>

### 1842–2026 Design Timeline, Museum Loupe (`G`) & Stress Test Mode
Scrub chronologically across 16 design movements, toggle the live **Museum Loupe** overlay (`G`) to inspect real-time bounding boxes, computed typography, and WCAG 2.1 contrast ratios on any element, and test all 4 working mini-apps under **Long Copy**, **Error Storm**, and **Dense Data** stress modes.

<p align="center">
  <img src="./docs/media/timeline-and-loupe.png" alt="1842-2026 chronological Design Timeline scrubber and active Museum Loupe showing live WCAG 2.1 contrast telemetry" width="100%" />
</p>

---

## Key Features

- **16 Curated Themes & View Transitions Ripple:** Circular `clip-path` reveal radiating from the clicked button coordinates, synced with `?theme=<id>` URL parameters and `localStorage`.
- **Single Persistent WebGL `<Canvas>` (`Three.js` + `React Three Fiber`):** 16 lightweight procedural 3D sculptures with adaptive `dpr={[1, 1.5]}`, offscreen `frameloop="demand"` pausing, smooth `Lenis` scroll bridging via refs (0 React re-renders per frame), synth-reactive beat coupling, and 5 material-specific click physics responses (`spring`, `step`, `detent`, `flutter`, `surge`).
- **4 Working Interactive Mini-Apps (`#lab`):**
  - **Synth Console:** 2D canvas equalizer, 16-step voice matrix, timeline scrubber, volume control, and live beat sync to the 3D sculpture.
  - **Access Panel:** Controlled form with live validation plus a functional **Preferences** tab controlling backdrop texture, pointer parallax, sculpture speed (`0–200%`), card density, and procedural sound.
  - **Anatomy Deck:** Draggable/clickable 4-card stack documenting each theme's history, surface, typography, and motion physics.
  - **Visitor Telemetry:** Interactive `24H / 7D / 30D` column chart with keyboard navigation, hover tooltips, animated KPI figures, and accessible table toggle.
- **Token Inspector, Remix Lab & Specimen Poster Export (`#inspector`):**
  - Live WCAG 2.1 contrast audit for every color pairing.
  - **Remix Lab:** Mix and match **Palette**, **Surface & Geometry**, **Typography**, and **Motion** from any of the 16 themes into a shareable URL.
  - **3 Code Exporters:** 1-click copy for `CSS :root`, `Tailwind v4 @theme`, and `Tokens JSON`.
  - **Exhibition Specimen Poster (PNG):** Pure Canvas 2D generator exporting `Portrait (1080×1350)` or `Landscape (1600×900)` posters with live on-demand 3D sculpture snapshots and active theme/remix tokens.
- **Zero-KB Procedural Web Audio (`M`):** Optional (muted by default) Web Audio API micro-sound synthesis tailored per theme family with zero audio file downloads.

---

## The 16-Theme Collection (1842–2026)

| Year | Theme | Category | Surface Paradigm |
| :---: | :--- | :--- | :--- |
| `1842` | **Cyanotype Architectural Blueprint** (`blueprint`) | Technical | Prussian blue drafting plate with overrun corner hairlines |
| `1919` | **Weimar Bauhaus 1919** (`bauhaus`) | Graphic | Primary geometric frames with solid yellow bar shadows |
| `1925` | **1929 Brass & Obsidian Art Deco** (`art-deco`) | Editorial | Matte obsidian lacquer with stepped double brass fillets |
| `1957` | **Swiss International** (`swiss`) | Editorial | Flat archival stock, mathematical 1px grid rules, zero radius |
| `1978` | **Tactile Instrument Skeuomorphism** (`skeuomorphism`) | Tactile | Solid machined bevels, recessed meters, corner rivets |
| `1982` | **Hardware Amber CRT** (`retro-terminal`) | Technical | Monochrome amber phosphor over carbon glass & SVG scanlines |
| `1986` | **Two-Ink Risograph Print** (`risograph`) | Graphic | Uncoated paper with 4px off-register cobalt/vermilion overprint |
| `1990` | **Archival Print & Tactile Zine** (`paper-craft`) | Editorial | Multi-sheet stacked offsets, drafting tape strips, subtle sheet tilt |
| `1991` | **Archival 16-Bit Cartridge** (`pixel-retro`) | Graphic | Stepped pixel borders, crisp bitmap display type, 0px corners |
| `1998` | **Industrial Hardware HUD** (`industrial-cyber`) | Technical | Matte anodized charcoal, corner ticks, safety orange `#FF4D00` |
| `2012` | **Pure Flat Modernism** (`flat-editorial`) | Editorial | Zero borders, zero shadows, full-bleed solid color-blocked tiles |
| `2018` | **Archival Neobrutalism** (`neobrutalism`) | Graphic | 3px `#000` ink frames, 6px–10px solid shadows, pop-color tiles |
| `2020` | **Monolithic Soft-Stone Neumorphism** (`neumorphism`) | Tactile | Coplanar carved limestone with high-clarity raised/inset relief |
| `2021` | **Tactile Ceramic Clay** (`claymorphism`) | Tactile | Inflated 34px matte clay pillows with double inner shadows |
| `2023` | **Material 3 Tonal Solid** (`material-three`) | Technical | Warm nested tonal container stepping with expressive pills |
| `2026` | **Optical Liquid Glass** (`liquid-glass`) | Tactile | Frosted refractive glass panes over bold architectural geometry |

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `1` – `8` | Jump directly to core themes |
| `[` / `]` | Step to previous / next theme across all 16 exhibits |
| `R` | Pick a random theme |
| `Ctrl+K` / `⌘+K` | Open Command Palette search |
| `F` | Toggle Full-Screen 3D Museum Mode |
| `H` | Hide / show HUD inside Full-Screen 3D Mode |
| `G` | Toggle live Museum Loupe inspector overlay |
| `M` | Toggle procedural interface sound |
| `Esc` | Close active modal, Full-Screen 3D, or Museum Loupe |

---

## Tech Stack & Project Structure

- **Core:** Vite 8 · React 19 · TypeScript (`strict: true`) · Tailwind CSS v4
- **3D & Motion:** Three.js · `@react-three/fiber` · `@react-three/drei` · Motion · Lenis · View Transitions API
- **Icons & Audio:** `lucide-react` · Native Web Audio API · Native Canvas 2D

```text
metamorf-ui-lab/
├── docs/media/             # Showcase screenshots and live demo GIF
├── public/                 # Static favicon
├── src/
│   ├── components/
│   │   ├── chrome/         # TopBar, FloatingThemeDock, MobileThemeSheet, CommandPalette, MuseumLoupe, AmbientBackdrop
│   │   ├── controls/       # RangeSlider, SegmentedControl, ToggleSwitch, ThemeSelect, CopyButton, Tabs
│   │   ├── inspector/      # InspectPanel (3 exporters + PNG Poster Studio), RemixLab
│   │   ├── motion/         # ThemeCard, ThemeButton, KineticHeading
│   │   ├── scene/          # Persistent R3F Canvas, Inspection, MuseumHud, Cutaway, 16 procedural artifacts
│   │   ├── sections/       # HeroStage, TimeMachineSection, LiveLabSection, ThemeXRaySection, TokenInspector, StudioFooter
│   │   ├── widgets/        # AudioSynthWidget, AuthControlWidget, AnatomyDeckWidget, MetricsWidget
│   │   └── xray/           # SplitDivider, XRaySpecimen
│   ├── context/            # ThemeContext, StudioSettingsContext, SpatialStageContext
│   ├── data/               # Compositions, telemetry, stress-test datasets
│   ├── hooks/              # Lenis scroll bridge, keyboard shortcuts, entrance, reduced motion
│   ├── lib/                # Procedural sound synth, Loupe DOM contrast engine, Canvas 2D poster generator
│   ├── styles/             # Tailwind v4 globals, 16-theme token system, exhibition, tools, view-transitions
│   └── themes/             # Registry (16 themes), WCAG 2.1 contrast math, remix resolver, CSS/Tailwind/JSON exporters
├── index.html
├── package.json
├── tsconfig.json
├── vercel.json
└── vite.config.ts
```

---

## Local Development

```bash
# 1. Clone the repository
git clone https://github.com/0neNopen/metamorf-ui-lab.git
cd metamorf-ui-lab

# 2. Install dependencies
npm install

# 3. Start local dev server
npm run dev

# 4. Strict typecheck & production build
npm run build
```

---

## License

MIT © [Nopen](https://github.com/0neNopen)
