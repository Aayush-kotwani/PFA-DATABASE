# Frontend Contract Notes (`F0a`)

> **Generated from**: `backend/openapi.json`, `backend/app/` (read-only), `Frontend_design/PFA Dog Sterilization App — Complete Frontend Page & Feature Specification.docx`, and `Frontend_design/design.md`.
> **Rule**: `backend/openapi.json` and backend code are the source of truth. Sample data in `design.md` and Figma is placeholder only.

---

## 1. Mismatch Table (Spec / Design vs Backend)

| Item | Spec / Design Says | Backend Does (Endpoint / File) | Recommended Fix | Type | Effort |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Dog status values & labels** | Spec lists 4 statuses (`registered`, `in_recovery`, `released`, `deceased`); `design.md` already updated to 7 | `DOG_STATUSES` in `schemas/dog.py:21-29`: `registered`, `picked_up`, `in_surgery`, `recovering`, `released`, `deceased`, `lost` | Use exact 7 backend statuses & `design.md` badge pairs in `constants.js` | Frontend adaptation | S |
| **`dog_code` format** | Spec/Figma shows `DEL-ANK-001`, `DEL-CA-014` | `dog_service.py:88`: `{area.short_code}-{area.last_dog_number:04d}` (e.g., `CTR-0001`) | Display backend `dog_code` as-is; never hardcode or parse format | Frontend adaptation | S |
| **Dashboard stats & charts** | Spec/Figma expects `+12% vs last month`, 6-month trend + KDE chart, `Needs attention` with `recovery > 3 days`, and `Recent activity` | `GET /api/dashboard/stats` (`dashboard_service.py:99-108`) returns only `total_dogs`, `by_status`, `by_area`, `sterilized_this_month`, `vaccinations_due: {overdue, upcoming_30_days}` | Either add `monthly_trend` + `needs_recovery_release` to `/api/dashboard/stats` (proposal) OR show `by_status` + `by_area` charts and `overdue`/`upcoming` from `/api/vaccinations/due` | Backend change proposal (optional) / Frontend adaptation | M |
| **Area coverage count** | Spec shows `last_dog_number` on `/areas` as "Total registered dogs" | `AreaOutSchema.last_dog_number` is an incrementing sequence counter (does not decrease on soft-delete); `dashboard_service.py` `by_area[].count` is live active count | Label `last_dog_number` accurately on `/areas` ("Dogs Coded") or join live counts from `by_area` | Frontend adaptation | S |
| **Vaccinations Due: Record Dose** | Spec has quick "Record New Dose" button on `/vaccinations/due` | No `/vaccinations/due/record` endpoint; `POST /api/dogs/{dog_id}/vaccinations` exists (`DueVaccinationItemSchema` includes `dog_id`) | Open `AddVaccinationDialog` directly on `/vaccinations/due` using `item.dog_id` | Frontend adaptation | S |
| **Audit log filters & `changes`** | Spec lists `action` filter including `export` and actor `email` | `AuditLogQuerySchema` (`schemas/audit_log.py:16`) allows only `["create", "update", "delete"]` (rejects `export` with 422!), and `AuditLogOutSchema` has `user_id`, `user_name` (no `email`); `changes` can be `{old, new}`, flat create dict, or `{"password_changed": true}` | Propose adding `"export"` to `AuditLogQuerySchema.action` `OneOf`; render `changes` safely for all 3 shapes without assuming `{old, new}` | Backend change proposal + Frontend adaptation | S |
| **Export options & progress** | Spec describes a progress bar during export construction | `GET /api/export/excel` and `GET /api/analytics/export` (`routes/exports.py`) stream directly with no `Content-Length` or progress job endpoint | Show indeterminate progress/spinner during download (`AppLoader` / button spinner); default `include_personal=false` on Analytics | Frontend adaptation | S |
| **User fields & Change Password** | Spec includes `confirm_password` in `POST /api/auth/change-password` payload | `ChangePasswordInSchema` accepts only `{current_password, new_password}`; `UserOutSchema` has `id, name, email, role, is_active, created_at, updated_at` | Validate `confirm_password` client-side with Zod and omit it from the POST body | Frontend adaptation | S |
| **Photo limits, upload field & R2 expiry** | Spec says `photo_file` multipart key, JPEG 0.8 client compression | `PhotoUploadInSchema` expects `file` (not `photo_file`), `MAX_CONTENT_LENGTH = 10 MB`, `MAX_PHOTOS_PER_DOG = 15`, server converts JPEG/PNG/WEBP → `WEBP` (1200px max, EXIF stripped); `R2_PRESIGNED_URL_EXPIRY = 3600s` | Send multipart key `file`; compress client-side to <=1200px JPEG/WebP; refresh dog photos query on 403/image error if signed URL expired | Frontend adaptation | S |
| **`Retry-After` on 429** | Spec expects countdown timer reading `Retry-After` header | `errors.py:92-104` preserves `Retry-After` on 429; note `cors.init_app` in `__init__.py:112` does not explicitly set `expose_headers=["Retry-After"]` | Propose adding `expose_headers=["Retry-After"]` in CORS config so browsers expose `Retry-After` cross-origin; fallback to 60s countdown if header hidden | Backend change proposal + Frontend adaptation | S |
| **Edit Dog fields** | Spec says Edit Dog includes area selector | `DogUpdateInSchema` (`schemas/dog.py`) omits `area_id` (immutable because `dog_code` is tied to `area.short_code`) | Render Area as read-only badge on `/dogs/:id/edit` | Frontend adaptation | S |
| **`guardian_phone` handling** | Volunteers can enter phone at intake, never read it back, cannot edit it | `DogOutSchema.format_dog_output` strips `guardian_phone` for non-admins; `dog_service.update_dog` ignores `guardian_phone` for volunteers | Omit `guardian_phone` input on Edit Dog for volunteers; show masked/omitted note on Overview for volunteers | Frontend adaptation | S |
| **Global Search (`Ctrl+K`)** | Spec shows global search shortcut in top bar | No `/api/search` endpoint; `GET /api/dogs?search=&per_page=8` searches `dog_code`, `guardian_name`, `landmark` | Wire `Ctrl+K` modal to `GET /api/dogs?search=<q>&per_page=8` | Frontend adaptation | S |
| **Scan Tag QR button** | Spec lists "Scan Tag QR" quick action | Dropped per roadmap `P3a`: phone's native camera scans QR and opens `/dogs/:id` | Do not build an in-app QR scanner | Frontend adaptation | S |
| **Delete wording** | Spec says "permanent / hard delete" | `DELETE /api/dogs/{id}` (and cases, vaccinations, photos) soft-deletes (`is_deleted = True`) | Keep soft-delete; update confirmation modal copy to "Remove / Archive record (soft delete)" | Frontend adaptation | S |
| **Case & vaccination date rules** | Spec says `next_due_date > date_given` | `case_service.py`: `pickup_date <= surgery_date <= drop_date`; `vaccination_service.py`: `next_due_date >= date_given` (allows same day) | Match backend rules (`>=`) in Zod schemas | Frontend adaptation | S |
| **Dog List `status` filter** | Spec mentions multiple status selection | `DogListQuerySchema` accepts single `status` string (not array) | Use single-select status filter (`All` or one of 7 statuses) | Frontend adaptation | S |
| **Pagination shape** | Spec mentions pagination controls | `paginate_query` (`utils/pagination.py`) returns `{items, page, per_page, total}` (`per_page` 1–100, default 20) | Compute `totalPages = Math.ceil(total / per_page)` in frontend | Frontend adaptation | S |
| **Error JSON shape** | `openapi.json` default `HTTPError` shows `{detail, message}` | `errors.py:24,75` actually returns `{"error": {"code": "...", "message": "..."}}` | Parse `err.response?.data?.error?.message` (with fallback to `data?.message`) in Axios interceptor | Frontend adaptation | S |
| **QR target & Public endpoint** | Watch-list requires QR to encode `/dogs/<id>` and `ENABLE_PUBLIC_ENDPOINT=false` | `public_service.py:24` encodes `/d/{public_token}` and `__init__.py:125` always registers `/api/public/*` | **Backend change required** before `P8` (see Proposals #1 and #2) | Backend change proposal | S |

### Design Elements Without Backend Support
1. **Dashboard `+12% vs last month`** comparative percentage (only current month `sterilized_this_month` exists).
2. **Dashboard 6-month Sterilizations bar + KDE trend chart** (no monthly time-series endpoint exists; `by_status` and `by_area` DO have live data).
3. **Dashboard `Needs attention` recovery > 3 days queue** (no endpoint filters dogs by `recovering` > 3 days; `/api/vaccinations/due` covers overdue & upcoming vaccinations).
4. **Dashboard `Recent activity` feed** (`/api/audit-logs` is admin-only; no staff activity feed endpoint exists).
5. **Audit log `user_email` column** (`AuditLogOutSchema` provides `user_id` and `user_name` only).

---

## 2. Watch-List Verification

| Check | Status | File Reference & Details |
| :--- | :--- | :--- |
| **a) QR opens staff-only `/dogs/<id>` behind login** | **CONFIRMED** | `backend/app/services/public_service.py:24-28` encodes `{PUBLIC_BASE_URL}/dogs/{dog.id}` when `ENABLE_PUBLIC_ENDPOINT=false`. Frontend router guard (`?redirect=`) handles redirecting unauthenticated staff to `/login?redirect=/dogs/<id>`. |
| **b) `ENABLE_PUBLIC_ENDPOINT` exists & defaults to `false`** | **CONFIRMED** | `backend/app/config.py:129-131` reads `ENABLE_PUBLIC_ENDPOINT` (default `false`); `backend/app/services/public_service.py:38-39` returns `404 NOT_FOUND` (`"Public endpoint is disabled"`) unless `true`. |
| **c) `JWT_ACCESS_TOKEN_EXPIRES_MINUTES` read from env** | **CONFIRMED** | `backend/app/config.py:77-80`: reads `JWT_ACCESS_TOKEN_EXPIRES_MINUTES` from env (default `480`). |
| **d) Password change, admin reset, role change & deactivation bump `token_version`** | **CONFIRMED** | Password change: `backend/app/services/auth_service.py:69`; Admin password reset: `backend/app/services/user_service.py:123`; Role change & `is_active=False` deactivation: `backend/app/services/user_service.py:90-91`. |

