"""Kiểm tra đăng ký qua HTTP với database biệt lập và mật khẩu thật được băm."""
from __future__ import annotations

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.database.base import Base
from app.models.user import User


@pytest.fixture
def registration_client(set_test_env, monkeypatch):
    """Không tạo tài khoản thử trong MySQL thật hoặc dùng limiter chung giữa test."""
    from app.api import auth
    from app.core.rate_limit import InMemoryRateLimiter
    from app.database.mysql import get_db
    from app.main import app

    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    monkeypatch.setattr(auth, "registration_limiter", InMemoryRateLimiter(max_requests=5))
    with Session(engine) as db:
        app.dependency_overrides[get_db] = lambda: db
        try:
            with TestClient(app, raise_server_exceptions=False) as client:
                yield client, db
        finally:
            app.dependency_overrides.pop(get_db, None)
    engine.dispose()


def payload(username="sv20260001", password="Student-password-123"):
    return {"username": username, "password": password, "password_confirmation": password}


def test_registration_persists_hashed_student_and_can_login(registration_client):
    """Tài khoản mới đăng nhập được nhưng không có quyền quản trị."""
    from app.core.security import verify_password

    client, db = registration_client
    response = client.post("/api/auth/register", json=payload("  SV20260001  "))
    assert response.status_code == 201
    assert response.json() == {"username": "sv20260001", "role": "student"}
    user = db.scalar(select(User).where(User.username == "sv20260001"))
    assert user.role == "student"
    assert user.password_hash != payload()["password"]
    assert verify_password(payload()["password"], user.password_hash)
    login = client.post("/api/auth/login", json={"username": "sv20260001", "password": payload()["password"]})
    assert login.status_code == 200
    assert login.json()["role"] == "student"
    headers = {"Authorization": f"Bearer {login.json()['access_token']}"}
    assert client.get("/api/documents", headers=headers).status_code == 403
    assert client.get("/api/history", headers=headers).json() == []


def test_duplicate_registration_does_not_overwrite_admin(registration_client):
    """Không thể ghi đè tài khoản đã có, kể cả admin."""
    client, db = registration_client
    db.add(User(user_id="existing-admin", username="admin", password_hash="original-hash", role="admin"))
    db.commit()
    response = client.post("/api/auth/register", json=payload("ADMIN"))
    assert response.status_code == 409
    admin = db.get(User, "existing-admin")
    assert (admin.role, admin.password_hash) == ("admin", "original-hash")
    assert client.post("/api/auth/register", json=payload()).status_code == 201
    assert client.post("/api/auth/register", json=payload()).status_code == 409


@pytest.mark.parametrize("changes", [
    {"role": "admin"},
    {"username": "ab"},
    {"username": "bad name"},
    {"username": "   "},
    {"password": "short", "password_confirmation": "short"},
    {"password_confirmation": "Different-password-123"},
    {"password": "a" * 73, "password_confirmation": "a" * 73},
    {"password": "ệ" * 25, "password_confirmation": "ệ" * 25},
])
def test_invalid_registration_does_not_create_user(registration_client, changes):
    """Validation server chặn role giả, dữ liệu sai và cắt mật khẩu bcrypt."""
    client, db = registration_client
    response = client.post("/api/auth/register", json={**payload(), **changes})
    assert response.status_code == 422
    assert db.scalar(select(User)) is None


def test_registration_has_separate_ip_rate_limit(registration_client):
    """Chặn tạo hàng loạt tài khoản, trả thời gian thử lại."""
    client, _ = registration_client
    for index in range(5):
        assert client.post("/api/auth/register", json=payload(f"student{index}")).status_code == 201
    response = client.post("/api/auth/register", json=payload("student6"))
    assert response.status_code == 429
    assert int(response.headers["Retry-After"]) > 0
