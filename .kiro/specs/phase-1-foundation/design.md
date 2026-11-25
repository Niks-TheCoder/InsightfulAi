# Design Document: Phase 1 Foundation

## Overview

Phase 1 Foundation establishes the complete project skeleton for InsightFlow AI. No application features are delivered — the goal is a runnable, correctly wired monorepo from which all subsequent phases build. The deliverables are:

- A three-service Docker Compose stack (frontend, backend, db) that starts with `docker compose up`.
- A FastAPI backend shell with CORS, Pydantic settings, SQLAlchemy + Alembic, and a full subdirectory skeleton.
- A Next.js 14 App Router frontend shell with the design system (Tailwind + shadcn/ui + ThemeProvider), a full application shell (Sidebar_Nav with 8 real routes, Top_Nav with working dropdowns and theme toggle), and a Health_Widget on the Overview page that proves end-to-end connectivity.
- Two stub database tables (`organizations`, `users`) created by a reversible Alembic migration.
- A README that lets any developer run the stack from a clean checkout.
- One backend integration test and one frontend unit test.

**What is not in Phase 1:** authentication, file upload, data profiling, column mapping, analytics engine, AI engine, visualisation engine, reporting, and analysis history.

---

## Architecture

### System Architecture

```mermaid
graph TD
    Browser["Browser\n(React / Next.js 14)\nlocalhost:3000"]
    Backend["Backend Container\n(FastAPI / Uvicorn)\nlocalhost:8000"]
    DB["Database Container\n(PostgreSQL 15)\nlocalhost:5432"]

    Browser -- "HTTP REST\n(NEXT_PUBLIC_API_URL)" --> Backend
    Backend -- "TCP / SQL\n(DATABASE_URL)" --> DB
    Backend -- "CORS headers\n(CORS_ORIGINS)" --> Browser
```

All three containers run inside a single Docker Compose project. The frontend container is a Node.js process running `next dev` (Phase 1) or `next start` (production). The backend container runs Uvicorn serving the FastAPI application. The db container runs the official `postgres:15` image with a named volume for data persistence.

### Docker Compose Service Wiring

```mermaid
graph LR
    subgraph compose["docker-compose.yml"]
        db["db\npostgres:15\nport 5432\nvolume: pg_data"]
        backend["backend\nDockerfile\nport 8000\ndepends_on: db (healthy)"]
        frontend["frontend\nDockerfile\nport 3000\ndepends_on: backend"]
    end
    db -->|healthcheck: pg_isready| backend
    backend -->|service starts| frontend
```

The `backend` service uses `depends_on` with `condition: service_healthy`, referencing a `healthcheck` on the `db` service that runs `pg_isready -U $POSTGRES_USER`. This prevents SQLAlchemy from attempting a connection before PostgreSQL accepts connections. The `frontend` service uses `depends_on` on `backend` with `condition: service_started` (not `service_healthy`) because the frontend does not make startup-time connections to the backend.

### Request Flow: Health Check (End-to-End)

```mermaid
sequenceDiagram
    participant B as Browser
    participant FE as Next.js (3000)
    participant BE as FastAPI (8000)
    participant DB as PostgreSQL (5432)

    B->>FE: GET / (page load)
    FE-->>B: Renders App_Shell + HealthWidget (loading state)
    B->>BE: GET /api/health (via NEXT_PUBLIC_API_URL)
    BE->>DB: SELECT 1 (DB ping)
    DB-->>BE: OK
    BE-->>B: 200 {"status":"ok","service":"insightflow-backend","database":"ok"}
    B->>FE: React Query updates HealthWidget state
    FE-->>B: Renders "Backend: ok" success indicator
```

---

## Components and Interfaces

### Monorepo Directory Structure

After Phase 1 scaffolding, the repository tree looks as follows. Directories marked `[skeleton]` contain only `__init__.py` (Python) or `.gitkeep` (Node/static) placeholders.

