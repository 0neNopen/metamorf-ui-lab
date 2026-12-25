# Phase 2 Design Specification — 8 New Anti-Slop Themes & New Interactive Zones

> **ZERO-TOLERANCE ANTI-AI-SLOP CONTINUATION:** Every single rule from [`DESIGN.md`](./DESIGN.md) applies strictly to Phase 2.
> - **ZERO CSS color gradients** (`linear-gradient`, `radial-gradient`, `conic-gradient`, `bg-gradient-*`, `bg-clip-text`) anywhere in `src/` or `dist/`.
> - **ZERO neon outline glows** or blurred colored `box-shadow`/`text-shadow`.
> - Every color below is a **100% solid curated value** designed for WCAG AA (`>= 4.5:1`) readability.

---

## 1. Theme Categories (Grouping All 16 Themes)

| Category | Themes |
| :--- | :--- |
| **Editorial** | `swiss`, `paper-craft`, `flat-editorial`, `art-deco` |
| **Tactile** | `claymorphism`, `liquid-glass`, `skeuomorphism`, `neumorphism` |
| **Technical** | `industrial-cyber`, `retro-terminal`, `blueprint`, `material-three` |
| **Graphic** | `neobrutalism`, `pixel-retro`, `bauhaus`, `risograph` |

*(Optional Font Addition in `index.html`)*: If desired for `art-deco`, you may add **1** lightweight geometric display font (`Syne` or `Cinzel` — 2 weights only, `600;700`) via the existing Google Fonts stylesheet; otherwise pair `Space Grotesk` + `Newsreader` + `JetBrains Mono` to keep font payload minimal.

---

## 2. Exact Specifications for Themes 9–16

### Theme 9: `skeuomorphism` — Tactile Instrument Skeuomorphism
- **Category:** `Tactile` | **Era:** `1978–2008 / Physical Hardware Instrumentation`
- **Spirit:** Precision analog recording consoles, Dieter Rams / Leica dials, stitched/machined physical panels — **achieved purely with solid layered `inset` edge bevels and solid matte fills, ZERO CSS gradients!**
- **Palette:**
  - `--bg-canvas`: `#D6D0C4` *(Warm anodized housing putty)*
  - `--bg-surface`: `#EDE9DF` *(Machined ivory panel)*
  - `--bg-surface-alt`: `#CCC5B7` *(Recessed instrument well)*
  - `--text-primary`: `#1C1A17`
  - `--text-secondary`: `#4F4A42`
  - `--accent-primary`: `#1E6343` *(Physical indicator emerald — WCAG AA with white text)*
  - `--accent-secondary`: `#8F5B1F` *(Machined brass detail)*
  - `--accent-contrast`: `#FAF8F2`
  - `--border-color`: `#9E9688`
- **Geometry & Depth:** `--radius-card: 10px`, `--radius-button: 6px`, `--border-width: 1px`, solid bevel depth (`inset 0 2px 0 rgba(255,255,255,0.85), inset 0 -2px 0 rgba(28,26,23,0.18), 0 4px 10px rgba(28,26,23,0.16)`). Recessed inputs use solid inverted bevel (`inset 0 2px 4px rgba(28,26,23,0.22)`).
- **Typography:** `Plus Jakarta Sans` (600/700) + `JetBrains Mono` engraved gauge readouts.
- **Motion (`tactile`):** Mechanical damped detent (`stiffness: 280, damping: 26`), physical button depress into bevel.
- **3D Artifact (`SkeuoDialArtifact.tsx`):** Precision rotary volume/tuning dial on a square anodized base plate with knurled brass collar, physical pointer notch, and matte indicator studs.

---

### Theme 10: `neumorphism` — Monolithic Soft-Stone Neumorphism
- **Category:** `Tactile` | **Era:** `2020 / Sculpted Extruded Relief`
- **Spirit:** Coplanar carved travertine/limestone relief where cards rise directly from the canvas plane via dual monochrome light/shadow extrusions — maintaining strict WCAG AA contrast (unlike unreadable cliché neumorphism!).
- **Palette:**
  - `--bg-canvas`: `#E5E3DD` *(Warm carved limestone)*
  - `--bg-surface`: `#E5E3DD` *(Coplanar with canvas — depth strictly via relief shadows!)*
  - `--bg-surface-alt`: `#DBD8D0` *(Carved recess)*
  - `--text-primary`: `#1D1C1A`
  - `--text-secondary`: `#54514B`
  - `--accent-primary`: `#224B6E` *(Deep architectural slate-blue — >8:1 with white)*
  - `--accent-secondary`: `#6B533B` *(Warm stone bronze)*
  - `--accent-contrast`: `#F7F6F2`
  - `--border-color`: `#D2CFC6`
