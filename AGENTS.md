# AGENTS.md — Instructions for AI Coding Agents

Welcome to **Metamorf UI Lab**. Before making any changes or scaffolding code, you MUST read and follow all specification files in this repository:

1. [`PRD.md`](./PRD.md) — Product requirements, functional scope, and acceptance criteria.
2. [`DESIGN.md`](./DESIGN.md) — Exact design tokens for all 8 themes and **Zero-Tolerance Anti-AI-Slop Rules** (NO CSS gradients, NO neon glows/outlines, NO AI-slop clichés).
3. [`ARCHITECTURE.md`](./ARCHITECTURE.md) — Tech stack, directory structure, ThemeDefinition TypeScript contract, View Transitions ripple, and Three.js performance rules.
4. [`SKILL.md`](./SKILL.md) — Step-by-step execution guide and engineering guardrails.
5. [`REVIEW_CHECKLIST.md`](./REVIEW_CHECKLIST.md) — The strict audit checklist that an independent senior reviewer will grade your output against.

## Non-Negotiable Rules
- **GIT GOVERNANCE (STRICT):** Execution agents MUST ALWAYS work on a dedicated feature branch (e.g., `feat/phase-2-lab`). **NEVER commit directly to `main`, NEVER merge into `main`, and NEVER run `git push` to `main` or `origin`.** All merges, releases, and pushes to `main` are exclusively handled by the reviewing agent (Antigravity) after passing audit.
- **NEVER overwrite or delete** the documentation files (`PRD.md`, `DESIGN.md`, `ARCHITECTURE.md`, `SKILL.md`, `REVIEW_CHECKLIST.md`, `AGENTS.md`, `HANDOFF_PROMPT.md`, or `PHASE2_*.md`).
- **ZERO CSS color gradients** (`linear-gradient`, `radial-gradient`, `conic-gradient`, `bg-gradient-*`, `bg-clip-text`) anywhere in the codebase.
- **ZERO neon outline glows** or colored blurred shadows.
- **TypeScript strict mode**, clean build (`npx tsc --noEmit && npm run build`), and verified responsiveness on both Desktop (`1440px`) and Mobile (`375px`) across all themes.
