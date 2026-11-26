"""Repository cho tài khoản quản trị."""
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.user import User


class UserRepository:
    """Đọc và tạo user quản trị."""

    def __init__(self, db: Session) -> None:
        """Lưu session hiện tại."""
        self.db = db

    def get_by_username(self, username: str) -> User | None:
        """Tra cứu username chính xác."""
        return self.db.scalar(select(User).where(User.username == username))

    def get_by_id(self, user_id: str) -> User | None:
        """Tra cứu user theo khóa chính."""
        return self.db.get(User, user_id)

    def create(self, username: str, password_hash: str, role: str = "admin") -> User:
        """Tạo tài khoản quản trị."""
        from uuid import uuid4

        if role not in {"admin", "student"}:
            raise ValueError("Vai trò tài khoản không hợp lệ.")
        user = User(user_id=str(uuid4()), username=username, password_hash=password_hash, role=role)
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user
