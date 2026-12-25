# Design System & Anti-AI-Slop Manifesto — Metamorf UI Lab

> **CRITICAL DIRECTIVE:** This project is subject to a **strict human + senior design audit** after implementation. Any trace of generic "AI-generated UI slop" is an **automatic rejection**. Read every rule in Section 1 before writing a single line of CSS or JSX.

---

## 1. Strict Anti-AI-Slop Rules (ZERO TOLERANCE)

### ABSOLUTELY BANNED (Instant Fail)
1. **NO CSS Color Gradients (`linear-gradient`, `radial-gradient`, `conic-gradient`)** on backgrounds, hero sections, cards, buttons, borders, or text (`bg-clip-text text-transparent` is **strictly forbidden**).
   - *Why:* Color gradients (especially purple/blue/pink/cyan blends) are the #1 fingerprint of lazy AI-generated templates.
   - *Instead:* Achieve richness through **solid curated architectural palettes, crisp border geometry, real lighting on the 3D WebGL artifact, optical backdrop-blur refraction (in Liquid Glass), subtle monochrome grain/grid textures, and bold typographic hierarchy**.
2. **NO Neon Outlines or Glowing Borders:**
   - **Forbidden:** Colored outer glow `box-shadow` (e.g., `0 0 20px rgba(0, 245, 212, 0.5)`), pulsing neon borders, animated rainbow/conic border wrappers, or glowing text shadows (`text-shadow: 0 0 12px ...`).
   - *Instead:* Even in dark themes (`industrial-cyber`, `retro-terminal`), use **razor-sharp solid 1px borders**, architectural hairlines, chamfered geometry, and high-contrast solid fills.
3. **NO Generic "AI SaaS" Dark-Indigo / Purple-Cyan Aesthetic:**
   - **Forbidden:** `#0F172A` slate + `#8B5CF6` violet + `#06B6D4` cyan palettes, floating blurred rainbow aura blobs behind hero text, or generic glassmorphic purple cards.
4. **NO AI-Slop Iconography, Copy, or Layouts:**
   - **Forbidden:** Sparkle (`✨`) / magic-wand icons, generic buzzword copy (*"Elevate your experience"*, *"Next-gen AI-powered"*, *"Seamlessly transform"*), fake testimonials, or symmetric 3-column centered icon-blob feature grids.
   - **Required:** Authentic design-museum copy, asymmetric editorial layouts, deliberate whitespace, and functional interactive controls.
5. **NO Uniform "Same Card, Different Paint" Themes:**
   - Every theme must change **geometry (`border-radius`, `border-width`, corner style), surface physics (shadow/blur/texture), typography voice, layout rhythm, hover physics, and 3D artifact material**.

---

## 2. Typography System (5 Curated Google Fonts)

Preload cleanly in `index.html` with `display=swap` (keep weights lean for fast loading):

| Role | Font Family | Weights | Used By |
| :--- | :--- | :--- | :--- |
| **Neo-Grotesque Display** | `Space Grotesk` | `500, 700` | Swiss, Neobrutalism, Industrial Cyber |
| **Clean Humanist UI** | `Plus Jakarta Sans` | `400, 500, 600, 700` | Liquid Glass, Swiss body, Neobrutalism body |
| **Sculptural Rounded** | `Fredoka` | `500, 600` | Claymorphism |
| **Archival Editorial Serif** | `Instrument Serif` or `Newsreader` | `400, 600` | Paper Craft / Archival Print |
| **Technical Monospace** | `JetBrains Mono` | `400, 500, 700` | Retro Terminal, Industrial Cyber data, Token Inspector |
| **Archival Bitmap Display** | `Silkscreen` | `400, 700` | Pixel Retro headings & badges |

### Typographic Craft Rules
- Hero display headlines use tight tracking (`-0.03em` to `-0.04em` on sans; `0em` on pixel/mono) and dramatic scale (`clamp(2.5rem, 6vw, 5.5rem)`).
- Always use `tabular-nums` (`font-variant-numeric: tabular-nums`) on KPI counters, timers, audio scrubbers, and telemetry readouts so numbers never jitter during animation.
- Maximum readable line length for prose: `55ch–68ch`.

---

## 3. Complete Specification of the 8 Phase-1 Themes

All colors below are **100% solid curated values** verified for WCAG AA (`>= 4.5:1`) primary text contrast.

---