- **Geometry & Depth:** `--radius-card: 20px`, `--radius-button: 14px`, `--border-width: 1px` (ultra-subtle `#ECEAE4` catchlight or transparent), `--shadow-card: -6px -6px 14px rgba(255,255,255,0.85), 7px 7px 16px rgba(29,28,26,0.13)`, recessed wells use `inset -4px -4px 10px rgba(255,255,255,0.8), inset 5px 5px 12px rgba(29,28,26,0.12)`.
- **Typography:** `Plus Jakarta Sans` (500/700) + `JetBrains Mono`.
- **Motion (`fluid`):** Soft weighted press transitioning seamlessly from raised relief to pressed inset relief.
- **3D Artifact (`NeumoReliefArtifact.tsx`):** Monolithic carved limestone slab with smoothly extruded hemispherical dome, recessed channel ring, and matte soft studio lighting.

---

### Theme 11: `flat-editorial` — Pure Flat Modernism
- **Category:** `Editorial` | **Era:** `2012–2016 / Digital Flat Minimalism`
- **Spirit:** Radical zero-depth honesty — **zero drop shadows, zero blur, zero textures** — relying purely on crisp solid color blocks, sharp typography, and decisive contrast.
- **Palette:**
  - `--bg-canvas`: `#F7F7F5`
  - `--bg-surface`: `#FFFFFF`
  - `--bg-surface-alt`: `#ECECE8`
  - `--text-primary`: `#141414`
  - `--text-secondary`: `#555550`
  - `--accent-primary`: `#1B4FD8` *(Pure flat cobalt)*
  - `--accent-secondary`: `#0E7A5F` *(Pure flat teal-green)*
  - `--accent-contrast`: `#FFFFFF`
  - `--border-color`: `#DCDCD6`
- **Geometry & Depth:** `--radius-card: 4px`, `--radius-button: 4px`, `--border-width: 1px`, `--shadow-card: none`, `--shadow-hover: none` (hover uses clean solid surface fill/border color shift only!).
- **Typography:** `Space Grotesk` (700) + `Plus Jakarta Sans` + `JetBrains Mono`.
- **Motion (`editorial`):** Ultra-clean fast ease (`160ms [0.2, 0, 0, 1]`), zero bounce, zero elevation shadow.
- **3D Artifact (`FlatPlanesArtifact.tsx`):** Interlocking solid flat-colored architectural planes & geometric blocks rendered with crisp flat unshaded/minimal-contrast faces (`#1B4FD8`, `#0E7A5F`, `#141414`, `#FFFFFF`).

---

### Theme 12: `material-three` — Material 3 Tonal Solid
- **Category:** `Technical` | **Era:** `2023–2026 / Material You Tonal Hierarchy`
- **Spirit:** Clean tonal container nesting (surface → surface-container → primary-container) with generous pill controls, unmistakable tactile focus states, and zero decorative clutter.
- **Palette:**
  - `--bg-canvas`: `#FBF8F3` *(Surface)*
  - `--bg-surface`: `#F2EDE4` *(Surface container low)*
  - `--bg-surface-alt`: `#E6DFD3` *(Surface container high)*
  - `--text-primary`: `#1D1B18`
  - `--text-secondary`: `#524D45`
  - `--accent-primary`: `#2A5E4D` *(Tonal forest primary)*
  - `--accent-secondary`: `#7D4A31` *(Tonal terracotta tertiary)*
  - `--accent-contrast`: `#FFFFFF`
  - `--border-color`: `#CEC6B8`
- **Geometry & Depth:** `--radius-card: 20px`, `--radius-button: 999px`, `--border-width: 1px`, `--shadow-card: 0 1px 2px rgba(29,27,24,0.08)`, `--shadow-hover: 0 4px 12px rgba(29,27,24,0.11)`.
- **Typography:** `Plus Jakarta Sans` (500/700) + `JetBrains Mono`.
- **Motion (`fluid`):** Material M3 standard emphasized decelerate (`[0.05, 0.7, 0.1, 1]`).
- **3D Artifact (`MaterialStackArtifact.tsx`):** Concentric rounded-pill topographic discs stacked in stepped tonal layers (`#2A5E4D`, `#7D4A31`, `#E6DFD3`, `#FBF8F3`) gliding gently along the vertical axis.

---

