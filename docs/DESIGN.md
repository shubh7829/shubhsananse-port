# Design System & UX Specification (DESIGN.md)

## 1. Visual Direction & Design Principles

### Aesthetic Identity
**Precision Architectural Isometric Circuit**: Matte-obsidian anodized hardware, brushed titanium/chrome bevels, crisp electric-cyan circuit traces, and razor-sharp geometric typography — inspired by high-craft CAD schematics and Blender studio renders.

### Core Principles
1. **Razor-Sharp HD Clarity Over Blurry Glow**: Native hardware MSAA rendering (`antialias: true`) with zero full-screen bloom haze and zero CSS `drop-shadow` icon blur.
2. **Full Dark & Light Mode Parity**: Both themes must maintain strong visual hierarchy, legible accent contrast, and solid opaque panel readability (`bg-*/95`).
3. **Spatial Continuity**: Every station page coexists with its live 3D monument via choreographed camera framing (left card ↔ right 3D sculpture, or right card ↔ left 3D sculpture).
4. **Honest Motion**: Smooth, purposeful kinetic feedback (hover floor pads, swinging doors, animated 3D robots, satellite uplink beam) that instantly respects `REDUCED MOTION`.

---

## 2. Color Tokens & Typography

### Dark Mode Palette (Default)
| Token | Hex / Value | Usage |
| :--- | :--- | :--- |
| Canvas / Void | `#090b0f` / `#07090d` | App shell & matte obsidian PCB floor |
| Grid Lines | `#1a1f29` | Isometric floor schematic lines |
| Primary Surface | `#0a1019` (`95%` opacity) | Floating station cards & modals |
| Recessed Input | `#090c12` (`90%` opacity) | Form fields, inner skill/robot tiles |
| Electric Cyan Accent | `#78f6ff` / `#67f2ff` | Active states, traces, hover pads, primary highlights |
| Primary Text | `#f1f5f9` (`slate-100`) | Body copy & headings |
| Secondary Text | `#94a3b8` (`slate-400`) | Metadata, subtitles, counters |
| Error | `#f87171` / `red-500` | Validation alerts |

### Light Mode Palette
| Token | Hex / Value | Usage |
| :--- | :--- | :--- |
| Canvas / Paper | `#eaf0f6` | App shell & light schematic floor |
| Grid Lines | `#c5d3e3` | Subtle architectural blueprint grid |
| Primary Surface | `#ffffff` (`95%` opacity) | Floating station cards & modals |
| Recessed Input | `#f8fafc` (`slate-50`) | Form inputs & resting tiles |
| Deep Sky Accent | `#0369a1` (`sky-700`) / `#0284c7` (`sky-600`) | High-contrast interactive accents & traces |
| Primary Text | `#0f172a` (`slate-900`) | Headings & body copy |
| Secondary Text | `#475569` (`slate-600`) | Metadata & helper captions |
| Error | `#b91c1c` (`red-700`) | High-contrast light mode error alerts |

### Typography System (Google Fonts in `index.html`)
- **Display / Monument Titles**: `Antonio` (`600`, `700`), uppercase, wide tracking (`0.04em–0.16em`).
- **Card / Project Sub-Display**: `Chakra Petch` (`600`, `700`).
- **Technical HUD / Labels / Badges**: `Space Mono` (`400`, `700`) & `JetBrains Mono` (`400`, `600`, `700`), uppercase `10px–12px` with `0.14em–0.22em` tracking.
- **Body Copy**: `Plus Jakarta Sans` (`400`, `500`, `600`, `700`), `12px–14px`, relaxed line height.

---

## 3. Spacing & Layout System

- **Viewport-Locked 3D Canvas**: Full-screen `w-screen h-screen overflow-hidden` root hosting the WebGL canvas at base z-index.
- **Z-Index Layers**:
  - `z-[6500]`: Station overlay containers (`pointer-events-none` outer shell, `pointer-events-auto` inner cards so 3D interaction remains unobstructed).
  - `z-[7200]`: `CyanScreenTransition` portal overlay.
  - `z-[7500]`: Fixed corner HUD (Top-Left Brand, Top-Center Active Station Badge, Top-Right FPS/EXIT, Bottom-Left Toggles + Export, Bottom-Center Links, Bottom-Right Open to Work CTA).
  - `z-[7800]`: Backstage inspection modal.
  - `z-[9500]`: Entry Gate overlay.
- **Safe Clearance**: All station panels enforce `pt-20 pb-24` and `max-h-[76vh] overflow-y-auto` so scrollable cards never collide with top/bottom HUD chrome.