```
insightflow-ai/
├── frontend/
│   ├── app/
│   │   ├── layout.tsx                  # Root layout: ThemeProvider + QueryClientProvider + AppShell
│   │   ├── not-found.tsx               # Global 404 page within AppShell
│   │   ├── page.tsx                    # Redirects to /overview (or renders Overview directly)
│   │   └── (dashboard)/               # Route group — shares AppShell layout
│   │       ├── layout.tsx              # Mounts Sidebar + TopNav + main content area
│   │       ├── overview/page.tsx       # Overview page with HealthWidget
│   │       ├── upload/page.tsx         # Upload Data — empty state
│   │       ├── datasets/page.tsx       # My Datasets — empty state
│   │       ├── analysis/new/page.tsx   # Create Analysis — empty state
│   │       ├── insights/page.tsx       # AI Insights — empty state
│   │       ├── reports/page.tsx        # Reports — empty state
│   │       ├── history/page.tsx        # Analysis History — empty state
│   │       └── settings/page.tsx       # Settings — empty state
│   ├── components/
│   │   ├── ui/                         # shadcn/ui generated components (Button, etc.)
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx             # Sidebar_Nav: 8 links, logo, active-state
│   │   │   ├── TopNav.tsx              # Top_Nav: workspace dropdown, profile, notifications, theme toggle
│   │   │   └── AppShell.tsx            # Composes Sidebar + TopNav + <main> + <footer>
│   │   ├── health/
│   │   │   └── HealthWidget.tsx        # React Query fetch of /api/health, 3 render states
│   │   └── ThemeProvider.tsx           # Context, localStorage, class toggle on <html>
│   ├── features/                       # [skeleton] — feature-scoped modules added in later phases
│   ├── hooks/                          # [skeleton] — custom React hooks
│   ├── lib/
│   │   └── queryClient.ts              # TanStack Query QueryClient singleton
│   ├── types/                          # [skeleton] — shared TypeScript type definitions
│   ├── public/
│   │   └── favicon.ico
│   ├── tailwind.config.ts              # Design tokens: colors, fonts, shadows, radii, darkMode:'class'
│   ├── components.json                 # shadcn/ui config
│   ├── tsconfig.json                   # strict: true
│   ├── next.config.ts
│   └── package.json
│
├── backend/
│   ├── app/
│   │   ├── main.py                     # FastAPI app factory, middleware, router mount
│   │   ├── core/
│   │   │   ├── __init__.py
│   │   │   ├── config.py               # Pydantic BaseSettings (all env vars)
│   │   │   └── database.py             # SQLAlchemy engine + SessionLocal + Base
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   └── health.py               # GET /api/health router
│   │   ├── models/                     # [skeleton] SQLAlchemy ORM models
│   │   ├── schemas/                    # [skeleton] Pydantic request/response schemas
│   │   ├── services/                   # [skeleton] business logic services
│   │   ├── analytics/                  # [skeleton] deterministic calculation engine
│   │   ├── ai/                         # [skeleton] OpenAI integration
│   │   ├── visualizations/             # [skeleton] visualisation spec engine
│   │   ├── workers/                    # [skeleton] background job workers
│   │   └── reports/                    # [skeleton] PDF/Excel report generation
│   ├── alembic/
│   │   ├── env.py                      # Alembic environment (reads DATABASE_URL)
│   │   ├── script.py.mako
│   │   └── versions/
│   │       └── 0001_baseline.py        # Creates organizations + users tables
│   ├── tests/
│   │   └── test_health.py              # Backend integration test for /api/health
│   ├── alembic.ini
│   └── requirements.txt                # All direct dependencies pinned to explicit versions
│
├── infrastructure/
│   └── docker/
│       ├── Dockerfile.frontend         # Node 20-alpine, installs deps, runs Next.js
│       └── Dockerfile.backend          # Python 3.12-slim, installs requirements, runs Uvicorn
│
├── sample-data/                        # [skeleton] — realistic CSV/Excel test datasets (Phase 3+)
├── docs/
│   ├── CLAUDE.md                       # Project non-negotiables and workflow rules
│   └── SPEC.md                         # Master product specification
├── docker-compose.yml
├── .env.example                        # All 7 env vars documented (OPENAI_API_KEY marked optional)
├── .gitignore                          # Excludes .env, __pycache__, node_modules, .next
└── README.md
```

### Frontend Architecture

**App Router Layout Hierarchy**

```
app/layout.tsx                   ← ThemeProvider + QueryClientProvider (global providers)
└── app/(dashboard)/layout.tsx   ← AppShell (Sidebar + TopNav + main + footer)
    ├── overview/page.tsx
    ├── upload/page.tsx
    ├── datasets/page.tsx
    ├── analysis/new/page.tsx
    ├── insights/page.tsx
    ├── reports/page.tsx
    ├── history/page.tsx
    └── settings/page.tsx
app/not-found.tsx                ← Rendered inside AppShell via error boundaries
```

