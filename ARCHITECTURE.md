# Technical Architecture — Metamorf UI Lab

## 1. Approved Technology Stack

| Layer | Technology | Version / Notes |
| :--- | :--- | :--- |
| **Build & Bundler** | Vite | Latest stable (React + TypeScript template) |
| **UI Framework** | React + TypeScript | React 19 (or 18.3+ compatible with `@react-three/fiber`), `strict: true` |
| **Styling Engine** | Tailwind CSS v4 (`@tailwindcss/vite`) + Native CSS Custom Properties | Token-driven `[data-theme="..."]` switching |
| **3D Engine** | `three` + `@react-three/fiber` + `@react-three/drei` | Single persistent `<Canvas>`, procedural geometries & materials |
| **Motion & Micro-Interactions** | `motion` (`motion/react`) | Adaptive spring/easing curves per theme + `useReducedMotion` |
| **Smooth Scroll** | `lenis` | Scroll-progress ref bridge into Three.js `useFrame` (0 re-renders) |
| **Theme Transition** | Native View Transitions API | Circular clip-path ripple from click coordinates + CSS fallback |
| **Icons** | `lucide-react` | Crisp stroke icons (strictly NO sparkle/AI-slop icons) |

> **Compatibility Check:** Verify `@react-three/fiber` and `@react-three/drei` peer dependency compatibility with the installed React version (`React 19` uses `@react-three/fiber@^9` and `@react-three/drei@^10`; `React 18` uses `^8` and `^9`). Never use `--force` blindly without verifying runtime stability.

---

## 2. Target Directory Structure

```text
D:\metamorf-ui-lab\
├── PRD.md
├── DESIGN.md
├── ARCHITECTURE.md
├── SKILL.md
├── AGENTS.md
├── REVIEW_CHECKLIST.md
├── HANDOFF_PROMPT.md
├── README.md
├── index.html                        # Preloads 6 curated Google Fonts
├── package.json
├── tsconfig.json                     # strict: true
├── vite.config.ts
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── styles/
    │   ├── globals.css               # Tailwind v4 import + base rules + tabular-nums
    │   ├── themes.css                # [data-theme="..."] CSS Custom Properties & surface rules
    │   └── view-transitions.css      # ::view-transition-new(root) circular clip-path ripple
    ├── themes/
    │   ├── types.ts                  # Strict ThemeId, ThemeDefinition, MotionProfile, Scene3DConfig
    │   ├── registry.ts               # All 8 Phase-1 theme definitions (single source of truth)
    │   └── contrast.ts               # Pure WCAG 2.1 luminance & contrast ratio calculator
    ├── context/
    │   └── ThemeContext.tsx          # Active theme state, URL/localStorage sync, View Transitions trigger
    ├── hooks/
    │   ├── useLenisScroll.ts         # Lenis setup + scrollProgressRef + scrollVelocityRef
    │   ├── useKeyboardShortcuts.ts   # Ctrl+K / Cmd+K, R (randomize), 1-8 (quick theme switch)
    │   └── useElementInView.ts       # IntersectionObserver for pausing offscreen 3D Canvas
    └── components/
        ├── chrome/
        │   ├── AmbientBackdrop.tsx   # Pure SVG/CSS subtle textures (grid/dots/grain/scanlines; 0 gradients)
        │   ├── TopBar.tsx            # Studio header, active theme readout, Ctrl+K & R triggers
        │   ├── FloatingThemeDock.tsx # Desktop bottom floating switcher with 3-dot swatches
        │   ├── MobileThemeSheet.tsx  # Mobile (<768px) compact pill + accessible bottom sheet
        │   └── CommandPalette.tsx    # Fuzzy search modal for jumping between themes
        ├── motion/
        │   ├── ThemeCard.tsx         # Surface primitive honoring active theme tokens & hover physics
        │   ├── ThemeButton.tsx       # Tactile button primitive adapting press/hover per theme
        │   └── KineticHeading.tsx    # Editorial reveal / scramble / stepped headline component
        ├── scene/
        │   ├── WebGLErrorBoundary.tsx
        │   ├── FallbackArtifactSvg.tsx # Crisp theme-styled geometric SVG fallback if WebGL unavailable
        │   ├── MetamorphicScene.tsx  # Persistent R3F <Canvas> + adaptive lighting + camera rig
        │   └── artifacts/            # 8 lightweight procedural 3D artifact presets
        │       ├── SwissArtifact.tsx
        │       ├── NeobrutalArtifact.tsx
        │       ├── LiquidGlassArtifact.tsx
        │       ├── ClayArtifact.tsx
        │       ├── IndustrialCyberArtifact.tsx
        │       ├── PixelVoxelArtifact.tsx
        │       ├── PaperOrigamiArtifact.tsx
        │       └── TerminalWireframeArtifact.tsx
        ├── sections/
        │   ├── HeroStage.tsx         # Zone 1: Asymmetric editorial typography + 3D Stage
        │   ├── LiveLabSection.tsx    # Zone 2: Asymmetric 12-col grid housing 4 functional mini-apps
        │   ├── TokenInspector.tsx    # Zone 3: Live swatches, contrast ratios, 1-click Copy CSS
        │   └── StudioFooter.tsx      # Zone 4: Shortcuts legend + Phase 2 roadmap preview tags
        └── widgets/
            ├── AudioSynthWidget.tsx  # Mini-App 1: Interactive visual synth/equalizer console
            ├── AuthControlWidget.tsx # Mini-App 2: Live form validation + switches + sliders
            ├── MetricsWidget.tsx     # Mini-App 3: Interactive 24H/7D/30D bar chart + animated KPIs
            └── AnatomyDeckWidget.tsx # Mini-App 4: Draggable/clickable 4-card theme anatomy stack
```

