# Product Requirements Document (PRD) — Phase 2: Metamorf UI Lab Expansion

- **Product Name:** Metamorf UI Lab — Phase 2 (16 Themes, X-Ray Comparator, Remix Lab & Procedural Sound)
- **Base Branch:** `main` (Phase 1 verified & released)
- **Execution Branch (MANDATORY):** `feat/phase-2-lab` — **NEVER commit, merge, or push to `main`!**
- **Design Standard:** Same Zero-Tolerance Anti-AI-Slop standard as Phase 1 (**0 CSS color gradients, 0 neon outline glows, 0 AI-slop clichés** — see [`DESIGN.md`](./DESIGN.md) and [`PHASE2_DESIGN.md`](./PHASE2_DESIGN.md)).

---

## 1. Phase 2 Vision & Objectives

Phase 1 proved that one functional 3D application can transform completely across 8 contrasting aesthetics without AI slop. **Phase 2** elevates Metamorf UI Lab from a showcase into an **indispensable interactive design laboratory** by adding:
1. **8 New Curated Anti-Slop Themes (Total: 16 Themes)** — completing the remaining classic UI paradigms (*Skeuomorphism, Neumorphism, Flat Modernism, Material 3 Solid*) plus 4 iconic graphic/architectural movements (*Bauhaus, Cyanotype Blueprint, Risograph Print, Art Deco*).
2. **Split-Screen "Theme X-Ray Comparator"** — live side-by-side slider comparing any 2 of the 16 themes on identical interactive UI anatomy.
3. **Theme Remix Lab ("Studio Mixer") + Multi-Format Exporter** — mix Palette, Surface/Geometry, Typography, and Motion across any themes, encode into a shareable URL, and export **CSS `:root`**, **Tailwind v4 `@theme`**, or **Design Tokens JSON**.
4. **Adaptive Procedural Micro-Sound Engine** — subtle, zero-KB Web Audio API tactile sound feedback per theme family (muted by default; zero audio assets).

---

## 2. Functional Requirements (Phase 2)

### 2.1 Theme Expansion: 8 → 16 Themes
Add exactly **8 new themes** (preserving all 8 Phase-1 themes intact without regressions):
9. `skeuomorphism` — **Tactile Instrument Skeuomorphism**
10. `neumorphism` — **Monolithic Soft-Stone Neumorphism**
11. `flat-editorial` — **Pure Flat Modernism**
12. `material-three` — **Material 3 Tonal Solid**
13. `bauhaus` — **Weimar Bauhaus 1919**
14. `blueprint` — **Cyanotype Architectural Blueprint**
15. `risograph` — **Two-Ink Risograph Print**
16. `art-deco` — **1929 Brass & Obsidian Art Deco**

Every new theme MUST include:
- Complete `ThemeDefinition` entry in `src/themes/registry.ts` (including 4 authentic `anatomyCards` and `category` grouping).
- Complete `[data-theme="<id>"]` token block in `src/styles/themes.css` passing `findTokenDrift()`.
- Dedicated procedural 3D sculpture in `src/components/scene/artifacts/` + crisp `FallbackArtifactSvg` path.
- Pure inline SVG `<pattern>` backdrop (if patterned) — **0 CSS gradients**.
- Verified WCAG AA contrast (`>= 4.5:1`) for all primary & secondary text pairings.

### 2.2 Upgraded Navigation for 16 Themes
- **Desktop Floating Theme Dock (`FloatingThemeDock`):** Upgrade cleanly so 16 themes remain effortless and uncluttered on `1024px–1440px+` viewports:
  - Keep a crisp single-row dock with **Category Filter pills** (`All`, `Editorial`, `Tactile`, `Technical`, `Graphic`) OR smooth horizontal prev/next scroll controls + active-theme indicator + direct trigger for the Command Palette (`Ctrl+K`) so all 16 themes are accessible without wrapping into an ugly 2-row wall.
- **Command Palette (`Ctrl+K`) & Mobile Theme Sheet:** Display all 16 themes cleanly grouped by category (`Editorial`, `Tactile`, `Technical`, `Graphic`) with search across name, era, category, and surface traits.
- **Keyboard Shortcuts:**
  - `1`–`8`: Phase 1 themes (unchanged).
  - `[` and `]`: Step to previous / next theme across all 16 themes seamlessly!
  - `R`: Randomize across all 16 themes.
  - `Ctrl+K` / `Cmd+K`: Toggle Command Palette.
  - `M`: Toggle Procedural Sound (Mute/Unmute).

### 2.3 New Zone — Split-Screen "Theme X-Ray Comparator" (`#xray`)
Placed cleanly between **Live Lab (`#lab`)** and **Token Inspector (`#inspector`)** (renumber section indices cleanly: `01 / Stage`, `02 / Live Lab`, `03 / Theme X-Ray`, `04 / Tokens & Remix`):
- **Left & Right Theme Selectors:** Two accessible dropdowns/selectors allowing the user to pick any of the 16 themes for the **Left Layer** (defaults to active theme, or tracks active theme with an optional "Sync Left" toggle) and **Right Layer** (defaults to a contrasting partner, e.g. `industrial-cyber` when left is `swiss`). Include a quick **"Swap A ↔ B"** button.
- **Interactive Split Divider:**
  - Draggable vertical split bar (`0%` to `100%`, default `50%`) supporting mouse drag, touch drag, click-to-jump, and full keyboard control (`role="slider"`, `aria-valuemin={5}`, `aria-valuemax={95}`, `ArrowLeft`/`ArrowRight` in `5%` increments, `Home`/`End`).
  - Smoothly clips two stacked, pixel-aligned live UI specimen canvases via CSS `clip-path: inset(0 ... 0 0)`.