The root `app/layout.tsx` is a **server component** that sets `<html lang="en">` and `<body>`, imports the global stylesheet, and wraps children in `ThemeProvider` and `QueryClientProvider`. Both providers are client components that must be isolated from the server layout via a thin `Providers` client component wrapper — this keeps the root layout a server component while still mounting client-side context.

The `(dashboard)` route group uses a nested `layout.tsx` that renders `AppShell`. Every page in the group receives the sidebar and top nav automatically.

**Route Table**

| Sidebar Label     | Route              | Page Component                            |
|-------------------|--------------------|-------------------------------------------|
| Overview          | `/`                | `(dashboard)/overview/page.tsx`           |
| Upload Data       | `/upload`          | `(dashboard)/upload/page.tsx`             |
| My Datasets       | `/datasets`        | `(dashboard)/datasets/page.tsx`           |
| Create Analysis   | `/analysis/new`    | `(dashboard)/analysis/new/page.tsx`       |
| AI Insights       | `/insights`        | `(dashboard)/insights/page.tsx`           |
| Reports           | `/reports`         | `(dashboard)/reports/page.tsx`            |
| Analysis History  | `/history`         | `(dashboard)/history/page.tsx`            |
| Settings          | `/settings`        | `(dashboard)/settings/page.tsx`           |

Every page is a server component that renders a client-side empty-state card containing a Lucide icon, a heading, and a subtext message (see Empty-State Pattern in Design Decisions).

**React Query placement:** `QueryClientProvider` wraps the entire app in `app/layout.tsx` via the `Providers` client component. The `QueryClient` singleton is defined in `frontend/lib/queryClient.ts`. This allows any page or component in any route to call `useQuery` without additional setup.

### Backend Architecture

**FastAPI App Factory (`backend/app/main.py`)**

```
create_application()
├── FastAPI(title="InsightFlow AI", ...)
├── CORSMiddleware(origins=settings.CORS_ORIGINS)
└── include_router(health_router, prefix="/api")
```

The app is constructed inside a `create_application()` factory function rather than at module level. This makes the app importable in tests without side effects. The factory is called once at the bottom of `main.py` to produce the `app` instance that Uvicorn serves.

**Router Registration**

All routers are registered under the `/api` prefix directly on the app instance. There is no `/api/v1` segment. Future routers (`/api/datasets`, `/api/analysis`, etc.) will be added in later phases by importing their router and calling `app.include_router(router, prefix="/api")`.

**Pydantic Settings (`backend/app/core/config.py`)**

The `Settings` class inherits from `pydantic_settings.BaseSettings`. All values are read from environment variables. The class is instantiated as a module-level singleton `settings = Settings()`. If any required field is absent at import time, Pydantic raises a `ValidationError` and Python exits with a non-zero status.

**SQLAlchemy Setup (`backend/app/core/database.py`)**

```python
engine = create_engine(settings.DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()
```

A `get_db()` generator function provides a request-scoped session via FastAPI's dependency injection system. This pattern is used consistently in all subsequent phases.

**Alembic Setup**

`alembic/env.py` imports `Base` from `backend/app/core/database.py` and reads `DATABASE_URL` from the same `Settings` singleton. This ensures migrations always target the same database the application connects to. The `alembic.ini` file sets `script_location = alembic` and uses `%(here)s` to construct an absolute path.

### Design System Architecture

**Tailwind Configuration (`tailwind.config.ts`)**

The configuration extends the default Tailwind theme with:

- **Color tokens** — a `primary` scale (50–950), a `neutral` scale (50–950 mapped to HSL), and semantic tokens: `success` (#22c55e), `warning` (#f59e0b), `error` (#ef4444). These are defined as CSS custom properties in `globals.css` and referenced in `tailwind.config.ts` via `hsl(var(--color-...))` so that dark mode overrides only need to change the CSS variable values.
- **Typography tokens** — `fontFamily.sans` mapped to Inter (loaded via `next/font`), `fontSize.body` (1rem/1.5), `fontSize.heading` (1.5rem/1.25).
- **Shadow scale** — `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-xl` with low-opacity black values to produce the soft, premium aesthetic.
- **Border-radius scale** — `rounded-sm` (4px), `rounded-md` (8px), `rounded-lg` (12px), `rounded-xl` (16px), `rounded-2xl` (24px).
- **`darkMode: 'class'`** — dark mode activates when the `dark` class is present on `<html>`.

**shadcn/ui initialisation**

`components.json` configures shadcn/ui with `tailwind.baseColor: "slate"`, `tailwind.cssVariables: true`, and `aliases.components: "@/components/ui"`. The `Button` component is added during Phase 1 to validate that shadcn/ui resolves correctly against the custom color tokens.

**ThemeProvider**

`ThemeProvider` is a client component that:
1. Reads the initial theme from `localStorage.getItem('theme')` (defaults to `'light'` if absent or if `localStorage` is unavailable — SSR guard).
2. Applies the `dark` class to `document.documentElement` on mount and on every theme change.
3. Exposes `{ theme, toggleTheme }` via a React context.
4. Writes the new value to `localStorage` on every toggle.

The sun/moon icon button in `TopNav` calls `toggleTheme()` from this context.

---

## Data Models

### Database Schema: Stub Tables

Both tables are created by the single `0001_baseline` Alembic migration. They serve as pattern-setters for all future tables: UUID primary keys generated server-side by PostgreSQL's `gen_random_uuid()`, and `created_at`/`updated_at` timestamp columns with time zone.

**`organizations` table**

| Column       | Type                        | Constraints                        |
|--------------|-----------------------------|------------------------------------|
| `id`         | `UUID`                      | PK, default `gen_random_uuid()`    |
| `name`       | `TEXT`                      | NOT NULL                           |
| `created_at` | `TIMESTAMP WITH TIME ZONE`  | NOT NULL, default `now()`          |
| `updated_at` | `TIMESTAMP WITH TIME ZONE`  | NOT NULL, default `now()`          |

**`users` table**

| Column       | Type                        | Constraints                        |
|--------------|-----------------------------|------------------------------------|
| `id`         | `UUID`                      | PK, default `gen_random_uuid()`    |
| `email`      | `TEXT`                      | NOT NULL, UNIQUE                   |
| `created_at` | `TIMESTAMP WITH TIME ZONE`  | NOT NULL, default `now()`          |
| `updated_at` | `TIMESTAMP WITH TIME ZONE`  | NOT NULL, default `now()`          |

**ERD (stub)**

```
organizations
─────────────
id          PK UUID
name        TEXT NOT NULL
created_at  TIMESTAMPTZ
updated_at  TIMESTAMPTZ

users
─────
id          PK UUID
email       TEXT NOT NULL UNIQUE
created_at  TIMESTAMPTZ
updated_at  TIMESTAMPTZ
```

> **Phase invariant (enforced from Phase 2 onward):** Every future table that holds tenant-scoped data must include an `organization_id UUID NOT NULL REFERENCES organizations(id)` column. This is the multi-tenancy isolation contract for the entire platform.

**SQLAlchemy ORM stubs** (defined in `backend/app/models/` in a later phase; for Phase 1 the models directory is a skeleton only — the migration runs directly via Alembic's `op` calls without ORM models).

---

## Error Handling

### Backend Errors

| Situation | HTTP Status | Response Body |
|---|---|---|
| Undefined route | 404 | `{"detail": "Not Found"}` (FastAPI default) |
| DB unreachable at `/api/health` | 503 | `{"status":"degraded","service":"insightflow-backend","database":"unavailable"}` |
| Missing required env var at startup | — | Python `ValidationError` logged to stderr; process exits non-zero |
| Unhandled exception in any handler | 500 | `{"detail": "Internal Server Error"}` (FastAPI default) |

The `/api/health` handler wraps its DB ping in a `try/except` block. Any `sqlalchemy.exc.OperationalError` or `Exception` during the ping sets `database_status = "unavailable"` and returns HTTP 503. This avoids crashing the health endpoint when the database is restarting.

### Frontend Errors

| Situation | UI Behavior |
|---|---|
| `/api/health` returns non-200 | `HealthWidget` shows red indicator + error message text |
| `/api/health` request throws (network error) | `HealthWidget` shows red indicator + "Backend unreachable" |
| `/api/health` in-flight | `HealthWidget` shows spinner / loading skeleton |
| Navigation to undefined route | `app/not-found.tsx` renders within AppShell with 404 message + home link |

React Query's default retry behavior (3 retries with exponential backoff) is disabled for the health check query to avoid masking genuine connectivity failures during development. The `HealthWidget` uses `retry: false` in its `useQuery` options.

### Environment Validation

If `DATABASE_URL`, `BACKEND_URL`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_APP_NAME`, `CORS_ORIGINS`, or `SECRET_KEY` is absent when the backend starts, `pydantic_settings.BaseSettings` raises a `ValidationError` before `uvicorn` accepts any connections. The error message is logged to stderr and the process exits with status 1. `OPENAI_API_KEY` is declared `Optional[str] = None` and is explicitly excluded from this validation.

---

## Testing Strategy

PBT does not apply to Phase 1. The deliverables are infrastructure scaffolding, service wiring, and UI shell components — none of which are pure functions with meaningful input variation. All tests in Phase 1 are **example-based integration and unit tests**.

### Backend Integration Test (`backend/tests/test_health.py`)

Uses `httpx.AsyncClient` with the FastAPI `app` instance (via `pytest-asyncio` and `httpx.ASGITransport`). The database connection is mocked using `unittest.mock.patch` on the DB ping function so the test does not require a live PostgreSQL instance.

**Test 1 — healthy response:**
- Precondition: DB ping succeeds (mock returns normally).
- Action: `GET /api/health`.
- Assertions:
  - Response status is `200`.
  - `response.json()["status"] == "ok"`.
  - `response.json()["service"] == "insightflow-backend"`.
  - `response.json()["database"] == "ok"`.

**Test 2 — degraded response:**
- Precondition: DB ping raises `OperationalError` (mock raises).
- Action: `GET /api/health`.
- Assertions:
  - Response status is `503`.
  - `response.json()["database"] == "unavailable"`.

### Frontend Unit Test (`frontend/components/health/HealthWidget.test.tsx`)

Uses Vitest + React Testing Library. The `fetch` call made by React Query is intercepted using `msw` (Mock Service Worker) in JSDOM mode.

**Test 1 — loading state:**
- Precondition: MSW handler delays response.
- Action: Render `<HealthWidget />`.
- Assertion: A loading indicator element is present in the DOM before the response resolves.

**Test 2 — success state:**
- Precondition: MSW handler returns `200` with `{"status":"ok","service":"insightflow-backend","database":"ok"}`.
- Action: Render `<HealthWidget />`, wait for query to settle.
- Assertion: The text "Backend: ok" is visible in the rendered output.

**Test 3 — error state:**
- Precondition: MSW handler returns `503`.
- Action: Render `<HealthWidget />`, wait for query to settle.
- Assertion: An error indicator element is present and a human-readable error message is visible.

---

## Key File / Module Specifications

### `docker-compose.yml`

```yaml
# Annotated structure — not the final file, but defines every required field

services:
  db:
    image: postgres:15
    environment:            # read from .env via env_file
      POSTGRES_USER:        # from .env
      POSTGRES_PASSWORD:    # from .env
      POSTGRES_DB:          # from .env
    volumes:
      - pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $POSTGRES_USER"]
      interval: 5s
      timeout: 5s
      retries: 5
    ports:
      - "5432:5432"         # exposed for local tooling (TablePlus, psql)

  backend:
    build:
      context: .
      dockerfile: infrastructure/docker/Dockerfile.backend
    env_file: .env
    ports:
      - "8000:8000"
    depends_on:
      db:
        condition: service_healthy
    command: uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

  frontend:
    build:
      context: .
      dockerfile: infrastructure/docker/Dockerfile.frontend
    env_file: .env
    ports:
      - "3000:3000"
    depends_on:
      - backend

volumes:
  pg_data:
```

No credentials appear in the file — all secrets come from the `env_file: .env` directive.

### `backend/app/main.py`

```python
# Responsibilities: construct FastAPI instance, register middleware, mount routers

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.health import router as health_router

def create_application() -> FastAPI:
    application = FastAPI(
        title=settings.NEXT_PUBLIC_APP_NAME,
        description="InsightFlow AI Backend API",
        docs_url="/api/docs",
        redoc_url="/api/redoc",
        openapi_url="/api/openapi.json",
    )
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,  # parsed from CORS_ORIGINS
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    application.include_router(health_router, prefix="/api")
    return application

app = create_application()
```

`settings.cors_origins_list` is a `@property` on the `Settings` class that splits `CORS_ORIGINS` on commas and strips whitespace, returning a `list[str]`.

### `backend/app/core/config.py`

```python
from typing import Optional
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    # Required — absence raises ValidationError and exits the process
    DATABASE_URL: str
    BACKEND_URL: str
    NEXT_PUBLIC_API_URL: str
    NEXT_PUBLIC_APP_NAME: str
    CORS_ORIGINS: str       # comma-separated string; parsed to list via property
    SECRET_KEY: str

    # Optional — application starts normally if absent
    OPENAI_API_KEY: Optional[str] = None

    @property
    def cors_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",")]

    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
