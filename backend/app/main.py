from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.api.health import router as health_router


def create_application() -> FastAPI:
    application = FastAPI(
        title=settings.NEXT_PUBLIC_APP_NAME,
        description="InsightFlow AI - Business Intelligence Platform API",
        version="0.1.0",
        docs_url="/api/docs",
        redoc_url="/api/redoc",
        openapi_url="/api/openapi.json",
    )

    # CORS middleware — must be added before routes
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Routers — all routes under /api prefix
    application.include_router(health_router, prefix="/api")

    @application.exception_handler(404)
    async def not_found_handler(request, exc):
        return JSONResponse(status_code=404, content={"detail": "Not found"})

    return application


app = create_application()