> **Production values to set on Render**: `ENABLE_PUBLIC_ENDPOINT=false` and `JWT_ACCESS_TOKEN_EXPIRES_MINUTES=480`.
> **QR Printing Rule**: Do not print QR tags until the frontend is deployed and `PUBLIC_BASE_URL` points to it.

---

## 3. Endpoint Map (P1–P15 + Shell)

| Page / Component | Method + Path | Query / Body | Response Shape | Role | Errors |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Shell (`Ctrl+K` Search)** | `GET /api/dogs` | `?search=&per_page=8` | `DogListOutSchema` `{items, page, per_page, total}` | Any staff | 401, 422 |
| **Shell (Auth Me)** | `GET /api/auth/me` | — | `UserMeOutSchema` `{id, name, email, role, is_active, created_at}` | Any staff | 401 |
| **Media (Dev LocalStorage only)** | `GET /media/{key}` | Path `key` | File stream (**development only**; prod uses R2 presigned URLs) | Public (dev local) | 404 |
| **P1: Login** | `POST /api/auth/login` | `{email, password}` | `{access_token, token_type, user}` | Public | 401, 403, 422, 429 |
| **P3b: Dashboard** | `GET /api/dashboard/stats` | — | `{total_dogs, by_status, by_area, sterilized_this_month, vaccinations_due}` | Any staff | 401 |
| **P3b: Dashboard (Due)** | `GET /api/vaccinations/due` | `?days=30` | `{days, as_of, overdue[], upcoming[]}` | Any staff | 401, 422 |
| **P4: Dog List** | `GET /api/dogs` | `?page=&per_page=&search=&area_id=&status=&sex=&created_from=&created_to=` | `DogListOutSchema` (`guardian_phone` omitted for volunteer) | Any staff | 401, 422 |
| **P5: Add Dog** | `POST /api/dogs` | `DogCreateInSchema` (`area_id` required) | `DogOutSchema` (201) | Any staff | 400, 401, 404, 422 |
| **P5 / P6: Upload Photo** | `POST /api/dogs/{dog_id}/photos` | Multipart `{file, photo_type, case_id, is_primary}` | `PhotoOutSchema` (201) | Any staff | 400, 401, 404, 409, 413, 422, 429 |
| **P6: Dog Profile** | `GET /api/dogs/{dog_id}` | — | `DogOutSchema` | Any staff | 401, 404 |
| **P6: Delete Dog** | `DELETE /api/dogs/{dog_id}` | — | `{message}` | Admin | 401, 403, 404 |
| **P6: Rotate QR Token** | `POST /api/dogs/{dog_id}/rotate-token` | — | `DogOutSchema` | Admin | 401, 403, 404, 429 |
| **P6: Cases Tab (Read/Write)** | `GET / POST / PATCH /api/dogs/{dog_id}/cases` (+ `/{case_id}`) | `CaseCreateInSchema` / `CaseUpdateInSchema` | `CaseListOutSchema` / `CaseOutSchema` | Any staff | 400, 401, 404, 422 |
| **P6: Cases Tab (Delete)** | `DELETE /api/dogs/{dog_id}/cases/{case_id}` | — | `{message}` | **Admin only** | 401, 403, 404 |
| **P6: Vaccinations Tab (Read/Write)** | `GET / POST / PATCH /api/dogs/{dog_id}/vaccinations` (+ `/{vaccination_id}`) | `VaccinationCreateInSchema` / `VaccinationUpdateInSchema` | `VaccinationListOutSchema` / `VaccinationOutSchema` | Any staff | 400, 401, 404, 422 |
| **P6: Vaccinations Tab (Delete)** | `DELETE /api/dogs/{dog_id}/vaccinations/{vaccination_id}` | — | `{message}` | **Admin only** | 401, 403, 404 |
| **P6: Photos Tab (Read/Update)** | `GET / PATCH /api/dogs/{dog_id}/photos` (+ `/{photo_id}`) | `PhotoUpdateInSchema` `{photo_type, is_primary, case_id}` | `PhotoListOutSchema` / `PhotoOutSchema` | Any staff | 400, 401, 404, 409, 422 |
| **P6: Photos Tab (Delete)** | `DELETE /api/dogs/{dog_id}/photos/{photo_id}` | — | `{message}` | **Admin only** | 401, 403, 404 |
| **P7: Edit Dog** | `PATCH /api/dogs/{dog_id}` | `DogUpdateInSchema` (no `area_id`) | `DogOutSchema` | Any staff | 401, 404, 422 |
| **P8: Printable Tag & QR** | `GET /api/dogs/{dog_id}/qr.png` | — | Binary `image/png` | Any staff | 401, 404, 429 |
| **P9: Vaccinations Due** | `GET /api/vaccinations/due` | `?days=30` | `DueVaccinationsOutSchema` | Any staff | 401, 422 |
| **P10: Area Directory** | `GET /api/areas`, `GET /api/areas/{area_id}` | `?page=&per_page=&is_active=` / `area_id` | `AreaListOutSchema` / `AreaOutSchema` | Any staff | 401, 404, 422 |
| **P11: My Profile** | `POST /api/auth/change-password` | `{current_password, new_password}` | `{message}` | Any staff | 400, 401, 422, 429 |
| **P12: User Management** | `GET / POST /api/users`, `PATCH /api/users/{id}`, `POST /api/users/{id}/reset-password` | `UserCreateInSchema`, `UserUpdateInSchema`, `{new_password}` | `UserListOutSchema`, `UserOutSchema`, `{message}` | Admin | 400, 401, 403, 404, 409, 422 |
| **P13: Area Setup** | `POST /api/areas`, `PATCH /api/areas/{id}`, `POST /api/areas/{id}/deactivate` | `AreaCreateInSchema`, `AreaUpdateInSchema` | `AreaOutSchema` | Admin | 400, 401, 403, 404, 409, 422 |
| **P14: Audit Log** | `GET /api/audit-logs` | `?page=&per_page=&user_id=&action=&table_name=&record_id=&date_from=&date_to=` | `AuditLogListOutSchema` | Admin | 401, 403, 422 |
| **P15: Reports & Exports** | `GET /api/export/excel`, `GET /api/analytics/export` | `?format=csv|json&include_personal=false|true` | `.xlsx` binary / CSV stream / JSON | Admin | 401, 403, 422, 429 |

