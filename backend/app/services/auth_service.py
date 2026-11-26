"""Xác thực quản trị và khóa đăng nhập tạm thời."""
from __future__ import annotations

import time
from collections import defaultdict, deque
from threading import Lock

from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.config import Settings, get_settings
from app.core.exceptions import ConflictError, InvalidCredentialsError
from app.core.security import create_access_token, hash_password, verify_password
from app.database.user_repository import UserRepository
from app.models.user import User


class LoginAttemptTracker:
    """Theo dõi sai mật khẩu theo IP và username trong một cửa sổ trượt."""

    def __init__(self) -> None:
        """Tạo kho attempt an toàn giữa các thread."""
        self._failures: dict[str, deque[float]] = defaultdict(deque)
        self._locked_until: dict[str, float] = {}
        self._lock = Lock()

    def check(self, key: str, max_attempts: int, window_seconds: int, lock_seconds: int) -> None:
        """Từ chối đăng nhập khi khóa còn hiệu lực."""
        now = time.monotonic()
        with self._lock:
            if self._locked_until.get(key, 0) > now:
                raise InvalidCredentialsError("Tên đăng nhập hoặc mật khẩu không đúng.")
            attempts = self._failures[key]
            while attempts and attempts[0] <= now - window_seconds:
                attempts.popleft()
            if len(attempts) >= max_attempts:
                self._locked_until[key] = now + lock_seconds
                raise InvalidCredentialsError("Tên đăng nhập hoặc mật khẩu không đúng.")

    def failed(self, key: str, max_attempts: int, lock_seconds: int) -> None:
        """Ghi nhận lần sai và kích hoạt khóa ngay khi đủ ngưỡng."""
        with self._lock:
            attempts = self._failures[key]
            attempts.append(time.monotonic())
            if len(attempts) >= max_attempts:
                self._locked_until[key] = time.monotonic() + lock_seconds

    def succeeded(self, key: str) -> None:
        """Xóa bộ đếm sau đăng nhập hợp lệ."""
        with self._lock:
            self._failures.pop(key, None)
            self._locked_until.pop(key, None)


login_attempts = LoginAttemptTracker()


class AuthService:
    """Xử lý login và phát token quản trị."""

    def __init__(self, db: Session, settings: Settings | None = None) -> None:
        """Nhận session database và cấu hình."""
        self.db = db
        self.settings = settings or get_settings()

    def login(self, username: str, password: str, client_ip: str) -> tuple[str, int, str]:
        """Xác thực với thông báo chung và khóa sau 5 lần sai."""
        # Khóa theo tên tài khoản để không thể né bằng cách đổi IP.
        key = username.casefold()
        max_attempts = self.settings.auth_max_failed_attempts
        window_seconds = self.settings.auth_lockout_minutes * 60
        login_attempts.check(key, max_attempts, window_seconds, window_seconds)
        user = UserRepository(self.db).get_by_username(username)
        valid = bool(user and user.role in {"admin", "student"} and verify_password(password, user.password_hash))
        if not valid or user is None:
            login_attempts.failed(key, max_attempts, window_seconds)
            raise InvalidCredentialsError("Tên đăng nhập hoặc mật khẩu không đúng.")
        login_attempts.succeeded(key)
        ttl = self.settings.jwt_access_token_expire_minutes * 60
        return create_access_token(user.user_id, {"role": user.role}), ttl, user.role

    def register_student(self, username: str, password: str) -> User:
        """Tạo user student, băm mật khẩu và xử lý đăng ký trùng đồng thời."""
        repository = UserRepository(self.db)
        if repository.get_by_username(username) is not None:
            raise ConflictError("Tên đăng nhập đã được sử dụng. Vui lòng chọn tên khác.")
        try:
            return repository.create(username, hash_password(password), role="student")
        except IntegrityError as exc:
            self.db.rollback()
            if repository.get_by_username(username) is not None:
                raise ConflictError("Tên đăng nhập đã được sử dụng. Vui lòng chọn tên khác.") from exc
            raise
