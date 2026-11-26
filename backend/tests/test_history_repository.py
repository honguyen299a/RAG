"""Kiểm thử lưu, giới hạn phạm vi và dọn lịch sử."""
from __future__ import annotations

from datetime import datetime, timedelta

from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.database.base import Base
from app.database.history_repository import HistoryRepository
from app.models.user import User


def test_history_is_user_scoped_and_expired_rows_are_deleted() -> None:
    """Repository chỉ trả bản ghi thuộc tài khoản và dọn quá hạn."""
    engine = create_engine("sqlite://")
    Base.metadata.create_all(engine)
    with Session(engine) as db:
        db.add_all([
            User(user_id="u1", username="one", password_hash="hash"),
            User(user_id="u2", username="two", password_hash="hash"),
        ])
        db.commit()
        repository = HistoryRepository(db)
        repository.save_answer("u1", "a1", "Q1", "A1", [])
        old = repository.save_answer("u2", "a2", "Q2", "A2", [])
        old_history_id = old.history_id
        old.created_at = datetime.utcnow() - timedelta(days=91)
        db.commit()

        assert [item.answer_id for item in repository.list_for_user("u1")] == ["a1"]
        assert repository.delete_expired(90) == 1
        assert repository.get_history(old_history_id) is None
