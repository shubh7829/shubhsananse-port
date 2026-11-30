# Shubh Sananse — Interactive 3D Isometric Circuit Portfolio

An interactive **3D Isometric Circuit Board Portfolio** built with **React 19**, **Vite 8**, **Tailwind CSS 3**, **Three.js**, and **Blender 4.x Python** scripts. A central microchip interconnects **8 animated 3D stations** (`WORKS`, `CONTACT`, `RESUME`, `ABOUT ME`, `SKILLS`, `EXPERIENCE`, `CREDENTIALS`, `BACKSTAGE`) via strictly 90° orthogonal PCB traces, native hardware MSAA rendering, full Dark & Light Mode parity, gesture-safe Web Audio sound effects, and live `.GLB` 3D export.

---

## Highlights

- **Interactive 3D Circuit World**: Central CPU, 3-stage boot sequence, 8 custom 3D monuments, dual bidirectional PCB data packets, smooth orbit/zoom/reset controls, and live 3D camera fly-ins.
- **8 Unique Articulated 3D Credential Robots**: Dedicated 4×2 terraced robot gallery (`NEXUS-AI`, `SCHOLAR-IT`, `CALC-BOT`, `QUANTUM-BOT`, `VOLT-MECH`, `IOT-DRONE`, `ROUTER-BOT`, `FIX-BOT`) with 3D click picking and keyboard (`ArrowLeft` / `ArrowRight`) navigation.
- **Zero-Blur HD Dark & Light Mode Parity**: Native hardware MSAA (`antialias: true`), WCAG AA+ contrast in both themes, persistent `localStorage` preferences, `REDUCED MOTION` support, and automatic **2D Circuit Schematic Fallback** if WebGL is unavailable.
- **Validated Contact Uplink Terminal**: Real-time field validation, honeypot spam guard, vertical 3D satellite dish transmission beam, optional `VITE_CONTACT_ENDPOINT` JSON `POST` with timeout, and pre-filled **Open Email App (`mailto:`)** + **Copy Inquiry**.
- **Print-Ready Resume & PDF Download**: Direct `/shubh_sananse_resume.pdf` download plus dedicated `@media print` stylesheet.
- **Blender 4.x Pipeline**: In-app `EXPORT 3D .GLB` (`GLTFExporter`) plus reproducible Python scripts in `blender/`.

---

## Tech Stack

- **Frontend**: React 19, Vite 8 (Rolldown), Tailwind CSS 3, `lucide-react`
- **3D & Audio**: Three.js (`RoundedBoxGeometry`, `RoomEnvironment`, `GLTFExporter`, `PCFShadowMap`), Web Audio API
- **Offline 3D Authoring**: Blender 4.x Python (`blender/build_circuit_assets.py`, `blender/build_credential_robots.py`)
- **Formatting**: Prettier 3

---

## Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Format & check code style
npm run format:check

# Build production bundle (outputs to dist/)
npm run build

# Preview production bundle locally
npm run preview
```

---

## Environment Variables (Optional)

Copy `.env.example` to `.env.local` if you want live server-side contact email delivery (otherwise the Contact terminal automatically uses pre-filled `mailto:` and clipboard copy):

```env
VITE_CONTACT_ENDPOINT=https://formspree.io/f/your-form-id
```

> Never place private API keys or secrets in `VITE_*` variables.

---

## Deployment (Go Live)

The built `dist/` bundle is 100% static and pre-configured for zero-config HTTPS hosting:

- **Vercel**: Import this GitHub repository → Framework preset `Vite` → Output directory `dist` (uses `vercel.json`).
- **Netlify**: Import this GitHub repository → Build command `npm run build` → Publish directory `dist` (uses `netlify.toml`).
- **Cloudflare Pages / GitHub Pages**: Build with `npm run build` and publish `dist/`.

---

## Documentation

Complete architecture, product, design, database, API, and audit docs live in [`docs/`](./docs/README.md):

- [`docs/PRD.md`](./docs/PRD.md) — Product Requirements
- [`docs/DESIGN.md`](./docs/DESIGN.md) — Design System & UX Tokens
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — System Architecture
- [`docs/DATABASE.md`](./docs/DATABASE.md) — Static & Phase 2 Data Schema
- [`docs/API.md`](./docs/API.md) — Contact Endpoint & Browser Integrations
- [`docs/AGENTS.md`](./docs/AGENTS.md) — Coding Rules & Standards
- [`docs/FINAL_AUDIT.md`](./docs/FINAL_AUDIT.md) — Production Readiness Audit
