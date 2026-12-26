# Product Requirements Document (PRD) — Phase 3A: Spatial 3D Revolution

- **Product Name:** Metamorf UI Lab — Phase 3A (Poster-Depth Full-Bleed Hero, Full-Screen 3D Museum Mode, Exploded View, 3D Split-Shader Cutaway & Tactile Coupling)
- **Base Branch:** `main` (Phase 2 + 2.5 Visual Overhaul verified & released)
- **Execution Branch (MANDATORY):** `feat/phase-3a-spatial-3d` — **NEVER commit, merge, or push to `main`!**
- **Design Standard:** Strict Zero-Tolerance Anti-AI-Slop Manifesto (**0 CSS color gradients, 0 neon outline glows, 0 AI-slop clichés** — see [`DESIGN.md`](./DESIGN.md), [`PHASE2_DESIGN.md`](./PHASE2_DESIGN.md), and [`PHASE2_VISUAL_OVERHAUL.md`](./PHASE2_VISUAL_OVERHAUL.md)).

---

## 1. Phase 3A Vision

In Phases 1–2, Metamorf UI Lab established 16 unmistakably distinct anti-slop UI themes, 4 live functional mini-apps, Split-Screen Theme X-Ray, Theme Remix Lab, and procedural micro-sound. However, the 3D centerpiece still lived inside a traditional side column box in the Hero.

**Phase 3A** elevates the 3D experience into an **Awwwards Site-of-the-Day Spatial Exhibit** while preserving our strict **single persistent `<Canvas>`** performance budget and zero regressions across all 16 themes:
1. **Poster-Depth Full-Bleed Hero Stage** — Monumental edge-to-edge theme typography layered *behind* the floating 3D sculpture so the artifact physically cuts across the letters like an architectural exhibition poster.
2. **Full-Screen Museum Pedestal Mode (`F` / `Inspect 3D`)** — One click expands the persistent `<Canvas>` into a `100vw × 100dvh` interactive CAD/museum studio featuring **360° OrbitControls**, an **Exploded View Disassembly Slider (`0%–100%`)** across ALL 16 sculptures, **Render Mode Inspection (`Material | Wireframe | Clay | Normals`)**, a **Studio Light Azimuth Dial (`0°–360°`)**, and **3D Split-Shader Cutaway (`Compare 3D`)** slicing any two themes side-by-side in 3D space!
3. **Cross-Widget Synth-Reactive Coupling & Material Click Physics** — Playing Mini-App A (`Synth Console`) subtly animates the 3D sculpture in sync with the 16-step beat, and clicking the 3D sculpture directly triggers material-authentic tactile physics (+ theme sound when enabled).

---

## 2. Functional Requirements (Phase 3A)

### 2.1 Poster-Depth Full-Bleed Hero (`HeroStage.tsx`)
- Replace the boxed 2-column Hero stage with a **Full-Bleed Exhibition Poster Composition** (`min-h-[calc(100svh-4rem)]`):
  - **Depth Layer 0 (`z-0`):** Oversized edge-to-edge display wordmark of the active theme name (`clamp(3.75rem, 13vw, 12.5rem)`, `pointer-events: none`, aria-hidden visual backdrop paired with accessible `<h1>`) spanning behind the 3D sculpture.
  - **Depth Layer 1 (`z-10`):** Full-bleed interactive 3D `<Canvas>` centered over the poster wordmark so the sculpture overlaps and intersects the typography cleanly.
  - **Depth Layer 2 (`z-20`):** Crisp editorial foreground strip/overlay containing:
    - Top metadata (`01 / Stage` + `Exhibit N of 16` + sculpture title & live `Yaw` readout).
    - Bottom left: Concise tagline + primary CTA group: **`Inspect 3D [F]`** (prominent!), **`Enter the lab`**, and **`Copy its CSS`**.
    - Bottom right (desktop): Compact 4-row technical spec ledger (`Era`, `Surface`, `Motion`, `Sculpture`).
- **Legibility Guarantee:** Every interactive control and foreground text block MUST maintain `>= 4.5:1` WCAG AA contrast across all 16 themes (including `liquid-glass`, `neobrutalism`, `flat-editorial`, `paper-craft`, `blueprint`, `art-deco`, and `retro-terminal`), with zero overlapping text collisions at `375px`, `768px`, and `1440px`.

