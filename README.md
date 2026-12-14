# InsightFlow AI

InsightFlow AI is a web application for securely uploading structured datasets,
profiling and mapping their columns, exploring analytics, generating optional
AI-assisted insights, and saving reports.

## Requirements

- Docker Desktop with its Linux engine running
- Docker Compose v2 (`docker compose`)
- Git, if cloning the repository

## Run locally with Docker Compose

Run the following commands from the repository root in PowerShell.

### 1. Configure the environment

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
notepad .env
```

The copy command preserves an existing `.env`. Configure a strong, unique
`SECRET_KEY` and keep `.env` private. The Compose defaults are for local
development only. `OPENAI_API_KEY` is optional; without it, AI insight
generation is unavailable while the rest of the application remains usable.
For OpenRouter, use a newly generated OpenRouter key as `OPENAI_API_KEY`, set
`OPENAI_BASE_URL=https://openrouter.ai/api/v1`, and choose an available model
such as `OPENAI_MODEL=openai/gpt-4o-mini`.

### 2. Build and start services

```powershell
docker compose up --build --detach
docker compose ps
```

### 3. Apply database migrations

```powershell
docker compose exec -T backend alembic upgrade head
```

### 4. Open the application

- Frontend: <http://localhost:3000>
- Backend health: <http://localhost:8001/api/health>
- Interactive API documentation: <http://localhost:8001/api/docs>

Register an account, upload a CSV or XLSX file, review its profile and map
columns, then create an analysis. From there you can view charts and
correlations, optionally generate AI insights, and save/download reports.

## Deploy publicly with Render

The application needs a Next.js frontend, a FastAPI backend, and PostgreSQL.
The included [`render.yaml`](./render.yaml) creates those services together;
Netlify alone would host only the frontend and would still require separate
backend, database, and persistent upload storage.

1. Push this repository to GitHub.
2. In the [Render Dashboard](https://dashboard.render.com/), choose **New**
   then **Blueprint**, and connect the repository.
3. Keep the generated `SECRET_KEY` value private. Add `OPENAI_API_KEY` to the
   backend service only if you want AI insights.
4. Wait for the backend health check and frontend deploy to complete. Open the
   frontend service's `onrender.com` URL in Chrome.

The Blueprint uses free plans for a quick demo. Free services can sleep, free
PostgreSQL databases expire, and files saved on the backend's local filesystem
are not durable across service replacement. Before storing real user data,
upgrade to plans with persistent storage and attach a disk to the backend at
`/app/storage/uploads` (the configured `UPLOAD_DIR`).

### Useful Compose commands

```powershell
docker compose logs -f frontend
docker compose logs -f backend
docker compose logs -f db
docker compose down
```

PostgreSQL data and uploaded files are stored in the named volumes `pg_data` and
`uploaded_files`. `docker compose down` preserves both. Avoid
`docker compose down --volumes` unless you intend to delete that data.

## Features and workflow

1. **Accounts and sessions:** Register, log in, log out, and update account
   details. Passwords are hashed; authentication uses an HTTP-only session
   cookie. Dataset and analysis access is scoped to the user's organization.
2. **Dataset upload:** Upload CSV or XLSX files, view a preview and generated
   profile, map columns, download the source, or delete a dataset. Limits are
   25 MB per file, 100,000 rows, 300 columns, and 250 MB of uncompressed XLSX
   contents.
3. **Analytics:** Save an analysis for a dataset and inspect summary
   statistics, numeric histograms, category charts, date trends, and
   correlations where supported by the data.
4. **AI insights (optional):** When `OPENAI_API_KEY` is configured, request and
   save a generated insight. The prompt uses aggregate profile information and
   column names; it does not include raw rows or categorical sample values.
   OpenAI-compatible endpoints can be selected with `OPENAI_BASE_URL`.
5. **History and reports:** Revisit saved analyses and insights, create saved
   reports, and download report output as HTML or PDF.

AI is an optional integration and does not prevent authentication, uploads,
analytics, or reports from working when it is not configured.

## System architecture

```text
Browser
  | http://localhost:3000
  v
Next.js frontend (frontend/)
  | credentialed API requests to http://localhost:8001/api
  v
FastAPI backend (backend/, host port 8001 -> container port 8000)
  |-- SQLAlchemy / Alembic -----------------> PostgreSQL (db:5432)
  |                                            named volume: pg_data
  |-- dataset files ------------------------> persistent storage
  |                                            named volume: uploaded_files
  |-- optional aggregate-only AI request ---> OpenAI API
  `-- report rendering ---------------------> HTML / PDF download
```

The browser uses host-facing URLs, while containers communicate over the
Compose network. The frontend reads `NEXT_PUBLIC_API_URL`; the backend uses
`DATABASE_URL` and the configured upload storage path. PostgreSQL is exposed on
host port `5433` for local database tools. Alembic manages schema migrations.

### Request and data flow

1. The frontend sends authenticated requests to the FastAPI API.
2. The API validates the session and scopes data access to the user's
   organization.
3. Dataset metadata, mappings, analyses, insights, and reports are persisted
   in PostgreSQL. Uploaded source files are stored in the persistent file
   volume.
4. Analysis jobs derive profile metrics and chart data from the selected
   dataset. Report rendering uses saved analysis results.
5. Optional AI generation sends aggregate profile data and column names to the
   configured provider; raw dataset rows are not sent as part of the prompt.

## Development checks

Run backend tests inside the backend container:

```powershell
docker compose exec -T backend pytest
```

Run frontend checks from `frontend/`:

```powershell
npm test
npm run build
```

## Troubleshooting

- **Cannot connect to Docker:** Start Docker Desktop and wait for its Linux
  engine, then retry `docker compose up --build --detach`.
- **Backend health reports a database error:** Check that `db` is healthy,
  verify the credentials in `.env` and `DATABASE_URL` agree, and inspect
  `docker compose logs backend db`.
- **Frontend cannot reach the API:** Confirm the backend is listening at
  `http://localhost:8001` and that `NEXT_PUBLIC_API_URL` uses that host URL.
- **Database tables are missing:** Run
  `docker compose exec -T backend alembic upgrade head`.
- **AI insights are unavailable:** Configure `OPENAI_API_KEY` in `.env` and
  recreate the backend with `docker compose up -d --force-recreate backend` so
  Docker applies the updated environment. Other features do not require this
  key.

## Project layout

```text
backend/
  app/
    analytics/      Analysis calculations
    api/            Authentication, datasets, analyses, insights, reports
    core/           Configuration, database, and security
    models/         Persistent data models
    reports/        HTML and PDF rendering
    services/       Dataset processing
  alembic/          Database migrations
  tests/            Backend workflow tests
frontend/
  app/              Next.js pages and layouts
  components/       Shared UI and analysis components
  lib/              API client and utilities
  types/            API contracts
infrastructure/
  docker/           Backend and frontend Dockerfiles
docker-compose.yml  Local multi-service setup
.env.example        Environment variable template
```

## Security notes

- Keep `.env` local; it contains credentials and is excluded from version
  control.
- Replace development secrets and database passwords before deployment.
- The Compose setup is intended for local development. Production deployments
  should use managed secrets, HTTPS, and appropriately secured database and
  file storage.