---

## 4. Enum Table (from `backend/openapi.json`)

| Enum | Exact Backend Values |
| :--- | :--- |
| `status` | `registered`, `picked_up`, `in_surgery`, `recovering`, `released`, `deceased`, `lost` |
| `sex` | `male`, `female`, `unknown` |
| `age_group` | `puppy`, `young`, `adult`, `senior` |
| `body_condition` | `underweight`, `normal`, `overweight` |
| `photo_type` | `intake`, `post_surgery`, `release`, `other` |
| `surgery_outcome` | `success`, `complication`, `death` |
| `user.role` | `admin`, `volunteer` |
| `audit_log.action` | `create`, `update`, `delete`, `export` |
| `analytics.format` | `csv`, `json` |

---

## 5. Backend Change Proposals (Do NOT apply without approval)

1. **QR Target -> `/dogs/<id>` (`backend/app/services/public_service.py:24`)**: Change `qr_url` from `{PUBLIC_BASE_URL}/d/{dog.public_token}` to `{PUBLIC_BASE_URL}/dogs/{dog.id}` so scanning opens the staff-only dog profile behind login. *(Size: S — 1 line + test update)*
2. **Disable Public Endpoint by Default (`backend/app/config.py`, `backend/app/__init__.py:125`)**: Add `ENABLE_PUBLIC_ENDPOINT` (default `false`), and conditionally register `public_bp` only when `true` so `/api/public/*` returns `404` in production. *(Size: S — ~8 lines + test)*
3. **Expose `Retry-After` in CORS (`backend/app/__init__.py:112`)**: Add `expose_headers=["Retry-After"]` to `cors.init_app(...)` so the frontend 429 countdown timer can read the exact `Retry-After` seconds cross-origin. *(Size: S — 1 line)*
4. **Allow `action=export` in Audit Log Filter (`backend/app/schemas/audit_log.py:16`)**: Add `"export"` to `OneOf(["create", "update", "delete", "export"])` so admins can filter export audit records in P14. *(Size: S — 1 line)*
5. **Optional Dashboard Time-Series & Recovery Queue (`backend/app/services/dashboard_service.py`)**: Add `monthly_sterilizations` (6-month array), `sterilized_last_month`, and `recovery_attention` (>3 days in `recovering`) to `GET /api/dashboard/stats` if we want those exact Figma dashboard widgets powered by live data. *(Size: M — ~35 lines + tests)*