### Theme 1: `swiss` — Swiss International *(Default Theme)*
- **Era & Spirit:** 1957 Zurich / Josef Müller-Brockmann mathematical grid precision.
- **Palette:**
  - `--bg-canvas`: `#F5F4F0`
  - `--bg-surface`: `#FFFFFF`
  - `--bg-surface-alt`: `#EAE8E1`
  - `--text-primary`: `#111111`
  - `--text-secondary`: `#52524E`
  - `--accent-primary`: `#D61F1F` *(Swiss signal red)*
  - `--accent-contrast`: `#FFFFFF`
  - `--border-color`: `#111111`
- **Geometry & Depth:** `--radius-card: 0px`, `--radius-button: 0px`, `--border-width: 1px`, `--shadow-card: none`. Visible crisp 1px architectural divider lines separate layout zones.
- **Typography:** Display `Space Grotesk` (700, tight tracking), Body `Plus Jakarta Sans`, Meta `JetBrains Mono` uppercase index tags (`01 / HERO`, `02 / SANDBOX`).
- **Motion Personality (`editorial`):** Disciplined cubic-bezier `[0.22, 1, 0.36, 1]`, crisp underline wipes, subtle `2px` horizontal index shifts on hover.
- **3D Artifact:** Precision matte-ceramic architectural sculpture (interlocking cube, vertical cylinder, and floating circular disc in `#FFFFFF`, `#111111`, and `#D61F1F`) under stark directional gallery lighting.

---

### Theme 2: `neobrutalism` — Archival Neobrutalism
- **Era & Spirit:** Raw print-poster boldness, unapologetic high-contrast blocks & solid ink shadows.
- **Palette:**
  - `--bg-canvas`: `#F4EFE4`
  - `--bg-surface`: `#FFFFFF`
  - `--bg-surface-alt`: `#F2C94C` *(Archival ochre)*
  - `--text-primary`: `#121212`
  - `--text-secondary`: `#3D3B37`
  - `--accent-primary`: `#D9381E` *(Archival vermilion)*
  - `--accent-secondary`: `#1D4ED8` *(Print cobalt)*
  - `--accent-contrast`: `#FFFFFF`
  - `--border-color`: `#121212`
- **Geometry & Depth:** `--radius-card: 2px`, `--radius-button: 2px`, `--border-width: 2.5px`, `--shadow-card: 5px 5px 0px #121212`, `--shadow-hover: 2px 2px 0px #121212`.
- **Typography:** Heavy `Space Grotesk` (700) + `JetBrains Mono` labels.
- **Motion Personality (`snappy`):** Near-instant `90ms` linear/step response; buttons physically translate `(+3px, +3px)` into their solid ink shadow on press.
- **3D Artifact:** Faceted low-poly icosahedron/octahedron cluster using flat stepped toon shading (`#F2C94C`, `#D9381E`, `#FFFFFF`) paired with a crisp solid `#121212` inverted-hull outline.

---

### Theme 3: `liquid-glass` — Optical Liquid Glass *(Zero-Gradient Edition)*
- **Era & Spirit:** Pure optical physics—crystal glass panes floating over a clean monochrome architectural stone studio. **Zero rainbow blobs, zero purple/cyan gradients.**
- **Palette:**
  - `--bg-canvas`: `#E4E7EC` *(Solid architectural stone)*
  - `--bg-surface`: `rgba(255, 255, 255, 0.58)` *(with `backdrop-filter: blur(22px) saturate(135%)`)*
  - `--bg-surface-alt`: `rgba(255, 255, 255, 0.78)`
  - `--text-primary`: `#0F1419`
  - `--text-secondary`: `#475467`
  - `--accent-primary`: `#0F1419` *(Obsidian optical ink)*
  - `--accent-secondary`: `#1D4ED8` *(Clean solid sapphire accent)*
  - `--accent-contrast`: `#FFFFFF`
  - `--border-color`: `rgba(255, 255, 255, 0.85)` *(paired with subtle outer hairline `rgba(15, 20, 25, 0.10)`)*
- **Geometry & Depth:** `--radius-card: 22px`, `--radius-button: 999px`, `--border-width: 1px`, `--shadow-card: 0 12px 32px rgba(15, 20, 25, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9)`.
- **Typography:** Clean `Plus Jakarta Sans` (500–700) with airy spacing.
- **Motion Personality (`fluid`):** Silky damped spring (`stiffness: 180, damping: 24, mass: 0.9`), gentle elevation lift and clean optical opacity response.
- **3D Artifact:** Sculptural continuous torus-knot rendered with Three.js `MeshPhysicalMaterial` (`transmission: 0.94`, `ior: 1.48`, `thickness: 1.5`, `roughness: 0.05`, clean monochrome studio environment reflections — authentic glass bending light without colorful neon tint).

