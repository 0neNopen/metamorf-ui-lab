# Phase 2.5 — Visual Identity Overhaul & Mobile Bugfix Specification

- **Target Branch:** `feat/phase-2-lab` (already exists in `D:\metamorf-ui-lab` with all Phase 2 functional features passing: 16 themes, X-Ray, Remix Lab, 3 Exporters, Procedural Sound, 0 build/TS/console errors).
- **GIT GOVERNANCE (STRICT):** Work and commit ONLY on `feat/phase-2-lab`. **NEVER commit to `main`, NEVER merge into `main`, and NEVER run `git push`.** The reviewing agent (Antigravity) will re-audit and handle all merges/pushes to `main`.
- **ZERO-TOLERANCE ANTI-AI-SLOP RULE REMAINS IN FORCE:**
  - **0 CSS color gradients** (`linear-gradient`, `radial-gradient`, `conic-gradient`, `bg-gradient-*`, `bg-clip-text`) anywhere in `src/` or `dist/`.
  - **0 neon outline glows** or blurred colored `box-shadow` / `text-shadow`.
  - **0 regressions** to the **9 themes already rated STRONG** (`swiss`, `industrial-cyber`, `pixel-retro`, `retro-terminal`, `skeuomorphism`, `bauhaus`, `blueprint`, `risograph`, `art-deco`), nor to any Phase 2 functional feature.

---

## 1. Why This Overhaul Exists (Audit Diagnosis)

Phase 2 passed every engineering check, but a live visual director audit revealed that **7 of the 16 themes feel overly polite/timid and fail to unmistakably define their namesake aesthetic at first glance**, plus **2 concrete mobile UI bugs** were found at `375×812`.

Your mission is to elevate those **7 specific themes** to **STRONG / Museum-Grade Visual Authenticity** using real optical/physical techniques inspired by proven open-source GitHub references — **without breaking WCAG AA (`>= 4.5:1`) contrast or using CSS color gradients / neon glows** — and fix the **2 mobile UI bugs**.

---

## 2. Mandatory Fixes — 2 Mobile UI Bugs (`375×812`)

1. **Bug 1 — `MobileThemeSheet` Pill Z-Index Occlusion:**
   - *Symptom:* Opening the 16-theme `MobileThemeSheet` leaves the floating bottom `"<Theme> | Switch"` pill rendered **above** the sheet's search input (`Search by name, era or category`), blocking clicks/typing.
   - *Fix:* Hide (or render `pointer-events-none opacity-0`) the floating bottom trigger pill whenever the Mobile Theme Sheet is open, and verify the sheet uses clean top-layer / higher `z-index` so zero elements occlude the search box or theme list.
2. **Bug 2 — Duplicate `<select>` Chevrons & Wrapping in `#xray` & `Remix Lab`:**
   - *Symptom:* On mobile (and narrow containers), `<select>` dropdowns in `ThemeXRaySection.tsx` and `RemixLab.tsx` (`ThemeSelect.tsx`) display BOTH the browser's native dropdown triangle (`▼`) AND the custom chevron icon (`⌄`) side-by-side, and long theme names wrap onto 2 lines.
   - *Fix:* Ensure `appearance: none; -webkit-appearance: none;` is reliably applied on `<select>`, provide sufficient `padding-inline-end` for the single custom chevron (`pointer-events-none`), and enforce single-line ellipsis truncation (`truncate` / `white-space: nowrap; overflow: hidden; text-overflow: ellipsis;`) with `>= 44px` touch height.

---

## 3. Visual Overhaul Blueprint — Elevating the 7 Underperforming Themes

### 3.1 `liquid-glass` — PRIORITY #1 (Currently WEAK → Must Become Jaw-Dropping STRONG)
**Open-Source GitHub References Studied:**
- `PallavAg/liquid-glass-web-react` — Dynamic SVG `feDisplacementMap` refraction + specular edge physics over live DOM.
- `Amir-Abushanab/liquid-glass-js` — SVG-first optical glass engine keeping underlying DOM crisp and interactive.
- `dpawlikowski/liquid-glass` & `nikdelvin/liquid-glass` — SVG `feTurbulence`/`feDisplacementMap` + crisp layered specular rim catchlights.

