"""Nạp toàn bộ model để Alembic nhận metadata."""
from app.models.chunk import Chunk
from app.models.document import Document
from app.models.feedback import Feedback
from app.models.history import Citation, QAHistory
from app.models.user import User
from app.models.student_library import StudentFile, PinnedConversation

__all__ = ["Chunk", "Citation", "Document", "Feedback", "QAHistory", "User"]
