# InsightFlow AI: Project Rules

Full product spec is in docs/SPEC.md. Read it before starting any phase.

## Non-negotiables
- All metrics are calculated in deterministic Python (backend/app/analytics). Never by AI.
- Never use fake or hardcoded data in real user reports. Sample data only in the demo workspace.
- Every query is scoped by organization_id. Test isolation.
- Send the AI only aggregated results, never raw rows or personal data.
- Never run AI-generated JS/HTML. Validate all visualization specs with a schema.
- No API keys in code. Use .env and keep .env.example updated.
- Never modify the original uploaded file; clean a separate processed copy.

## Workflow
- Work on ONE phase at a time. Stop after finishing it.
- After each phase: run the app, run tests, fix errors, update README.
- Never say a feature is done unless it is implemented AND tested.
- Report: what's completed, what's remaining, how to run it.
- No placeholder buttons. Every visible action must work.

## Stack
Next.js + TypeScript + Tailwind + shadcn/ui + ECharts | FastAPI + Pydantic + SQLAlchemy + Alembic + Pandas | PostgreSQL | Docker Compose