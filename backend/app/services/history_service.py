"""Quản lý lịch sử riêng tư và thời hạn lưu."""
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database.history_repository import HistoryRepository


class HistoryService:
    """Áp dụng cờ bật/tắt và retention 90 ngày."""

    def __init__(self, db: Session) -> None:
        """Nhận session request."""
        self.repository = HistoryRepository(db)
        self.settings = get_settings()

    def list_for_user(self, user_id: str, limit: int = 100):
        """Dọn lịch sử cũ và trả lịch sử riêng của user."""
        if not self.settings.history_enabled:
            return []
        self.repository.delete_expired(self.settings.history_retention_days)
        return self.repository.list_for_user(user_id, limit=min(max(limit, 1), 200))
