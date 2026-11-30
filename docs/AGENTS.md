# Coding Agent Rules & Project Standards (AGENTS.md)

Use `docs/PRD.md`, `docs/DESIGN.md`, `docs/ARCHITECTURE.md`, `docs/DATABASE.md`, and `docs/API.md` as the single source of truth before modifying any code.

---

## 1. Mandatory Pre-Edit Inspection
- Always read the relevant files and `package.json` before making changes.
- Verify whether a helper, icon variant (`Station3DIcon.jsx`), texture generator (`circuitTextures.js`), or data structure (`src/data/portfolio.js`) already exists before introducing new code.
- Never rewrite unrelated modules or alter verified profile facts (`PROFILE`, `PROJECTS`, `ALL_CREDENTIALS`).

## 2. Code Quality, Naming & Folder Discipline
- Keep components in `src/components/`, station pages in `src/pages/`, hooks in `src/hooks/`, static data in `src/data/`, and Blender scripts in `blender/`.
- Use `PascalCase` for React components (`IsometricCircuitWorld.jsx`, `Station3DIcon.jsx`), `camelCase` for utility modules/hooks (`circuitTextures.js`, `useCircuitEffects.js`), and lowercase route slugs for station page files (`works.jsx`, `credentials.jsx`, etc.).
- Remove unused imports and unreachable code (e.g., stray `return null;` after an unconditional `return`).
- Run `npm run format:check` (or `npm run format`) before finalizing changes.

## 3. Styling, Dark/Light Parity & Zero-Blur Rules
- **Valid Tailwind v3 Opacity Only**: Always use standard Tailwind opacity steps (`/95`, `/90`, `/85`, `/80`) or explicit arbitrary syntax (`/[0.94]`). Never use invalid suffixes like `/94` or `/96`, which silently render transparent.
- **Contrast Parity**: Every component accepting `lightMode` MUST use high-contrast Dark Mode accents (`#78f6ff` on `#0a1019`) AND high-contrast Light Mode accents (`text-sky-700` / `bg-slate-900` on `bg-white/95`).
- **Zero Blur**: Never add CSS `drop-shadow` blur on icons or full-screen `UnrealBloomPass` post-processing over the WebGL canvas; preserve native hardware MSAA rendering (`renderer.render(scene, camera)`).

## 4. Three.js & GPU Safety Rules
- **Strict 90° Orthogonal PCB Traces**: Every segment in `STATIONS[*].tracePoints` MUST vary strictly along X **or** strictly along Z — never diagonally.
- **Complete GPU Disposal**: Any geometry, material, texture, or render target added to the 3D scene MUST be disposed cleanly via `disposeSceneGraph(scene)` on cleanup.
- **Shadow Maps & glTF Compatibility**: Use `THREE.PCFShadowMap` (never removed `PCFSoftShadowMap`) and `MeshStandardMaterial` / `MeshBasicMaterial` for clean `GLTFExporter` `.glb` exports.
- **Pointer Isolation**: Raycast clicks in `onPointerUp` MUST verify `e.target === renderer.domElement` so clicks on HTML overlays never bleed through to the 3D scene.
- **Web Audio Gesture Gate**: Never instantiate or resume `AudioContext` prior to a user gesture.

## 5. Dependency & Security Discipline
- Do not add third-party packages when React, Tailwind, `lucide-react`, or Three.js JSM addons already solve the problem cleanly.
- Never hardcode API keys, tokens, or credentials in client files. Only public endpoint URLs may use the `VITE_` prefix.
- All external links opening in a new tab MUST include `rel="noopener noreferrer"`.

## 6. Testing & Verification Requirements
- Every change MUST pass:
  1. `npm run format:check`
  2. `npm run build` (zero errors, zero warnings)
  3. `python -m py_compile blender/*.py` (when touching Blender scripts)
  4. Runtime/visual check in Dark Mode and Light Mode when editing 3D scenes, layout, or styling.
- Keep `vite.config.js` `cssMinify: false` intact on Windows environments where Lightning CSS native binaries are blocked.
