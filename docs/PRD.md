# Product Requirements Document (PRD) — Shubh Sananse 3D Isometric Circuit Portfolio

## 1. Problem, Value Proposition & Target Users

### Problem
Standard 2D developer portfolios rarely demonstrate real-time frontend engineering craft, interactive 3D spatial design, accessibility rigor, and visual polish simultaneously. Recruiters and collaborators need a fast, memorable way to inspect projects, skills, credentials, resume, and contact channels without friction.

### Value Proposition
An interactive **3D Isometric Circuit Board Portfolio** for **Shubh Sananse** (Full-Stack Web Developer, UI/UX Designer, AI & Data Science M.Tech candidate) where a central microchip interconnects **8 animated 3D stations** (`WORKS`, `CONTACT`, `RESUME`, `ABOUT ME`, `SKILLS`, `EXPERIENCE`, `CREDENTIALS`, `BACKSTAGE`). Every station pairs a sculpted 3D monument with a high-contrast, keyboard-accessible interactive page, full Dark & Light Mode parity, optional Web Audio sound effects, Reduced Motion support, and Blender `.GLB` export.

### Target Users
- **Technical Recruiters & Hiring Managers**: Quickly evaluate skills, internship experience (Future Tech Innovation), education, certifications, and download/print the verified PDF resume.
- **Engineering Leads & Collaborators**: Inspect project architectures (7 case studies), filter by category, and send project inquiries via the Contact terminal.
- **Design & 3D Peers**: Explore the interactive 3D circuit choreography, 8 unique animated 3D credential robots, and export `.glb` assets for Blender.

---

## 2. Core User Journeys & User Stories

1. **Entry & Circuit Boot**:
   - *As a visitor*, I click **Enter Circuit** and watch the levitating cube dock onto the central CPU, spawning all 8 sculpted 3D monuments and igniting the 90° orthogonal PCB circuit paths.
2. **3D Circuit Exploration**:
   - *As a visitor*, I hover over any 3D monument to see its glowing electric-cyan floor pad and crisp `⌜ LABEL ⌟`, orbit via drag, zoom with mouse wheel, double-click to reset, and click any station to fly the camera smoothly into that station.
3. **Projects Inspection (`WORKS`)**:
   - *As a recruiter*, I filter all 7 projects (`All`, `Full-Stack`, `UI/UX & Frontend`, `3D & Creative`) and open any project's full architectural case study (`Overview`, `Problem`, `Solution & Architecture`, `Key Features`, `Challenges & Outcomes`).
4. **Credentials 3D Robot Gallery (`CREDENTIALS`)**:
   - *As a visitor*, I browse all 8 academic degrees, awards, and certifications represented by **8 distinct animated 3D robots** (`NEXUS-AI`, `SCHOLAR-IT`, `CALC-BOT`, `QUANTUM-BOT`, `VOLT-MECH`, `IOT-DRONE`, `ROUTER-BOT`, `FIX-BOT`) via 3D clicking, the 4×2 visual tile grid, or `ArrowLeft`/`ArrowRight` keys.
5. **Resume Download & Print (`RESUME`)**:
   - *As a hiring manager*, I review the structured CV, download `/shubh_sananse_resume.pdf`, or click **PRINT** for clean `@media print` output without 3D canvas clutter.
6. **Direct Inquiry (`CONTACT`)**:
   - *As a collaborator*, I fill out Name, Email, optional Subject, and Message with live validation; on submission, the 3D satellite dish fires a vertical cyan uplink beam and offers live endpoint delivery (when configured) plus instant pre-filled **Open Email App (`mailto:`)** and **Copy Inquiry**.
7. **Accessibility & Blender Export**:
   - *As a visitor*, I toggle **HIGH QUALITY**, **SOUND EFFECTS**, **LIGHT MODE**, and **REDUCED MOTION**, or click **EXPORT 3D .GLB** to download the active 3D scene for Blender.

---

## 3. Features & Functional Requirements

| ID | Feature | Requirement |
| :--- | :--- | :--- |
| FR-01 | Entry Gate & Boot Sequence | Full-screen entry overlay triggering a 3-stage 3D boot choreography (bypassed cleanly on direct hash URLs or Reduced Motion). |
| FR-02 | Interactive 3D Isometric Circuit | Real-time Three.js scene with central CPU, 8 evenly spaced 3D monuments, 90° orthogonal PCB traces, dual data packets, drag orbit, wheel zoom, double-click reset, and hover floor pads. |
| FR-03 | Hash Routing & History Sync | Deep-linking via `#/works`, `#/contact`, `#/resume`, `#/about`, `#/skills`, `#/experience`, `#/credentials`, `#/backstage` with `pushState`, `hashchange`, `popstate`, and `Escape` exit. |
| FR-04 | 8 Station Content Pages | Dedicated interactive views for Works (filter + case studies), Contact (validated form + uplink beam), Resume (PDF + print), About, Skills (22 verified skills with descriptions), Experience, Credentials (8 unique 3D robots), and Backstage (4 creative disciplines + inspection modal). |
| FR-05 | HUD Preferences | Persistent session toggles for `HIGH QUALITY`, `SOUND EFFECTS`, `LIGHT MODE`, and `REDUCED MOTION` plus live FPS meter. |
| FR-06 | Blender 3D Pipeline | In-app `GLTFExporter` (`EXPORT 3D .GLB`) plus Blender 4.x Python scripts (`blender/build_circuit_assets.py` & `blender/build_credential_robots.py`). |

---

## 4. Non-Functional Requirements

