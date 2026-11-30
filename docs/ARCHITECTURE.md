# System Architecture (ARCHITECTURE.md)

## 1. Recommended Tech Stack & Reasoning

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| UI Framework | **React 19** | Declarative HUD, station overlays, and reactive state synced with the 3D scene via refs without re-mounting WebGL. |
| Build Tool | **Vite 8 (Rolldown)** | Sub-2s builds, instant HMR, native ESM, and clean vendor chunk splitting (`three-vendor`, `react-vendor`). |
| 3D Graphics | **Three.js (`three`)** | Direct scene-graph control, `RoundedBoxGeometry`, `RoomEnvironment` PMREM reflections, `GLTFExporter`, native hardware MSAA, and deterministic GPU disposal. |
| Styling | **Tailwind CSS 3 + Custom CSS** | Consistent spacing/responsive utilities paired with lightweight SVG motion keyframes and `@media print` rules. |
| Icons | **Custom `Station3DIcon` SVG + `lucide-react`** | Zero-blur isometric 3D emblems for stations/credentials paired with crisp UI utility icons. |
| 3D Authoring | **Blender 4.x Python (`bpy`)** | Offline procedural `.blend` & `.glb` asset/animation pipeline matching the runtime 3D monuments and 8 credential robots. |
| Formatting | **Prettier 3** | Deterministic code style across JS, JSX, CSS, JSON, and HTML. |

---

## 2. Frontend & Optional Backend Architecture

### MVP Architecture (Static SPA)
A zero-server client-side SPA that loads rapidly from any static CDN (Vercel, Netlify, Cloudflare Pages, GitHub Pages). All portfolio data is bundled statically from `src/data/portfolio.js`, with WebGL running in a single persistent canvas managed by `IsometricCircuitWorld.jsx`.

### Optional Future Backend Boundary
Contact form submission checks `import.meta.env.VITE_CONTACT_ENDPOINT`. When configured, the frontend sends a validated HTTPS `POST` JSON payload to a lightweight serverless endpoint (or managed form relay). When unset, the client seamlessly offers pre-filled `mailto:` and clipboard copy — keeping the MVP 100% functional with zero backend maintenance.

---

## 3. Data Flow

1. **Top-Level State (`src/App.jsx`)**: Owns `entered`, `bootStartTime`, `activeStationId`, `hoveredStationId`, `activeCredentialIndex`, `selectedProjectSlug`, `highQuality`, `soundEffects`, `lightMode`, `reducedMotion`, `exitShockwaveTrigger`, `contactTransmitTrigger`, and `fps`.
2. **React → Three.js Bridge**: `IsometricCircuitWorld.jsx` mirrors fast-changing props into `stateRef` and `callbacksRef`, ensuring the WebGL renderer ONLY rebuilds when `highQuality` or `lightMode` changes — never during hover, navigation, or credential selection.
3. **Three.js → React Events**: Pointer raycasting on `interactiveHitboxes` (overview) and `credentialHitboxes` (Credentials gallery) invokes `onHoverStation`, `onSelectStation`, and `onSelectCredentialIndex`.
4. **Contact → 3D Uplink**: Valid form submission in `ContactPage` calls `onContactTransmit()`, incrementing `contactTransmitTrigger` and playing `playTransmitPulse()`, which locks the 3D parabolic dish upright and fires a 2.2s vertical cyan telemetry beam.

---

## 4. Folder Structure

