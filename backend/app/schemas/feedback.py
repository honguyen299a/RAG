"""Schema phản hồi câu trả lời."""
from pydantic import BaseModel, Field


class FeedbackRequest(BaseModel):
    """Đánh giá hữu ích và comment tùy chọn."""

    answer_id: str
    history_id: str | None = None
    rating: int = Field(ge=0, le=1)
    comment: str | None = Field(default=None, max_length=2000)
