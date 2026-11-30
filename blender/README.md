# Blender 3D Asset & Animation Pipeline

This folder contains the Blender 4.x procedural 3D generator (`build_circuit_assets.py`) for **Shubh Sananse's Isometric Circuit Portfolio**.

## What It Generates

Running the script builds beveled PBR 3D monuments with looping 120-frame keyframe animations for all 8 portfolio stations plus the central Quantum CPU Core:

- `public/models/cpu_core.glb` — Quantum CPU socket with counter-rotating gyroscopic rings & levitating crystal
- `public/models/works.glb` — Beveled server monoliths & spinning holographic project cube
- `public/models/contact.glb` — Sweeping parabolic telemetry dish & expanding signal rings
- `public/models/resume.glb` — Animated hinged archive vault door, levitating holographic CV & laser scanner
- `public/models/about.glb` — Dual-screen architect desk & spinning holographic wireframe globe
- `public/models/skills.glb` — Articulated robotic foundry arm & nested levitating icosahedron core
- `public/models/experience.glb` — Tilted holographic command table & 7 kinetic growth columns
- `public/models/credentials.glb` — Sovereign trophy prism & counter-rotating orbital halos
- `public/models/backstage.glb` — Stargate portal with sliding blast doors & rotating vortex iris

## Run in Blender

Generate all 8 main circuit stations + CPU core:
```powershell
blender --background --python blender/build_circuit_assets.py
```

Generate all 8 unique articulated Credentials 3D robots (`NEXUS-AI`, `SCHOLAR-IT`, `CALC-BOT`, `QUANTUM-BOT`, `VOLT-MECH`, `IOT-DRONE`, `ROUTER-BOT`, `FIX-BOT`):
```powershell
blender --background --python blender/build_credential_robots.py
```

## Export Live 3D Directly From the Browser to Blender

Even without Blender installed, click the **EXPORT .GLB** button in the portfolio HUD to download the active 3D station (or full circuit board) as a standard `.glb` file via Three.js `GLTFExporter`, then open it directly in Blender (`File → Import → glTF 2.0 (.glb/.gltf)`).

## Auto-Loading Blender Exports in the Web App

Drop any exported `<station>.glb` (e.g., `works.glb`, `contact.glb`, `skills.glb`, etc.) into `public/models/`. `IsometricCircuitWorld.jsx` automatically probes `/models/<station>.glb` with `GLTFLoader` and plays its embedded Blender `AnimationClip`s via `THREE.AnimationMixer` while falling back seamlessly to the built-in sculpted 3D rigs when `.glb` files are not present.