---

## 4. Reusable Components

- **`Station3DIcon` (`src/components/Station3DIcon.jsx`)**: Crisp vector 3D isometric animated emblems across 21 variants (`cpu`, `works`, `contact`, `resume`, `about`, `skills`, `experience`, `credentials`, `backstage`, `piano`, `tabla`, `concerts`, `photography`, `ai_neural`, `grad_cap`, `abacus`, `atom`, `tesla_coil`, `iot_hub`, `net_globe`, `gears`).
- **`.neon-border-dark` / `.neon-btn-dark`**: Crisp 1px cyan hairline borders + deep dark elevation shadows (zero fuzzy blue aura).
- **`.circuit-grid-dark` / `.circuit-grid-light`**: Subtle `36px` blueprint grid backdrops for full-viewport pages (`Works`, `Backstage`).
- **`CyanScreenTransition`**: Theme-aware portal loading bar between the 3D board and full-page stations.

---

## 5. Navigation & Forms

- **Spatial + Direct Navigation**: Click any 3D monument on the board, use bottom-bar shortcuts (`RESUME`, `OPEN TO WORK`), or visit hash routes directly (`#/works`, `#/credentials`, etc.). `EXIT` button or `Escape` returns cleanly to `#/`.
- **Forms (`ContactPage`)**: Clear uppercase monospace labels, explicit required markers (`*`), live character counter (`0 / 1000`), per-field inline validation errors (`aria-invalid`), honeypot anti-spam field, loading/transmitting state, and multi-channel action buttons (`Open Email App`, `Copy Inquiry`, `Reset`).

---

## 6. Loading, Empty & Error States

- **Loading**: Animated horizontal load bar (`CyanScreenTransition`), disabled submit CTA (`TRANSMITTING...`), GLB button feedback (`EXPORTING...` → `SAVED <file>.glb`).
- **Error**: High-contrast red alert banners (`role="alert"`), red border field highlights, and automatic 2D Circuit Schematic Fallback if WebGL fails to initialize.

---

## 7. Interactions & Animations

- **3D Choreography**: Smooth lerp camera fly-in (`0.085` alpha), 3-stage boot sequence (cube dock → 8 spawn blocks → progressive 90° trace ignition), solid cyan hover floor pads, dual bidirectional trace packets, 8 animated 3D robots in Credentials, and vertical telemetry beam on Contact form submission.
- **UI Motion**: Crisp `pageReveal` (`400ms cubic-bezier(0.16, 1, 0.3, 1)`), subtle hover lift on cards (`-translate-y-1`), and lightweight SVG keyframe loops (`.iso3d-float`, `.iso3d-pulse`, `.iso3d-spin-slow`, `.iso3d-scan`, `.iso3d-bar`).

---

## 8. Responsive & Print Behavior

- **Mobile / Tablet (`< lg`)**: Full-width station panels (`w-full`) with smooth vertical scrolling; bottom-center `LINKS` bar hides gracefully below `lg` to preserve touch clearance.
- **Desktop (`>= lg`)**: Asymmetric split framing (`max-w-[400px]` left or `lg:w-[52%]` right) keeping every 3D monument unobstructed.
- **Print (`@media print`)**: Hides WebGL canvas, header, and `.hud-no-print` bars; expands `.resume-printable` cleanly onto white paper.

---

## 9. Accessibility Requirements

- `focus-visible` 2px solid `#38bdf8` outlines on all interactive controls.
- `[data-reduced-motion="true"]` disables CSS transitions/animations and snaps 3D camera transitions immediately.
- Keyboard controls: `Escape` closes modals → project details → exits active station; `ArrowLeft`/`ArrowRight` cycles through the 8 Credentials robots.
- Strict WCAG AA+ contrast in both Dark Mode (`#78f6ff` on `#0a1019`) and Light Mode (`#0369a1` on `#ffffff`).

---

## 10. Page-Level Layout Guidance

- **Left-Aligned Panels** (3D monument framed on Right): `CONTACT`, `RESUME`, `CREDENTIALS`.
- **Right-Aligned Panels** (3D monument framed on Left): `ABOUT ME`, `SKILLS`.
- **Split Grid Overlay**: `EXPERIENCE` (4-col metadata + 8-col achievements).
- **Full-Viewport Blueprint Pages**: `WORKS` (3-column project grid + full-width case study), `BACKSTAGE` (4-column creative cards + centered inspection modal).