- **Synchronized Specimen Content:** Both layers render the exact same real interactive specimen (a compact multi-element card containing display heading, metadata badge, status alert, interactive button, toggle switch, mini metric bar, and color chip) styled strictly via nested `data-theme={leftThemeId}` and `data-theme={rightThemeId}` scopes!
  - Bonus craft: toggling the specimen's interactive state (e.g. clicking its toggle or button) keeps both sides synchronized so the comparison is 100% apples-to-apples!

### 2.4 Zone 4 Upgrade — Theme Remix Lab & Multi-Format Exporter (`#inspector`)
Upgrade `TokenInspector` with two clear tabs (`Inspect & Export` and `Remix Lab`) while preserving every Phase 1 feature:
- **Multi-Format Export (`Inspect & Export` tab):**
  - Format segmented selector: **`CSS :root`**, **`Tailwind v4 @theme`**, **`Tokens JSON`**.
  - Live formatted output reflecting either the active preset OR the active **Remix** overrides!
  - 1-click Copy button with accessible confirmation.
- **Theme Remix Lab (`Remix Lab` tab):**
  - Lets users compose a live custom hybrid across **4 independent axes** (each selectable from any of the 16 themes):
    1. **Palette** (`bgCanvas`, `bgSurface`, `bgSurfaceAlt`, `textPrimary`, `textSecondary`, `accentPrimary`, `accentSecondary`, `accentContrast`, `borderColor`, `swatches`)
    2. **Surface & Geometry** (`radiusCard`, `radiusButton`, `borderWidth`, `shadowCard`, `shadowHover`, `backdropBlur`, control/frame surface tokens)
    3. **Typography** (`fontDisplay`, `fontBody`, `fontMono`, title scale/tracking)
    4. **Motion Physics** (`motionPersonality`, transition curves, hover/tap motion variants)
  - Live **WCAG AA Guard / Status Readout**: Immediately displays primary & secondary contrast ratios for the active remix.
  - **1-Click "Reset Remix"** button (returns cleanly to the pure base preset) and **"Copy Share Link"** button.
  - **Shareable URL Persistence:** Encodes active remix cleanly into URL query params (e.g., `?theme=swiss&palette=blueprint&surface=neobrutalism&type=paper-craft&motion=bouncy`) and restores accurately on reload!
  - **Active Remix Indicator:** When a remix is active, `TopBar` shows a clean subtle badge (e.g., `REMIXED`) with a quick reset option so the user always knows they are viewing a hybrid.

### 2.5 Adaptive Procedural Micro-Sound Engine (Web Audio API)
- **Zero Audio File Dependencies:** Pure procedural synthesis in `src/lib/sound.ts` using native `AudioContext`, oscillators, gain envelopes, and biquad filters.
- **Muted by Default:** `sound: false` by default in `StudioSettingsContext`. Never instantiate `AudioContext` until the user explicitly enables sound (via `TopBar` sound toggle, `Preferences` tab, or `M` shortcut).
- **Theme-Specific Sonic Families:** Each theme maps to a tailored subtle tactile sound profile (`editorial-click`, `brutal-thud`, `glass-ping`, `clay-pop`, `hardware-relay`, `pixel-blip`, `paper-rustle`, `crt-chirp`) triggered subtly on:
  - Theme switch (short refined 60–90ms signature chime/click).
  - Primary button click / toggle switch / card deal (ultra-crisp 15–35ms micro-click).
- Respects `prefers-reduced-motion` / user mute cleanly, handles suspended `AudioContext` gracefully, and never throws errors in headless browsers without audio devices.

### 2.6 Studio Footer Update
- Update `StudioFooter` to reflect **16 Live Themes** (removing Phase 2 items that are now shipped!) and list concise keyboard shortcuts (`1–8`, `[ / ]`, `R`, `M`, `Ctrl+K`, `Esc`).

---

## 3. Non-Goals (Deferred Beyond Phase 2)
- Backend database / user accounts / cloud-saved remixes.
- Rust WASM compiler (keep Phase 2 pure TypeScript for zero dual-toolchain friction and lightning-fast build).
- External audio `.mp3` / `.wav` or `.glb` binary asset downloads.

---

## 4. Definition of Done
1. All work committed cleanly on local branch **`feat/phase-2-lab`** (NEVER commit/push to `main`).
2. `npx tsc --noEmit` and `npm run build` pass with **0 errors and 0 warnings**.
3. **0 CSS color gradients** (`src/` + `dist/`) and **0 neon glows** across all 16 themes.
4. All 16 themes, X-Ray Comparator, Remix Lab + URL persistence + 3 export formats, and Procedural Sound toggle verified live on Desktop (`1440×900`) and Mobile (`375×812`) with **0 console errors**.
5. Every item in [`PHASE2_REVIEW_CHECKLIST.md`](./PHASE2_REVIEW_CHECKLIST.md) passes.