---

## 6. Questions Before `P1` (with Recommended Defaults)

1. **Dashboard 6-month trend & `+12%` comparison**: Should we add `monthly_sterilizations` and `sterilized_last_month` to `/api/dashboard/stats` (Proposal #5), or replace that chart with `by_status` + `by_area` charts using existing data?
   - *Recommended default*: Add Proposal #5 (`monthly_sterilizations` + `recovery_attention`) in a small backend PR so the approved Dashboard design works with 100% real data.
2. **Dashboard "Recent activity" for Volunteers**: Should we omit "Recent activity" for Volunteers (and show latest `/api/audit-logs` for Admins only), or drop it from the Dashboard?
   - *Recommended default*: Show "Recent activity" for Admins (backed by `GET /api/audit-logs?per_page=5`) and omit it for Volunteers.
3. **`Retry-After` CORS exposure**: Approve Proposal #3 (`expose_headers=["Retry-After"]`) so the 429 login/upload countdown uses exact backend seconds?
   - *Recommended default*: Yes, approve Proposal #3.
4. **Soft-delete UI wording**: Approve changing "Permanently Delete" wording in confirmation dialogs to "Archive / Remove Record" to match backend soft-delete behaviour?
   - *Recommended default*: Yes, use "Remove Record" (soft-delete).
5. **Audit Log `export` filter**: Approve Proposal #4 so Admins can filter `action=export` on `/admin/audit`?
   - *Recommended default*: Yes, approve Proposal #4.

---

## 7. Approved Decisions

- **Backend Proposals #1, #2, #3, #4 — APPROVED** (implemented on branch `backend-tweaks`):
  1. QR encodes `{PUBLIC_BASE_URL}/dogs/{id}` (QR PNG download remains staff-authenticated).
  2. `ENABLE_PUBLIC_ENDPOINT` env variable (default `false`); `public_bp` registered only when `true` so `/api/public/*` returns `404` by default.
  3. CORS `expose_headers=["Retry-After"]` added so browsers can read `Retry-After` on HTTP `429`.
  4. Audit log `action` query filter accepts `"export"`.
- **Backend Proposal #5 — APPROVED & DEFERRED (`BT2`)**: `monthly_sterilizations` (6 months), `sterilized_last_month`, and `recovery_attention` (>3 days in `recovering`) in `GET /api/dashboard/stats` will be implemented as its own small backend step (`BT2`) right before `P3b`.
- **Dashboard Recent Activity**: Visible to Admins only (latest 5 audit log entries); omitted for Volunteers.
- **Delete Wording**: Use `"Remove / Archive record"` everywhere in the UI; keep backend soft-delete (`is_deleted = True`).
- **Other Mismatch Table Adaptations**: Approved as written above.

