"""Schema lịch sử hỏi đáp."""
from datetime import datetime
from pydantic import BaseModel
from app.schemas.chat import ChatResponse


class HistoryResponse(BaseModel):
    """Thông tin lịch sử để người dùng xem lại."""

    history_id: str
    answer_id: str
    question: str
    answer: str
    created_at: datetime
    conversation_id: str | None = None

    model_config = {"from_attributes": True}


class ConversationSummary(BaseModel):
    conversation_id: str
    title: str
    updated_at: datetime
    turn_count: int
    pinned: bool = False


class ConversationTurn(HistoryResponse):
    result: ChatResponse
    source_kind: str = "regulations"
