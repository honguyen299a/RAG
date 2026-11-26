"""Repository cho metadata tài liệu và chunk."""
from __future__ import annotations

from datetime import date

from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.models.chunk import Chunk
from app.models.document import Document


class DocumentRepository:
    """Truy vấn tài liệu với điều kiện hiệu lực tập trung."""

    def __init__(self, db: Session) -> None:
        """Lưu session hiện tại."""
        self.db = db

    def get(self, document_id: str) -> Document | None:
        """Lấy một tài liệu theo ID."""
        return self.db.get(Document, document_id)

    def list(self, offset: int = 0, limit: int = 100) -> list[Document]:
        """Trả danh sách mới nhất trước."""
        return list(self.db.scalars(select(Document).order_by(Document.created_at.desc()).offset(offset).limit(limit)))

    def get_retrievable_ids(self, today: date | None = None) -> set[str]:
        """Chọn READY và ACTIVE, chưa đến hoặc đã qua ngày hiệu lực thì loại."""
        today = today or date.today()
        statement = select(Document.document_id).where(
            Document.processing_status == "READY",
            Document.effective_status == "ACTIVE",
            Document.effective_from.is_not(None),
            Document.effective_from <= today,
            or_(Document.effective_to.is_(None), Document.effective_to >= today),
        )
        return set(self.db.scalars(statement))

    def replace_chunks(self, document_id: str, chunks: list[Chunk]) -> None:
        """Thay metadata chunk trong một transaction."""
        self.db.query(Chunk).filter(Chunk.document_id == document_id).delete(synchronize_session=False)
        self.db.add_all(chunks)
        self.db.flush()