### 2.2 Full-Screen Museum Pedestal Mode (`F` / `Inspect 3D`)
- Triggered via **`Inspect 3D`** button in Hero, a compact 3D icon trigger in `TopBar`, or keyboard shortcut **`F`** (ignored inside text inputs or open modals).
- **Single Persistent `<Canvas>` Rule:** Expanding MUST expand the existing persistent WebGL canvas smoothly to `fixed inset-0 z-60` (`100vw × 100dvh`) without destroying/recreating the WebGL context.
- **Lock Background Scroll:** Pause Lenis & lock document scroll while full-screen mode is active; exiting via **`Close [Esc]`** or **`F`** restores the exact prior scroll position and Hero camera framing seamlessly.
- **Museum Studio Controls HUD** (compact, theme-styled floating control panel with a **`Hide HUD [H]`** toggle for pure 100% unobstructed viewing):
  1. **360° Interactive Orbit & Zoom (`OrbitControls`):** Smooth damped orbit, bounded zoom (`minDistance`/`maxDistance`), plus **`Reset View`** button.
  2. **Exploded View Disassembly Slider (`0% → 100%`):**
     - Mechanically separates the constituent parts of **ALL 16 procedural 3D sculptures** outward along authentic spatial/radial axes with smooth damping (0 React re-renders per frame!).
     - At `0%`: exact resting museum sculpture. At `100%`: dramatic CAD/exploded architectural diagram where every ring, block, plane, dial, cage, or voxel layer floats cleanly separated!
  3. **Render Inspection Mode Segmented Selector:**
     - `Material` — Native theme sculpture materials & lighting.
     - `Wireframe` — Architectural wireframe inspection view (solid monochrome ink edges, zero neon glow).
     - `Clay` — Uniform unglazed warm studio clay (`#EAE5DC`, high roughness) revealing pure 3D silhouette & lighting.
     - `Normals` — Surface normal diagnostic shader (`MeshNormalMaterial`).
  4. **Studio Key Light Azimuth Dial / Slider (`0°–360°`):**
     - Rotates directional key lighting around the vertical Y axis in real time, visibly shifting cast shadows, bevel highlights, and optical glass refractions.
  5. **3D Split-Shader Cutaway (`Compare 3D` Mode):**
     - Toggle **`Compare 3D`** inside Full-Screen Mode to pick any **Partner Theme B** from all 16 themes (`ThemeSelect`) and drag a **Cutaway Plane Slider (`0% → 100%`, default `50%`)**.
     - Renders **Active Theme A on the left half** and **Partner Theme B on the right half** simultaneously inside the **single persistent `<Canvas>`** using Three.js local clipping planes (`renderer.localClippingEnabled = true` + mirrored world-space `THREE.Plane` instances)!
     - Displays a crisp `1px` vertical architectural cut-line & `Theme A | Theme B` readout labels.
  6. **Quick Theme Stepping Inside Full-Screen:** Users can still press `[` / `]`, `1–8`, or `R` while inspecting full-screen 3D to morph sculptures live at `100vw × 100dvh`!

### 2.3 Cross-Widget Synth-Reactive Coupling & Tactile Click Physics
- **Synth Console → 3D Bridge:**
  - When Mini-App A (`AudioSynthWidget`) is playing, it writes real-time normalized beat energy (`0..1`) and step-hit intensity into a shared mutable `ref` (`synthPulseRef`).
  - `MetamorphicScene` reads `synthPulseRef` inside `useFrame` (0 React re-renders!) to drive a subtle, refined breathing/harmonic motion on the active sculpture (disabled under `prefers-reduced-motion` or when `speed === 0`).
  - Include a tiny non-intrusive visual indicator (`Syncing with 3D` / live pulse dot) in `AudioSynthWidget` when playing.
- **Direct Click Tactile Physics on the 3D Sculpture:**
  - Clicking directly on the 3D sculpture (distinguishing clean clicks `< 5px` pointer travel from `OrbitControls` drags!) triggers a theme-authentic physics impulse + fires the theme's tactile sound (when `settings.sound` is enabled):
    - *Claymorphism / Neumorphism / Material 3:* Elastic squash-and-stretch spring pulse.
    - *Neobrutalism / Pixel Retro / Bauhaus / Flat:* Crisp quantized angular step-snap (`+30°`–`+45°`).
    - *Skeuomorphism / Industrial Cyber / Blueprint / Art Deco / Swiss:* Crisp damped mechanical detent impulse.
    - *Paper Craft / Risograph:* Tactile flutter/registration kick.
    - *Liquid Glass / Retro Terminal:* Smooth harmonic spin surge / radar scan pulse.

---

## 3. Non-Goals (Reserved for Phase 3B — Do NOT Build Yet)
Keep Phase 3A laser-focused and rock-solid. Do **NOT** implement Phase 3B items yet:
- 1919–2026 Time-Machine Era Scrubber.
- Museum Loupe / Live Box-Model Inspector HUD (`G`).
- Downloadable Exhibition Specimen Poster (PNG Canvas export).
- Real-World Stress Test Mode (`Long Copy / Error Storm`).

---

## 4. Definition of Done
1. All work committed cleanly on local branch **`feat/phase-3a-spatial-3d`** (NEVER commit/merge/push to `main`).
2. `npx tsc --noEmit` (0 errors, strict, 0 `any`, 0 `@ts-ignore`) and `npm run build` (0 errors/warnings).
3. **0 CSS color gradients** (`src/` + `dist/`) and **0 neon glows**.
4. All 16 sculptures support **Exploded View (`0–100%`)**, all 4 **Render Modes**, **Light Azimuth**, **3D Split-Shader Cutaway**, and **Click Physics** with **0 console errors** and **0 WebGL context leaks**.
5. Responsive verification at Desktop (`1440×900`) and Mobile (`375×812`) with zero horizontal overflow and zero regressions to Phases 1–2.5.
6. Every check in [`PHASE3A_REVIEW_CHECKLIST.md`](./PHASE3A_REVIEW_CHECKLIST.md) passes.