### Theme 13: `bauhaus` — Weimar Bauhaus 1919
- **Category:** `Graphic` | **Era:** `1919–1933 / Dessau School of Design`
- **Spirit:** *Form follows function.* Uncompromising primary triad (red, yellow, blue) anchored by stark black geometry and warm gallery paper.
- **Palette:**
  - `--bg-canvas`: `#F4F0E6` *(Warm Dessau paper)*
  - `--bg-surface`: `#FFFFFF`
  - `--bg-surface-alt`: `#EBE4D3`
  - `--text-primary`: `#111111`
  - `--text-secondary`: `#47443E`
  - `--accent-primary`: `#C82828` *(Bauhaus primary red)*
  - `--accent-secondary`: `#184699` *(Bauhaus primary blue)*
  - `--accent-contrast`: `#FFFFFF`
  - `--border-color`: `#111111`
- **Geometry & Depth:** `--radius-card: 0px`, `--radius-button: 0px`, `--border-width: 2px`, `--shadow-card: 6px 0px 0px #E0A800` (distinct asymmetric yellow architectural bar shadow — solid, zero blur!).
- **Typography:** `Space Grotesk` (700 uppercase display) + `Plus Jakarta Sans` + `JetBrains Mono`.
- **Backdrop Pattern (`bauhaus-geo`):** Pure inline SVG with subtle low-opacity primary architectural rules and geometric registration circles (`opacity: 0.08`).
- **Motion (`snappy`):** Crisp geometric shift (`120ms`).
- **3D Artifact (`BauhausTriadArtifact.tsx`):** The iconic Bauhaus primary triad — solid red cube (`#C82828`), blue sphere (`#184699`), and yellow cone (`#E0A800`) composed on a matte black structural plinth.

---

### Theme 14: `blueprint` — Cyanotype Architectural Blueprint
- **Category:** `Technical` | **Era:** `1842–1960 / Prussian Blue Engineering Draft`
- **Spirit:** Crisp white mechanical drafting lines on authentic matte Prussian cyanotype paper — **NO neon blue glow, strictly solid white drafting ink.**
- **Palette:**
  - `--bg-canvas`: `#0D3862` *(Authentic Prussian cyanotype)*
  - `--bg-surface`: `#124475` *(Drafting plate)*
  - `--bg-surface-alt`: `#18528A` *(Inset specification block)*
  - `--text-primary`: `#F2F7FC` *(Drafting chalk white — >11:1 contrast)*
  - `--text-secondary`: `#B6D4EE` *(Secondary blueprint ink — >6.5:1 contrast)*
  - `--accent-primary`: `#F2C14E` *(Drafting callout yellow — dark contrast text `#0D3862`)*
  - `--accent-secondary`: `#F2F7FC`
  - `--accent-contrast`: `#0D3862`
  - `--border-color`: `#5B8FC0` *(Solid drafting hairline)*
- **Geometry & Depth:** `--radius-card: 0px`, `--radius-button: 0px`, `--border-width: 1px`, `--shadow-card: none`.
- **Backdrop Pattern (`blueprint-grid`):** Pure inline SVG drafting millimeter/major grid (`16px` minor + `64px` major solid white lines at low opacity `0.09` / `0.16`).
- **Typography:** `Space Grotesk` (700 uppercase) + `JetBrains Mono` (drafting callouts & dimensions).
- **Motion (`technical`):** Fast crisp drafting ruler snap (`130ms`), technical coordinate reveal.
- **3D Artifact (`BlueprintTrussArtifact.tsx`):** Axonometric structural bridge/truss prism rendered in solid matte Prussian fill + crisp `#F2F7FC` drafting wireframe edges + `#F2C14E` axis dimension markers.

---

### Theme 15: `risograph` — Two-Ink Risograph Print
- **Category:** `Graphic` | **Era:** `1986–Present / Independent Soy-Ink Print Press`
- **Spirit:** Misregistered two-color soy-ink printmaking on warm uncoated toothy paper — crisp solid halftone dots via pure inline SVG `<pattern>` and vibrant vermilion + cobalt solid ink duotone (**ZERO CSS gradients!**).
- **Palette:**
  - `--bg-canvas`: `#F7F3E8` *(Uncoated riso stock)*
  - `--bg-surface`: `#FCF9F2`
  - `--bg-surface-alt`: `#EDE6D5`
  - `--text-primary`: `#182A6B` *(Deep riso indigo-cobalt ink — >10:1 contrast)*
  - `--text-secondary`: `#4B5884` *(Secondary cobalt ink — >5.8:1 contrast)*
  - `--accent-primary`: `#D63329` *(Riso fluorescent-print vermilion)*
  - `--accent-secondary`: `#182A6B` *(Riso cobalt)*
  - `--accent-contrast`: `#FCF9F2`
  - `--border-color`: `#182A6B`
