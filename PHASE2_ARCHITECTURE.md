# Phase 2 Technical Architecture — Metamorf UI Lab

## 1. Guiding Principle: Zero Regression & Clean Extension

Phase 1 already established a clean, modular architecture (`src/themes/registry.ts`, `src/styles/themes.css`, `src/context/ThemeContext.tsx`, `src/components/scene/artifacts/`). Phase 2 MUST extend these exact abstractions cleanly rather than rewriting working Phase 1 systems.

---

## 2. New & Extended Modules

```text
src/
├── themes/
│   ├── types.ts                      # Extend ThemeId (16), ThemeCategory, BackdropPattern, SoundProfile, RemixAxes
│   ├── registry.ts                   # Append Themes 9–16 + category metadata + soundProfile per theme
│   ├── remix.ts                      # Pure helpers: resolveEffectiveTheme(base, remix), parse/serialize remix URL params
│   └── exporters.ts                  # Pure generators: buildRootCss(), buildTailwindV4Theme(), buildTokensJson()
├── lib/
│   └── sound.ts                      # Zero-KB Web Audio API procedural synthesizer (lazy AudioContext, muted by default)
├── context/
│   ├── ThemeContext.tsx              # Add `remix` state, `setRemixAxis`, `resetRemix`, `effectiveTheme`, URL sync
│   └── StudioSettingsContext.tsx     # Add `sound: boolean` (default: false) persisted in localStorage
├── components/
│   ├── chrome/
│   │   ├── AmbientBackdrop.tsx       # Add 4 SVG patterns: bauhaus-geo, blueprint-grid, riso-halftone, deco-fan
│   │   ├── TopBar.tsx                # Add Sound toggle (`M`) + active `REMIXED` indicator pill when remix != null
│   │   ├── FloatingThemeDock.tsx     # Upgrade ergonomically for 16 themes (category filter or smooth pager + search)
│   │   ├── MobileThemeSheet.tsx      # Group 16 themes cleanly by category
│   │   └── CommandPalette.tsx        # Group 16 themes by category + search by category/era/surface
│   ├── scene/
│   │   └── artifacts/                # Add 8 new lightweight procedural sculptures:
│   │       ├── SkeuoDialArtifact.tsx
│   │       ├── NeumoReliefArtifact.tsx
│   │       ├── FlatPlanesArtifact.tsx
│   │       ├── MaterialStackArtifact.tsx
│   │       ├── BauhausTriadArtifact.tsx
│   │       ├── BlueprintTrussArtifact.tsx
│   │       ├── RisoDrumArtifact.tsx
│   │       └── ArtDecoZigguratArtifact.tsx
│   └── sections/
│       ├── ThemeXRaySection.tsx      # NEW Zone 3 (#xray): Split-screen live comparator for any 2 of 16 themes
│       ├── TokenInspector.tsx        # Upgrade to Zone 4 (#inspector): Inspect & Export (3 formats) + Remix Lab tab
│       └── StudioFooter.tsx          # Update to reflect 16 live themes + updated shortcut legend
```

---

## 3. Key Architectural Contracts

### 3.1 Remix Engine (`src/themes/remix.ts` + `ThemeContext.tsx`)
How to allow mixing **Palette**, **Surface & Geometry**, **Typography**, and **Motion** across any of the 16 themes without duplicating CSS:

1. **Base Preset:** `document.documentElement.dataset.theme` remains the base theme (`theme.id`).
2. **Scoped Remix Overrides:** Define `RemixState`:
   ```ts
   export interface RemixState {
     palette?: ThemeId;
     surface?: ThemeId;
     typography?: ThemeId;
     motion?: ThemeId;
   }
   ```
