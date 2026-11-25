"""
Integration tests for GET /api/health endpoint.
Uses httpx.AsyncClient with ASGITransport — no live PostgreSQL required.
The database session is mocked via unittest.mock.patch.
"""
import pytest
from unittest.mock import patch, MagicMock
from httpx import AsyncClient, ASGITransport

from app.main import app


@pytest.mark.asyncio
async def test_health_returns_200_when_db_is_reachable():
    """When the DB ping succeeds, the endpoint returns 200 with status ok."""
    mock_session = MagicMock()
    mock_session.execute = MagicMock(return_value=None)
    mock_session.close = MagicMock()

    with patch("app.api.health.SessionLocal", return_value=mock_session):
        async with AsyncClient(
            transport=ASGITransport(app=app), base_url="http://test"
        ) as client:
            response = await client.get("/api/health")

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["service"] == "insightflow-backend"
    assert body["database"] == "ok"


@pytest.mark.asyncio
async def test_health_returns_503_when_db_is_unreachable():
    """When the DB ping raises an exception, the endpoint returns 503."""
    mock_session = MagicMock()
    mock_session.execute = MagicMock(side_effect=Exception("Connection refused"))
    mock_session.close = MagicMock()

    with patch("app.api.health.SessionLocal", return_value=mock_session):
        async with AsyncClient(
            transport=ASGITransport(app=app), base_url="http://test"
        ) as client:
            response = await client.get("/api/health")

    assert response.status_code == 503
    body = response.json()
    assert body["database"] == "unavailable"
    assert body["service"] == "insightflow-backend"
