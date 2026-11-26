"""
test_health.py — Test endpoint GET /health.
"""
from __future__ import annotations

from fastapi.testclient import TestClient


class TestHealthEndpoint:
    """Kiểm tra endpoint /health."""

    def test_health_returns_200(self, test_client: TestClient) -> None:
        """Health check phải trả HTTP 200."""
        response = test_client.get("/health")
        assert response.status_code == 200

    def test_health_returns_ok_status(self, test_client: TestClient) -> None:
        """Trường 'status' phải là 'ok'."""
        response = test_client.get("/health")
        data = response.json()
        assert data["status"] == "ok"

    def test_health_contains_required_fields(self, test_client: TestClient) -> None:
        """Response phải có đủ các trường yêu cầu."""
        response = test_client.get("/health")
        data = response.json()
        assert "python_version" in data
        assert "platform" in data
        assert "gpu" in data

    def test_health_gpu_field_has_available_key(self, test_client: TestClient) -> None:
        """Trường 'gpu' phải có key 'available'."""
        response = test_client.get("/health")
        gpu_info = response.json()["gpu"]
        assert "available" in gpu_info
        assert isinstance(gpu_info["available"], bool)

    def test_health_no_auth_required(self, test_client: TestClient) -> None:
        """Endpoint /health không yêu cầu xác thực."""
        # Gọi không có header Authorization
        response = test_client.get("/health", headers={})
        assert response.status_code == 200

