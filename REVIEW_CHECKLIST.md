# Senior Audit & Review Checklist — Metamorf UI Lab

This checklist is the **exact grading rubric** that will be executed by the reviewing agent (Antigravity) once the executing AI agent finishes implementation. Every item marked **[BLOCKER]** must pass with zero exceptions.

---

## 1. Anti-AI-Slop Visual & Code Audit [BLOCKER]

- [ ] **[BLOCKER] Zero CSS Color Gradients:** Searching `src/` for `linear-gradient`, `radial-gradient`, `conic-gradient`, `bg-gradient`, and `bg-clip-text` returns **0 matches**.
- [ ] **[BLOCKER] Zero Neon Outlines / Glows:** No colored blurred `box-shadow` glows, no `text-shadow` neon blooms, no animated rainbow/neon borders anywhere (especially audited on `industrial-cyber` and `retro-terminal`).
- [ ] **[BLOCKER] Zero AI-Slop Clichés:** No purple/cyan dark SaaS palette, no sparkle (`✨`) icons, no generic marketing buzzwords (*"Elevate"*, *"Unleash"*, *"AI-powered"*), no sterile symmetric 3-column icon-blob grids.
- [ ] **[BLOCKER] Genuine Multi-Theme Transformation:** Switching across all 8 themes (`swiss`, `neobrutalism`, `liquid-glass`, `claymorphism`, `industrial-cyber`, `pixel-retro`, `paper-craft`, `retro-terminal`) dramatically transforms geometry, shadows/blur, typography, hover physics, and the 3D centerpiece—NOT merely swapping colors.

---

## 2. Functional Completeness Audit [BLOCKER]

- [ ] **[BLOCKER] All 8 Phase-1 Themes Implemented:** Exact IDs, palettes, typography, and motion personalities match [`DESIGN.md`](./DESIGN.md). Default initial theme is `swiss`.
- [ ] **[BLOCKER] View Transitions Circular Ripple:** Clicking a theme button radiates a smooth circular clip-path transition from the click point; URL `?theme=<id>` and `localStorage` persist accurately on reload.
- [ ] **[BLOCKER] Keyboard Ergonomics:** `Ctrl+K` / `Cmd+K` opens Command Palette with live search; `1–8` switches themes directly; `R` picks a different random theme; `Escape` closes modals.
- [ ] **[BLOCKER] Metamorphic 3D Hero Artifact:** Single persistent `<Canvas>` displays 8 distinct procedural 3D artifacts matching each theme, responds smoothly to mouse pointer & Lenis scroll, pauses when offscreen, and has an Error Boundary + SVG fallback.
- [ ] **[BLOCKER] 4 Functional Mini-Apps (Zone 2):**
  1. `AudioSynthWidget`: Play/pause works, preset track switches, scrubber & volume interact cleanly, visualizer animates smoothly.
  2. `AuthControlWidget`: Tab switch works, form validation shows real error/valid states, toggle switches & sliders respond interactively.
  3. `MetricsWidget`: `24H / 7D / 30D` filter updates chart heights & KPI figures smoothly; hovering bars displays tooltips.
  4. `AnatomyDeckWidget`: Clicking/dragging cycles all 4 theme-specific anatomy cards with visible stack depth and updates content when theme changes.
- [ ] **[BLOCKER] Token Inspector (Zone 3):** Displays live hex swatches, real WCAG contrast ratios, font specs, and a working 1-click "Copy CSS Variables" button that copies valid `:root` CSS.

---

## 3. Architecture & Code Quality Audit

- [ ] **[BLOCKER] Strict Token Architecture:** Zero scattered `if (theme === '...')` styling overrides inside the 4 mini-apps or Token Inspector.
- [ ] **[BLOCKER] TypeScript & Build Cleanliness:** `npx tsc --noEmit` exits `0` (strict mode, zero `any` / `@ts-ignore`) and `npm run build` succeeds cleanly.
- [ ] **[BLOCKER] Zero Runtime Errors:** Zero uncaught console errors or React hydration/key warnings while clicking through all 8 themes and all 4 mini-apps.
- [ ] **No Re-Render Thrashing:** Scroll progress is passed to Three.js via mutable refs, NOT `useState` updates on scroll.
- [ ] **Phase 2 Extensibility:** Adding a 9th theme requires only updating `src/themes/registry.ts`, `src/styles/themes.css`, and adding an artifact preset.

---

## 4. Responsiveness, Performance & Accessibility Audit

- [ ] **[BLOCKER] Mobile (`375x812`) Verification:** Zero horizontal scroll overflow, 3D Hero Stage frames cleanly, Mobile Theme Sheet opens/closes smoothly without overlapping content, touch targets `>= 44px`.
- [ ] **[BLOCKER] Desktop (`1440x900`) Verification:** Asymmetric editorial layout holds cleanly, Floating Theme Dock has clear spacing above footer (`pb-32`), zero clipping.
- [ ] **[BLOCKER] WCAG AA Contrast:** Primary text contrast ratio `>= 4.5:1` across all 8 themes (verified both programmatically in Token Inspector and visually).
- [ ] **Reduced Motion Support:** Enabling `prefers-reduced-motion: reduce` disables ripple animation, Lenis inertia, and heavy hover/3D motion gracefully.
