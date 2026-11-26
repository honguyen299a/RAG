"""Tạo tài khoản sinh viên nội bộ, không mở đăng ký công khai."""
from __future__ import annotations

import getpass
import sys

from app.core.security import hash_password
from app.database.mysql import SessionLocal
from app.database.user_repository import UserRepository


def main() -> None:
    """Tạo tài khoản sinh viên từ thông tin nhập kín trên terminal."""
    username = input("Tên đăng nhập sinh viên: ").strip()
    password = getpass.getpass("Mật khẩu (ít nhất 12 ký tự): ")
    confirmation = getpass.getpass("Nhập lại mật khẩu: ")
    if not username or len(password) < 12 or password != confirmation:
        raise ValueError("Tên đăng nhập hoặc mật khẩu không hợp lệ.")
    with SessionLocal() as db:
        repository = UserRepository(db)
        if repository.get_by_username(username):
            raise ValueError("Tên đăng nhập đã tồn tại.")
        repository.create(username, hash_password(password), role="student")
    print("Đã tạo tài khoản sinh viên.")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"Không thể tạo tài khoản sinh viên: {type(exc).__name__}", file=sys.stderr)
        raise SystemExit(1) from exc