**Why it failed in Phase 2:**
- Over pale `#E4E7EC` grey with faint `0.055` opacity shapes, `rgba(255,255,255,0.58)` glass panes had *nothing high-contrast behind them to blur or refract*, making every card look like plain opaque white.
- Opaque black `#0F1419` primary buttons broke the glass illusion.

**Exact Upgrade Requirements (0 CSS Gradients, 0 Purple/Cyan AI Slop):**
1. **High-Contrast Architectural Backdrop (`OpticalGrid` in `AmbientBackdrop.tsx`):**
   - Replace the near-invisible `0.055` light grey shapes with a **bold, museum-grade solid architectural composition** behind the glass panes: rich solid cobalt/deep-slate/obsidian architectural columns, bold intersecting black-and-ivory optical bars, large solid geometric discs (`#0F172A`, `#1D4ED8`, `#0E7490`, `#1E293B` solid flat vector blocks at `0.18–0.85` opacity positioned deliberately behind Hero, `#lab`, `#xray`, and `#inspector`!) over a crisp cool stone studio ground (`#D5DCE6`).
   - *Result:* Every translucent glass card, TopBar, and Floating Dock now **visibly blurs, frosts, and refracts bold geometric edges passing behind it as you scroll!**
2. **Authentic Liquid Glass Surface Physics (`themes.css`):**
   - Increase glass optical clarity & specular framing:
     - Card surface: crisp frosted lens `rgb(255 255 255 / 0.48)` with `backdrop-filter: blur(20px) saturate(165%)` (and clean fallback when reduced transparency/unsupported).
     - Double specular bevel rim: sharp bright top/left catchlight `inset 0 1.5px 0 rgba(255,255,255,0.95), inset 1px 0 0 rgba(255,255,255,0.65), inset 0 -1.5px 0 rgba(15,23,42,0.16)` paired with crisp outer glass edge `0 0 0 1px rgba(255,255,255,0.55), 0 18px 40px rgba(15,23,42,0.14)`.
   - **Translucent Optical Buttons & Controls:** Replace flat opaque black buttons with **smoked translucent glass pills** (`rgb(15 23 42 / 0.78)` with `backdrop-filter: blur(12px)` and crisp white specular top rim `inset 0 1px 0 rgba(255,255,255,0.35)`) for primary CTAs, and crystal frosted glass pills (`rgb(255 255 255 / 0.55)` with `1px solid rgba(255,255,255,0.85)`) for secondary buttons & tabs!
   - **Subtle SVG Optical Lens Rim / Displacement Effect:** Include a lightweight inline SVG `<filter id="liquid-glass-lens">` (using `feTurbulence` + `feDisplacementMap` with subtle scale `6–10` on Chromium/supported browsers, strictly non-destructive to text legibility — apply to decorative glass rim/backdrop refraction layer, NEVER blurring body text!).
   - Verify WCAG AA (`>= 4.5:1`) contrast for all primary and secondary text even directly over the bold architectural backdrop shapes!

---

### 3.2 `neobrutalism` — PRIORITY #2 (Currently MEDIUM → Must Become Iconic Gumroad/neobrutalism.dev STRONG)
**Open-Source GitHub Reference:** `ekmas/neobrutalism-components` (`neobrutalism.dev`).

**Why it felt tamed:** Only the card headers had yellow fill; card bodies stayed polite white with `2.5px` borders, feeling closer to a bordered editorial layout than unapologetic Neobrutalism.

**Exact Upgrade Requirements (0 CSS Gradients):**
1. **Unmistakable Chunky Ink Geometry:**
   - Upgrade borders to **bold `3px solid #000000`** across cards, buttons, inputs, segmented tabs, slider tracks, switch frames, and the Floating Dock.
   - Upgrade hard offset shadows to **`6px 6px 0px #000000`** on cards (`3px 3px 0px #000000` on hover-press), **`10px 10px 0px #000000`** on the 3D Hero Stage.