```text
├── blender/
│   ├── README.md                      # Blender pipeline & GLB export instructions
│   ├── build_circuit_assets.py        # Blender 4.x generator for CPU + 8 stations
│   └── build_credential_robots.py     # Blender 4.x generator for 8 articulated robots
├── docs/                              # Project specifications & 20 vibecoding prompts
├── public/
│   ├── favicon.svg                    # Isometric circuit SVG favicon
│   └── shubh_sananse_resume.pdf       # Downloadable verified PDF resume
├── src/
│   ├── App.jsx                        # Root layout, hash routing, HUD, audio wiring
│   ├── main.jsx                       # React root mount
│   ├── styles.css                     # Tailwind directives, crisp animations, print CSS
│   ├── components/
│   │   ├── CyanScreenTransition.jsx   # Portal loading overlay
│   │   ├── ErrorBoundary.jsx          # React runtime crash recovery boundary
│   │   ├── IsometricCircuitWorld.jsx  # Persistent Three.js 3D scene & render loop
│   │   ├── Station3DIcon.jsx          # 21 crisp animated 3D isometric SVG icons
│   │   ├── circuitTextures.js         # Supersampled CanvasTextures (labels, badges, HUDs)
│   │   └── credentialMonuments.js     # 8 unique articulated animated 3D robots
│   ├── data/
│   │   └── portfolio.js               # Verified profile, projects, credentials & 3D layout
│   ├── hooks/
│   │   └── useCircuitEffects.js       # Gesture-gated Web Audio synthesizer
│   └── pages/
│       ├── StationPageContent.jsx     # Dynamic station page router
│       ├── about.jsx                  # About Me view
│       ├── backstage.jsx              # Creative Backstage cards & modal
│       ├── contact.jsx                # Validated transmission terminal
│       ├── credentials.jsx            # 4x2 robot selector & detail card
│       ├── experience.jsx             # Internship timeline & stack
│       ├── resume.jsx                 # Printable CV & PDF download
│       ├── skills.jsx                 # 4-category interactive skill inspector
│       └── works.jsx                  # Project filter grid & case study view
├── .env.example                       # Public environment variable template
├── index.html                         # Document shell, SEO metadata & Google Fonts
├── package.json                       # Dependencies & scripts
├── tailwind.config.js                 # Tailwind content paths
└── vite.config.js                     # Vite 8 Rolldown build & vendor chunking
```

---

## 5. Database & Authentication Boundaries

- **MVP**: No runtime database or authentication required (public read-only portfolio). See `DATABASE.md` for the structured static data schema and optional future inquiry/analytics persistence design.
- **Security**: No credentials or tokens exist in client code. If an external contact endpoint is configured later, API keys/mail credentials must reside exclusively server-side.

---

## 6. Environment Configuration

| Variable | Scope | Required | Purpose |
| :--- | :--- | :--- | :--- |
| `VITE_CONTACT_ENDPOINT` | Client (public URL only) | Optional | HTTPS endpoint receiving Contact Form JSON `POST` payloads. Never put secret keys here. |

---

## 7. Error Handling & Resource Safety

- **React Error Boundary**: `<App />` is wrapped in `src/components/ErrorBoundary.jsx` to recover gracefully from unexpected runtime UI errors with a clean reload terminal.
- **WebGL Graceful Degradation & Context Loss**: Scene initialization is wrapped in `try/catch`; on failure, all allocated objects are disposed and `webglSupported` flips to `false`, rendering the accessible **2D Circuit Schematic Fallback** with `Station3DIcon` emblems. `webglcontextlost` / `webglcontextrestored` and `visibilitychange` listeners pause rendering safely when the GPU context is interrupted or the tab is backgrounded.
- **GPU Memory Hygiene**: `disposeSceneGraph(scene)` traverses every mesh, geometry, material, and texture on unmount, alongside `envRT.dispose()`, `pmremGenerator.dispose()`, `renderer.dispose()`, and full DOM/window listener removal.
- **Audio Safety**: `useSynthAudio` defers `AudioContext` creation until after a verified user gesture (`pointerdown`/`keydown` or `navigator.userActivation.hasBeenActive`) and closes the `AudioContext` cleanly on unmount.
- **Pointer Guard**: `onPointerUp` checks `e.target === renderer.domElement` so clicks on HTML overlay buttons never raycast through to 3D hitboxes.

---

## 8. Testing & Deployment Approach

- **Verification**:
  - `npm.cmd run format:check` — Prettier formatting check.
  - `npm.cmd run build` — Production Rolldown bundle verification (zero warnings).
  - Automated SSR rendering checks across all 8 pages in Dark & Light modes + Three.js module instantiation.
  - Headless Chrome CDP E2E checks verifying zero console errors, Contact form validation/submission, `.GLB` export, and visual screenshots.
  - `python -m py_compile blender/*.py` — Blender script syntax validation.
- **Deployment**: Build via `npm run build` and deploy `dist/` to any HTTPS static host (Vercel, Netlify, or Cloudflare Pages). Note: `vite.config.js` disables Lightning CSS native minification (`cssMinify: false`) for local Windows application-control compatibility; standard PostCSS/Tailwind output remains compact (~8.5 kB gzipped).
