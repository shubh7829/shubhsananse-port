# Agent Instructions — Shubh Sananse 3D Isometric Circuit Portfolio

Before modifying any code in this repository, read the complete specification suite in `docs/`:

- **Coding Rules (Mandatory)**: `docs/AGENTS.md`
- **Product Requirements**: `docs/PRD.md`
- **Design System & UX**: `docs/DESIGN.md`
- **System Architecture**: `docs/ARCHITECTURE.md`
- **Data Model & Schema**: `docs/DATABASE.md`
- **API & Integrations**: `docs/API.md`

## Critical Non-Negotiable Rules (Quick Summary)
1. **Valid Tailwind v3 Opacities Only**: Use standard multiples of 5 (`/95`, `/90`, `/85`, `/20`, `/15`) or arbitrary `/[0.94]`. Never use invalid suffixes like `/92`, `/94`, `/18`, or `/12`.
2. **Zero-Blur HD Clarity**: Never add CSS `drop-shadow` blur on icons or `UnrealBloomPass` / `EffectComposer` over the WebGL canvas; preserve native hardware MSAA rendering in both Dark and Light modes.
3. **Strict 90° Orthogonal PCB Traces**: Every segment in `STATIONS[*].tracePoints` (`src/data/portfolio.js`) must vary strictly along X or strictly along Z — never diagonally.
4. **GPU & Audio Safety**: Use `THREE.PCFShadowMap`, glTF-friendly materials (`MeshStandardMaterial` / `MeshBasicMaterial`), full `disposeSceneGraph(scene)` cleanup, `e.target === renderer.domElement` pointer isolation, and gesture-gated Web Audio with unmount cleanup.
5. **Security & Verification**: Never commit secrets or `.env` files; enforce `rel="noopener noreferrer"` on external links; verify every edit with `npm run format:check`, `npm run build`, and `python -m py_compile blender/*.py` (when editing Blender scripts).
