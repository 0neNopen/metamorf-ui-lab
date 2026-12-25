# Phase 2 Senior Audit & Review Checklist — Metamorf UI Lab

This checklist extends [`REVIEW_CHECKLIST.md`](./REVIEW_CHECKLIST.md) and is the exact rubric that the reviewing agent (Antigravity) will execute against branch **`feat/phase-2-lab`** before merging into `main`.

---

## 1. Git Governance & Preservation [BLOCKER]
- [ ] **[BLOCKER] Feature Branch Only:** All work is committed cleanly on `feat/phase-2-lab`. Branch `main` was NOT modified, merged, or pushed by the executing agent.
- [ ] **[BLOCKER] Documentation Preserved:** Zero existing `.md` specification files were deleted or clobbered.

## 2. Anti-AI-Slop & Visual Craft Across All 16 Themes [BLOCKER]
- [ ] **[BLOCKER] Zero CSS Color Gradients:** Scanning `src/` AND `dist/` for `linear-gradient`, `radial-gradient`, `conic-gradient`, `bg-gradient`, `bg-clip-text` returns **0 matches**.
- [ ] **[BLOCKER] Zero Neon Outlines / Glows:** Zero colored blurred `box-shadow` or `text-shadow` glows across all 16 themes (audited carefully on `blueprint`, `art-deco`, `risograph`, `skeuomorphism`, `neumorphism`, `industrial-cyber`, `retro-terminal`).
- [ ] **[BLOCKER] Zero AI-Slop Clichés:** No sparkles, no purple-cyan dark SaaS vibes, no placeholder buzzwords.
- [ ] **[BLOCKER] All 16 Themes Distinct & Complete:** Every one of the 8 new themes (`skeuomorphism`, `neumorphism`, `flat-editorial`, `material-three`, `bauhaus`, `blueprint`, `risograph`, `art-deco`) transforms geometry, palette, typography, motion, 3D sculpture, and anatomy deck cards cleanly — zero Phase 1 regressions.

## 3. New Phase 2 Interactive Features [BLOCKER]
- [ ] **[BLOCKER] Split-Screen Theme X-Ray (`#xray`):**
  - Left & Right selectors cover all 16 themes; `Swap A ↔ B` works cleanly.
  - Dragging divider (mouse/touch) and keyboard (`ArrowLeft`/`ArrowRight`) smoothly clips both live scoped `[data-theme]` layers without layout shift or token bleed.
  - Interactive state inside the specimen stays synchronized across both sides.
- [ ] **[BLOCKER] Theme Remix Lab & Multi-Format Export (`#inspector`):**
  - Export switches cleanly between `CSS :root`, `Tailwind v4 @theme`, and `Tokens JSON`, and 1-click Copy works for all 3 formats.
  - Mixing Palette, Surface, Typography, and Motion updates the live site immediately, recalculates WCAG contrast, persists cleanly via URL query params on reload, and `Reset Remix` cleanly clears all inline overrides.
- [ ] **[BLOCKER] Procedural Micro-Sound Engine (`src/lib/sound.ts`):**
  - Muted by default (`sound: false`); zero `AudioContext` created before user opt-in; zero external `.mp3`/`.wav` files.
  - Toggle works from `TopBar`, `Preferences`, and `M` shortcut with 0 console errors even in headless environments.
- [ ] **[BLOCKER] 16-Theme Navigation Ergonomics:**
  - Desktop Floating Dock handles 16 themes cleanly without overflow or ugly multi-row wrapping.
  - Command Palette (`Ctrl+K`) and Mobile Theme Sheet group all 16 themes cleanly by category.
  - Shortcuts `[` and `]` step previous/next across all 16 themes cleanly; `1–8` and `R` continue working seamlessly.

## 4. Build, Performance, Accessibility & Responsiveness [BLOCKER]
- [ ] **[BLOCKER] TypeScript & Build:** `npx tsc --noEmit` (strict, 0 `any`, 0 `@ts-ignore`) and `npm run build` succeed with 0 errors and 0 warnings.
- [ ] **[BLOCKER] Zero Runtime Errors:** 0 console errors across all 16 themes, X-Ray, Remix Lab, Sound toggle, and all 4 Phase-1 mini-apps.
- [ ] **[BLOCKER] WCAG AA Contrast:** All 16 themes pass `>= 4.5:1` contrast for primary and secondary text.
- [ ] **[BLOCKER] Desktop (`1440×900`) & Mobile (`375×812`):** Zero horizontal overflow (`scrollWidth <= innerWidth`) across all zones including `#xray` and `#inspector` Remix Lab, with touch targets `>= 44px`.
