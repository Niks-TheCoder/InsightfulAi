from fastapi import APIRouter
from fastapi.responses import JSONResponse
from sqlalchemy import text

from app.core.database import SessionLocal

router = APIRouter(tags=["health"])


@router.get("/health")
async def health_check() -> JSONResponse:
    """
    Health check endpoint.
    Returns 200 with database:ok when healthy.
    Returns 503 with database:unavailable when the DB is unreachable.
    Never raises an unhandled exception.
    """
    db_status = "unavailable"
    http_status = 503

    try:
        db = SessionLocal()
        try:
            db.execute(text("SELECT 1"))
            db_status = "ok"
            http_status = 200
        finally:
            db.close()
    except Exception:
        pass  # db_status remains "unavailable"

    return JSONResponse(
        status_code=http_status,
        content={
            "status": "ok" if http_status == 200 else "degraded",
            "service": "insightflow-backend",
            "database": db_status,
        },
    )
