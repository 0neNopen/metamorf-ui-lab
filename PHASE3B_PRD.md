# Product Requirements Document (PRD) — Phase 3B: Pro Tools & Viral Engine

- **Product Name:** Metamorf UI Lab — Phase 3B (Design History Time-Machine Scrubber, Museum Loupe HUD `[G]`, Exhibition Specimen Poster PNG Generator, and Real-World Stress Test Mode)
- **Base Branch:** `main` (Phases 1, 2, 2.5, and 3A verified & released)
- **Execution Branch (MANDATORY):** `feat/phase-3b-pro-tools` — **NEVER commit, merge, or push to `main`!**
- **Design Standard:** Strict Zero-Tolerance Anti-AI-Slop Manifesto (**0 CSS color gradients, 0 neon outline glows, 0 AI-slop clichés** — see [`DESIGN.md`](./DESIGN.md), [`PHASE2_DESIGN.md`](./PHASE2_DESIGN.md), and [`PHASE2_VISUAL_OVERHAUL.md`](./PHASE2_VISUAL_OVERHAUL.md)).

---

## 1. Phase 3B Vision

With 16 museum-grade anti-slop themes and a full Spatial 3D Revolution live on `main`, **Phase 3B** turns Metamorf UI Lab into a **true professional design laboratory and organically shareable showcase** through 4 focused, zero-bloat pillars:
1. **1842–2026 Design History Time-Machine Scrubber** — Experience all 16 themes chronologically like tuning an analog radio dial across nearly two centuries of graphic, industrial, and digital design history.
2. **Museum Loupe / Live Design X-Ray Overlay (`G`)** — Inspect live box-model dimensions, column grid alignment, actual rendered font family/size, corner radius, and real-time computed WCAG 2.1 contrast on *any* element on the page.
3. **Downloadable Exhibition Specimen Poster Generator (Pure Canvas 2D → PNG)** — Generate and download a high-resolution, museum-grade PNG poster featuring the active theme (or user **Remix**!), a live snapshot of the 3D sculpture, solid HEX swatches, WCAG ratios, and typography specs — zero external screenshot libraries.
4. **Real-World Stress Test Mode (`#lab`)** — Stress-test all 16 themes live against **Long Copy**, **Error Storm**, and **Dense Data** scenarios, proving production resilience beyond pretty Dribbble concepts.

---

## 2. Functional Requirements (Phase 3B)

### 2.1 Chronological Design History Time-Machine Scrubber (`#timeline`)
Placed cleanly between **Zone 1 (Poster-Depth Hero)** and **Zone 2 (Live Lab)** (or cleanly integrated at the top of the gallery flow):
- Add a strictly typed numeric `year: number` field to every `ThemeDefinition` in `src/themes/registry.ts` ordering all 16 themes chronologically from oldest to newest:
  - `1842` Blueprint → `1919` Bauhaus → `1925` Art Deco → `1957` Swiss → `1978` Skeuomorphism → `1982` Retro Terminal → `1986` Risograph → `1990` Paper Craft → `1991` Pixel Retro → `1998` Industrial Hardware → `2012` Flat Modernism → `2018` Neobrutalism → `2020` Neumorphism → `2021` Claymorphism → `2023` Material 3 → `2026` Optical Liquid Glass.
- **Interactive Analog Ruler & Scrubber:**
  - Displays calibrated chronological tick marks, active year & era readout (`tabular-nums`), and clickable/scrubbable stations for all 16 eras.
  - Dragging or stepping across stops switches the active theme smoothly (via `setTheme`, triggering View Transitions ripple when clicking a stop or instant/clean scrub while dragging, plus subtle tactile detent micro-sound when Sound is enabled!).
  - Full keyboard accessibility (`role="slider"` or roving `radiogroup` with `ArrowLeft`/`ArrowRight`, `Home`/`End`).
  - Clean mobile responsiveness at `375×812` (zero horizontal page overflow; smooth touch scrubbing or compact horizontal scroll strip inside the dial frame).

### 2.2 Museum Loupe / Live Design X-Ray Overlay (`G` shortcut + `TopBar` Toggle)
- Triggered via **`G`** keyboard shortcut (ignored inside text inputs or open modals/Full-Screen 3D) or a dedicated Loupe/Ruler icon button in `TopBar` (`aria-pressed={loupeActive}`).
- **When Active:**
  1. Renders a crisp, non-blocking (`pointer-events: none`) architectural column-grid calibration overlay (`12` cols desktop, `4` cols mobile) + compact top-right status badge (`Loupe active · Esc / G to exit`).
  2. Moving the pointer over any UI element highlights its exact bounding box (`1px` solid architectural hairline + subtle corner dimension ticks) and displays a crisp, high-contrast **Live Inspector Telemetry Card** positioned cleanly inside the viewport (never clipped off screen edges!) showing:
     - Element tag / component landmark & pixel dimensions (`W × H px`)
     - Computed primary `font-family`, `font-size` / `line-height`, and `font-weight`
     - Computed `border-radius`, `border-width`, and `padding`
     - Live **WCAG 2.1 Contrast Ratio** calculated directly from the element's `getComputedStyle` text color against its effective resolved background color (`AA` / `AAA` badge).
  3. On mobile/touch (`pointer: coarse`), tapping any inspectable element pins the telemetry readout neatly into a compact floating bar without breaking scroll.
  4. Exiting via `G`, `Esc`, or `TopBar` button immediately cleans up all listeners and overlays with zero residual styles.
  5. **Zero React re-render storm:** Pointer tracking updates the highlight box and readout imperatively via `requestAnimationFrame` + refs!