3. **Clean CSS Application:**
   - Because `themes.css` declares all tokens on `[data-theme="<id>"]`, applying a remix cleanly sets only the overridden CSS custom properties as inline properties on `document.documentElement.style` (and removes them immediately on `resetRemix()` or when a remix axis matches the base theme!).
   - Better yet: to handle theme-specific surface rules in `themes.css` (like Neobrutalism hard shadows or Pixel notched borders), apply independent data attributes on `<html>` (`data-theme` for base, plus optional `data-surface-theme` / `data-palette-theme` / `data-type-theme` if needed, OR cleanly split token application via `applyEffectiveTokens()` + `data-surface="<surfaceId>"`!).
   - **Audit Requirement:** Switching back to a normal preset or clicking **"Reset Remix"** MUST leave zero stale inline styles on `document.documentElement`, and `findTokenDrift()` in dev mode must still pass cleanly when no remix is active!
4. **URL Encoding:**
   - Base only: `?theme=swiss`
   - With remix: `?theme=swiss&palette=blueprint&surface=neobrutalism&type=paper-craft&motion=bouncy` (omit any axis that equals the base theme!).
   - Validate every query param via `isThemeId()` on load so malformed URLs never crash.

### 3.2 Split-Screen Theme X-Ray (`ThemeXRaySection.tsx`)
- Render a single positioned container (`position: relative`) with two identical `<XRaySpecimen />` children stacked directly on top of each other:
  - **Layer A (Left):** `data-theme={leftId}` wrapped in `style={{ clipPath: \`inset(0 ${100 - split}% 0 0)\` }}`
  - **Layer B (Right):** `data-theme={rightId}` wrapped in `style={{ clipPath: \`inset(0 0 0 ${split}%)\` }}`, `aria-hidden="true"` (so screen readers don't read duplicate specimens; keyboard users can inspect both via selector + Swap!).
- **Important CSS Detail:** Ensure `[data-theme="..."]` rules in `themes.css` work BOTH on `:root[data-theme="..."]` AND on nested specimen containers (`[data-theme="..."]`) so Layer A and Layer B genuinely render their full authentic surfaces, borders, radii, shadows, and fonts inside `#xray` without bleeding into the rest of the page!
  - Check `themes.css` carefully: any selector using `:root[data-theme="..."]` should be `[data-theme="..."]` so scoped subtrees inherit every token natively!
- **Pointer & Touch Dragging:** Use `setPointerCapture` on the divider handle so dragging stays silky smooth at 60fps even when the pointer moves fast outside the handle.

### 3.3 Multi-Format Exporters (`src/themes/exporters.ts`)
Pure functions consuming `effectiveTheme`:
1. **`buildRootCss(theme)`:** Existing clean `:root { ... }` block (reflects active remix if any).
2. **`buildTailwindV4Theme(theme)`:** Valid Tailwind CSS v4 `@theme { --color-canvas: ...; --font-display: ...; --radius-card: ...; }` block ready to drop into a Tailwind v4 stylesheet.
3. **`buildTokensJson(theme)`:** Clean W3C Design Tokens-inspired JSON object grouped by `color`, `typography`, `geometry`, `motion`.

### 3.4 Procedural Web Audio Synthesizer (`src/lib/sound.ts`)
- Lazy-singleton `AudioContext` created ONLY on first sound playback after user opts in (`settings.sound === true`).
- Always wrap `AudioContext` creation/resume in `try/catch` so environments without audio hardware fail silently with 0 console errors.
- Keep gain very subtle (`0.04`–`0.08` peak gain) with crisp exponential decay (`15ms`–`85ms`) — tasteful hardware acoustics, never loud or annoying!
- Map each of the 16 themes to one of 8 tactile sonic profiles (`editorial-click`, `brutal-thud`, `glass-ping`, `clay-pop`, `hardware-relay`, `pixel-blip`, `paper-rustle`, `crt-chirp`).

### 3.5 Performance Budget for 16 Procedural 3D Sculptures
- Keep `<Rehearsal>` smart: rehearse sculptures lazily/incrementally (e.g., 1 per idle frame or batch safely) so adding 8 new procedural sculptures does NOT introduce a long main-thread hitch on initial load!
- Ensure each new artifact uses lightweight procedural primitives (`<= 2,500` triangles per sculpture) and zero external textures/models.
- Verify production build stays fast with zero chunk size warnings and clean code splitting.
