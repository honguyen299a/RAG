"""Schema request/response cho API hỏi đáp."""
from __future__ import annotations

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    """Câu hỏi tiếng Việt của người dùng."""

    question: str = Field(min_length=2, max_length=2000)
    conversation_id: str | None = Field(default=None, min_length=1, max_length=36)


class CitationResponse(BaseModel):
    """Nguồn được backend dựng từ metadata chunk."""

    chunk_id: str
    document_id: str
    document_name: str | None = None
    page_number: int | None = None
    section: str | None = None
    clause: str | None = None
    rank: int
    score: float


class ChatResponse(BaseModel):
    """Kết quả trả lời và danh sách nguồn."""

    found: bool
    answer: str
    citations: list[CitationResponse] = Field(default_factory=list)
    answer_id: str
    history_id: str | None = None
    conversation_id: str | None = None