### 2.3 Downloadable Exhibition Specimen Poster Generator (`#inspector` Export)
- Add a clean **Exhibition Poster Studio** block inside `InspectPanel.tsx` (right beneath the 3-format code exporter):
  - Aspect ratio segmented selector: **`Portrait (1080×1350)`** and **`Landscape (1600×900)`**.
  - Primary action button: **`Download specimen poster (PNG)`** with clean status feedback (`Rendering…` → `Downloaded`).
- **Pure Canvas 2D Composition (ZERO `html2canvas` / external DOM-to-image libraries, ZERO CSS gradients):**
  - Captures a crisp live snapshot of the active 3D sculpture directly from the single persistent WebGL `<Canvas>` on demand (via a clean synchronous capture callback ref exposed by `MetamorphicScene` — NEVER enabling `preserveDrawingBuffer: true` permanently!). Falls back gracefully to vector geometric art if WebGL is unavailable.
  - Draws a true museum-grade exhibition poster using solid theme (or active **Remix**!) tokens and active loaded webfonts (`await document.fonts.ready`):
    - Theme name (or Remix title) in bold display typeface + historical year & era stamp
    - Crisp framed 3D sculpture render
    - Solid color swatch strip with HEX labels & live WCAG contrast ratios
    - Typography specimen (`Display / Body / Mono` family names) + surface/motion metadata
    - Clean `METAMORF // LAB` archival specimen index footer.
  - Triggers clean browser file download (`metamorf-<theme-id>[-remix]-<portrait|landscape>.png`) with zero console errors.

### 2.4 Real-World Stress Test Mode (`#lab`)
- Add a compact segmented switcher in the **`02 / Live Lab`** section header:
  - **`Normal`** *(default — exact existing curated studio content)*
  - **`Long Copy`** *(extreme multi-word German/technical compound labels, long email addresses, long composition titles, expanded anatomy deck copy — tests text wrapping, truncation, and card resilience)*
  - **`Error Storm`** *(pre-populates invalid form states & alerts in Access panel, critical warning note & zero-volume alert in Synth console, negative-delta crisis metrics in Visitor telemetry — tests semantic error visibility across all 16 themes)*
  - **`Dense Data`** *(high-digit KPI counters `1,482,910`, tight peak-heavy 30-column telemetry bars, rapid multi-voice 16-step synth patterns — tests `tabular-nums` alignment and legibility)*
- All 4 widgets respond cleanly to the active stress mode **without breaking layout, causing horizontal overflow, or lowering WCAG AA contrast** across all 16 themes on both Desktop (`1440×900`) and Mobile (`375×812`).

### 2.5 Studio Footer Shortcut Legend Update
- Update `StudioFooter` keyboard cheat sheet to include all active shortcuts cleanly: `1–8`, `[ / ]`, `F` (Full-Screen 3D), `G` (Museum Loupe), `R` (Random), `M` (Sound), `Ctrl+K` (Find), `Esc` (Close).

---

## 3. Definition of Done
1. All work committed cleanly on local branch **`feat/phase-3b-pro-tools`** (NEVER commit/merge/push to `main`).
2. `npx tsc --noEmit` (0 errors, strict, 0 `any`, 0 `@ts-ignore`) and `npm run build` (0 errors/warnings).
3. **0 CSS color gradients** (`src/` + `dist/`) and **0 neon glows**.
4. Zero regressions to Phases 1–3A (all 16 themes, Poster Hero, Full-Screen 3D Mode, Exploded View, 4 Render Modes, Compare 3D, Synth-to-3D, X-Ray, Remix Lab, Sound).
5. Verified live at Desktop (`1440×900`) and Mobile (`375×812`) with **0 console errors** across Time-Machine Scrubber, Museum Loupe (`G`), Poster PNG download (`Portrait` + `Landscape`), and all 4 Stress Test modes (`Normal`, `Long Copy`, `Error Storm`, `Dense Data`).
6. Every check in [`PHASE3B_REVIEW_CHECKLIST.md`](./PHASE3B_REVIEW_CHECKLIST.md) passes.
