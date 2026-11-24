# KalāKathā Debugging Audit — Final

Audit completed: 2026-11-18

## Verification record

- `npm --prefix frontend run typecheck` passes with TypeScript strict mode enabled.
- `npm run build` passes with Vite 8.3.1. The result is route- and vendor-code-split; no oversized-chunk advisory is emitted.
- Static source checks found no explicit `any` types, unsafe `as any` casts, native `alert`/`window.confirm` calls, or references to the removed client admin-auth flag.
- `git diff --check` passes.
- Browser interaction was intentionally not performed: the user requested code-level validation instead of Chrome verification.

## [VITE/NPM]

- [FIXED] **VITE-001 — Medium** — Original location: `frontend/package.json:10`. The non-portable `clean` script referenced an obsolete `server.js`. It was removed; Vite owns `dist` cleanup. Verified by the successful production build.
- [FIXED] **VITE-002 — Medium** — Original location: `frontend/package.json:14-39`. Unused server/build packages were removed, and Vite, React plugin, and Tailwind Vite plugin were placed in `devDependencies`. Both npm lockfiles were regenerated from the cleaned manifests. Verified by strict type-checking and production build.
- [FIXED] **VITE-003 — Low** — Original location: `frontend/bun.lock`. The unused Bun lockfile conflicted with npm-based scripts and was removed. `frontend/package-lock.json` is the sole frontend lockfile.
- [FIXED] **VITE-004 — Low** — Original location: `frontend/vite.config.ts:1-19`. The unused alias and AI-Studio-specific watch/HMR overrides were removed. The config now uses only the React and Tailwind plugins plus deliberate Rolldown code splitting. Verified by `npm run build`.
- [FIXED] **VITE-005 — Low** — Original location: root `package.json:4-8`. Root `dev`, `preview`, and `typecheck` scripts now proxy the frontend consistently.

## [SYNTAX/TYPES]

- [FIXED] **TYPES-001 — High** — Original location: `frontend/tsconfig.json:2-23`. Strict TypeScript is enabled with modern ES module/bundler options. Verified by `npm --prefix frontend run typecheck`.
- [FIXED] **TYPES-002 — Medium** — Original locations: dynamic Firestore, timestamp, error, and settings boundaries throughout `frontend/src`. Explicit `any` values were replaced with `unknown`, concrete Firestore snapshot types, safe runtime narrowing, and typed setting keys. Static scan and strict type-check both pass.
- [FIXED] **TYPES-003 — Medium** — Original locations: `frontend/src/main.tsx` and `frontend/src/App.tsx`. Vercel Analytics is now mounted only in the entry point, preventing duplicate client analytics initialization.
- [FIXED] **TYPES-004 — Low** — Original location: `frontend/src/lib/firebase.ts:44-49`. Startup Firebase-configuration logging was removed, leaving the runtime console free of this avoidable diagnostic noise.
- [FIXED] **TYPES-005 — Medium** — Original locations: `frontend/src/context/SettingsContext.tsx` and `frontend/src/views/AdminDashboardView.tsx`. Native alert/confirm dialogs were removed. Settings failures now use the existing error/toast flow, and telemetry clearing uses the existing styled double-confirm modal. Static scan confirms no native dialog calls remain.

## [RUNTIME/INTERACTION]

- [FIXED] **RUNTIME-001 — High** — Original locations: `frontend/src/views/TraditionDetailView.tsx`, `frontend/src/App.tsx`, and `frontend/src/context/UserContext.tsx`. Motif exploration now has one context persistence path and an immediate ref-backed duplicate guard, preventing same-render duplicate telemetry/Firestore writes.
- [FIXED] **RUNTIME-002 — High** — Original location: `frontend/src/views/TraditionDetailView.tsx`. Quiz completion is recorded only after all questions are answered and is protected by a per-attempt ref. Reset explicitly clears that guard for a new attempt.
- [FIXED] **RUNTIME-003 — Medium** — Original location: `frontend/src/components/home/CommunityShowcaseSection.tsx`. Showcase motion now uses elapsed seconds (with a delta cap) rather than frames, respects reduced-motion preference, and still cancels its single animation frame on cleanup.
- [FIXED] **RUNTIME-004 — Medium** — Original location: `frontend/src/App.tsx`. Portal-transition timers are tracked, cancelled on unmount, and protected against re-entrant transitions so obsolete route state cannot fire later.
- [FIXED] **RUNTIME-005 — High** — Original locations: `frontend/src/App.tsx` and deleted `frontend/src/components/AdminPasscodeModal.tsx`. The mutable session-storage passcode gate and shipped client secret were removed. Admin rendering is now derived from the authenticated Firebase user role. Cache invalidation no longer preserves the removed `kalakatha_admin_auth` key.
- [FIXED] **RUNTIME-006 — Medium** — Original location: deleted `frontend/src/components/AdminPasscodeModal.tsx`. Removing the obsolete passcode modal also removes its small-viewport overflow and backdrop-lock inconsistencies; privileged access now uses the established authenticated role flow.
- [FIXED] **RUNTIME-007 — Low** — Original locations: `TraditionDetailView`, `CertificateModal`, `KalaKathaAiWidget`, `HallOfLineageView`, `HallOfPerspectivesView`, `SubmitTributeView`, `Navbar`, and `AdminDashboardView`. One-shot UI timers are now ref-tracked, cancelled before rescheduling, and cleared during unmount cleanup.
- [FIXED] **RUNTIME-008 — Low** — Original location: `frontend/src/components/admin/AdminDoubleConfirmModal.tsx`. The close control now honours the same locked/executing state as backdrop and Escape handling, preventing an inconsistent destructive-action modal state.
