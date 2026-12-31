
from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_home_endpoint():
    response = client.get("/")

    assert response.status_code == 200

    data = response.json()

    assert data["success"] is True
    assert data["status"] == "running"
    assert data["project"] if "project" in data else data["message"]


def test_health_endpoint():
    response = client.get("/api/health")

    assert response.status_code == 200

    data = response.json()

    assert data["success"] is True
    assert data["status"] == "healthy"
    assert data["backend"] == "running"

    assert "services" in data
    assert "resume_analyzer" in data["services"]
    assert "gemini_api" in data["services"]
    assert "liveavatar" in data["services"]


def test_info_endpoint():
    response = client.get("/api/info")

    assert response.status_code == 200

    data = response.json()

    assert data["success"] is True
    assert data["project"] == "HireReady AI"
    assert "available_features" in data
    assert len(data["available_features"]) > 0


def test_api_documentation():
    response = client.get("/openapi.json")

    assert response.status_code == 200

    data = response.json()

    assert "paths" in data
    assert "/" in data["paths"]
    assert "/api/health" in data["paths"]
    assert "/api/info" in data["paths"]
