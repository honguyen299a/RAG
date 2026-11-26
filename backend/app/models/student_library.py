"""Tệp riêng và cuộc trò chuyện được ghim của sinh viên."""
from sqlalchemy import DateTime, ForeignKey, Integer, LargeBinary, String, func
from sqlalchemy.orm import Mapped, mapped_column
from app.database.base import Base


class StudentFile(Base):
    __tablename__ = "student_files"
    file_id: Mapped[str] = mapped_column(String(36), primary_key=True)
    user_id: Mapped[str] = mapped_column(ForeignKey("app_users.user_id", ondelete="CASCADE"), index=True)
    name: Mapped[str] = mapped_column(String(255))
    size: Mapped[int] = mapped_column(Integer)
    content: Mapped[bytes] = mapped_column(LargeBinary(length=4294967295))
    created_at = mapped_column(DateTime, server_default=func.now())


class PinnedConversation(Base):
    __tablename__ = "pinned_conversations"
    user_id: Mapped[str] = mapped_column(ForeignKey("app_users.user_id", ondelete="CASCADE"), primary_key=True)
    conversation_id: Mapped[str] = mapped_column(String(36), primary_key=True)
