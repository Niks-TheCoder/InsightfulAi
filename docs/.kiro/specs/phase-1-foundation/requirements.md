# Requirements Document

## Introduction

Phase 1 Foundation establishes the complete project skeleton for InsightFlow AI: a Next.js frontend shell, a FastAPI backend shell, a PostgreSQL database, and Docker Compose orchestration wiring them together. It also sets up the design system (Tailwind configuration, shadcn/ui component library, base typography and color tokens), the application shell (routing structure, layout components, navigation skeleton), and a frontend-visible health check that confirms the frontend can reach and display the backend's status. No authentication, file upload, analytics, AI, or dashboard features are included in this phase.

## Glossary

- **Frontend**: The Next.js 14 application written in TypeScript, styled with Tailwind CSS and shadcn/ui.
- **Backend**: The FastAPI application written in Python, serving a JSON REST API.
- **Database**: The PostgreSQL 15 instance managed by Docker Compose.
- **Compose_Stack**: The set of services defined in `docker-compose.yml` (frontend, backend, database).
- **Health_Endpoint**: The GET `/api/health` route on the Backend that returns service status.
- **Health_Widget**: The UI component on the Frontend that calls the Health_Endpoint and displays its result.
- **Design_System**: The combination of Tailwind configuration, shadcn/ui component library initialisation, and base token definitions (color, typography, spacing).
- **App_Shell**: The top-level Next.js layout, routing structure, and navigation skeleton that all future pages will be mounted into.
- **Env_File**: The `.env` file (and paired `.env.example`) that stores all runtime configuration values, including database connection strings and service URLs.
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

---

### Requirement 2: Environment Configuration

**User Story:** As a developer, I want a documented environment file template, so that I can configure the stack without reading source code.

#### Acceptance Criteria

1. THE Env_File SHALL contain variables for `DATABASE_URL`, `BACKEND_URL`, and `NEXT_PUBLIC_API_URL` at minimum.
2. THE Frontend SHALL read `NEXT_PUBLIC_API_URL` to construct requests to the Backend, and SHALL NOT hard-code any hostname or port.
3. THE Backend SHALL read `DATABASE_URL` to construct its database connection, and SHALL NOT hard-code any connection string.
4. WHEN `.env.example` is absent or out of date with `.env`, THE project documentation SHALL fail its completeness check (enforced by a README instruction to keep both files in sync).
5. IF a required environment variable is missing at startup, THEN THE Backend SHALL log a descriptive error message and exit with a non-zero status code.

---

### Requirement 3: Backend Application Shell

**User Story:** As a developer, I want a runnable FastAPI application skeleton, so that I have a consistent structure for adding endpoints in later phases.

#### Acceptance Criteria

1. THE Backend SHALL start without errors when `uvicorn` is launched inside the Docker container.
2. THE Backend SHALL expose a root router mounted at `/api/v1` for future versioned endpoints.
3. THE Backend SHALL use Pydantic settings (via `pydantic-settings`) to load and validate all configuration values from environment variables on startup.
4. THE Backend SHALL include SQLAlchemy with Alembic configured, with at least one baseline migration file establishing the migrations history table.
5. WHEN the Backend receives a request to any undefined route, THE Backend SHALL return a JSON response with HTTP status 404 and a `detail` field.
6. THE Backend SHALL include a `requirements.txt` (or `pyproject.toml`) that pins all direct dependencies to explicit versions.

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

---

### Requirement 6: Design System Setup

**User Story:** As a developer, I want a configured design system, so that all future UI components share consistent visual tokens and I can use shadcn/ui components immediately.

#### Acceptance Criteria

1. THE Design_System SHALL define a primary color palette, a neutral/gray palette, and semantic tokens (success, warning, error) in `tailwind.config.ts`.
2. THE Design_System SHALL define at least two named font sizes (body and heading) and one font family token in `tailwind.config.ts`.
3. THE Frontend SHALL have shadcn/ui initialised (the `components/ui` directory and `components.json` present and valid).
4. WHERE the `Button` component from shadcn/ui is used, THE Design_System SHALL render it using the custom color tokens defined in Requirement 6.1.
5. THE Design_System SHALL apply CSS resets and base body styles via a global stylesheet imported in `app/layout.tsx`.

---

### Requirement 7: Navigation Skeleton

**User Story:** As a developer, I want a navigation skeleton in the application shell, so that the routing structure is visible and future pages can be linked immediately.

#### Acceptance Criteria

1. THE App_Shell SHALL include a persistent top navigation bar visible on every route.
2. THE App_Shell SHALL display the InsightFlow AI product name or logo in the navigation bar.
3. THE App_Shell SHALL include at least two placeholder navigation links (for example, "Dashboard" and "Reports") that route to stub pages.
4. WHILE on a stub page, THE App_Shell SHALL visually highlight the corresponding navigation link as active.
5. THE App_Shell SHALL include a main content area and a footer region in the root layout, structurally separate from the navigation bar.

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
3. THE project README SHALL list all required environment variables and their purpose.
4. WHEN all three Compose_Stack services are running and healthy, THE developer SHALL be able to open the Frontend at `http://localhost:3000` and observe the Health_Widget displaying "Backend: ok".
5. THE project SHALL include a test that verifies the Health_Endpoint returns HTTP 200 with `"status": "ok"` (backend integration test) and a test that verifies the Health_Widget renders the success state when the Health_Endpoint responds correctly (frontend unit test).
