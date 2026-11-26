"""
conftest.py — Cấu hình pytest toàn bộ backend.

Cung cấp fixtures dùng chung cho các test module.
"""
from __future__ import annotations

import os
from typing import Generator
from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient


# ------------------------------------------------------------------
# Override settings cho môi trường test (dùng biến môi trường giả)
# ------------------------------------------------------------------
TEST_ENV_VARS = {
    "APP_ENV": "development",
    "APP_DEBUG": "true",
    "APP_SECRET_KEY": "test-secret-key-must-be-at-least-32-chars-long",
    "MYSQL_HOST": "localhost",
    "MYSQL_PORT": "3306",
    "MYSQL_DATABASE": "test_rag_db",
    "MYSQL_USER": "test_user",
    "MYSQL_PASSWORD": "test-password",
    "MYSQL_ROOT_PASSWORD": "test-root-password",
    "GEMINI_API_KEY": "test-gemini-api-key",
    "GEMINI_MODEL_NAME": "gemini-2.0-flash",
    "JWT_SECRET_KEY": "test-jwt-secret-key-must-be-at-least-32-chars",
    "ADMIN_USERNAME": "admin",
    "ADMIN_PASSWORD": "admin-test-password",
}


@pytest.fixture(scope="session", autouse=True)
def set_test_env() -> Generator[None, None, None]:
    """Đặt biến môi trường test trước khi import app."""
    with patch.dict(os.environ, TEST_ENV_VARS, clear=False):
        # Clear settings cache để nạp lại với env test
        from app.config import get_settings

        get_settings.cache_clear()
        yield
        get_settings.cache_clear()


@pytest.fixture(scope="session")
def test_client(set_test_env: None) -> Generator[TestClient, None, None]:
    """
    TestClient FastAPI dùng chung cho session test.

    Yields:
        TestClient đã cấu hình với app.
    """
    from app.main import app

    with TestClient(app, raise_server_exceptions=False) as client:
        yield client


@pytest.fixture
def anyio_backend() -> str:
    """Backend asyncio cho pytest-anyio."""
    return "asyncio"

