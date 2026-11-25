"""
Pytest configuration for backend tests.
Sets required environment variables before any app module is imported,
so pydantic-settings can build the Settings singleton without a live .env file.
"""
import os
import pytest

# Set required env vars before app modules are loaded.
# These are test-only values — no real database connection is made.
os.environ.setdefault("DATABASE_URL", "postgresql+psycopg2://test:test@localhost:5432/test")
os.environ.setdefault("BACKEND_URL", "http://localhost:8000")
os.environ.setdefault("NEXT_PUBLIC_API_URL", "http://localhost:8000")
os.environ.setdefault("NEXT_PUBLIC_APP_NAME", "InsightFlow AI")
os.environ.setdefault("CORS_ORIGINS", "http://localhost:3000")
os.environ.setdefault("SECRET_KEY", "test-secret-key-for-pytest")
