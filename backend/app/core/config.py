from typing import Optional
from pydantic_settings import BaseSettings
from pydantic import field_validator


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
