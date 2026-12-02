# PFA Dog Sterilization App — Frontend

Vue 3 + Vite + PrimeVue 5 (Aura) + Tailwind CSS v4 + TanStack Vue Query.

## Windows Setup

1. **Prerequisites**: Node.js 22+ and npm 10+.
2. **Configure environment**:
   ```powershell
   cd frontend
   Copy-Item .env.example .env
   ```
   Edit `.env` if your local Flask backend runs on a different port (`VITE_API_BASE_URL=http://127.0.0.1:5000`).
3. **Install dependencies** (uses exact pinned versions from `package-lock.json`):
   ```powershell
   npm ci
   ```

## Commands

```powershell
# Start Vite dev server (includes /style-guide in development only)
npm run dev

# Lint with ESLint
npm run lint

# Run Vitest unit tests
npm run test

# Production build (excludes dev-only routes such as /style-guide)
npm run build
```

## Production Deploy (Cloudflare Pages)
- Build command: `npm run build`
- Build output directory: `dist`
- Update `public/_headers` placeholders (`YOUR-RENDER-API.onrender.com`, `YOUR-R2-DOMAIN.r2.dev`) before production deploy (`P18`).