---

### Theme 4: `claymorphism` — Tactile Ceramic Clay
- **Era & Spirit:** Soft-touch sculptural matte ceramic & warm studio polymer objects.
- **Palette:**
  - `--bg-canvas`: `#ECE7DF` *(Warm oat putty)*
  - `--bg-surface`: `#F7F4EE`
  - `--bg-surface-alt`: `#E2DBD0`
  - `--text-primary`: `#231F1D`
  - `--text-secondary`: `#5F5750`
  - `--accent-primary`: `#C85A32` *(Terracotta clay)*
  - `--accent-secondary`: `#3E6E47` *(Sage ceramic)*
  - `--accent-contrast`: `#FFFFFF`
  - `--border-color`: `transparent`
- **Geometry & Depth:** `--radius-card: 28px`, `--radius-button: 999px`, `--border-width: 0px`, `--shadow-card: inset 0 3px 6px rgba(255, 255, 255, 0.9), inset 0 -6px 12px rgba(35, 31, 29, 0.07), 0 14px 28px rgba(35, 31, 29, 0.09)`.
- **Typography:** Rounded `Fredoka` (500–600) headings + `Plus Jakarta Sans` body.
- **Motion Personality (`bouncy`):** Tactile bouncy spring (`stiffness: 340, damping: 15`), playful gentle scale press (`0.97`) and buoyant release.
- **3D Artifact:** Cluster of smooth, matte high-roughness (`0.88`) sculptural spheres, rounded capsules, and a soft torus in terracotta (`#C85A32`), sage (`#3E6E47`), and warm cream (`#F7F4EE`).

---

### Theme 5: `industrial-cyber` — Industrial Hardware HUD *(Anti-Slop Cyberpunk)*
- **Era & Spirit:** Teenage Engineering OP-1, Dieter Rams Braun hardware, and Akira technical blueprints. Dark matte precision hardware — **STRICTLY ZERO neon purple/cyan glows, ZERO blurry glowing outlines.**
- **Palette:**
  - `--bg-canvas`: `#121311` *(Matte anodized charcoal)*
  - `--bg-surface`: `#1B1D1A`
  - `--bg-surface-alt`: `#252824`
  - `--text-primary`: `#ECEAE2`
  - `--text-secondary`: `#9A9890`
  - `--accent-primary`: `#FF4D00` *(Safety hardware orange)*
  - `--accent-secondary`: `#D6D3C9` *(Brushed aluminum)*
  - `--accent-contrast`: `#121311`
  - `--border-color`: `#343831` *(Crisp solid technical hairline)*
- **Geometry & Depth:** `--radius-card: 2px` (with subtle architectural corner ticks or chamfered corners), `--radius-button: 2px`, `--border-width: 1px`, `--shadow-card: none`. Background features subtle solid `1px` architectural crosshairs/dot-grid (`opacity: 0.12`).
- **Typography:** `Space Grotesk` (700 uppercase) + `JetBrains Mono` telemetry labels.
- **Motion Personality (`technical`):** Fast crisp mechanical ease (`140ms [0.2, 0, 0, 1]`), solid border highlight swap to `#FF4D00` (zero blur!), and character-decode scramble effect on hero/section labels.
- **3D Artifact:** Precision machined dark metallic geometric core (`metalness: 0.7, roughness: 0.35`) nested inside a sharp matte wireframe calibration cage (`#FF4D00` + `#9A9890`) with directional rim lighting (zero emissive bloom slop).

---

### Theme 6: `pixel-retro` — Archival 16-Bit Cartridge
- **Era & Spirit:** Authentic 1990s hardware cartridge & console UI craft.
- **Palette:**
  - `--bg-canvas`: `#181A24`
  - `--bg-surface`: `#232636`
  - `--bg-surface-alt`: `#2E3247`
  - `--text-primary`: `#F2EFE4`
  - `--text-secondary`: `#B5B2A8`
  - `--accent-primary`: `#E3A82B` *(Cartridge gold)*
  - `--accent-secondary`: `#3E9C5C` *(Console emerald)*
  - `--accent-contrast`: `#181A24`
  - `--border-color`: `#F2EFE4`