```

### `backend/app/api/health.py`

```python
# Responsibilities: expose GET /api/health, ping DB, return 200 or 503

from fastapi import APIRouter
from fastapi.responses import JSONResponse
from sqlalchemy import text
from app.core.database import SessionLocal

router = APIRouter()

@router.get("/health")
async def health_check() -> JSONResponse:
    db_status = "ok"
    http_status = 200

    try:
        db = SessionLocal()
        db.execute(text("SELECT 1"))
        db.close()
    except Exception:
        db_status = "unavailable"
        http_status = 503

    return JSONResponse(
        status_code=http_status,
        content={
            "status": "ok" if http_status == 200 else "degraded",
            "service": "insightflow-backend",
            "database": db_status,
        },
    )
```

The `SELECT 1` ping is intentionally minimal — it only verifies connectivity, not schema correctness.

### `frontend/app/layout.tsx`

```tsx
// Server component — sets <html> and <body>, imports global CSS,
// wraps children in the Providers client component

import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/Providers'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'InsightFlow AI',
  description: 'Intelligent Business Data Analysis',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
```

`suppressHydrationWarning` is required on `<html>` because `ThemeProvider` adds or removes the `dark` class after hydration, which would otherwise cause a React warning.

**`frontend/components/Providers.tsx`** (client component shim):

```tsx
'use client'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/lib/queryClient'
import { ThemeProvider } from '@/components/ThemeProvider'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </ThemeProvider>
  )
}
```

### `frontend/components/ThemeProvider.tsx`

```tsx
'use client'
// Responsibilities: read/write localStorage, toggle 'dark' class on <html>,
// expose { theme, toggleTheme } context

