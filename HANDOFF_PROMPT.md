# Phase 2 Handoff Prompt — Copy & Paste to Your Execution AI Agent

Salin seluruh teks di dalam blok kode di bawah ini dan tempel ke AI agent eksekutor pilihan Anda dengan workspace dibuka di `D:\metamorf-ui-lab`:

```text
You are tasked with implementing **Phase 2 of Metamorf UI Lab** inside `D:\metamorf-ui-lab` (building cleanly on top of the verified Phase 1 codebase currently on `main`).

### Step 1: Mandatory Reading & Branch Setup (Do NOT skip)
1. First, verify you are on clean `main` and immediately create a dedicated feature branch:
   `git checkout -b feat/phase-2-lab`
2. **STRICT GIT GOVERNANCE RULE:** Work and commit ONLY on `feat/phase-2-lab`. **NEVER commit directly to `main`, NEVER merge into `main`, and NEVER run `git push` to GitHub.** Merging and pushing to `main` are handled exclusively by the reviewing agent (Antigravity) after audit.
3. Read ALL specification files in the repository root before writing any code:
   - `AGENTS.md`
   - `SKILL.md`
   - `DESIGN.md` (Phase 1 Anti-AI-Slop Manifesto)
   - `PHASE2_PRD.md`
   - `PHASE2_DESIGN.md`
   - `PHASE2_ARCHITECTURE.md`
   - `PHASE2_REVIEW_CHECKLIST.md`

### Step 2: Strict Non-Negotiable Rules (Senior Reviewer Will Audit Every Item)
Your finished work on `feat/phase-2-lab` will undergo a ruthless code, visual, and live browser audit against `PHASE2_REVIEW_CHECKLIST.md`. Any violation below is an automatic FAIL:
- **ZERO AI SLOP:** No purple/cyan dark SaaS aesthetics, no sparkle (`✨`) icons, no generic marketing buzzwords, no regressions to any of the 8 existing Phase 1 themes or 4 mini-apps.
- **ZERO CSS COLOR GRADIENTS:** Do NOT use `linear-gradient`, `radial-gradient`, `conic-gradient`, `bg-gradient-*`, or `bg-clip-text` anywhere in `src/` or compiled `dist/`. Even for `skeuomorphism`, `neumorphism`, `risograph`, `blueprint`, and `art-deco`, achieve depth strictly with solid curated hex palettes, solid inset bevels/relief shadows, Three.js materials, and pure inline SVG `<pattern>` textures.
- **ZERO NEON OUTLINES / GLOWS:** Do NOT use colored blurred `box-shadow` or `text-shadow` glows anywhere across all 16 themes.
- **PRESERVE ALL DOCS:** Do NOT delete or overwrite any `.md` specification files.
- **STRICT TOKEN ARCHITECTURE:** Ensure `[data-theme="..."]` in `src/styles/themes.css` works both at `:root` AND on scoped subtrees (required by the Split-Screen X-Ray Comparator), and keep `findTokenDrift()` passing cleanly on all 16 presets.

### Step 3: Phase 2 Deliverables to Build on `feat/phase-2-lab`
1. **Expand Themes 8 → 16:** Implement all 8 new themes (`skeuomorphism`, `neumorphism`, `flat-editorial`, `material-three`, `bauhaus`, `blueprint`, `risograph`, `art-deco`) with exact tokens from `PHASE2_DESIGN.md`, category grouping (`Editorial`, `Tactile`, `Technical`, `Graphic`), 4 anatomy cards each, inline SVG backdrops where specified, and 8 lightweight procedural 3D sculptures (`<= 2,500` triangles each) + `FallbackArtifactSvg` paths.
2. **Upgrade 16-Theme Navigation:** Upgrade `FloatingThemeDock` so 16 themes stay clean and single-row without ugly wrapping (category filter or smooth pager), group all 16 themes by category in `CommandPalette` (`Ctrl+K`) and `MobileThemeSheet`, and add `[` / `]` keyboard shortcuts to step prev/next across all 16 themes + `M` for Sound mute/unmute.
3. **New Zone 3 — Split-Screen Theme X-Ray Comparator (`#xray`):** Live side-by-side comparison of any 2 of the 16 themes using real nested `[data-theme]` scopes clipped via `clip-path: inset(...)`, with pointer/touch drag + accessible keyboard slider (`role="slider"`), Left/Right selectors, `Swap A ↔ B`, and synchronized specimen controls.
4. **Zone 4 Upgrade — Theme Remix Lab & Multi-Format Export (`#inspector`):** Add `CSS :root`, `Tailwind v4 @theme`, and `Tokens JSON` export tabs, plus a `Remix Lab` tab to mix **Palette**, **Surface & Geometry**, **Typography**, and **Motion** across all 16 themes with live WCAG contrast readout, shareable URL persistence (`?theme=...&palette=...&surface=...&type=...&motion=...`), `REMIXED` badge in `TopBar`, and clean `Reset Remix`.
5. **Adaptive Procedural Micro-Sound (`src/lib/sound.ts`):** Pure Web Audio API zero-KB tactile sound synthesis mapped per theme family, **muted by default (`sound: false`)**, toggleable in `TopBar`, `Preferences`, and via `M` key, with zero console errors in headless environments.
6. **Update `StudioFooter`:** Reflect 16 live themes and updated shortcuts (`1–8`, `[ / ]`, `R`, `M`, `Ctrl+K`, `Esc`).

### Step 4: Self-Verification & Handoff
1. Run `npx tsc --noEmit` (0 errors, strict, 0 `any` / `@ts-ignore`) and `npm run build` (0 errors/warnings).
2. Run static scans confirming **0 CSS gradients** in `src/` and `dist/`, and **0 neon glows**.
3. Visually verify all 16 themes, `#xray` comparator, `#inspector` Remix Lab + 3 export formats, and Sound toggle on Desktop (`1440×900`) and Mobile (`375×812`) with **0 console errors**.
4. Commit cleanly in logical commits on **`feat/phase-2-lab`** ONLY (**DO NOT commit/merge/push to `main` or `origin`**). Report your concise summary, verification results, and any caveats for senior review.
```