- **Geometry & Depth:** `--radius-card: 0px`, `--radius-button: 0px`, `--border-width: 3px`, solid stepped pixel drop shadow (`4px 4px 0px #0B0C12`) and crisp notched pixel corners.
- **Typography:** `Silkscreen` (400/700) display headings + `JetBrains Mono` crisp body.
- **Motion Personality (`stepped`):** Quantized CSS `steps(4)` transitions and snappy 4px vertical hop on hover.
- **3D Artifact:** Low-poly voxel monument assembled from flat-shaded solid unit cubes (`flatShading: true`) in cartridge gold, emerald, and cream rotating in quantized angular steps.

---

### Theme 7: `paper-craft` — Archival Print & Tactile Zine
- **Era & Spirit:** Physical printmaking, literary press, letterpress ink, and layered archival rag paper.
- **Palette:**
  - `--bg-canvas`: `#F2ECE0` *(Archival newsprint + ultra-subtle monochrome SVG noise texture at 3% opacity)*
  - `--bg-surface`: `#FAF6EE`
  - `--bg-surface-alt`: `#E7DEC9`
  - `--text-primary`: `#1D1916`
  - `--text-secondary`: `#5D544B`
  - `--accent-primary`: `#8C2323` *(Letterpress crimson ink)*
  - `--accent-secondary`: `#2B4C59` *(Archival indigo ink)*
  - `--accent-contrast`: `#FAF6EE`
  - `--border-color`: `#C7BDAE`
- **Geometry & Depth:** `--radius-card: 3px`, `--radius-button: 2px`, `--border-width: 1px`, stacked-sheet solid shadow (`3px 3px 0px #E2D9C8, 4px 4px 0px #C7BDAE`).
- **Typography:** `Instrument Serif` (or `Newsreader`) expressive editorial display + `Plus Jakarta Sans` body + `JetBrains Mono` archival catalog stamps.
- **Motion Personality (`tactile`):** Gentle paper-lift elevation (`translateY(-2px) rotate(-0.3deg)`) with warm natural deceleration (`[0.16, 1, 0.3, 1]`).
- **3D Artifact:** Layered origami-inspired folded matte paper planes (`DoubleSide`, warm cream `#FAF6EE`, crimson `#8C2323`, slate `#2B4C59`) with crisp fold edges and soft warm studio lighting.

---

### Theme 8: `retro-terminal` — Hardware Amber CRT
- **Era & Spirit:** Authentic 1982 amber monochrome phosphor terminal (IBM / DEC VT220) — **high-contrast solid amber, zero blurry neon glow.**
- **Palette:**
  - `--bg-canvas`: `#0B0A08`
  - `--bg-surface`: `#12100C`
  - `--bg-surface-alt`: `#1C1810`
  - `--text-primary`: `#E8A838` *(WCAG AAA contrast ~9.4:1 on `#0B0A08`)*
  - `--text-secondary`: `#A67828`
  - `--accent-primary`: `#F5C76B`
  - `--accent-contrast`: `#0B0A08`
  - `--border-color`: `#5C4317`
- **Geometry & Depth:** `--radius-card: 0px`, `--radius-button: 0px`, `--border-width: 1px`, `--shadow-card: none`. Subtle monochrome horizontal scanline overlay (`pointer-events: none`, opacity `0.05`).
- **Typography:** 100% `JetBrains Mono` with blinking block cursor (`█`) and ASCII bracket decorators (`[ EXECUTE ]`).
- **Motion Personality (`instant`):** Zero-delay instant highlight inversion on hover (amber fill `#E8A838` with `#0B0A08` text) and terminal line-scan reveal.
- **3D Artifact:** Crisp monochrome `#E8A838` wireframe icosahedron with orbiting calibration rings and clean radar-like steady rotation (no bloom, no glow).

---

## 4. Layout & Spatial Rhythm Principles

1. **Asymmetric Editorial Composition:** Hero pairs a 7-column typographic + telemetry column with a 5-column dedicated 3D Artifact stage on desktop (stacked cleanly on mobile with 3D canvas above or smoothly framed at `min-h-[300px]`).
2. **Breathing Room:** Generous section padding (`py-16 md:py-24`) and consistent container max-width (`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`).
3. **Clear Hierarchy in Zone 2 (4 Mini-Apps):** Use a deliberate **asymmetric 12-column bento composition** (e.g., 7+5 on row 1, 5+7 on row 2) so widgets feel curated like an exhibition rather than a sterile equal grid.
4. **Bottom Clearance:** Add generous bottom padding (`pb-32`) on `<main>` so the floating bottom Theme Dock never covers the footer or Token Inspector content.
