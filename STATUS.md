# Project Execution Status

- **Current Branch**: `backend-tweaks`
- **Current Step**: Pre-Frontend Backend Tweaks & Dev Seeding (Completed; awaiting PASS before committing)
- **Steps Completed**:
  - Phase A (A1–A6), Phase B (B1–B10), Security Hardening (`SEC-01`–`SEC-15`), and Deployment Prep (`D1`–`D5`) merged into `main`.
  - Added `ENABLE_PUBLIC_ENDPOINT` flag (default `false`: 404 on `/api/public/dogs/<token>` and staff-only `<PUBLIC_BASE_URL>/dogs/<id>` QR URLs).
  - Updated `JWT_ACCESS_TOKEN_EXPIRES_MINUTES` default to `480` (8 hours).
  - Re-exported `backend/openapi.json`, updated `test_public_endpoint.py`, and confirmed `42 passed` in `pytest`.
  - Created & ran idempotent `backend/scripts/seed_dev_data.py` against `pfa-dog-sterilization-db` (12 `TEST-` dogs, 10 cases, 12 vaccinations, 4 WebP photos).
- **Next Step**: Merge `backend-tweaks` into `main`, redeploy Render, and begin Vue 3 Frontend (Phase C).
- **Known Issues**: None
