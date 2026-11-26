"""Repository lịch sử, citation, retention và feedback."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone

from sqlalchemy import case, delete, func, or_, select
from sqlalchemy.orm import Session

from app.models.feedback import Feedback
from app.models.history import Citation, QAHistory
from app.models.student_library import PinnedConversation


class HistoryRepository:
    """Chỉ truy xuất lịch sử thuộc user được yêu cầu."""

    def __init__(self, db: Session) -> None:
        """Lưu session database."""
        self.db = db

    def save_answer(
        self, user_id: str, answer_id: str, question: str, answer_text: str, citations: list[object],
        *, conversation_id: str | None = None, response_data: dict | None = None,
    ) -> QAHistory:
        """Lưu câu trả lời và citations trong cùng transaction."""
        from uuid import uuid4

        history_id = str(uuid4())
        # Mốc độ chính xác cao giữ đúng thứ tự các lượt trong cùng giây (MySQL DATETIME).
        if response_data is not None:
            response_data = {**response_data, "saved_at": datetime.now(timezone.utc).isoformat()}
        history = QAHistory(
            history_id=history_id, user_id=user_id, answer_id=answer_id,
            question=question, answer=answer_text, conversation_id=conversation_id or history_id,
            response_data=response_data,
        )
        self.db.add(history)
        self.db.flush()
        for source in citations:
            # Nguồn tệp tạm được giữ trong snapshot JSON, không có FK tới kho chunks.
            if source.document_id == "student-upload":
                continue
            self.db.add(
                Citation(
                    citation_id=str(uuid4()), answer_id=answer_id,
                    history_id=history.history_id, chunk_id=source.chunk_id,
                    rank=source.rank, score=source.score,
                )
            )
        self.db.commit()
        self.db.refresh(history)
        return history

    def conversation_for_user(self, user_id: str, conversation_id: str) -> list[QAHistory]:
        """Chỉ tải cuộc trò chuyện của đúng user, bao gồm lịch sử trước migration."""
        rows = list(self.db.scalars(
            select(QAHistory).where(
                QAHistory.user_id == user_id,
                or_(QAHistory.conversation_id == conversation_id,
                    (QAHistory.conversation_id.is_(None)) & (QAHistory.history_id == conversation_id)),
            ).order_by(QAHistory.created_at, QAHistory.history_id)
        ))
        return sorted(rows, key=lambda row: (
            row.created_at, (row.response_data or {}).get("saved_at", row.created_at.isoformat()),
        ))

    def conversations_for_user(self, user_id: str, limit: int = 50) -> list[dict]:
        """Một mục cho mỗi hội thoại, tiêu đề là câu hỏi đầu và mới cập nhật lên trước."""
        key = func.coalesce(QAHistory.conversation_id, QAHistory.history_id)
        rows = select(
            key.label("conversation_id"), QAHistory.question.label("title"),
            func.max(QAHistory.created_at).over(partition_by=key).label("updated_at"),
            func.count().over(partition_by=key).label("turn_count"),
            func.row_number().over(partition_by=key, order_by=(
                case((QAHistory.history_id == key, 0), else_=1), QAHistory.created_at, QAHistory.history_id,
            )).label("position"),
        ).where(QAHistory.user_id == user_id).subquery()
        statement = select(rows).outerjoin(
            PinnedConversation,
            (PinnedConversation.conversation_id == rows.c.conversation_id) & (PinnedConversation.user_id == user_id),
        ).where(rows.c.position == 1).order_by(
            case((PinnedConversation.conversation_id.is_not(None), 0), else_=1),
            rows.c.updated_at.desc(), rows.c.conversation_id
        ).limit(min(max(limit, 1), 100))
        return [dict(row) for row in self.db.execute(statement).mappings()]

    def list_for_user(self, user_id: str, limit: int = 100) -> list[QAHistory]:
        """Trả lịch sử gần nhất của đúng user."""
        return list(self.db.scalars(select(QAHistory).where(QAHistory.user_id == user_id).order_by(QAHistory.created_at.desc()).limit(limit)))

    def delete_expired(self, retention_days: int) -> int:
        """Xóa lịch sử quá hạn; citations cascade và feedback giữ answer ID."""
        cutoff = datetime.now(timezone.utc).replace(tzinfo=None) - timedelta(days=retention_days)
        result = self.db.execute(delete(QAHistory).where(QAHistory.created_at < cutoff))
        self.db.commit()
        return int(result.rowcount or 0)

    def get_history(self, history_id: str) -> QAHistory | None:
        """Lấy bản ghi để kiểm tra feedback có khớp câu trả lời."""
        return self.db.get(QAHistory, history_id)

    def add_feedback(self, answer_id: str, history_id: str | None, rating: int, comment: str | None) -> Feedback:
        """Tạo feedback với liên kết history tùy chọn."""
        from uuid import uuid4

        feedback = Feedback(
            feedback_id=str(uuid4()), answer_id=answer_id, history_id=history_id,
            rating=rating, comment=comment,
        )
        self.db.add(feedback)
        self.db.commit()
        return feedback
