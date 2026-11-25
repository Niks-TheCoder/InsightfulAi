# Requirements Document

## Introduction

Phase 1 Foundation establishes the complete project skeleton for InsightFlow AI: a Next.js frontend shell, a FastAPI backend shell, a PostgreSQL database, and Docker Compose orchestration wiring them together. It also sets up the design system (Tailwind configuration, shadcn/ui component library, base typography and color tokens, light/dark mode), the application shell (sidebar navigation, top navigation bar, routing structure, layout components), and a frontend-visible health check that confirms the frontend can reach and display the backend's status. No authentication, file upload, analytics, AI, or dashboard features are implemented in this phase.

The full frontend library stack installed in Phase 1 includes: Next.js 14, TypeScript, Tailwind CSS, shadcn/ui, Lucide icons, React Query (TanStack Query) for API state management, React Hook Form with Zod for form validation, Apache ECharts for interactive visualisations, and TanStack Table for data tables. These are installed and configured but not actively used until later phases.

The full backend library stack installed in Phase 1 includes: FastAPI, Pydantic (with pydantic-settings), SQLAlchemy, Alembic, Pandas (or Polars), NumPy, OpenPyXL, and PyArrow. All are pinned to explicit versions in the dependency file.

## Glossary

- **Frontend**: The Next.js 14 application written in TypeScript, styled with Tailwind CSS and shadcn/ui.
- **Backend**: The FastAPI application written in Python, serving a JSON REST API.
- **Database**: The PostgreSQL 15 instance managed by Docker Compose.
- **Compose_Stack**: The set of services defined in `docker-compose.yml` (frontend, backend, database).
- **Health_Endpoint**: The GET `/api/health` route on the Backend that returns service status.
- **Health_Widget**: The UI component on the Frontend that calls the Health_Endpoint and displays its result.
- **Design_System**: The combination of Tailwind configuration, shadcn/ui component library initialisation, and base token definitions (color, typography, spacing, shadows, border-radius), including light and dark mode support.
- **App_Shell**: The top-level Next.js layout, routing structure, sidebar navigation, top navigation bar, and all structural layout regions that all future pages will be mounted into.
- **Sidebar_Nav**: The persistent left-side navigation component within the App_Shell, containing stub links for all planned application sections.
- **Top_Nav**: The persistent top navigation bar within the App_Shell, containing the workspace selector stub, user profile stub, and notification area stub.
- **CORS_Middleware**: The FastAPI middleware that reads allowed origins from the `CORS_ORIGINS` environment variable and sets the appropriate HTTP headers to permit cross-origin requests from the Frontend.
- **Baseline_Migration**: The initial Alembic migration file that establishes the migrations history table and creates the foundational stub tables (`organizations`, `users`) with UUID primary keys and timestamps.
- **Env_File**: The `.env` file (and paired `.env.example`) that stores all runtime configuration values, including database connection strings, service URLs, API keys, and security secrets.
- **Processed_Copy**: A separate copy of any uploaded file on which mutations are performed; the original is never modified. (Established here as a project invariant, enforced in later phases.)

## Requirements

### Requirement 1: Docker Compose Orchestration

**User Story:** As a developer, I want all services to start with a single command, so that I can run the full stack locally without manual setup steps.

#### Acceptance Criteria

1. THE Compose_Stack SHALL define three named services: `frontend`, `backend`, and `db`.
2. WHEN `docker compose up` is executed, THE Compose_Stack SHALL start all three services and make them reachable on their configured ports.
3. THE Compose_Stack SHALL define a named volume for PostgreSQL data persistence so that database contents survive container restarts.
4. WHEN the `db` service is not yet ready, THE Compose_Stack SHALL instruct the `backend` service to wait using a health-check dependency before accepting connections.
5. THE Compose_Stack SHALL read all secrets and connection strings from the Env_File and SHALL NOT hard-code any credentials in `docker-compose.yml`.
6. THE Compose_Stack SHALL expose the Frontend on port 3000 and the Backend on port 8000 on the host machine.
7. THE project SHALL place all Dockerfiles inside `infrastructure/docker/` and commit the full monorepo directory skeleton (including `frontend/`, `backend/`, `infrastructure/`, `sample-data/`, `docs/`) with `.gitkeep` or placeholder files so the structure is present in the initial commit.

