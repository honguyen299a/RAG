"""API lịch sử giới hạn theo người dùng đã xác thực."""
from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session
from sqlalchemy import delete, or_, select
from pydantic import BaseModel

from app.api.auth import get_current_student
from app.database.mysql import get_db
from app.database.history_repository import HistoryRepository
from app.config import get_settings
from app.core.exceptions import NotFoundError
from app.models.history import QAHistory
from app.models.user import User
from app.models.student_library import PinnedConversation
from app.schemas.history import ConversationSummary, ConversationTurn, HistoryResponse
from app.schemas.chat import ChatResponse
from app.services.history_service import HistoryService

router = APIRouter(prefix="/api/history", tags=["History"])


@router.get("/conversations", response_model=list[ConversationSummary])
def list_conversations(db: Session = Depends(get_db), user: User = Depends(get_current_student)):
    if not get_settings().history_enabled:
        return []
    repository = HistoryRepository(db)
    repository.delete_expired(get_settings().history_retention_days)
    summaries = repository.conversations_for_user(user.user_id)
    pinned = set(db.scalars(select(PinnedConversation.conversation_id).where(PinnedConversation.user_id == user.user_id)))
    for item in summaries:
        item["pinned"] = item["conversation_id"] in pinned
    return sorted(summaries, key=lambda item: not item["pinned"])


class PinRequest(BaseModel):
    pinned: bool


@router.put("/conversations/{conversation_id}/pin")
def pin_conversation(conversation_id: str, payload: PinRequest, db: Session = Depends(get_db), user: User = Depends(get_current_student)):
    if not HistoryRepository(db).conversation_for_user(user.user_id, conversation_id):
        raise NotFoundError("Không tìm thấy cuộc trò chuyện hoặc bạn không có quyền truy cập.")
    pin = db.get(PinnedConversation, (user.user_id, conversation_id))
    if payload.pinned and pin is None:
        db.add(PinnedConversation(user_id=user.user_id, conversation_id=conversation_id))
    elif not payload.pinned and pin is not None:
        db.delete(pin)
    db.commit()
    return {"pinned": payload.pinned}


@router.delete("/conversations/{conversation_id}", status_code=204)
def delete_conversation(conversation_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_student)):
    if not HistoryRepository(db).conversation_for_user(user.user_id, conversation_id):
        raise NotFoundError("Không tìm thấy cuộc trò chuyện hoặc bạn không có quyền truy cập.")
    db.execute(delete(PinnedConversation).where(PinnedConversation.user_id == user.user_id, PinnedConversation.conversation_id == conversation_id))
    db.execute(delete(QAHistory).where(
        QAHistory.user_id == user.user_id,
        or_(QAHistory.conversation_id == conversation_id,
            (QAHistory.conversation_id.is_(None)) & (QAHistory.history_id == conversation_id)),
    ))
    db.commit()
    return Response(status_code=204)


@router.get("/conversations/{conversation_id}", response_model=list[ConversationTurn])
def get_conversation(conversation_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_student)):
    repository = HistoryRepository(db)
    rows = []
    if get_settings().history_enabled:
        repository.delete_expired(get_settings().history_retention_days)
        rows = repository.conversation_for_user(user.user_id, conversation_id)
    if not rows:
        raise NotFoundError("Không tìm thấy cuộc trò chuyện hoặc bạn không có quyền truy cập.")
    turns = []
    for row in rows:
        snapshot = row.response_data or {}
        result = ChatResponse.model_validate(snapshot) if snapshot else ChatResponse(
            found=True, answer=row.answer, answer_id=row.answer_id,
        )
        result.history_id = row.history_id
        result.conversation_id = row.conversation_id or row.history_id
        turns.append(ConversationTurn(
            **HistoryResponse.model_validate(row).model_dump(), result=result,
            source_kind=snapshot.get("source_kind", "regulations"),
        ))
    return turns


@router.get("", response_model=list[HistoryResponse])
def list_history(
    limit: int = 100,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_student),
) -> list[QAHistory]:
    """Dọn quá hạn rồi trả lịch sử riêng của tài khoản hiện tại."""
    return HistoryService(db).list_for_user(user.user_id, limit=limit)
