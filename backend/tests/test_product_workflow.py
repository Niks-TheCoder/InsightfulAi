from io import BytesIO
from pathlib import Path

import pandas as pd
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.config import settings
from app.core.database import Base, get_db
from app.main import app


@pytest.fixture
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    database_path = tmp_path / "workflow.sqlite"
    engine = create_engine(
        f"sqlite:///{database_path}",
        connect_args={"check_same_thread": False},
    )
    Base.metadata.create_all(engine)
    test_sessions = sessionmaker(bind=engine, autoflush=False, autocommit=False)

    def override_get_db():
        db = test_sessions()
        try:
            yield db
        finally:
            db.close()

    monkeypatch.setattr(settings, "UPLOAD_DIR", str(tmp_path / "uploads"))
    monkeypatch.setattr(settings, "OPENAI_API_KEY", None)
    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    engine.dispose()


def _register(client: TestClient, email: str = "analyst@example.com") -> None:
    response = client.post(
        "/api/auth/register",
        json={"email": email, "password": "a-strong-password-123"},
    )
    assert response.status_code == 201
    assert client.cookies.get("access_token")


def test_authenticated_dataset_to_report_workflow(client: TestClient, tmp_path: Path):
    _register(client)

    upload = client.post(
        "/api/datasets",
        files={
            "file": (
                "<sales>.csv",
                b"region,revenue\nNorth,100\nSouth,200\nNorth,150\n",
                "text/csv",
            )
        },
    )
    assert upload.status_code == 201
    dataset = upload.json()
    assert dataset["row_count"] == 3
    assert dataset["column_count"] == 2
    assert {column["name"] for column in dataset["profile"]["columns"]} == {
        "region",
        "revenue",
    }

    preview = client.get(f"/api/datasets/{dataset['id']}/preview")
    assert preview.status_code == 200
    assert preview.json()["rows"][0] == {"region": "North", "revenue": 100}

    mapping = client.patch(
        f"/api/datasets/{dataset['id']}/mapping",
        json={"column_mapping": {"revenue": "sales"}},
    )
    assert mapping.status_code == 200
    assert mapping.json()["column_mapping"] == {"revenue": "sales"}

    analysis_response = client.post(
        "/api/analyses",
        json={"dataset_id": dataset["id"], "name": "Sales review"},
    )
    assert analysis_response.status_code == 201
    analysis = analysis_response.json()
    assert analysis["result"]["overview"]["row_count"] == 3
    assert analysis["result"]["charts"]
    assert {column["name"] for column in analysis["result"]["columns"]} == {
        "region",
        "sales",
    }

    missing_ai_key = client.post(f"/api/insights/{analysis['id']}")
    assert missing_ai_key.status_code == 503

    report_response = client.post(
        "/api/reports",
        json={"analysis_id": analysis["id"], "title": "Quarterly sales"},
    )
    assert report_response.status_code == 201
    report_id = report_response.json()["id"]
    downloaded = client.get(f"/api/reports/{report_id}/download")
    assert downloaded.status_code == 200
    assert "Quarterly sales" in downloaded.text
    assert "&lt;sales&gt;.csv" in downloaded.text
    pdf_download = client.get(f"/api/reports/{report_id}/download?format=pdf")
    assert pdf_download.status_code == 200
    assert pdf_download.content.startswith(b"%PDF")

    deleted = client.delete(f"/api/datasets/{dataset['id']}")
    assert deleted.status_code == 204
    assert client.get(f"/api/datasets/{dataset['id']}").status_code == 404
    assert not list((tmp_path / "uploads").glob("*"))


def test_dataset_endpoints_require_authentication(client: TestClient):
    response = client.get("/api/datasets")
    assert response.status_code == 401


def test_login_and_logout_manage_session_cookie(client: TestClient):
    _register(client)
    assert client.post("/api/auth/logout").status_code == 204
    assert client.get("/api/auth/me").status_code == 401
    assert (
        client.post(
            "/api/auth/login",
            json={"email": "analyst@example.com", "password": "a-strong-password-123"},
        ).status_code
        == 200
    )
    assert client.get("/api/auth/me").status_code == 200