---

### Requirement 2: Environment Configuration

**User Story:** As a developer, I want a documented environment file template, so that I can configure the stack without reading source code.

#### Acceptance Criteria

1. THE Env_File SHALL contain variables for `DATABASE_URL`, `BACKEND_URL`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_APP_NAME`, `CORS_ORIGINS`, and `SECRET_KEY` as required variables, and `OPENAI_API_KEY` as an optional variable (may be empty or absent in Phase 1).
2. THE Frontend SHALL read `NEXT_PUBLIC_API_URL` to construct requests to the Backend, and SHALL NOT hard-code any hostname or port.
3. THE Backend SHALL read `DATABASE_URL` to construct its database connection, and SHALL NOT hard-code any connection string.
4. WHEN `.env.example` is absent or out of date with `.env`, THE project documentation SHALL fail its completeness check (enforced by a README instruction to keep both files in sync).
5. IF a required environment variable (excluding `OPENAI_API_KEY`) is missing at startup, THEN THE Backend SHALL log a descriptive error message and exit with a non-zero status code.
6. THE Backend SHALL start and serve requests normally when `OPENAI_API_KEY` is absent or empty; it SHALL NOT raise a startup error or validation failure for this variable in Phase 1.

---

### Requirement 3: Backend Application Shell

**User Story:** As a developer, I want a runnable FastAPI application skeleton, so that I have a consistent structure for adding endpoints in later phases.

#### Acceptance Criteria

1. THE Backend SHALL start without errors when `uvicorn` is launched inside the Docker container.
2. THE Backend SHALL expose all routes under the `/api` prefix (e.g. `/api/health`, `/api/datasets`, `/api/analysis`) with no `/v1` versioning segment in Phase 1; versioning strategy SHALL be deferred to a later phase.
3. THE Backend SHALL use Pydantic settings (via `pydantic-settings`) to load and validate all configuration values from environment variables on startup.
4. THE Backend SHALL include SQLAlchemy with Alembic configured, with at least one baseline migration file establishing the migrations history table.
5. WHEN the Backend receives a request to any undefined route, THE Backend SHALL return a JSON response with HTTP status 404 and a `detail` field.
6. THE Backend SHALL include a `requirements.txt` (or `pyproject.toml`) that pins all direct dependencies to explicit versions, including Pandas (or Polars), NumPy, OpenPyXL, and PyArrow.
7. THE Backend SHALL include the CORS_Middleware configured to read allowed origins from the `CORS_ORIGINS` environment variable, permitting the Frontend to call the Backend during development.
8. THE Backend SHALL establish the full subdirectory skeleton under `backend/app/` — including `api/`, `core/`, `models/`, `schemas/`, `services/`, `analytics/`, `ai/`, `visualizations/`, `workers/`, and `reports/` — each containing an `__init__.py` placeholder file so the structure is committed and importable.
9. THE Backend's Pydantic settings model SHALL mark `OPENAI_API_KEY` as an optional field (default `None`) so that the application starts successfully without it.

---

### Requirement 4: Health Check Endpoint

**User Story:** As a developer, I want the backend to expose a health endpoint, so that monitoring tools and the frontend can verify that the service is running.

#### Acceptance Criteria

1. WHEN the Backend receives a GET request to `/api/health`, THE Health_Endpoint SHALL return HTTP status 200 with a JSON body containing at least `{ "status": "ok", "service": "insightflow-backend" }`.
2. WHEN the Backend receives a GET request to `/api/health` and the database connection is reachable, THE Health_Endpoint SHALL include `"database": "ok"` in the response body.
3. IF the database connection is unreachable, THEN THE Health_Endpoint SHALL return HTTP status 503 with `"database": "unavailable"` in the response body.
4. THE Health_Endpoint SHALL respond within 2 seconds under normal operating conditions.

---

### Requirement 5: Frontend Application Shell

**User Story:** As a developer, I want a runnable Next.js application skeleton, so that I have a consistent structure for adding pages in later phases.

#### Acceptance Criteria

1. THE Frontend SHALL start without TypeScript compilation errors when launched inside the Docker container.
2. THE Frontend SHALL use the Next.js App Router with a root layout component at `app/layout.tsx`.
3. THE Frontend SHALL define a top-level route at `/` that renders a home placeholder page within the App_Shell layout.
4. THE Frontend SHALL define a catch-all not-found page that renders within the App_Shell layout and displays a user-readable message.
5. WHEN a navigation link is clicked, THE App_Shell SHALL update the active route without a full-page reload.
6. THE Frontend SHALL enforce strict TypeScript mode (`"strict": true` in `tsconfig.json`).
7. THE Frontend SHALL establish the full subdirectory skeleton under `frontend/` — including `components/`, `features/`, `hooks/`, `lib/`, and `types/` — each containing a `.gitkeep` placeholder file so the structure is committed.
8. THE Frontend SHALL wrap the application in a React Query (`TanStack Query`) provider, and SHALL have Lucide icons, React Hook Form, Zod, TanStack Table, and Apache ECharts installed as dependencies, configured and ready for use in later phases.

---

### Requirement 6: Design System Setup

**User Story:** As a developer, I want a configured design system, so that all future UI components share consistent visual tokens and I can use shadcn/ui components immediately.

#### Acceptance Criteria

1. THE Design_System SHALL define a primary color palette, a neutral/gray palette, and semantic tokens (success, warning, error) in `tailwind.config.ts`.
2. THE Design_System SHALL define at least two named font sizes (body and heading) and one font family token in `tailwind.config.ts`.
3. THE Frontend SHALL have shadcn/ui initialised (the `components/ui` directory and `components.json` present and valid).
4. WHERE the `Button` component from shadcn/ui is used, THE Design_System SHALL render it using the custom color tokens defined in Requirement 6.1.
5. THE Design_System SHALL apply CSS resets and base body styles via a global stylesheet imported in `app/layout.tsx`.
6. THE Design_System SHALL configure Tailwind with `darkMode: 'class'` to enable light and dark mode switching via a CSS class on the root element.
7. THE Design_System SHALL provide a `ThemeProvider` context (or equivalent mechanism using a cookie or `localStorage`) that persists the user's light/dark preference across page reloads.
8. THE Design_System SHALL define a named shadow scale (at minimum `shadow-sm`, `shadow-md`, `shadow-lg`) and a named border-radius scale reflecting the premium, minimal aesthetic — white or soft-neutral surfaces with subtle shadows and rounded cards, as distinct from Power BI or Tableau layouts.

---

### Requirement 7: Application Shell Navigation Structure

**User Story:** As a developer, I want every sidebar link to route to a real page and every top bar control to open a working panel, so that there are no dead buttons in the Phase 1 build.

#### Acceptance Criteria

1. THE App_Shell SHALL include a persistent Sidebar_Nav visible on every route, containing links for all eight planned sections: Overview, Upload Data, My Datasets, Create Analysis, AI Insights, Reports, Analysis History, and Settings.
2. WHEN a sidebar link is clicked, THE App_Shell SHALL navigate to a dedicated route for that section (e.g. `/`, `/upload`, `/datasets`, `/analysis/new`, `/insights`, `/reports`, `/history`, `/settings`), each rendering a real page component with an appropriate empty-state message and icon — no link SHALL be a dead anchor or render a blank page.
3. THE App_Shell SHALL include a persistent Top_Nav containing a workspace selector, a user profile menu, and a notification area.
4. WHEN the workspace selector is clicked, THE Top_Nav SHALL open a dropdown showing "Default Workspace" (or equivalent placeholder) with an empty-state message; the dropdown SHALL be dismissible.
5. WHEN the user profile control is clicked, THE Top_Nav SHALL open a dropdown menu showing the user's placeholder name/email and at least one menu item (e.g. "Sign out" — inactive in Phase 1 but rendered and visible); the menu SHALL be dismissible.
6. WHEN the notification bell is clicked, THE Top_Nav SHALL open a panel or popover showing an empty-state message (e.g. "No notifications yet"); the panel SHALL be dismissible.
7. THE App_Shell SHALL display the InsightFlow AI product name or logo in the Sidebar_Nav header.
8. WHILE on any section page, THE App_Shell SHALL visually highlight the corresponding Sidebar_Nav link as active using the Design_System active-state token.
9. THE App_Shell SHALL include a main content area and a footer region in the root layout, structurally separate from the Sidebar_Nav and Top_Nav.
10. THE Top_Nav SHALL include a theme toggle control (e.g. a sun/moon icon button) that switches the active theme between light and dark by updating the CSS class on the root element; the toggle SHALL function correctly on every page within the App_Shell.

---

### Requirement 8: Frontend Health Status Display

**User Story:** As a developer, I want the frontend to call and display the backend health status, so that I can verify end-to-end connectivity without leaving the browser.

#### Acceptance Criteria

1. WHEN the home page loads, THE Health_Widget SHALL call the Health_Endpoint using the `NEXT_PUBLIC_API_URL` environment variable and SHALL NOT use a hard-coded URL.
2. WHEN the Health_Endpoint returns HTTP 200, THE Health_Widget SHALL display a success indicator and the text "Backend: ok".
3. IF the Health_Endpoint returns a non-200 status or the request fails, THEN THE Health_Widget SHALL display an error indicator and a human-readable error message.
4. WHILE the Health_Endpoint call is in flight, THE Health_Widget SHALL display a loading state.
5. THE Health_Widget SHALL be implemented as a client component and SHALL NOT block server-side rendering of the home page.

---

### Requirement 9: Project Documentation and Verification

**User Story:** As a developer, I want a README that explains how to start the project, so that any team member can run the stack from a clean checkout.

#### Acceptance Criteria

1. THE project README SHALL include step-by-step instructions for cloning the repository, copying `.env.example` to `.env`, and running `docker compose up`.
2. THE project README SHALL document the exposed ports for each service (Frontend: 3000, Backend: 8000, Database: 5432).
3. THE project README SHALL list all required environment variables and their purpose, including `OPENAI_API_KEY` with a note that it is not required until Phase 7.
4. WHEN all three Compose_Stack services are running and healthy, THE developer SHALL be able to open the Frontend at `http://localhost:3000` and observe the Health_Widget displaying "Backend: ok".
5. THE project SHALL include a test that verifies the Health_Endpoint returns HTTP 200 with `"status": "ok"` (backend integration test) and a test that verifies the Health_Widget renders the success state when the Health_Endpoint responds correctly (frontend unit test).
6. THE project README SHALL include a Phase 1 scope section that explicitly lists the modules not yet implemented (authentication, file upload, data profiling, column mapping, analytics engine, AI engine, visualisation engine, reporting, and history) so the Phase 1 boundary is unambiguous.

---

### Requirement 10: Database Schema Scaffolding

**User Story:** As a developer, I want the Alembic baseline migration to create foundational stub tables, so that the UUID primary key and organization-scoping patterns are established from the first commit and all future tables follow the same conventions.

#### Acceptance Criteria

1. THE Baseline_Migration SHALL create an `organizations` table with columns: `id` (UUID primary key, default `gen_random_uuid()`), `name` (non-null text), `created_at` (non-null timestamp with time zone), and `updated_at` (non-null timestamp with time zone).
2. THE Baseline_Migration SHALL create a `users` table with columns: `id` (UUID primary key, default `gen_random_uuid()`), `email` (non-null text, unique), `created_at` (non-null timestamp with time zone), and `updated_at` (non-null timestamp with time zone).
3. THE Baseline_Migration SHALL be reversible (implementing both `upgrade` and `downgrade` functions) so that the schema can be rolled back cleanly.
4. THE project documentation SHALL note that every future table requiring multi-tenant data isolation SHALL include an `organization_id` UUID foreign key referencing `organizations.id`, establishing this as a non-negotiable project invariant from Phase 2 onward.
