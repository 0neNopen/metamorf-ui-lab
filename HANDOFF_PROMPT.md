# Handoff Prompt — Copy & Paste to Your Execution AI Agent

Salin seluruh teks di dalam blok kode di bawah ini dan langsung tempel ke AI agent eksekutor pilihan Anda (misalnya Claude Code, Cursor, Codex, Windsurf, atau sesi Antigravity baru) dengan workspace dibuka di `D:\metamorf-ui-lab`:

```text
You are tasked with implementing **Metamorf UI Lab** inside `D:\metamorf-ui-lab`.

### Step 1: Mandatory Reading (Do NOT skip)
Before running any scaffolding command or writing any code, read ALL specification files in the repository root in this exact order:
1. `AGENTS.md`
2. `PRD.md`
3. `DESIGN.md`
4. `ARCHITECTURE.md`
5. `SKILL.md`
6. `REVIEW_CHECKLIST.md`

### Step 2: Strict Non-Negotiable Rules (Senior Reviewer Will Audit Every Item)
Your finished work will undergo a strict code, visual, and UX review against `REVIEW_CHECKLIST.md`. Any violation below is an automatic FAIL:
- **ZERO AI SLOP:** No purple/blue/pink SaaS aesthetic, no sparkle (`✨`) icons, no generic marketing buzzwords, no sterile 3-column icon-blob cards.
- **ZERO CSS COLOR GRADIENTS:** Do NOT use `linear-gradient`, `radial-gradient`, `conic-gradient`, `bg-gradient-*`, or `bg-clip-text` anywhere in `src/`. Use solid curated architectural palettes, crisp borders, tactile shadows, real Three.js optical materials, and pure inline SVG `<pattern>` textures instead.
- **ZERO NEON OUTLINES / GLOWS:** Do NOT use colored blurred `box-shadow` glows, `text-shadow` glows, or glowing/rainbow animated borders — including on `industrial-cyber` and `retro-terminal`.
- **PRESERVE ALL DOCS:** When initializing Vite + React + TypeScript in `D:\metamorf-ui-lab`, do NOT delete or overwrite any existing `.md` files or `.git`.
- **STRICT TOKEN ARCHITECTURE:** Style all 4 functional mini-apps (`AudioSynthWidget`, `AuthControlWidget`, `MetricsWidget`, `AnatomyDeckWidget`) and `TokenInspector` exclusively via CSS Custom Properties (`[data-theme="..."]`) and `src/themes/registry.ts` — zero scattered `if (theme === '...')` styling overrides.
- **PERFORMANCE & 3D:** Use ONE persistent `@react-three/fiber` `<Canvas>` with 8 distinct procedural 3D artifacts (one per theme), clamped `dpr={[1, 1.5]}`, `IntersectionObserver` offscreen pause (`frameloop="demand"`), Lenis scroll progress bridged via a mutable `ref` (zero React re-renders inside `useFrame`), plus an Error Boundary and crisp SVG fallback.

### Step 3: Implementation & Self-Verification
1. Build the complete Phase-1 application (all 8 themes starting with `swiss` as default, View Transitions circular ripple with URL `?theme=` & `localStorage` sync, `Ctrl+K` Command Palette, `1-8` & `R` keyboard shortcuts, Zone 1 Metamorphic 3D Hero Stage, Zone 2 with all 4 working mini-apps, Zone 3 Token Inspector with WCAG contrast calculation & 1-click Copy CSS, Zone 4 Footer, Desktop Floating Dock & Mobile Bottom Sheet).
2. Run verification commands and fix every single issue:
   - `npx tsc --noEmit` (must pass with 0 errors, `strict: true`, 0 `any` types)
   - `npm run build` (must pass cleanly)
   - Verify 0 occurrences of `gradient` or neon glow shadows in `src/`
   - Run the app and visually inspect ALL 8 themes at both Desktop (`1440x900`) and Mobile (`375x812`) viewports, testing every interactive widget and confirming 0 console errors.
3. Commit your work cleanly in git (do not force-push) and report a concise summary of what you built, verification outputs, and any caveats so the reviewing agent can audit your work.
```
