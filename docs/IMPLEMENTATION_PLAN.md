# Implementation Plan (IMPLEMENTATION_PLAN.md)

Ordered, phase-by-phase build and evolution plan grounded in `PRD.md`, `DESIGN.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API.md`, and `AGENTS.md`.

---

## Phase 1 — Project Foundations & Design System *(Completed)*
- **Goal**: Establish runnable React 19 + Vite 8 + Tailwind CSS 3 + Three.js + Prettier foundation with fonts, favicon, and accessibility utilities.
- **Tasks**: Configure `package.json`, `vite.config.js` (vendor chunking), `tailwind.config.js`, `index.html`, `public/favicon.svg`, `src/styles.css` (print CSS, reduced motion, crisp animations).
- **Completion Criteria**: `npm run build` and `npm run format:check` pass with zero warnings.

## Phase 2 — Verified Portfolio Data & Audio Engine *(Completed)*
- **Goal**: Centralize verified profile, projects, credentials, and 3D spatial layout plus gesture-safe procedural audio.
- **Modules**: `src/data/portfolio.js`, `src/hooks/useCircuitEffects.js`.
- **Tests**: Schema assertions verifying 8 stations, 7 projects, 8 credentials, 90° orthogonal trace points, and zero AudioContext autoplay warnings.

## Phase 3 — HD 3D Isometric Circuit World & Blender Pipeline *(Completed)*
- **Goal**: Build the native-MSAA Three.js circuit world with central CPU, 8 evenly spaced monuments, 90° PCB traces, supersampled labels, live HUD screens, hover pads, `.GLB` exporter, and Blender 4.x Python generators.
- **Modules**: `src/components/IsometricCircuitWorld.jsx`, `src/components/circuitTextures.js`, `src/components/credentialMonuments.js`, `blender/build_circuit_assets.py`, `blender/build_credential_robots.py`.
- **Tests**: Live headless Chrome screenshots in Dark & Light modes, zero WebGL warnings, verified `.GLB` export, and `py_compile` checks on Blender scripts.

## Phase 4 — Interactive Station Pages, 3D Icons & Contact Terminal *(Completed)*
- **Goal**: Deliver all 8 themed station pages with full Dark/Light contrast parity, 21 animated 3D isometric icons, 8 interactive 3D credential robots, printable PDF resume, and validated Contact Form synced to the 3D satellite uplink beam.
- **Modules**: `src/App.jsx`, `src/components/Station3DIcon.jsx`, `src/components/CyanScreenTransition.jsx`, `src/pages/*.jsx`.
- **Tests**: SSR render tests across all 8 stations in Dark & Light modes, live Contact validation & submission check, and keyboard navigation (`Escape`, `ArrowLeft`/`ArrowRight`).

## Phase 5 — Spec-Driven Hardening & Production Polish *(Completed)*
- **Goal**: Close every functional, visual, architectural, schema, API, and coding-rule gap identified across `PRD.md`, `DESIGN.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API.md`, and `AGENTS.md`.
- **Completed Tasks**:
  1. Added `src/components/ErrorBoundary.jsx`, SEO/OpenGraph/`<noscript>` metadata in `index.html`, `.env.example`, and `.env*` gitignore protection.
  2. Added `localStorage` preference persistence (`shubh_portfolio_prefs_v1`), dynamic per-station `document.title`, unknown-hash normalization, and an accessible `STATIONS` quick-nav menu (`role="menu"`).
  3. Fixed 6 invalid Tailwind v3 opacity suffixes, upgraded Contact Light Mode inline errors to WCAG `#b91c1c` + `aria-describedby`, added `role="dialog"` / `aria-modal` to Backstage modal, added `aria-pressed` / `aria-live` semantics, added Dark/Light custom scrollbars, halted `.iso3d-*` animations in Reduced Motion, and cleared mobile (`390×844`) HUD overlap.
  4. Added WebGL `webglcontextlost`/`webglcontextrestored` recovery, `visibilitychange` GPU pause, `Station3DIcon`-enhanced 2D fallback, and `AudioContext.close()` teardown on unmount.
  5. Cleaned all 7 `PROJECTS` outcomes, replaced placeholder notes with typed `repoUrl` / `liveUrl` schema fields wired into `WorksPage` (with `GitHub Profile ↗`, optional `Live Demo ↗`, and `Discuss This Project →`), and fixed `DATABASE.md` ER diagram `ip_hash` type.
  6. Enforced `API.md` max-length bounds (`120 / 254 / 160 / 1000`), added a `10s` `AbortController` fetch timeout on `VITE_CONTACT_ENDPOINT`, fixed cascading `copyInquiry()` clipboard fallback, and wired root `AGENTS.md`.
- **Completion Criteria**: Verified via automated `verify_prd`, `verify_design`, `verify_arch`, `verify_database`, `verify_api`, `verify_agents`, `verify_app`, Prettier, Vite build, and Blender `py_compile` — 0 errors, 0 warnings, 0 violations.

## Phase 6 — Live Deployment & Post-Launch Content *(Next Recommended Phase)*
- **Goal**: Publish `dist/` to HTTPS CDN hosting and optionally populate per-project repository/demo URLs and a live contact email relay.
- **Tasks**:
  1. *(Optional)* Add individual project `repoUrl` and `liveUrl` HTTPS links in `PROJECTS` (`src/data/portfolio.js`) as each repository/demo goes live (cards already default cleanly to `PROFILE.github`).
  2. *(Optional)* Add a static social preview image (`public/og-preview.png`) + `<meta property="og:image">` in `index.html`.
  3. *(Optional)* Configure `VITE_CONTACT_ENDPOINT` (Formspree / Web3Forms / serverless endpoint) in your hosting platform's environment variables.
  4. Deploy `dist/` to Vercel, Netlify, or Cloudflare Pages over HTTPS and confirm HTTP 200 across `/`, `/favicon.svg`, and `/shubh_sananse_resume.pdf`.

---

### Recommended Next Task
Deploy `dist/` to Vercel, Netlify, or Cloudflare Pages (and optionally set `VITE_CONTACT_ENDPOINT` plus any per-project `repoUrl`/`liveUrl` links in `src/data/portfolio.js`).
