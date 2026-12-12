# Project Context: Dog Sterilization Management System

## 1. Project Overview
A web-based management system for an animal welfare NGO in India that rescues, sterilizes, vaccinates, and releases street dogs (~30 dogs/month, 5-10 users).

- **Current Scope**: Backend API and PostgreSQL database only (No frontend during this phase).
- **Core Goal**: Digitize dog intake, surgery logs, vaccination tracking, photo documentation, GPS mapping, area identification, and public verification via QR code.

---

## 2. Technology Stack
- **Framework**: [APIFlask](https://apiflask.com/) (Flask wrapper with automatic OpenAPI / Swagger UI at `/docs` and Marshmallow schemas)
- **Database & ORM**: PostgreSQL with [Flask-SQLAlchemy](https://flask-sqlalchemy.palletsprojects.com/)
- **Migrations**: [Flask-Migrate](https://flask-migrate.readthedocs.io/) (Alembic)
- **Authentication**: [Flask-JWT-Extended](https://flask-jwt-extended.readthedocs.io/) (JWT bearer tokens)
- **CORS**: [Flask-CORS](https://flask-cors.readthedocs.io/)
- **Validation**: Marshmallow (integrated into APIFlask)
- **Image Processing**: Pillow (EXIF rotation fix, metadata stripping, resizing max 1200px, WebP conversion)
- **Storage Abstraction**: Pluggable storage interface (`LocalStorage` for dev, `R2Storage` / Cloudflare R2 via `boto3` for production)
- **Utilities**: `qrcode` (PNG generation), `openpyxl` (Excel export), `python-dotenv`, `gunicorn`, `psycopg2-binary`, `pytest`

---

## 3. Strict Architecture & Design Rules
1. **Modularity**:
   - One model per file (`backend/app/models/`).
   - One blueprint route per resource (`backend/app/routes/`).
   - Business logic isolated in `backend/app/services/`.
   - Validation & serialization in `backend/app/schemas/`.
   - Reusable utilities and decorators in `backend/app/utils/`.
   - File length limit: under ~200 lines per file.
2. **Security**:
   - Zero hardcoded secrets; configuration loaded from `.env` via `backend/app/config.py`.
   - Passwords hashed using secure algorithms (Werkzeug / bcrypt).
   - Public endpoint isolates and filters all private data.
3. **API Conventions**:
   - All API endpoints prefixed with `/api`.
   - Automatic Swagger documentation at `/docs`.
   - Standardized error format: `{"error": {"code": "...", "message": "..."}}`.
   - Standardized pagination response: `{"items": [...], "page": 1, "per_page": 20, "total": 100}`.
   - Soft deletes (`is_deleted = True`) excluded from standard queries.
   - Comprehensive audit logging on create, update, delete operations.
4. **Database Environment Separation Decision (Step A3 / Step A5)**:
   - Primary database provider: **Neon (Serverless PostgreSQL)**.
   - Development & test database: `pfa-dog-sterilization-db` is the standardized universal database used for development, testing, and migration verification.
   - Production database: A completely separate database instance/branch will be created and used exclusively for live production deployment later.
5. **Production & Permanent Security Rules**:
   - Production must set `FLASK_ENV=production`.
   - Production secrets (`SECRET_KEY`, `JWT_SECRET_KEY`, admin/volunteer passwords) must be strong (>= 32 chars) and never the `.env.example` placeholders.
   - Debug mode must be off in production.
   - Swagger UI (`/docs` and `/openapi.json`) is off in production unless explicitly enabled via `ENABLE_SWAGGER=true`.
   - Local disk storage (`STORAGE_BACKEND=local`) is for development ONLY. Production must use `STORAGE_BACKEND=r2`, because Render's disk is wiped on every restart or redeploy.
   - Production uses a separate Neon database, never `pfa-dog-sterilization-db` if that holds test data.
   - Exports are admin-only, sanitised against formula/CSV injection, and audit-logged.
   - Every new route must have an auth decorator (unless explicitly public), a rate limit where relevant, and an automated test.

---

## 4. User Roles and Permissions
| Capability / Resource | Admin | Volunteer |
|---|---|---|
| View public dog information | Yes | Yes |
| View internal dog details | Yes | Yes |
| View `guardian_phone` | **Yes** | **NO (Stripped by serializer)** |
| Create dog (including setting guardian_phone) | Yes | Yes |
| Update dog details | Yes | Yes (guardian_phone is ignored if sent) |
| Create/Update cases & vaccinations | Yes | Yes |
| Upload dog photos | Yes | Yes |
| Soft-delete records (dogs, cases, photos, etc.) | **Yes** | **NO (Forbidden 403)** |
| Manage areas (create, edit, deactivate) | **Yes** | **NO (Forbidden 403)** |
| Manage users (create, edit roles, deactivate, reset passwords) | **Yes** | **NO (Forbidden 403)** |
| Export data to Excel | **Yes** | **NO (Forbidden 403)** |
| View audit logs | **Yes** | **NO (Forbidden 403)** |

---

## 5. Database Schema Summary
- **Common Mixins**:
  - `TimestampMixin`: `created_at` (timestamp, not null), `updated_at` (timestamp, auto-update)
  - `SoftDeleteMixin`: `is_deleted` (boolean, default false), `deleted_at` (timestamp, nullable)
- **Data Quality & Analytics Rules**:
  - Strict native SQL types: Date, DateTime, Numeric, Boolean, Enum (never store dates/numbers as plain text).
  - Soft-delete strategy across records to preserve historical and longitudinal analytical context.
  - Analytics-focused indexes on temporal queries: `dogs.created_at`, `cases.pickup_date`, `cases.surgery_date`, `cases.drop_date`.
- **Tables**:
  1. `users`: Authentication and role definitions (`admin`, `volunteer`), plus `token_version` (integer, default 0) for JWT revocation.
  2. `areas`: Geographic operational zones with ward, unique color hex, and counter for dog code generation. (Uses `is_active`, no soft delete).
  3. `dogs`: Core animal profile, unique `dog_code`, unique `public_token`, GPS coordinates, sterilization status, guardian info, medical text. Analytics fields: `age_group` (Enum: puppy, young, adult, senior), `body_condition` (Enum: underweight, normal, overweight), `is_pregnant` (Boolean). [Soft Delete]
  4. `cases`: Individual pickup-to-release episodes, surgery details, prescription, surgeon name. Analytics fields: `surgery_outcome` (Enum: success, complication, death), `complication_type` (String 100), `recovery_days` (Integer). [Soft Delete]
  5. `vaccinations`: Vaccination records with vaccine name, date given, and next due date. [Soft Delete]
  6. `dog_photos`: Photos associated with dogs/cases, storage key, type (`intake`, `post_surgery`, `release`, `other`), primary flag. [Soft Delete]
  7. `audit_logs`: Immutable tracking table of data mutations (`create`, `update`, `delete`), table name, record ID, and JSONB diffs.

---

## 6. Directory Structure
```
pfa new db app/
├── .gitignore                      # Git ignore rules for Python, media, env
├── PROJECT_CONTEXT.md              # Project specifications, rules, progress tracker
├── STATUS.md                       # Current execution state and immediate next steps
└── backend/
    ├── app/                        # Main application package (Application Factory)
    │   ├── __init__.py             # Factory function (create_app)
    │   ├── config.py               # Config classes (Development, Production, Testing)
    │   ├── extensions.py           # Extensions (db, migrate, jwt, cors, api)
    │   ├── models/                 # Database models (one file per table + mixins)
    │   ├── routes/                 # API blueprints per resource
    │   ├── schemas/                # Request validation and serialization schemas
    │   ├── services/               # Pure business logic and domain services
    │   │   └── storage/            # Storage abstraction (LocalStorage, R2Storage)
    │   └── utils/                  # Helpers, custom decorators, error handlers
    ├── migrations/                 # Alembic database migration scripts
    ├── scripts/                    # Maintenance and seeding scripts (e.g., seed.py)
    └── tests/                      # Pytest automated test suite
```

---

## 7. Progress & Step Tracker

### Phase A - Foundation and Database
- [x] **A1**: Recommend and create project folder structure, `.gitignore`, Git repo initialization, `PROJECT_CONTEXT.md`, and `STATUS.md`.
- [x] **A2**: Virtual environment, dependencies (`requirements.txt`), minimal APIFlask app-factory, config from `.env`, CORS, and `/api/health` check.
- [x] **A3**: PostgreSQL setup (Neon `pfa-dog-sterilization-db`), database connectivity verification (`SELECT 1`).
- [x] **A4**: SQLAlchemy models (one file per table, mixins for timestamps and soft delete, analytics readiness columns, exports).
- [x] **A5**: Flask-Migrate setup, initial migration generation and execution, table verification.
- [x] **A6**: Safe database seeding script (`scripts/seed.py`) with admin, volunteer, and sample areas (Phase A Complete).

### Phase B - Backend APIs (Tested in Swagger UI)
- [x] **B1**: Authentication (`POST /api/auth/login`, `GET /api/auth/me`, password hashing, role decorators).
- [x] **B2**: User management (Admin only: list, create, update, password reset).
- [x] **B3**: Areas management (Staff list/read, Admin create/update/deactivate, color validation).
- [x] **B4**: Dogs CRUD (Safe dog code generation, role-filtered serialization, filtering/search, pagination).
- [x] **B5**: Cases CRUD (Nested under dog, lifecycle tracking from intake to release).
- [x] **B6**: Vaccinations CRUD & Due queries (`GET /api/vaccinations/due`).
- [x] **B7**: Photo upload & processing (Storage abstraction, LocalStorage, EXIF fix, WebP conversion).
- [x] **B7b**: Cloudflare R2 setup (account, private bucket, API token, R2Storage class, STORAGE_BACKEND=r2 switch, real upload test). MUST be done before deploying to Render.
- [x] **B8**: QR Code generation (`GET /api/dogs/{id}/qr.png`) & Public Verification (`GET /api/public/dogs/{public_token}`).
- [x] **B9**: Dashboard analytics, Audit log inspection, Admin Excel export, Analytics export endpoint (`GET /api/analytics/export` flat joined CSV/JSON with default PII exclusion) and read-only PostgreSQL role guidance for BI tools.
- [x] **B10**: Hardening, automated tests (`pytest`), index checks, documentation (`README.md`), OpenAPI spec export. (Phase B & Backend Complete!)

---

## 8. Security Checklist
- [x] **SEC-01** *(High)*: Rate limiting (`Flask-Limiter`) on login, public, photo upload, export, and QR endpoints with 429 JSON + `Retry-After`.
- [x] **SEC-02** *(High)*: Formula/CSV injection sanitization for all text cells in Excel and CSV exports.
- [x] **SEC-03** *(Critical)*: Strict production secret enforcement (`SECRET_KEY`, `JWT_SECRET_KEY` >= 32 chars, no placeholders/insecure fallbacks).
- [x] **SEC-04** *(High)*: JWT token revocation via `token_version` claim incremented on password reset/change, role change, and deactivation.
- [x] **SEC-05** *(Medium)*: `ProxyFix` middleware configured from env so rate limits and logs use real client IPs behind Render/proxies.
- [x] **SEC-06** *(Medium)*: Security response headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cache-Control`, HSTS in production).
- [x] **SEC-07** *(Medium)*: Audit logging for every Excel and Analytics export (`action="export"`, format, dataset, user ID, row count, no PII).
- [x] **SEC-08** *(Low)*: Escape `%` and `_` wildcards in SQL `ILIKE` search queries.
- [x] **SEC-09** *(Medium)*: Image decompression-bomb protection (`Image.MAX_IMAGE_PIXELS` + `DecompressionBombError` -> 422) and per-dog active photo cap.
- [x] **SEC-10** *(Medium)*: Structured security logging (failed logins, sensitive admin actions, request ID, no secrets/stack traces in 500 responses).
- [x] **SEC-11** *(Medium)*: `ENABLE_SWAGGER` toggle disabling `/docs` and `/openapi.json` when `FLASK_ENV=production` unless explicitly enabled.
- [x] **SEC-12** *(Low)*: Self-service password change (`POST /api/auth/change-password`) with rate limit, `token_version` bump, and audit log.
- [x] **SEC-13** *(Low)*: Admin-only public QR token rotation (`POST /api/dogs/{id}/rotate-token`) invalidating old QR links.
- [x] **SEC-14** *(Low)*: Exact dependency pinning in `requirements.txt` and `pip-audit` vulnerability verification.
- [x] **SEC-15** *(High)*: Remove hardcoded `debug=True` in `run.py` and block `scripts/seed.py` in production or with placeholder passwords.

---

## 9. Deployment (Render + Neon + Cloudflare R2)
- Production runs on Render (`singapore` region) with `gunicorn -c gunicorn.conf.py run:app` (`workers=1`, `gthread`, `threads=4`, `timeout=60`), Neon PostgreSQL (`sslmode=require`), and Cloudflare R2 (`STORAGE_BACKEND=r2`) with zero persistent local filesystem usage.

### Deployment Checklist
- [x] **D1**: Render Blueprint (`render.yaml`) and Gunicorn config (`backend/gunicorn.conf.py`) configured for 512 MB RAM and `memory://` rate limiting.
- [x] **D2**: Production environment readiness check script (`backend/scripts/check_prod_env.py`).
- [x] **D3**: Interactive production first-admin creation script (`backend/scripts/create_admin.py`).
- [x] **D4**: End-to-end smoke and security verification script (`backend/scripts/smoke_test.py`) with `--safe` read-only mode.
- [x] **D5**: Root deployment & operations guide (`DEPLOYMENT.md`).
- **Backend Pre-Frontend Tweaks (`backend-tweaks`, merged)**:
  - `ENABLE_PUBLIC_ENDPOINT` (default `false`): when `false`, `GET /api/public/dogs/<public_token>` returns `404` and QR PNGs encode `<PUBLIC_BASE_URL>/dogs/<id>` (staff-only route).
  - `JWT_ACCESS_TOKEN_EXPIRES_MINUTES` default updated to `480` (8 hours).
  - CORS `expose_headers=["Retry-After"]` and audit log `action=export` filter enabled.
  - Dev-only fake data seeder (`backend/scripts/seed_dev_data.py`) populated 12 `TEST-` dogs, 10 cases, 12 vaccinations, and 4 WebP photos into `pfa-dog-sterilization-db`.

---

## Frontend Roadmap & Checklist

### Global Rules Across Every Step
- **Write tests as you go:** Every coding step (`F0b`–`P16`) must include Vitest unit tests for its own schemas, composables, and permissions/logic; `P17` consolidates and adds Playwright E2E flows.
- **Per-step report (`F0b`+):** (1) short diff summary, (2) 3–5 plain sentences, (3) 390px & 1280px Design Match report, (4) Data Check (API endpoints + search proving zero hardcoded sample data), (5) exact tests as BOTH admin and volunteer, (6) STOP for PASS.
- **Tick `- [x]` on each step ONLY after explicit PASS.**

### Frontend Steps
- [x] **F0-DESIGN**: Create `Frontend_design/design.md` (colour tokens with WCAG contrast ratios, type scale, 4px spacing, component inventory, every sample value explicitly marked as a placeholder) + 2 static HTML/CSS/JS preview pages (`Frontend_design/preview/`).
- [x] **F0a**: Contract check comparing spec, `design.md`, and `backend/openapi.json` (read-only; mismatch table + endpoints per page + up to 8 questions).
- [x] **F0b**: Scaffold `frontend/` (Vue 3, Vite, PrimeVue + Tailwind, tokens, Axios interceptors, Pinia, Vue Query, Router guards, `usePermissions()`, i18n EN+HI, base components, style guide, `.env.example`, `_headers`/`_redirects`, initial unit tests).
  - *Note*: Set up the CSS-variable token system supporting `data-theme` (`light`/`dark`) and `data-preset` (`forest`/`teal`/`ocean`).
- [x] **P1**: Login (`/login`) — form, Zod validation, eye toggle, 401/403/429 countdown, redirect, language toggle + unit tests.
- [x] **P2**: Error & Guard Views — 404 Not Found (`*`), Access Denied, and friendly 500 / Network Error state + unit tests.
- [x] **P3a**: App Shell & Navigation — desktop sidebar/top bar, mobile bottom nav + More drawer, network status pill, global search shortcut (`Ctrl+K`) in top bar (no in-app QR scanner; phone's native camera opens `/dogs/:id`) + unit tests.
  - *Note*: Dark-mode toggle in the top bar.
- [x] **BT2** *(before P3b)*: Dashboard stats additions (`monthly_sterilizations` 6 months, `sterilized_last_month`, `recovery_attention` > 3 days in `recovering`).
- [x] **P3b**: Dashboard (`/`) — KPIs, charts, needs-attention list from stats & due-vaccinations endpoints, volunteer vs admin view + unit tests.
- [x] **P4**: Dog List (`/dogs`) — search, URL-synced filters, desktop table, mobile cards, pagination, admin-only `guardian_phone` column + unit tests.
- [x] **P5**: Add Dog Stepper (`/dogs/new`) — 5 steps, camera/gallery + compression, 1-tap GPS, draft autosave/resume, photo retry, success screen with `dog_code` + unit tests.
- [x] **P5b**: Real-Phone HTTPS Field Test — deploy Cloudflare Pages preview (or HTTPS tunnel) and verify camera capture, 1-tap GPS, and draft autosave on a real phone.
- [x] **P6**: Dog Profile (`/dogs/:id`) — header, 5 tabs (Overview, Cases, Vaccinations, Photos, QR & Tag), Add/Edit Case, Add Vaccination & Add Photo dialogs, set primary, admin delete + unit tests.
- [x] **P7**: Edit Dog (`/dogs/:id/edit`) — pre-filled form, admin-only `guardian_phone` + unit tests.
- [x] **P8**: Printable Tag & QR (`/dogs/:id/tag`) — blob QR fetch, B&W-safe area label, print layout + unit tests.
- [x] **P8b**: Public Dog Summary & PDF Page (`/d/:token`) — no-login aesthetic collar-QR dog dossier with NGO header, generated date, photo, physical traits, location/GPS, guardian name & phone, medical notes, cases/vaccinations, playful paw/dog SVG stickers, and Save as PDF (`window.print()`) + unit tests.
- [x] **BT3** *(with P8b)*: Expand `GET /api/public/dogs/{public_token}` (`PublicDogOutSchema`) with full collar-QR dossier fields (physical traits, location/GPS/`maps_url`, guardian name/phone, medical notes, cases, vaccinations) when `ENABLE_PUBLIC_ENDPOINT=true`.
- [x] **P9**: Vaccinations Due (`/vaccinations/due`) — overdue/upcoming tabs, days filter, Record Dose flow + unit tests.
- [x] **P10**: Area Directory (`/areas`) — read-only cards/table with area colour + name + unit tests.
- [x] **P11**: My Profile (`/profile`) — user info + change password (`token_version` revocation notice) + unit tests.
  - *Note*: Appearance settings (3 colour presets) on My Profile.
- [x] **P12**: Admin — User Management (`/admin/users`) — list, create, edit, deactivate, reset password + unit tests.
- [x] **P13**: Admin — Area Setup & Colours (`/admin/areas`) — create, edit, colour picker (with auto-generated `short_code` from area name and HSL intensity-aware `color_name` from picked `#RRGGBB`), `short_code` lock when `last_dog_number > 0`, 409 duplicate handling, deactivate + unit tests.
- [x] **P14**: Admin — Audit Log (`/admin/audit`) — filters, paginated diff viewer + unit tests.
- [x] **P15**: Admin — Reports & Exports (`/admin/reports`) — Excel workbook + Analytics CSV/JSON (anonymized default) + unit tests.
- [x] **P16**: Polish — complete Hindi (`hi.json`) translations, PWA install/caching, offline drafts, WCAG AA accessibility & performance pass + unit tests.
  - *Note*: Verify contrast for all theme and preset combinations and respect `prefers-reduced-motion`.
- [x] **BT4** *(after P16)*: Add optional `dog_name` (`VARCHAR(100)`, searchable & exported) to `dogs`, add optional `case_issue` (`TEXT`, what the issue with the dog was) to `cases` (model/migration/schemas/services/OpenAPI/exports), and make `landmark` and `sex` (with `'unknown'` as an explicit choice, no silent default) mandatory alongside `area_id` across backend + frontend.
- [x] **P17**: Security & E2E Tests — frontend security audit (no `v-html`, CSP, logout cleanup), full Vitest suite, Playwright E2E tests (login, add dog, add case, vaccination, role restrictions).
- [ ] **P18**: Deploy & Final Verification — Cloudflare Pages production deploy (`https://pfa-dog-sterilization.pages.dev`), Render `CORS_ORIGINS` & `PUBLIC_BASE_URL` wiring (`https://pfa-dog-sterilization-api.onrender.com`), verify `JWT_ACCESS_TOKEN_EXPIRES_MINUTES` (480) & `ENABLE_PUBLIC_ENDPOINT=false` in Render production, and scan test of a real printed QR code.
  - *P18 Live Notes (awaiting PASS)*: Live HTTPS smoke (`1280px` & `390px`), deep-link refresh (`/login`, `/dogs`, `/dogs/1` -> `200 OK`), CSP/`_headers`, `/api/health` (`200 OK`), `/docs` (`404`), and CORS preflight (`Access-Control-Allow-Origin: https://pfa-dog-sterilization.pages.dev`, `Access-Control-Expose-Headers: Retry-After`) verified. Ready to merge `frontend` -> `main` after P18 `PASS`.

---

## Frontend Watch-list

1. **P5b (real-phone test)**: A phone cannot reach a local server over HTTPS. Use the deployed Render API pointed at a STAGING database (never production). Temporarily add the exact Cloudflare Pages preview origin to `CORS_ORIGINS` on Render and REMOVE it after the test. Test camera capture, gallery, GPS, compression and draft autosave on a real phone. The builder must give me the exact steps and a rollback list before I start.
2. **QR target (F0a, P6, P8)**: The QR must open the staff-only dog profile `/dogs/<id>` behind login. F0a must confirm the backend change is in place and tested (QR content, login redirect with `?redirect=`, behaviour for a volunteer). P8 must not start until this is confirmed. `ENABLE_PUBLIC_ENDPOINT` must be `false` in production.
3. **Token lifetime (P1, P11, P16, P18)**: `JWT_ACCESS_TOKEN_EXPIRES_MINUTES` is `480` for field staff, so a stolen token works for up to 8 hours. Mitigations to build or verify: password change, admin password reset, role change and deactivation revoke tokens (`token_version`); logout clears token, Vue Query cache, Pinia stores and drafts; P16 adds an idle-logout timer (for example 30 minutes without activity, with a warning toast) on shared devices; no tokens in logs or URLs.
4. **Shared roadmap**: The builder and the tester both read this roadmap and this watch-list from `PROJECT_CONTEXT.md`. A box is ticked ONLY after my PASS, and the tester's gate must be received before I give PASS.
