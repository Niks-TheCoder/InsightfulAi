# Implementation Plan: Phase 1 Foundation

## Overview

Establish the complete InsightFlow AI monorepo skeleton: Docker Compose orchestration, FastAPI backend shell with health endpoint, Next.js frontend shell with design system and application shell, end-to-end health connectivity via the Health Widget, integration and unit tests, and project README. No application features are implemented in this phase — the goal is a fully wired, runnable stack from which all subsequent phases build.

## Tasks

- [x] 1. Create monorepo directory skeleton and placeholder files
  - Create the full directory tree under `insightflow-ai/`: `frontend/`, `backend/`, `infrastructure/`, `sample-data/`, `docs/`
  - Under `frontend/`: create `app/`, `components/ui/`, `components/layout/`, `components/health/`, `features/`, `hooks/`, `lib/`, `types/`, `public/` — each with a `.gitkeep` placeholder
  - Under `backend/app/`: create `api/`, `core/`, `models/`, `schemas/`, `services/`, `analytics/`, `ai/`, `visualizations/`, `workers/`, `reports/` — each with an `__init__.py` placeholder
  - Under `backend/`: create `alembic/versions/` and `tests/` directories
  - Under `infrastructure/docker/`: create directory
  - Create top-level placeholder files: `docker-compose.yml`, `.env.example`, `.gitignore`, `README.md`
  - `.gitignore` must exclude `.env`, `__pycache__/`, `node_modules/`, `.next/`, `*.pyc`
  - _Requirements: 1.7, 3.8, 5.7_

- [x] 2. Write Docker Compose and Dockerfiles
  - [x] 2.1 Create `infrastructure/docker/Dockerfile.backend`
    - Base image `python:3.12-slim`; copy `requirements.txt`; install dependencies; copy `backend/` app source; set working directory to `/app`; default command `uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload`
    - _Requirements: 1.1, 1.2, 3.1_
  - [x] 2.2 Create `infrastructure/docker/Dockerfile.frontend`
    - Base image `node:20-alpine`; copy `package.json` and `package-lock.json`; run `npm ci`; copy `frontend/` source; default command `npm run dev`
    - _Requirements: 1.1, 1.2, 5.1_
  - [x] 2.3 Write `docker-compose.yml`
    - Define three services: `db` (postgres:15, named volume `pg_data`, `pg_isready` healthcheck, port 5432), `backend` (builds from `Dockerfile.backend`, `env_file: .env`, port 8000, `depends_on: db: condition: service_healthy`), `frontend` (builds from `Dockerfile.frontend`, `env_file: .env`, port 3000, `depends_on: backend: condition: service_started`)
    - Declare `volumes: pg_data:`; no credentials in the file — all values from `env_file`
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_