2. **Pop-Color Solid Surface Variety (Zero Gradients!):**
   - Canvas: warm electric cream `#FFF7E0` paired with a crisp **bold black polka/architectural dot-grid** (`AmbientBackdrop.tsx` pattern, `2.5px` dots at `opacity: 0.14`) so the canvas feels printed & graphic!
   - Give the 4 Live Lab cards unmistakable Neobrutalist solid color-blocking using CSS `:nth-child` scoped cleanly inside `[data-surface='neobrutalism']` (or `[data-theme='neobrutalism']:not([data-palette])` palette-safe accents):
     - Card A (`Synth console`): Vibrant Warm Yellow `#FFDE59` surface with crisp `#FFFFFF` recessed well.
     - Card B (`Access panel`): Stark `#FFFFFF` surface with `#FF6B6B` / `#F2C94C` header band.
     - Card C (`Anatomy deck`): Mint Pop `#A7F3D0` surface with stark `#FFFFFF` front card.
     - Card D (`Visitor telemetry`): Sky Pop `#BAE6FD` surface with `#000000` / `#D9381E` outlined bars.
   - Ensure `#000000` ink on `#FFDE59`, `#A7F3D0`, `#BAE6FD`, and `#FFFFFF` achieves **> 11:1 AAA contrast**!
   - Keep Remix compatibility intact (only apply multi-card pop fills when `neobrutalism` palette is active so Remix combinations remain crisp and contrast-safe!).

---

### 3.3 `claymorphism` (Currently MEDIUM → Inflated Tactile 3D Clay STRONG)
**Why it felt mild:** Outer cards looked almost flat against the cream backdrop because inner highlight/shadow depth was too faint.

**Exact Upgrade Requirements (0 CSS Gradients):**
- Canvas: soft matte lavender-warm putty `#E6E2EC` or warm studio clay `#E9E2D8` so bright matte clay cards pop cleanly.
- Inflate cards to **`border-radius: 34px`** with unmistakable puffy sculptural double inner-rim volume:
  `inset 0 8px 14px rgba(255, 255, 255, 0.92), inset 0 -10px 18px rgba(42, 33, 28, 0.16), 0 22px 38px rgba(42, 33, 28, 0.15)`
- Inflate buttons, toggles, and segmented controls with chunky matte-pill cushion depth (`inset 0 4px 6px rgba(255,255,255,0.45), inset 0 -6px 10px rgba(0,0,0,0.22), 0 10px 20px rgba(42,33,28,0.18)`), pressing down deeply on active tap!
- Keep primary text & sage-green/terracotta contrast strictly WCAG AA (`>= 4.5:1`).

---

### 3.4 `neumorphism` (Currently MEDIUM → Unmistakable Carved Limestone Relief STRONG)
**Open-Source Reference:** `jasontsemf/Neumorphism` / Soft-Stone Extruded UI.

**Why it felt washed out:** Light/dark relief shadows (`0.13` alpha) were too timid on `#E5E3DD`, making cards barely separate from the ground.

**Exact Upgrade Requirements (0 CSS Gradients):**
- Slightly richer cool-warm carved stone base `#DFE1E6` (or `#E0DDD6`) so pure `#FFFFFF` top-left highlights actually shine sharply against the surface!
- Bold, unmistakable dual extruded relief shadows:
  - Raised cards: `-9px -9px 18px rgba(255, 255, 255, 0.95), 9px 9px 20px rgba(28, 27, 25, 0.20)`
  - Carved/recessed wells, inputs & tracks: `inset -5px -5px 11px rgba(255, 255, 255, 0.92), inset 6px 6px 13px rgba(28, 27, 25, 0.20)`
  - Tactile raised buttons that invert cleanly to deep carved inset on press.

---

### 3.5 `flat-editorial` (Currently MEDIUM → Distinct Color-Blocked Flat Modernism STRONG)
**Why it felt too close to `swiss`:** White cards with thin borders looked like "Swiss in blue."