import { createContext, useContext, useEffect, useState } from 'react'

type Theme = 'light' | 'dark'

interface ThemeContextValue {
  theme: Theme
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'light',
  toggleTheme: () => {},
})

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light')

  useEffect(() => {
    // SSR guard: localStorage is not available during server render
    const stored = localStorage.getItem('theme') as Theme | null
    const initial = stored ?? 'light'
    setTheme(initial)
    document.documentElement.classList.toggle('dark', initial === 'dark')
  }, [])

  const toggleTheme = () => {
    const next: Theme = theme === 'light' ? 'dark' : 'light'
    setTheme(next)
    localStorage.setItem('theme', next)
    document.documentElement.classList.toggle('dark', next === 'dark')
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)
```

### `frontend/components/layout/Sidebar.tsx`

```tsx
'use client'
// Responsibilities: render all 8 navigation links, highlight active route,
// display product logo/name in header

// Nav items array (drives rendering — single source of truth for routes):
const navItems = [
  { label: 'Overview',          href: '/',             icon: LayoutDashboard },
  { label: 'Upload Data',       href: '/upload',       icon: Upload },
  { label: 'My Datasets',       href: '/datasets',     icon: Database },
  { label: 'Create Analysis',   href: '/analysis/new', icon: Sparkles },
  { label: 'AI Insights',       href: '/insights',     icon: BrainCircuit },
  { label: 'Reports',           href: '/reports',      icon: FileText },
  { label: 'Analysis History',  href: '/history',      icon: History },
  { label: 'Settings',          href: '/settings',     icon: Settings },
]

