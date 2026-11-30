# API & External Integrations Specification (API.md)

## 1. Overview

In its MVP configuration, the portfolio operates as a self-contained static web application with **no required backend API** and **zero client-side secrets**. It defines one clean optional HTTP integration contract (`VITE_CONTACT_ENDPOINT`) plus browser-native integrations (Web Audio API, Clipboard API, `mailto:`, and client-side `GLTFExporter`).

---

## 2. Optional Contact Transmission Endpoint

### `POST ${VITE_CONTACT_ENDPOINT}`
- **Purpose**: Deliver validated visitor inquiries from `src/pages/contact.jsx` to an email relay (e.g., Formspree, Web3Forms, or a custom serverless function).
- **Authentication**: Public submission endpoint protected by client-side honeypot (`website` field must be empty), server-side rate limiting, and origin/CORS allowlisting. **Never pass private API secrets from the browser.**

#### Request Headers
```http
Content-Type: application/json
Accept: application/json
```

#### Request Body
```json
{
  "name": "Alex Rivera",
  "email": "alex@example.com",
  "subject": "Full-Stack Role Inquiry",
  "message": "Hi Shubh, we would love to discuss a full-stack role with your team."
}
```

#### Validation Rules (Enforced Client-Side & Must Be Re-Enforced Server-Side)
| Field | Rule |
| :--- | :--- |
| `name` | Required, trimmed length `2–120` characters |
| `email` | Required, valid RFC-like email pattern (`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`) |
| `subject` | Optional, defaults to `"Portfolio Contact Inquiry"`, max `160` chars |
| `message` | Required, trimmed length `10–1000` characters |
| `website` (honeypot) | Must be empty; if populated, silently drop submission |

#### Success Response (`200 OK` or `201 Created`)
```json
{
  "ok": true,
  "message": "Transmission delivered"
}
```

#### Error Handling & Graceful Fallback
- Non-2xx status, network timeout, or unset `VITE_CONTACT_ENDPOINT`: The UI never loses the user's message. It transitions to `status = "ready"` and immediately surfaces:
  1. **Open Email App (`mailto:shubhsananse@gmail.com?subject=...&body=...`)** pre-populated with all entered fields.
  2. **Copy Inquiry** (using `navigator.clipboard.writeText` with a `textarea` + `document.execCommand("copy")` fallback).
  3. **Reset** button.

---

## 3. Static Asset Endpoints

| Path | Method | Content-Type | Purpose |
| :--- | :--- | :--- | :--- |
| `/` | `GET` | `text/html` | SPA entry document |
| `/favicon.svg` | `GET` | `image/svg+xml` | Isometric circuit favicon |
| `/shubh_sananse_resume.pdf` | `GET` | `application/pdf` | Direct resume PDF download |

---

## 4. Client-Side Browser & 3D Integrations

1. **Web Audio API (`src/hooks/useCircuitEffects.js`)**:
   - Synthesizes procedural sound effects (`playBootSequence`, `playHoverTick`, `playEnterWhoosh`, `playPortalFlash`, `playExitShockwave`, `playTransmitPulse`).
   - Strictly deferred until after the first user gesture to respect browser autoplay policies.
2. **Three.js `GLTFExporter` (`src/components/IsometricCircuitWorld.jsx`)**:
   - Exports either the active station group (`shubh_circuit_<stationId>.glb`) or the full circuit world (`shubh_isometric_circuit_world.glb`) as binary glTF 2.0 (`model/gltf-binary`) directly to the user's downloads folder for Blender import.
3. **External Profile Links**:
   - LinkedIn (`PROFILE.linkedin`), GitHub (`PROFILE.github`), and `mailto:${PROFILE.email}` — all external tabs enforce `target="_blank" rel="noopener noreferrer"`.

---

## 5. Rate Limiting, Privacy & Environment Variables

### Required Environment Variables
- **MVP**: None required.
- **Optional Live Email Relay**:
  - `VITE_CONTACT_ENDPOINT` — Public HTTPS submission URL only (configured in deployment platform environment settings, never containing private keys).
  - *(Server-side only, if building a custom API route)*: `MAIL_PROVIDER_API_KEY`, `CONTACT_RECIPIENT_EMAIL`, `ALLOWED_ORIGIN`.

### Rate Limiting (Recommended When Enabling a Custom Backend)
- Enforce `5 requests / 15 minutes` per hashed IP address at the edge/API layer.
- Reject payloads larger than `10 KB` and strip HTML tags server-side before forwarding to email.