def test_account_settings_can_update_email_and_password(client: TestClient):
    _register(client)
    updated = client.patch(
        "/api/auth/me",
        json={
            "current_password": "a-strong-password-123",
            "email": "new-analyst@example.com",
            "new_password": "another-strong-password-456",
        },
    )
    assert updated.status_code == 200
    assert updated.json()["email"] == "new-analyst@example.com"

    client.post("/api/auth/logout")
    assert client.post(
        "/api/auth/login",
        json={"email": "analyst@example.com", "password": "a-strong-password-123"},
    ).status_code == 401
    assert client.post(
        "/api/auth/login",
        json={"email": "new-analyst@example.com", "password": "another-strong-password-456"},
    ).status_code == 200


def test_upload_rejects_unsupported_file_type(client: TestClient):
    _register(client)
    response = client.post(
        "/api/datasets",
        files={"file": ("notes.txt", b"not a dataset", "text/plain")},
    )
    assert response.status_code == 415


def test_upload_enforces_file_size_limit(client: TestClient, monkeypatch: pytest.MonkeyPatch):
    _register(client)
    monkeypatch.setattr(settings, "MAX_UPLOAD_BYTES", 10)
    response = client.post(
        "/api/datasets",
        files={"file": ("large.csv", b"column\n1234567890", "text/csv")},
    )
    assert response.status_code == 413


def test_invalid_xlsx_is_reported_as_bad_request(client: TestClient):
    _register(client)
    response = client.post(
        "/api/datasets",
        files={"file": ("broken.xlsx", b"not an xlsx archive", "application/octet-stream")},
    )
    assert response.status_code == 400


def test_xlsx_upload_and_organization_isolation(client: TestClient):
    _register(client)
    workbook = BytesIO()
    pd.DataFrame({"team": ["East", "West"], "score": [4, 8]}).to_excel(
        workbook,
        index=False,
    )
    upload = client.post(
        "/api/datasets",
        files={"file": ("scores.xlsx", workbook.getvalue(), "application/octet-stream")},
    )
    assert upload.status_code == 201
    dataset_id = upload.json()["id"]

    with TestClient(app) as other_client:
        _register(other_client, "second@example.com")
        assert other_client.get("/api/datasets").json() == []
        assert other_client.get(f"/api/datasets/{dataset_id}").status_code == 404


def test_date_and_numeric_columns_generate_time_series_chart(client: TestClient):
    _register(client)
    upload = client.post(
        "/api/datasets",
        files={
            "file": (
                "monthly_revenue.csv",
                b"event_date,revenue\n2024-01-15,100\n2024-02-15,150\n",
                "text/csv",
            )
        },
    )
    assert upload.status_code == 201
    columns = upload.json()["profile"]["columns"]
    assert next(column for column in columns if column["name"] == "event_date")["type"] == "datetime"

    analysis = client.post(
        "/api/analyses",
        json={"dataset_id": upload.json()["id"], "name": "Monthly review"},
    ).json()
    assert any(chart["type"] == "line" for chart in analysis["result"]["charts"])


def test_ai_insight_uses_aggregate_profile_only(client: TestClient, monkeypatch: pytest.MonkeyPatch):
    _register(client)
    upload = client.post(
        "/api/datasets",
        files={"file": ("regions.csv", b"region,revenue\nNorth,100\nSouth,200\n", "text/csv")},
    )
    analysis = client.post(
        "/api/analyses",
        json={"dataset_id": upload.json()["id"], "name": "Region analysis"},
    ).json()
    monkeypatch.setattr(settings, "OPENAI_API_KEY", "test-key")
    monkeypatch.setattr(settings, "OPENAI_BASE_URL", "https://openrouter.ai/api/v1")
    monkeypatch.setattr(settings, "OPENAI_MODEL", "openai/gpt-4o-mini")
    captured_request = {}
    captured_url = {}

    class FakeAsyncClient:
        def __init__(self, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, exc_type, exc_value, traceback):
            return None

        async def post(self, url, *, headers, json):
            captured_request.update(json)
            captured_url["value"] = url
            from httpx import Request, Response

            return Response(
                200,
                request=Request("POST", url),
                json={"choices": [{"message": {"content": "Revenue differs by region."}}]},
            )

    monkeypatch.setattr("app.api.insights.httpx.AsyncClient", FakeAsyncClient)
    response = client.post(f"/api/insights/{analysis['id']}")

    assert response.status_code == 200
    assert response.json()["insight"] == "Revenue differs by region."
    assert captured_url["value"] == "https://openrouter.ai/api/v1/chat/completions"
    assert captured_request["model"] == "openai/gpt-4o-mini"
    submitted_profile = captured_request["messages"][1]["content"]
    assert "North" not in submitted_profile
    assert "South" not in submitted_profile
