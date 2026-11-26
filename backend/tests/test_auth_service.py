"""Kiểm thử bộ đếm khóa đăng nhập."""
from __future__ import annotations

import pytest

from app.core.exceptions import ForbiddenError, InvalidCredentialsError
from app.models.user import User
from app.services.auth_service import AuthService, LoginAttemptTracker


def test_tracker_locks_after_threshold_and_clears_after_success() -> None:
    """Ngưỡng sai kích hoạt khóa; đăng nhập hợp lệ xóa bộ đếm."""
    tracker = LoginAttemptTracker()
    for _ in range(5):
        tracker.failed("admin", max_attempts=5, lock_seconds=60)
    with pytest.raises(InvalidCredentialsError):
        tracker.check("admin", max_attempts=5, window_seconds=900, lock_seconds=60)
    tracker.succeeded("admin")
    tracker.check("admin", max_attempts=5, window_seconds=900, lock_seconds=60)


def test_student_account_can_login(monkeypatch: pytest.MonkeyPatch) -> None:
    """Tài khoản sinh viên hợp lệ nhận JWT có vai trò student."""
    from app.services import auth_service

    student = User(user_id="student-1", username="learner", password_hash="hash", role="student")

    class Repository:
        def get_by_username(self, username: str) -> User | None:
            return student if username == student.username else None

    monkeypatch.setattr(auth_service, "UserRepository", lambda db: Repository())
    monkeypatch.setattr(auth_service, "verify_password", lambda password, hashed: True)
    monkeypatch.setattr(auth_service, "create_access_token", lambda subject, claims: "student-token")
    token, expires_in, role = AuthService(db=None).login("learner", "password", "127.0.0.1")
    assert (token, role) == ("student-token", "student")
    assert expires_in > 0


def test_student_only_dependency_rejects_admin() -> None:
    """Quản trị viên không được dùng API riêng của sinh viên."""
    from app.api.auth import get_current_student

    admin = User(user_id="admin-1", username="admin", password_hash="hash", role="admin")
    with pytest.raises(ForbiddenError):
        get_current_student(admin)
