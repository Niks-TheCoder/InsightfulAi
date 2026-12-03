from typing import Optional
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Required fields — missing any of these at startup causes a ValidationError and non-zero exit
    DATABASE_URL: str
    BACKEND_URL: str
    NEXT_PUBLIC_API_URL: str
    NEXT_PUBLIC_APP_NAME: str
    CORS_ORIGINS: str
    SECRET_KEY: str

    # Optional field — not required until Phase 7
    OPENAI_API_KEY: Optional[str] = None
    OPENAI_BASE_URL: str = "https://api.openai.com/v1"
    OPENAI_MODEL: str = "gpt-4o-mini"
    UPLOAD_DIR: str = "storage/uploads"
    MAX_UPLOAD_BYTES: int = 25_000_000
    MAX_DATASET_ROWS: int = 100_000
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    COOKIE_SECURE: bool = False

    @property
    def cors_origins_list(self) -> list[str]:
        """Split CORS_ORIGINS on commas and strip whitespace."""
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    model_config = {
        "env_file": ".env",
        "case_sensitive": True,
        "extra": "ignore",
    }


# Module-level singleton — imported by all other modules
settings = Settings()
