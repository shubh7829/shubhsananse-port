# Database & Data Model Specification (DATABASE.md)

## 1. Storage Strategy

### Current MVP (Static Structured Data Store)
For a single-owner interactive portfolio with zero user accounts, a runtime database server would add unnecessary latency, cost, and operational overhead. All portfolio content is stored as version-controlled, structured JavaScript modules in `src/data/portfolio.js` and static files in `public/`.

### Optional Future Persistence (Phase 2 — Contact Inquiries)
If live server-side inquiry logging is enabled later (via a serverless API backed by **PostgreSQL / Supabase**), only a single minimal `contact_inquiries` table is required.

---

## 2. MVP Static Data Entities (`src/data/portfolio.js`)

### `PROFILE` (Singleton Object)
| Field | Type | Constraints |
| :--- | :--- | :--- |
| `name` | `string` | Required, non-empty |
| `subtitle` | `string` | Required |
| `headline` | `string` | Required |
| `email` | `string` | Valid email format |
| `phone` | `string` | Formatted display string |
| `location` | `string` | City/State/Country |
| `linkedin` | `string (URL)` | Valid HTTPS URL |
| `github` | `string (URL)` | Valid HTTPS URL |
| `aboutNarrative` | `string[]` | 1+ narrative paragraphs |
| `identities` | `Identity[]` | `{ index, title, subtitle, description }` |
| `education` | `Education[]` | `{ id, quote, role }` |
| `experience` | `Experience[]` | `{ code, company, role, mode, duration, summary, bullets[], stack[] }` |
| `skillsGroups` | `SkillGroup[]` | `{ title, items[] }` (4 groups, 22 verified skills) |
| `certifications` | `Credential[]` | `{ id, code, label, role, quote, detail }` |
| `achievements` | `Credential[]` | `{ id, code, label, role, quote, detail }` |
| `backstageItems` | `BackstageItem[]` | `{ index, badge, title, subtitle, description }` |

### `ALL_CREDENTIALS` (Array of 8 `Credential` Records)
- Primary identifier: `id` (unique string: `mtech-edu`, `btech-edu`, `ucmas`, `jee-main`, `xenesis`, `nptel-iot`, `nptel-cn`, `appliance-repair`).
- Maps 1:1 to a custom 3D robot builder in `src/components/credentialMonuments.js` and a 3D icon variant in `src/components/Station3DIcon.jsx`.

### `PROJECTS` (Array of 7 `Project` Records)
- Primary identifier: `slug` (unique URL-safe string).
- Fields: `index`, `slug`, `title`, `tagline`, `category` (`Full-Stack` | `UI/UX & Frontend` | `3D & Creative`), `stack[]`, `overview`, `problem`, `solution`, `architecture`, `features[]`, `challenges`, `outcomes`, `repoUrl` (`string | null`), `liveUrl` (`string | null`).

### `STATIONS` (Array of 8 `Station` Spatial Records)
- Primary identifier: `id` (unique route slug matching `StationPageContent.jsx` keys).
- Fields: `id`, `label`, `subtitle`, `pos: [x, y, z]`, `labelOffset: [x, y, z]`, `tracePoints: [x, y, z][]` (strictly orthogonal 90° segments), `camFocus: { pos: [x, y, z], look: [x, y, z] }`.

---

## 3. Optional Phase 2 Relational Schema (PostgreSQL / Supabase)

Only introduce this schema if server-side storage of Contact Form submissions is requested.

### ER Diagram

```mermaid
erDiagram
    CONTACT_INQUIRIES {
        uuid id PK
        varchar sender_name
        varchar sender_email
        varchar subject
        text message
        varchar status
        varchar ip_hash
        timestamptz created_at
    }
```

### Table: `contact_inquiries`
| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `sender_name` | `varchar(120)` | `NOT NULL CHECK (char_length(trim(sender_name)) >= 2)` |
| `sender_email` | `varchar(254)` | `NOT NULL` |
| `subject` | `varchar(160)` | `NOT NULL DEFAULT 'Portfolio Contact Inquiry'` |
| `message` | `text` | `NOT NULL CHECK (char_length(trim(message)) BETWEEN 10 AND 1000)` |
| `status` | `varchar(20)` | `NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied', 'archived'))` |
| `ip_hash` | `varchar(64)` | Nullable SHA-256 hash for rate-limiting only (never raw PII IP) |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

### Indexes
- `idx_contact_inquiries_created_at` on `(created_at DESC)` — supports chronological inbox review.
- `idx_contact_inquiries_status` on `(status)` — supports filtering unread messages.

### Ownership, RLS & Sensitive-Data Handling
- **Row-Level Security (RLS)**: Enable RLS on `contact_inquiries`. Public `anon` role may have `INSERT`-only access through a rate-limited server endpoint; `SELECT`/`UPDATE`/`DELETE` restricted strictly to authenticated owner (`service_role` or owner UID).
- **Sensitive Data**: Store only fields voluntarily submitted by the visitor; hash client IP addresses with a rotating salt before logging for abuse prevention.

---

## 4. Migration, Seed & Backup Strategy

- **MVP**: Version-controlled in Git (`src/data/portfolio.js` + `public/shubh_sananse_resume.pdf`). Every commit serves as an immutable point-in-time snapshot.
- **Phase 2 (if DB enabled)**: SQL migrations managed via Supabase CLI / Prisma Migrate; daily automated PostgreSQL point-in-time backups with 7–30 day retention.