---

## 3. Core Data Contracts

### 3.1 `ThemeDefinition` Contract (`src/themes/types.ts`)

```ts
export type ThemeId =
  | 'swiss'
  | 'neobrutalism'
  | 'liquid-glass'
  | 'claymorphism'
  | 'industrial-cyber'
  | 'pixel-retro'
  | 'paper-craft'
  | 'retro-terminal';

export type MotionPersonality =
  | 'editorial'
  | 'snappy'
  | 'fluid'
  | 'bouncy'
  | 'technical'
  | 'stepped'
  | 'tactile'
  | 'instant';

export interface ThemeTokens {
  bgCanvas: string;
  bgSurface: string;
  bgSurfaceAlt: string;
  textPrimary: string;
  textSecondary: string;
  accentPrimary: string;
  accentSecondary: string;
  accentContrast: string;
  borderColor: string;
  radiusCard: string;
  radiusButton: string;
  borderWidth: string;
  shadowCard: string;
  shadowHover: string;
  backdropBlur: string;
  fontDisplay: string;
  fontBody: string;
  fontMono: string;
}

export interface ThemeAnatomyCard {
  index: string;
  category: 'HISTORY' | 'SURFACE' | 'TYPOGRAPHY' | 'MOTION';
  title: string;
  summary: string;
  metricLabel: string;
  metricValue: string;
}

export interface ThemeDefinition {
  id: ThemeId;
  shortcutKey: string; // '1' through '8'
  name: string;
  era: string;
  tagline: string;
  surfaceParadigm: string;
  motionPersonality: MotionPersonality;
  swatches: [string, string, string]; // 3 solid hex dots for Theme Dock
  backdropPattern: 'swiss-grid' | 'none' | 'optical-grid' | 'cyber-crosshair' | 'pixel-dots' | 'paper-grain' | 'crt-scanlines';
  tokens: ThemeTokens;
  anatomyCards: [ThemeAnatomyCard, ThemeAnatomyCard, ThemeAnatomyCard, ThemeAnatomyCard];
}
```

### 3.2 Extensibility Guarantee (Phase 2 Ready)
Adding Themes 9–24 in Phase 2 MUST require ONLY:
1. Appending a new `ThemeId` and `ThemeDefinition` entry in `src/themes/registry.ts`.
2. Adding its `[data-theme="<id>"]` CSS custom property block in `src/styles/themes.css`.
3. Adding its procedural artifact component in `src/components/scene/artifacts/`.
Zero changes to the 4 interactive mini-apps, Token Inspector, or Theme Dock should be necessary.

---

## 4. Critical Subsystem Patterns

### 4.1 View Transitions Circular Ripple (`src/context/ThemeContext.tsx` & `view-transitions.css`)
- When switching themes via click:
  ```ts
  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? window.innerHeight / 2;
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );
  root.style.setProperty('--vt-x', `${x}px`);
  root.style.setProperty('--vt-y', `${y}px`);
  root.style.setProperty('--vt-radius', `${endRadius}px`);
  ```
- Guard against reduced motion (`window.matchMedia('(prefers-reduced-motion: reduce)').matches`) and missing `document.startViewTransition` support.
- In `view-transitions.css`:
  ```css
  ::view-transition-old(root),
  ::view-transition-new(root) {
    animation: none;
    mix-blend-mode: normal;
  }

  ::view-transition-new(root) {
    animation: vt-ripple-reveal 520ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }

  @keyframes vt-ripple-reveal {
    from { clip-path: circle(0px at var(--vt-x, 50%) var(--vt-y, 50%)); }
    to { clip-path: circle(var(--vt-radius, 150vmax) at var(--vt-x, 50%) var(--vt-y, 50%)); }
  }
  ```

### 4.2 Scroll-to-3D Bridge Without React Re-Renders
- `useLenisScroll` initializes `Lenis` (disabled if `prefers-reduced-motion: reduce`) and writes normalized scroll progress (`0..1`) and velocity into `scrollProgressRef.current` / `scrollVelocityRef.current`.
- `MetamorphicScene` passes `scrollProgressRef` to its inner R3F rig, where `useFrame((state, delta) => { ... })` smoothly interpolates (`THREE.MathUtils.lerp`) rotation and camera offset.
- **Zero `setState` calls inside scroll listeners or `useFrame`.**

### 4.3 Ambient Backdrop Without Gradients
- `AmbientBackdrop.tsx` renders subtle, pointer-events-none architectural textures using **pure inline `<svg><defs><pattern>`** (e.g., `1px` Swiss architectural lines, `1px` industrial crosshairs, subtle `feTurbulence` paper grain at 3% opacity, or monochrome `1px` CRT scanlines at 5% opacity).
- **Zero CSS `linear-gradient` / `radial-gradient` / `conic-gradient` anywhere.**

### 4.4 Code Splitting & Bundle Hygiene
- Lazy-load `MetamorphicScene` via `React.lazy` + `<Suspense>` with `FallbackArtifactSvg` as an instant, zero-layout-shift placeholder so initial paint is immediate.
- Keep `three` chunk cleanly separated via Vite `manualChunks` if helpful to avoid oversized single bundle warnings.