// Active state: usePathname() from next/navigation compared to item.href.
// Active link uses the Design_System active token:
//   className: "bg-primary-50 text-primary-700 dark:bg-primary-950 dark:text-primary-300"
// Inactive link:
//   className: "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
```

The sidebar is **fixed width** (240px) in Phase 1. Collapsible behavior is deferred to a later phase.

### `frontend/components/layout/TopNav.tsx`

```tsx
'use client'
// Responsibilities:
//   1. Workspace selector — shadcn/ui DropdownMenu, shows "Default Workspace"
//      empty-state message, dismissible on outside click
//   2. Notification bell — shadcn/ui Popover, shows "No notifications yet", dismissible
//   3. User profile — shadcn/ui DropdownMenu, shows placeholder name/email,
//      "Sign out" item (rendered but inactive in Phase 1), dismissible
//   4. Theme toggle — sun/moon icon button calling useTheme().toggleTheme()
//
// All four controls are functional (no dead buttons).
// The theme toggle swaps the Lucide <Sun> and <Moon> icons based on current theme.
```

### `frontend/components/health/HealthWidget.tsx`

```tsx
'use client'
// Responsibilities: call /api/health via React Query, render 3 states

import { useQuery } from '@tanstack/react-query'

const API_URL = process.env.NEXT_PUBLIC_API_URL  // never hard-coded

async function fetchHealth() {
  const res = await fetch(`${API_URL}/api/health`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

export function HealthWidget() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['health'],
    queryFn: fetchHealth,
    retry: false,       // surface failures immediately in development
    staleTime: 30_000,  // re-check every 30 seconds
  })

  if (isLoading) return <LoadingState />
  if (isError)   return <ErrorState />
  return <SuccessState service={data.service} database={data.database} />
  // SuccessState renders: green indicator dot + "Backend: ok" text
}
```

### `frontend/app/(dashboard)/overview/page.tsx`

```tsx
// Server component — renders the Overview page within the AppShell layout.
// Mounts <HealthWidget /> (a client component) for end-to-end connectivity check.
// Does NOT block SSR — HealthWidget is a client component that runs its fetch
// after hydration, so the page shell renders immediately.

import { HealthWidget } from '@/components/health/HealthWidget'

export default function OverviewPage() {
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
        Overview
      </h1>
      <HealthWidget />
      {/* Phase 2+: recent datasets, recent analyses, quick actions */}
    </div>
  )
}
```

### Alembic Migration: `0001_baseline.py`

```python
"""baseline: create organizations and users tables

Revision ID: 0001
Revises: (none)
Create Date: ...
"""
from alembic import op
import sqlalchemy as sa

def upgrade() -> None:
    op.execute("CREATE EXTENSION IF NOT EXISTS pgcrypto")

    op.create_table(
        "organizations",
        sa.Column("id",         sa.UUID(),    primary_key=True,
                                              server_default=sa.text("gen_random_uuid()")),
        sa.Column("name",       sa.Text(),    nullable=False),
        sa.Column("created_at", sa.TIMESTAMP(timezone=True), nullable=False,
                                              server_default=sa.text("now()")),
        sa.Column("updated_at", sa.TIMESTAMP(timezone=True), nullable=False,
                                              server_default=sa.text("now()")),
    )

    op.create_table(
        "users",
        sa.Column("id",         sa.UUID(),    primary_key=True,
                                              server_default=sa.text("gen_random_uuid()")),
        sa.Column("email",      sa.Text(),    nullable=False),
        sa.Column("created_at", sa.TIMESTAMP(timezone=True), nullable=False,
                                              server_default=sa.text("now()")),
        sa.Column("updated_at", sa.TIMESTAMP(timezone=True), nullable=False,
                                              server_default=sa.text("now()")),
    )
    op.create_unique_constraint("uq_users_email", "users", ["email"])

def downgrade() -> None:
    op.drop_table("users")
    op.drop_table("organizations")
```

---

## Environment Variables

| Variable | Required | Used By | Description |
|---|---|---|---|
| `DATABASE_URL` | Yes | Backend | Full SQLAlchemy-compatible PostgreSQL DSN, e.g. `postgresql+psycopg2://user:pass@db:5432/insightflow` |
| `BACKEND_URL` | Yes | Backend / Docker | Internal URL the backend is reachable at, e.g. `http://backend:8000` |
| `NEXT_PUBLIC_API_URL` | Yes | Frontend | Public URL the browser uses to call the backend, e.g. `http://localhost:8000`. Must be a `NEXT_PUBLIC_` variable so Next.js inlines it at build time. |
| `NEXT_PUBLIC_APP_NAME` | Yes | Frontend, Backend | Product name string used in page titles and API docs, e.g. `InsightFlow AI` |
| `CORS_ORIGINS` | Yes | Backend | Comma-separated list of allowed CORS origins, e.g. `http://localhost:3000`. Parsed to `list[str]` by `Settings.cors_origins_list`. |
| `SECRET_KEY` | Yes | Backend | Random secret used for future signing/encryption operations. Must be a long random string. Not used functionally in Phase 1 but required at startup. |
| `OPENAI_API_KEY` | No | Backend (Phase 7+) | OpenAI API key. Declared `Optional[str] = None` in Pydantic settings. The backend starts and serves requests normally if absent or empty. |

