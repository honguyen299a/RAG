"""Tạo tài khoản quản trị đầu tiên từ biến môi trường."""
from __future__ import annotations

import sys

from app.config import get_settings
from app.core.security import hash_password
from app.database.mysql import SessionLocal
from app.database.user_repository import UserRepository


def main() -> None:
    """Tạo admin nếu username chưa tồn tại; không có tự đăng ký."""
    settings = get_settings()
    with SessionLocal() as db:
        repository = UserRepository(db)
        if repository.get_by_username(settings.admin_username):
            print("Tài khoản quản trị đã tồn tại; không thay đổi mật khẩu.")
            return
        repository.create(settings.admin_username, hash_password(settings.admin_password))
    print("Đã tạo tài khoản quản trị từ cấu hình môi trường.")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"Không thể tạo quản trị viên: {type(exc).__name__}", file=sys.stderr)
        raise SystemExit(1) from exc