- **Performance**: Native hardware MSAA WebGL rendering (`devicePixelRatio` capped at `2`), recursive GPU geometry/material/texture disposal on unmount (zero leaks), vendor code-splitting (`three-vendor`, `react-vendor`), sub-2s production build.
- **Accessibility**: Keyboard focus outlines, `Escape` / Arrow key navigation, ARIA roles (`alert`, `status`, `aria-invalid`, `aria-live`), `prefers-reduced-motion` detection, WCAG-compliant contrast in both Dark Mode and Light Mode, and an automatic **2D Circuit Schematic Fallback** if WebGL is unavailable.
- **Browser Compatibility**: Modern Chromium, Firefox, Safari, and Edge with WebGL2/WebGL1 support.
- **Security & Privacy**: Zero client-side secrets, honeypot anti-spam field on Contact form, safe `rel="noopener noreferrer"` external links, no invasive analytics tracking.

---

## 5. Pages / Screens

1. **Entry Screen (`/`)**: Brand crest (`Station3DIcon`), title, and `Enter Circuit` button.
2. **3D Circuit Overview (`#/`)**: Interactive 3D octagonal circuit world + corner HUD + `EXPORT 3D .GLB` + quick links.
3. **Works (`#/works`)**: Category-filtered grid of 7 projects + expandable Case Study detail view.
4. **Contact (`#/contact`)**: Validated transmission terminal synced with the 3D parabolic dish uplink beam.
5. **Resume (`#/resume`)**: Structured CV panel with PDF download and print-ready CSS.
6. **About Me (`#/about`)**: Narrative bio and 3 core identity cards alongside the 3D workstation.
7. **Skills (`#/skills`)**: 4 categorized grids (22 verified skills) with interactive usage inspector.
8. **Experience (`#/experience`)**: Future Tech Innovation (FTI) internship timeline, responsibilities, and stack.
9. **Credentials (`#/credentials`)**: Detail card + 4×2 robot selector paired with 8 animated 3D robots in a terraced gallery.
10. **Backstage (`#/backstage`)**: 4 creative discipline cards (`PIANO`, `TABLA`, `CONCERTS`, `PHOTOGRAPHY`) with modal inspection.

---

## 6. Roles & Permissions

- **Public Visitor (Unauthenticated)**: Full read/explore access to all 8 stations, PDF resume download, `.GLB` export, and contact inquiry submission.
- **Site Owner (Shubh Sananse)**: Updates portfolio content via version-controlled source files (`src/data/portfolio.js`, `public/shubh_sananse_resume.pdf`) and optional deployment environment variable `VITE_CONTACT_ENDPOINT`.

---

## 7. Data Requirements

- **Static Verified Portfolio Dataset (`src/data/portfolio.js`)**: `PROFILE` (bio, identities, education, experience, 4 skill groups, 3 certifications, 3 achievements, 4 backstage items), `ALL_CREDENTIALS` (8 items), `PROJECTS` (7 detailed case studies), and `STATIONS` (8 3D station definitions with coordinates, 90° trace points, label offsets, and camera focus vectors).
- **Static Assets (`public/`)**: `shubh_sananse_resume.pdf`, `favicon.svg`, and optional Blender-exported `.glb` assets in `public/models/`.
- **Transient Client State**: Active station, hover state, UI toggles, contact form draft/validation state.

---

## 8. Integrations

- **Web Audio API** (`src/hooks/useCircuitEffects.js`): Procedural boot, hover, enter, portal, exit shockwave, and transmission sounds gated safely behind user gesture unlock.
- **Optional Contact Dispatch Endpoint** (`VITE_CONTACT_ENDPOINT`): Standard JSON `POST` (compatible with Formspree, Web3Forms, or custom serverless handler) with graceful fallback to `mailto:` and clipboard copy.
- **Blender 4.x glTF 2.0 Pipeline**: Three.js `GLTFExporter` + `blender/build_circuit_assets.py` & `blender/build_credential_robots.py`.

---

## 9. Loading, Empty & Error States

- **Loading**: `CyanScreenTransition` progress bar for `WORKS` and `BACKSTAGE` portal transitions; `TRANSMITTING...` disabled button state during contact dispatch; `EXPORTING...` indicator during `.GLB` generation.
- **Empty**: Project category filters always evaluate cleanly against `PROJECTS`; fallback copy for any unmapped skill description.
- **Error**: WebGL failure seamlessly renders the accessible **2D Circuit Schematic Fallback**; Contact form displays inline field errors and `role="alert"` banners; Clipboard API failures fall back to `document.execCommand("copy")` or clear user guidance.

---

## 10. MVP Scope, Out-of-Scope & Success Criteria

### MVP Scope (Completed)
- All 8 3D stations + 8 unique animated 3D credential robots + 90° orthogonal PCB traces.
- Full Dark & Light Mode parity, crisp 3D isometric UI icons, validated Contact form with 3D beam, PDF resume & print CSS, Blender `.GLB` export & scripts.

### Out of Scope (Future Phases)
- Admin CMS / login dashboard (not needed for a single-owner static portfolio).
- Server-side database storage for contact messages unless a backend endpoint is explicitly added later.
- Real-time multiplayer or user accounts.

### Assumptions & Decisions Requiring Owner Approval
- *Assumption*: Portfolio remains statically hosted (Vercel/Netlify/Cloudflare Pages) with `mailto:` + copy fallback until `VITE_CONTACT_ENDPOINT` is supplied.
- *Decision Flag*: Provide verified public GitHub repository URLs and live demo URLs in `src/data/portfolio.js` when ready to link directly from `WORKS` case studies.

### Success Criteria
- Zero console errors, zero uncaught exceptions, zero build warnings.
- Smooth interactive 3D rendering in both Dark Mode and Light Mode.
- 100% keyboard/screen-reader usability for contact submission, resume download, and station navigation.