**Exact Upgrade Requirements (0 CSS Gradients, 0 Shadows, 0 Blur):**
- True 2012–2016 Metro / Digital Flat identity: **ZERO outer card borders (`border: 0`) and ZERO shadows** — depth comes strictly from **decisive full-bleed solid color-blocking**!
- Canvas: cool crisp `#E8E8E4` so solid cards sit like graphic architectural tiles:
  - Card A: Stark `#FFFFFF` tile with thick solid cobalt `#1B4FD8` header block (white text).
  - Card B: Solid deep charcoal `#18181B` dark-flat tile with crisp `#FFFFFF` ink & bright solid `#22C55E` / `#3B82F6` flat switches (verify AA/AAA contrast!).
  - Card C: Crisp `#FFFFFF` tile with solid emerald `#0E7A5F` top stripe & square color blocks.
  - Card D: Solid pale ice-slate `#DCE6F7` tile with `#1B4FD8` bold flat columns.
- Zero hover elevation shadows — hover uses decisive crisp flat background/accent color swaps.

---

### 3.6 `paper-craft` (Currently MEDIUM → Tactile Cut-Paper & Archival Zine STRONG)
**Why it felt flat:** Read like clean print cards rather than physical layered paper craft.

**Exact Upgrade Requirements (0 CSS Gradients):**
- Stronger **multi-sheet stacked paper offset shadows**: `4px 4px 0px #EAE2D0, 5px 5px 0px #BEB29F, 9px 9px 0px #E1D7C2, 10px 10px 0px #BEB29F`.
- Subtle organic physical sheet micro-rotation on Live Lab cards (`-0.45deg`, `+0.35deg`, `+0.4deg`, `-0.3deg`, straightening smoothly to `0deg` on hover; disabled under `prefers-reduced-motion`).
- Add crisp pure-CSS **translucent masking/drafting tape strips** (`::before` pseudo-elements at top-center/corners of cards in solid semi-transparent parchment `rgba(225, 214, 186, 0.72)` with crisp `1px` hairline edge) — zero images, zero gradients, 100% tactile zine craft!

---

### 3.7 `material-three` (Currently MEDIUM → Expressive Material You M3 STRONG)
**Why it felt generic:** Tonal stepping between containers was too faint.

**Exact Upgrade Requirements (0 CSS Gradients):**
- Clear, authentic **Material 3 Tonal Container Hierarchy**:
  - Canvas (`surface`): `#F7F4EC`
  - Cards (`surface-container`): `#EAE4D7` (noticeably distinct warm tonal step, zero heavy outline!)
  - Recessed wells / inputs (`surface-container-highest`): `#DDD5C4`
  - Active chips, segmented selections & tonal badges (`primary-container`): `#C5E5D5` with `#0B3827` text (> 10:1 AAA!)
  - Expressive `28px` card radii, `999px` pill buttons, unmistakable M3 state-layer hover fills (`color-mix`) and chunky rounded pill FAB-style Play button.

---

## 4. Verification Requirements Before Handoff

After implementing the 7 visual upgrades + 2 mobile fixes on `feat/phase-2-lab`:
1. Update `src/themes/registry.ts`, `src/styles/themes.css`, `PHASE2_DESIGN.md` / `DESIGN.md` (only if exact hex values in specs were updated to match the elevated tokens — keep `findTokenDrift()` passing with **0 drift** on all 16 themes!).
2. Run `npx tsc --noEmit` (**0 errors**, strict, 0 `any`) and `npm run build` (**0 errors/warnings**).
3. Run static scans confirming **0 CSS gradients** (`linear-gradient`, `radial-gradient`, `conic-gradient`, `bg-gradient`, `bg-clip-text`) across `src/` and `dist/`, and **0 neon glows**.
4. Verify Remix Lab across palette/surface pairs still maintains **>= 4.5:1 WCAG AA contrast** with zero broken token bleed in `#xray`.
5. Visually inspect ALL 7 upgraded themes (`liquid-glass`, `neobrutalism`, `claymorphism`, `neumorphism`, `flat-editorial`, `paper-craft`, `material-three`) + spot-check the 9 STRONG themes on Desktop (`1440×900`) AND verify the 2 Mobile fixes at `375×812` with **0 console errors**.
6. Commit cleanly on **`feat/phase-2-lab`** ONLY (**DO NOT commit/merge/push to `main` or `origin`**).
