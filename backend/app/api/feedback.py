"""API ghi nhận đánh giá câu trả lời."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundError
from app.database.history_repository import HistoryRepository
from app.database.mysql import get_db
from app.schemas.feedback import FeedbackRequest

router = APIRouter(prefix="/api", tags=["Feedback"])


@router.post("/feedback", status_code=201)
def submit_feedback(payload: FeedbackRequest, db: Session = Depends(get_db)) -> dict[str, str]:
    """Lưu feedback; nếu có history_id thì kiểm tra đúng answer_id."""
    if payload.history_id:
        history = HistoryRepository(db).get_history(payload.history_id)
        if history is None or history.answer_id != payload.answer_id:
            raise NotFoundError("Không tìm thấy câu trả lời để gắn phản hồi.")
    feedback = HistoryRepository(db).add_feedback(
        payload.answer_id, payload.history_id, payload.rating, payload.comment
    )
    return {"feedback_id": feedback.feedback_id, "status": "received"}
