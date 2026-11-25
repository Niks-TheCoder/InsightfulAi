# InsightFlow AI

AI-powered data analytics platform for uploading, profiling, and generating insights from structured datasets.

---

## Quick Start

1. Clone the repository
   ```bash
   git clone <repo-url>
   cd insightflow-ai
   ```
2. Copy the example environment file
   ```bash
   cp .env.example .env
   ```
3. Open `.env` and fill in the required values (see [Environment Variables](#environment-variables) below)
4. Start all services
   ```bash
   docker compose up
   ```
5. Apply database migrations
   ```bash
   docker compose exec -T backend alembic upgrade head
   ```

---

## Service Ports

| Service   | URL                                    |
|-----------|----------------------------------------|
| Frontend  | http://localhost:3000                  |
| Backend   | http://localhost:8001                  |
| Database  | localhost:5433                         |
| API Docs  | http://localhost:8001/api/docs         |

The host ports are `3000` (frontend), `8001` (backend), and `5433` (PostgreSQL).
The frontend receives only its public API URL, app name, internal backend URL,
and `NODE_ENV`; backend secrets are not passed to the frontend container.

---

## Environment Variables

| Variable                | Required | Description                                                                 |
|-------------------------|----------|-----------------------------------------------------------------------------|
| `DATABASE_URL`          | Yes      | PostgreSQL connection string used by the backend                            |
| `BACKEND_URL`           | Yes      | Internal Docker network URL of the backend service                          |
| `NEXT_PUBLIC_API_URL`   | Yes      | Public URL of the backend API, used by the browser-side frontend            |
| `NEXT_PUBLIC_APP_NAME`  | Yes      | Application display name shown in the UI                                    |
| `CORS_ORIGINS`          | Yes      | Comma-separated list of allowed CORS origins for the backend                |
| `SECRET_KEY`            | Yes      | Secret key for JWT signing and session security                             |
| `OPENAI_API_KEY`        | No       | Optional — not required until Phase 7. Leave empty for Phase 1.             |
| `POSTGRES_DB`           | Yes      | Name of the PostgreSQL database                                             |
| `POSTGRES_USER`         | Yes      | PostgreSQL username                                                         |
| `POSTGRES_PASSWORD`     | Yes      | PostgreSQL password                                                         |

---

## Project Structure

```
insightflow-ai/
├── backend/                  # FastAPI application
│   ├── app/
│   │   ├── ai/               # AI engine (Phase 7+)
│   │   ├── analytics/        # Analytics engine (Phase 3+)
│   │   ├── api/              # API route handlers
│   │   ├── core/             # Configuration, database setup, shared utilities
│   │   ├── models/           # SQLAlchemy ORM models
│   │   ├── reports/          # Report generation (Phase 6+)
│   │   ├── schemas/          # Pydantic request/response schemas
│   │   ├── services/         # Business logic layer
│   │   ├── visualizations/   # Visualisation engine (Phase 5+)
│   │   └── workers/          # Background task workers
│   ├── alembic/              # Database migrations
│   └── tests/                # Backend test suite
├── frontend/                 # Next.js application
│   ├── app/                  # App Router pages and layouts
│   ├── components/           # Shared UI components
│   ├── features/             # Feature-scoped components and logic
│   ├── hooks/                # Custom React hooks
│   ├── lib/                  # API client and utilities
│   ├── public/               # Static assets
│   └── types/                # TypeScript type definitions
├── infrastructure/
│   └── docker/               # Dockerfiles and compose helpers
├── docs/                     # Architecture notes and specifications
├── sample-data/              # Example datasets for development
├── docker-compose.yml        # Orchestrates all services
├── .dockerignore             # Excludes secrets, docs, and generated files from image builds
└── .env.example              # Template for required environment variables
```

---

## Phase 1 Scope

### What is implemented

- Project scaffolding: directory layout, Docker Compose configuration, and service wiring
- Backend skeleton: FastAPI application with health check endpoint (`GET /health`)
- Frontend skeleton: Next.js application with a health status page
- Database: PostgreSQL service with Alembic migration support
- Environment configuration: `.env.example` covering all required variables
- Basic CORS configuration between frontend and backend

### Not yet implemented

The following features are planned for later phases and are **not** present in Phase 1:

- **Authentication** — user registration, login, and JWT-based session management
- **File upload** — CSV/Excel ingestion endpoint and storage handling
- **Data profiling** — column type detection, null-rate analysis, and summary statistics
- **Column mapping** — user-driven schema mapping interface
- **Analytics engine** — trend detection, aggregation, and statistical computations
- **AI engine** — OpenAI-powered insight generation and natural-language summaries
- **Visualisation engine** — chart generation from profiled datasets
- **Reporting** — PDF/HTML export of analysis results
- **Analysis history** — persistent storage and retrieval of past analysis runs

---

## Running Tests

**Backend**
```bash
cd backend
pytest
```

**Frontend**
```bash
cd frontend
npm test
```

---

## Important Notes

- Keep `.env.example` in sync with `.env` whenever a new variable is added. Any variable present in one file must be present in the other.
- **Never commit `.env`** to version control. It contains secrets. The `.gitignore` excludes it by default.
- `OPENAI_API_KEY` is **optional for Phase 1**. Leave it empty until Phase 7 work begins.