- **Geometry & Depth:** `--radius-card: 2px`, `--radius-button: 2px`, `--border-width: 1.5px`, off-register solid print shadow (`4px 4px 0px #D63329` on cards, shifting to `2px 2px 0px #182A6B` on hover!).
- **Backdrop Pattern (`riso-halftone`):** Pure inline SVG monochrome/cobalt micro-dot halftone screen at `opacity: 0.07`.
- **Typography:** `Space Grotesk` (700) + `Newsreader` editorial subheads + `JetBrains Mono`.
- **Motion (`tactile`):** Off-register print plate micro-shift on hover.
- **3D Artifact (`RisoDrumArtifact.tsx`):** Faceted print roller / geometric duotone cluster in solid vermilion (`#D63329`) and deep cobalt (`#182A6B`) with crisp offset ink-registration ring.

---

### Theme 16: `art-deco` — 1929 Brass & Obsidian Art Deco
- **Category:** `Editorial` | **Era:** `1925–1939 / Architectural Modern Luxury`
- **Spirit:** Chrysler Building symmetry, matte obsidian lacquer, brushed solid brass fillets, and stepped architectural framing — **solid flat/matte brass `#C9A44C`, ZERO shiny metallic CSS gradients, ZERO neon glow!**
- **Palette:**
  - `--bg-canvas`: `#12110F` *(Matte obsidian)*
  - `--bg-surface`: `#1B1915` *(Smoked stone panel)*
  - `--bg-surface-alt`: `#25221C` *(Stepped plinth)*
  - `--text-primary`: `#F3EBD8` *(Warm architectural ivory — >14:1 contrast)*
  - `--text-secondary`: `#B8AD97` *(Muted champagne stone — >7.5:1 contrast)*
  - `--accent-primary`: `#C9A44C` *(Solid architectural brass — paired with `#12110F` dark text >7:1)*
  - `--accent-secondary`: `#2B6E57` *(Deep architectural emerald)*
  - `--accent-contrast`: `#12110F`
  - `--border-color`: `#6B582C` *(Solid brass fillet)*
- **Geometry & Depth:** `--radius-card: 0px`, `--radius-button: 0px`, `--border-width: 1px`, double architectural fillet via solid inset outline (`inset 0 0 0 4px #1B1915, inset 0 0 0 5px #6B582C`).
- **Backdrop Pattern (`deco-fan`):** Pure inline SVG crisp hairline architectural diamond/chevron lines (`opacity: 0.07`).
- **Typography:** `Newsreader` (600 wide-tracked uppercase headings) + `Plus Jakarta Sans` + `JetBrains Mono`.
- **Motion (`editorial`):** Measured ceremonial glide (`320ms [0.22, 1, 0.36, 1]`).
- **3D Artifact (`ArtDecoZigguratArtifact.tsx`):** Stepped architectural obsidian ziggurat crowned with solid matte-brass geometric sunburst fins (`metalness: 0.65, roughness: 0.32`).

---

## 3. Visual Rules for New Phase 2 UI Sections

### 3.1 Split-Screen Theme X-Ray Comparator (`#xray`)
- **Stage Framing:** Clean full-width bordered exhibition frame (`min-h-[420px]`) using the active page's structural tokens for outer chrome (controls bar: Left Theme select, `Swap A ↔ B`, Right Theme select, numeric split readout `50% / 50%`).
- **Split Handle:** Crisp `2px` solid vertical divider line with a centered tactile `44×44px` drag handle displaying left/right chevron arrows — clearly visible regardless of whether Left/Right are dark or light themes (use high-contrast solid ink/white dual ring).
- **Zero Gradient Masks:** Use pure `clip-path: inset(0 ${100 - split}% 0 0)` on the Left layer and `clip-path: inset(0 0 0 ${split}%)` on the Right layer so the boundary is razor-sharp like a real physical loupe/cutaway.

### 3.2 Remix Lab (`#inspector` Tab 2)
- 4 crisp selector cards (`Palette`, `Surface & Geometry`, `Typography`, `Motion Physics`), each showing the currently sourced theme name + 3 solid swatch dots or concise metric.
- Live WCAG AA badge (`PASS AA` / `PASS AAA` / `WARN`) computed in real time when remixing palette tokens.
- Keep everything grounded in the active surface tokens — **no rainbow color pickers or gradient sliders**.
