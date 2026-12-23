---
trigger: always_on
---

# KalaKatha Architecture & Agent Rules

## 1. Architecture & Directory Map
- **`frontend/`**: React + TypeScript + Vite SPA frontend (contains views, components, context, services, workers, magazine layouts).
- **`api/`**: Backend functions / API integrations.
- **`android/`**: Native Android app module and build configurations.
- **`magazines/`**: Editorial magazine content, layouts, and assets.
- **`information platform/`**: Core informational database, platform files, and documentation.
- **`project-docs/`**: Comprehensive product documentation, research notes, and specs.
- **`scripts/`**: Automation, build, and utility scripts.
- **Do-Not-Touch Generated/Vendor Paths**: `node_modules/`, `frontend/dist/`, `audits-and-updates/`, `scratch/`, `.git/`, build outputs, and `.gradle/`.

## 2. Exact Build, Test & Lint Commands
Using `npm.cmd` on Windows PowerShell:
- **Root dependencies**: `npm.cmd install`
- **Development server**: `npm.cmd run dev` (or `npm.cmd --prefix frontend run dev`)
- **Typecheck**: `npm.cmd run typecheck` (runs `tsc --noEmit` in `frontend/`)
- **Lint**: `npm.cmd run lint`
- **Frontend build**: `npm.cmd run build` (runs `vite build` in `frontend/`)
- **Deploy Firestore rules** (only when explicitly requested): `npm.cmd run deploy:rules`

## 3. Code Standards & Hard Guardrails
- **No Useless Pill Boxes / Badge Bloat**: NO useless pill boxes or decorative badge bloat with jargon words on websites, portals, or features when the page already explains it unless explicitly requested.
- **Clean UI Language**: Simple, meaningful UI language with NO random jargon.
- **Humanized User-Facing Text**: Simple, understandable, humanized language for all user-facing text in portals, PDFs, research files, notes, magazines, or presentation files.
- **Safety Guardrails**:
  - Never commit `.env` or secrets.
  - Never make manual lockfile edits outside npm.
  - Never force-push to `main`.
  - Never edit `firestore.rules` without a security review.

## 4. Subagent & Model Routing
- Delegate bulk coding, refactoring, and testing tasks to `codex` or `github-copilot` subagents running on `flash_lite` to conserve Gemini 4 Argon quota.

## 5. Reference to Project Skill
- See `.agents/skills/verify-and-build/SKILL.md` for full project verification and build procedures.