- [x] 3. Set up environment configuration files
  - Write `.env.example` containing exactly these keys with descriptive placeholder values: `DATABASE_URL`, `BACKEND_URL`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_APP_NAME`, `CORS_ORIGINS`, `SECRET_KEY` (all required), and `OPENAI_API_KEY` (marked optional with a comment noting it is not required until Phase 7)
  - _Requirements: 2.1, 2.4, 2.6_

- [x] 4. Implement FastAPI backend shell
  - [x] 4.1 Create `backend/requirements.txt` with all direct dependencies pinned to explicit versions
    - Include: `fastapi`, `uvicorn[standard]`, `pydantic`, `pydantic-settings`, `sqlalchemy`, `alembic`, `psycopg2-binary`, `httpx`, `pytest`, `pytest-asyncio`, `pandas`, `numpy`, `openpyxl`, `pyarrow`
    - _Requirements: 3.6_
  - [x] 4.2 Create `backend/app/core/config.py` — Pydantic `BaseSettings` class
    - Required fields: `DATABASE_URL: str`, `BACKEND_URL: str`, `NEXT_PUBLIC_API_URL: str`, `NEXT_PUBLIC_APP_NAME: str`, `CORS_ORIGINS: str`, `SECRET_KEY: str`
    - Optional field: `OPENAI_API_KEY: Optional[str] = None`
    - `@property cors_origins_list` splitting `CORS_ORIGINS` on commas
    - `class Config: env_file = ".env"; case_sensitive = True`
    - Module-level singleton `settings = Settings()`; missing required field raises `ValidationError` and exits non-zero
    - _Requirements: 2.3, 2.5, 2.6, 3.3, 3.9_
  - [x] 4.3 Create `backend/app/core/database.py` — SQLAlchemy engine and session factory
    - `engine = create_engine(settings.DATABASE_URL)`
    - `SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)`
    - `Base = declarative_base()`
    - `get_db()` generator for dependency injection
    - _Requirements: 3.4_
  - [x] 4.4 Create `backend/app/main.py` — FastAPI application factory
    - `create_application()` function: instantiate `FastAPI(title=settings.NEXT_PUBLIC_APP_NAME, docs_url="/api/docs", redoc_url="/api/redoc", openapi_url="/api/openapi.json")`
    - Add `CORSMiddleware` with `allow_origins=settings.cors_origins_list`, `allow_credentials=True`, `allow_methods=["*"]`, `allow_headers=["*"]`
    - Register `health_router` with `prefix="/api"`
    - Call `app = create_application()` at module bottom
    - _Requirements: 3.1, 3.2, 3.5, 3.7_

- [x] 5. Set up Alembic and baseline migration
  - [x] 5.1 Initialise Alembic: create `backend/alembic.ini` and `backend/alembic/env.py`
    - `env.py` imports `Base` from `app.core.database` and `settings` from `app.core.config`; reads `DATABASE_URL` from `settings`; sets `target_metadata = Base.metadata`
    - `alembic.ini` sets `script_location = alembic` using `%(here)s` for an absolute path
    - _Requirements: 3.4_
  - [x] 5.2 Write `backend/alembic/versions/0001_baseline.py` — baseline migration
    - `upgrade()`: run `CREATE EXTENSION IF NOT EXISTS pgcrypto`; create `organizations` table (columns: `id UUID PK default gen_random_uuid()`, `name TEXT NOT NULL`, `created_at TIMESTAMPTZ NOT NULL default now()`, `updated_at TIMESTAMPTZ NOT NULL default now()`); create `users` table (columns: `id UUID PK default gen_random_uuid()`, `email TEXT NOT NULL`, `created_at TIMESTAMPTZ NOT NULL default now()`, `updated_at TIMESTAMPTZ NOT NULL default now()`); add unique constraint `uq_users_email` on `users.email`
    - `downgrade()`: drop `users` then `organizations`
    - _Requirements: 10.1, 10.2, 10.3_

- [x] 6. Implement GET /api/health endpoint
  - Create `backend/app/api/health.py` with an `APIRouter`
  - `GET /health` handler: open a `SessionLocal`, execute `SELECT 1`, close session; on success return `JSONResponse(200, {"status":"ok","service":"insightflow-backend","database":"ok"})`; on any `Exception` return `JSONResponse(503, {"status":"degraded","service":"insightflow-backend","database":"unavailable"})`
  - Wrap DB ping in `try/except` — the health endpoint must never raise an unhandled exception
  - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [x] 7. Checkpoint — verify backend starts and health endpoint responds
  - Ensure all backend files are wired together (router imported in `main.py`, settings loads without error, `requirements.txt` is complete)
  - Ensure all tests pass, ask the user if questions arise.

- [x] 8. Bootstrap Next.js frontend shell
  - [x] 8.1 Create `frontend/package.json` with all required dependencies pinned
    - Include: `next@14`, `react`, `react-dom`, `typescript`, `@types/react`, `@types/node`, `tailwindcss`, `postcss`, `autoprefixer`, `@tanstack/react-query`, `react-hook-form`, `@hookform/resolvers`, `zod`, `lucide-react`, `@tanstack/react-table`, `echarts`, `echarts-for-react`, `msw` (dev), `vitest` (dev), `@testing-library/react` (dev), `@testing-library/jest-dom` (dev), `@vitejs/plugin-react` (dev)
    - _Requirements: 5.1, 5.8_
  - [x] 8.2 Create `frontend/tsconfig.json` with `"strict": true` and path alias `"@/*": ["./*"]`
    - _Requirements: 5.6_
  - [x] 8.3 Create `frontend/next.config.ts`
    - Basic Next.js config; no extra options required for Phase 1
    - _Requirements: 5.1_
  - [x] 8.4 Create `frontend/lib/queryClient.ts` — TanStack Query singleton
    - Export a single `QueryClient` instance with default options
    - _Requirements: 5.8_
  - [x] 8.5 Create `frontend/app/layout.tsx` — root server component layout
    - Set `<html lang="en" suppressHydrationWarning>` and `<body className={inter.className}>`
    - Import `globals.css`; load `Inter` via `next/font/google`
    - Wrap children in `<Providers>` client component
    - Export `metadata` with title `InsightFlow AI`
    - _Requirements: 5.2, 6.5_
  - [x] 8.6 Create `frontend/components/Providers.tsx` — client component shim
    - `'use client'`; wrap children in `<ThemeProvider>` and `<QueryClientProvider client={queryClient}>`
    - _Requirements: 5.8_

- [x] 9. Configure design system
  - [x] 9.1 Create `frontend/tailwind.config.ts`
    - Extend theme with: `primary` color scale (50–950), `neutral` color scale (50–950), semantic tokens `success`/`warning`/`error`; font family `sans: ['Inter']`; font sizes `body` and `heading`; shadow scale `shadow-sm/md/lg/xl`; border-radius scale `rounded-sm(4px)/md(8px)/lg(12px)/xl(16px)/2xl(24px)`; `darkMode: 'class'`
    - Use `hsl(var(--color-...))` references for color tokens so dark mode only requires CSS variable overrides
    - _Requirements: 6.1, 6.2, 6.6, 6.8_
  - [x] 9.2 Create `frontend/app/globals.css`
    - Define CSS custom properties for all color tokens in `:root` (light) and `.dark` (dark mode overrides)
    - Apply CSS resets and base body styles (font, background, text color)
    - Import Tailwind directives `@tailwind base/components/utilities`
    - _Requirements: 6.5_
  - [x] 9.3 Initialise shadcn/ui
    - Create `frontend/components.json` configuring `tailwind.baseColor: "slate"`, `tailwind.cssVariables: true`, `aliases.components: "@/components/ui"`
    - Add the `Button` component to `frontend/components/ui/button.tsx` using the custom color tokens from Requirement 6.1
    - _Requirements: 6.3, 6.4_
  - [x] 9.4 Create `frontend/components/ThemeProvider.tsx`
    - `'use client'`; read initial theme from `localStorage` (SSR guard: default `'light'` if unavailable); apply/remove `dark` class on `document.documentElement`; expose `{ theme, toggleTheme }` via React context; persist selection to `localStorage` on toggle
    - Export `useTheme()` hook
    - _Requirements: 6.7_

- [x] 10. Build application shell and navigation
  - [x] 10.1 Create `frontend/components/layout/Sidebar.tsx`
    - `'use client'`; define `navItems` array with 8 entries: Overview (`/`), Upload Data (`/upload`), My Datasets (`/datasets`), Create Analysis (`/analysis/new`), AI Insights (`/insights`), Reports (`/reports`), Analysis History (`/history`), Settings (`/settings`) — each with a Lucide icon
    - Use `usePathname()` to highlight the active link: active → `bg-primary-50 text-primary-700 dark:bg-primary-950 dark:text-primary-300`; inactive → `text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800`
    - Display InsightFlow AI product name/logo in sidebar header
    - Fixed width `w-60`
    - _Requirements: 7.1, 7.2, 7.7, 7.8_
  - [x] 10.2 Create `frontend/components/layout/TopNav.tsx`
    - `'use client'`; implement four controls, all functional and dismissible:
      1. Workspace selector: shadcn/ui `DropdownMenu` showing "Default Workspace" with empty-state message
      2. Notification bell: shadcn/ui `Popover` showing "No notifications yet"
      3. User profile: shadcn/ui `DropdownMenu` showing placeholder name/email and a "Sign out" item (rendered but inactive)
      4. Theme toggle: sun/moon icon button calling `useTheme().toggleTheme()`, swapping `<Sun>` / `<Moon>` based on current theme
    - _Requirements: 7.3, 7.4, 7.5, 7.6, 7.10_
  - [x] 10.3 Create `frontend/components/layout/AppShell.tsx`
    - Compose `<Sidebar>` + `<TopNav>` + `<main>` content area + `<footer>` region as structurally separate regions
    - _Requirements: 7.9_
  - [x] 10.4 Create `frontend/app/(dashboard)/layout.tsx`
    - Server component that renders `<AppShell>` wrapping `{children}`
    - _Requirements: 5.3, 7.1_
  - [x] 10.5 Create all eight stub pages under `frontend/app/(dashboard)/`
    - Pages: `overview/page.tsx`, `upload/page.tsx`, `datasets/page.tsx`, `analysis/new/page.tsx`, `insights/page.tsx`, `reports/page.tsx`, `history/page.tsx`, `settings/page.tsx`
    - Each stub page renders a consistent empty-state card: appropriate Lucide icon, `<h2>` heading matching the sidebar label, subtext paragraph describing what the page will do — no non-functional buttons
    - Overview page additionally mounts `<HealthWidget />`
    - _Requirements: 5.3, 5.5, 7.2_
  - [x] 10.6 Create `frontend/app/not-found.tsx`
    - Render within AppShell with a user-readable 404 message and a link back to home
    - _Requirements: 5.4_
  - [x] 10.7 Create `frontend/app/page.tsx`
    - Root route: redirect to `/overview` or render the Overview page directly
    - _Requirements: 5.3_

- [x] 11. Implement Health Widget
  - Create `frontend/components/health/HealthWidget.tsx`
  - `'use client'`; use `useQuery({ queryKey: ['health'], queryFn: fetchHealth, retry: false, staleTime: 30_000 })`
  - `fetchHealth` constructs URL from `process.env.NEXT_PUBLIC_API_URL` — no hard-coded hostname
  - Render three states: loading (spinner/skeleton), success (green indicator + "Backend: ok" text), error (red indicator + human-readable error message including "Backend unreachable" for network failures)
  - Import and use in `frontend/app/(dashboard)/overview/page.tsx`
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [x] 12. Checkpoint — verify full stack wires up end-to-end
  - Ensure frontend compiles without TypeScript errors, design tokens resolve, all 8 sidebar routes render their pages, theme toggle works, Health Widget renders in all three states
  - Ensure all tests pass, ask the user if questions arise.

- [x] 13. Write backend and frontend tests
  - [x] 13.1 Write `backend/tests/test_health.py` — integration test using `httpx.AsyncClient`
    - Test 1 (healthy): mock DB ping to succeed → assert status 200, `body["status"] == "ok"`, `body["service"] == "insightflow-backend"`, `body["database"] == "ok"`
    - Test 2 (degraded): mock DB ping to raise `OperationalError` → assert status 503, `body["database"] == "unavailable"`
    - Use `pytest-asyncio` and `httpx.ASGITransport`; patch via `unittest.mock.patch` — no live PostgreSQL required
    - _Requirements: 9.5_
  - [ ]* 13.2 Write `frontend/components/health/HealthWidget.test.tsx` — unit test using Vitest + React Testing Library
    - Test 1 (loading): MSW handler delays response → assert loading indicator present before response resolves
    - Test 2 (success): MSW returns `200 {"status":"ok","service":"insightflow-backend","database":"ok"}` → assert text "Backend: ok" visible
    - Test 3 (error): MSW returns `503` → assert error indicator and human-readable error message visible
    - _Requirements: 9.5_

- [x] 14. Write README
  - Create `README.md` at the repository root with:
    - Step-by-step quick-start: clone repo → copy `.env.example` to `.env` → `docker compose up`
    - Port table: Frontend 3000, Backend 8000, Database 5432
    - Environment variables table listing all 7 vars, their purpose, and noting `OPENAI_API_KEY` is not required until Phase 7
    - Phase 1 scope section explicitly listing unimplemented modules: authentication, file upload, data profiling, column mapping, analytics engine, AI engine, visualisation engine, reporting, analysis history
    - Instruction to keep `.env.example` in sync with `.env`
  - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.6, 2.4, 10.4_

- [x] 15. Final checkpoint — full stack verification
  - Ensure `docker compose up` starts all three services, the Frontend is reachable at `http://localhost:3000`, and the Health Widget displays "Backend: ok"
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation at logical breaks
- The design document confirms PBT does not apply to Phase 1 (infrastructure scaffolding and service wiring); all tests are example-based integration and unit tests
- The `frontend/` and `backend/` skeletons use `.gitkeep` and `__init__.py` placeholders respectively so the directory structure is committed from the first push
- Phase 1 delivers no user-facing application features — the acceptance condition is a runnable, correctly wired stack proven by the Health Widget showing "Backend: ok"

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1", "2.2", "3"] },
    { "id": 2, "tasks": ["2.3"] },
    { "id": 3, "tasks": ["4.1", "4.2"] },
    { "id": 4, "tasks": ["4.3"] },
    { "id": 5, "tasks": ["4.4", "5.1"] },
    { "id": 6, "tasks": ["5.2", "6"] },
    { "id": 7, "tasks": ["7"] },
    { "id": 8, "tasks": ["8.1", "8.2", "8.3"] },
    { "id": 9, "tasks": ["8.4", "8.5"] },
    { "id": 10, "tasks": ["8.6"] },
    { "id": 11, "tasks": ["9.1", "9.2"] },
    { "id": 12, "tasks": ["9.3", "9.4"] },
    { "id": 13, "tasks": ["10.1", "10.2", "10.3"] },
    { "id": 14, "tasks": ["10.4"] },
    { "id": 15, "tasks": ["10.5", "10.6", "10.7"] },
    { "id": 16, "tasks": ["11"] },
    { "id": 17, "tasks": ["12"] },
    { "id": 18, "tasks": ["13.1", "13.2"] },
    { "id": 19, "tasks": ["14"] },
    { "id": 20, "tasks": ["15"] }
  ]
}
```