---

## Design Decisions

### 1. Flat `/api/` prefix — no `/api/v1`

**Decision:** All routes are registered under `/api/` with no version segment.

**Rationale:** Versioning strategy (URL path, header, or query param) is a cross-cutting concern that affects clients, proxies, and documentation. Introducing `/v1` now would lock in a path-based versioning approach before the API shape is stable. The right time to version is when a breaking change must coexist with an old version. Deferring keeps URLs shorter and avoids a migration burden in Phase 1 where there is only one consumer (the frontend we control). The decision to adopt a versioning scheme is deferred to the Phase 10 production-readiness phase.

### 2. `localStorage` for theme persistence (not cookies)

**Decision:** `ThemeProvider` persists the user's light/dark preference in `localStorage`, not a server-side cookie.

**Rationale:** A cookie approach requires either server-side rendering logic that reads the cookie and injects the correct class before the first paint (eliminating flash-of-wrong-theme at the cost of SSR complexity), or a Next.js middleware. For Phase 1 there is no authentication, no server session, and no middleware layer. `localStorage` with `suppressHydrationWarning` on `<html>` achieves the same persistence with far less complexity. The brief flash on first load after clearing storage is acceptable for a development phase. Cookie-based theme persistence is deferred to Phase 2 when authentication middleware is introduced.

### 3. `OPENAI_API_KEY` as `Optional[str] = None`

**Decision:** The `OPENAI_API_KEY` field is declared optional in Pydantic settings with a default of `None`.

**Rationale:** The OpenAI integration is not built until Phase 7. Requiring this key in Phase 1 would force every developer to obtain and configure an API key before running the stack, creating unnecessary onboarding friction. Making it optional means the backend starts cleanly without it. Any code path in Phase 7 that uses the key will check `if settings.OPENAI_API_KEY is None` and raise a clear `RuntimeError` at call time, not at startup. This satisfies both the CLAUDE.md rule ("No API keys in code") and the requirement that the backend start without it.

### 4. Fixed-width sidebar in Phase 1 (collapsible deferred)

**Decision:** The `Sidebar_Nav` is a fixed-width (240px) persistent left panel. Collapsible/expandable behavior is not implemented.

**Rationale:** A collapsible sidebar requires state management (expanded/collapsed), persistent preference storage (localStorage), responsive breakpoint handling, animation, and icon-only mode with tooltips. None of these contribute to the Phase 1 deliverables. The sidebar is styled with the fixed width as a Tailwind class (`w-60`) so the change to a collapsible layout in a later phase is a targeted modification to a single component. The fixed sidebar still satisfies all Phase 1 requirements — every link routes to a real page and the active state is highlighted.

### 5. Empty-state pattern for stub pages

**Decision:** Every stub page renders a consistent empty-state card: one Lucide icon (page-appropriate), an `<h2>` heading matching the sidebar label, and a subtext paragraph describing what the page will do when implemented. No buttons are rendered unless they have a working action.

**Rationale:** CLAUDE.md and the requirements are explicit: "No placeholder buttons. Every visible action must work." Rendering a non-functional "Upload" button on the Upload Data page would violate this rule. The empty state communicates intent to developers and future users without creating dead UI. The consistent card pattern uses the Design_System's `rounded-lg`, `shadow-sm`, and `bg-white dark:bg-neutral-900` tokens, making it easy to replace with real content in later phases.

### 6. `create_application()` factory pattern for FastAPI

**Decision:** The FastAPI app is constructed inside a `create_application()` function rather than at module level.

**Rationale:** When `app` is a module-level global, any import of `main.py` triggers middleware registration, router mounting, and settings validation. In tests, this means the test runner loads production middleware and configuration before the test has a chance to patch them. The factory pattern defers construction until `create_application()` is explicitly called, making the app correctly importable in test fixtures that override settings.
