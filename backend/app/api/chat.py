"""API hỏi đáp công khai có giới hạn tần suất."""
from __future__ import annotations

from fastapi import APIRouter, Depends, File, Form, Request, UploadFile
from sqlalchemy.orm import Session

from app.api.auth import get_current_student, get_optional_user
from app.config import get_settings
from app.core.rate_limit import get_rate_limiter
from app.core.exceptions import AuthenticationError, NotFoundError
from app.database.history_repository import HistoryRepository
from app.database.mysql import get_db
from app.models.user import User
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat_factory import get_rag_service
from app.services.student_upload_service import get_student_upload_service

router = APIRouter(prefix="/api", tags=["Chat"])


def load_conversation(db: Session, user: User | None, conversation_id: str | None):
    """Luôn xác minh sở hữu trước khi gọi AI, không nhận history từ client."""
    if not conversation_id:
        return []
    if user is None or user.role != "student":
        raise AuthenticationError("Cần đăng nhập sinh viên để tiếp tục cuộc trò chuyện.")
    if not get_settings().history_enabled:
        raise NotFoundError("Tính năng lưu lịch sử đang tắt.")
    repository = HistoryRepository(db)
    repository.delete_expired(get_settings().history_retention_days)
    rows = repository.conversation_for_user(user.user_id, conversation_id)
    if not rows:
        raise NotFoundError("Không tìm thấy cuộc trò chuyện hoặc bạn không có quyền truy cập.")
    return rows


@router.post("/chat/file", response_model=ChatResponse)
async def chat_with_file(
    request: Request,
    question: str = Form(..., min_length=2, max_length=2000),
    file: UploadFile = File(...),
    conversation_id: str | None = Form(default=None, max_length=36),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_student),
) -> ChatResponse:
    """Hỏi đáp từ PDF/DOCX/ảnh tạm thời; không lưu vào kho tài liệu quản trị."""
    client_ip = request.client.host if request.client else "unknown"
    get_rate_limiter().check_and_record(client_ip)
    settings = get_settings()
    rows = load_conversation(db, user, conversation_id)
    context = [{"question": row.question[:1000], "answer": row.answer[:1500]} for row in rows[-4:]]
    content = await file.read(settings.max_upload_size_bytes + 1)
    service = get_student_upload_service()
    arguments = (question, file.filename or "upload", content)
    response = service.answer(*arguments, conversation=context) if context else service.answer(*arguments)
    if settings.history_enabled:
        saved = HistoryRepository(db).save_answer(
            user.user_id,
            response.answer_id,
            question,
            response.answer,
            response.citations,
            conversation_id=conversation_id,
            response_data={**response.model_dump(), "source_kind": "file"},
        )
        response.history_id = saved.history_id
        response.conversation_id = saved.conversation_id
    return response


@router.post("/chat", response_model=ChatResponse)
def chat(
    request: Request, payload: ChatRequest,
    db: Session = Depends(get_db), user: User | None = Depends(get_optional_user),
) -> ChatResponse:
    """Giới hạn 10 yêu cầu mỗi phút cho từng địa chỉ IP."""
    client_ip = request.client.host if request.client else "unknown"
    get_rate_limiter().check_and_record(client_ip)
    rows = load_conversation(db, user, payload.conversation_id)
    # Không gửi lại nội dung hỏi tệp riêng cho provider của kho quy chế (có thể là Gemini).
    context = [
        {"question": row.question[:1000], "answer": row.answer[:1500]}
        for row in rows[-4:] if (row.response_data or {}).get("source_kind") != "file"
    ]
    service = get_rag_service()
    response = service.answer(payload.question, conversation=context) if context else service.answer(payload.question)
    settings = get_settings()
    if settings.history_enabled and user is not None:
        saved = HistoryRepository(db).save_answer(
            user.user_id,
            response.answer_id,
            payload.question,
            response.answer,
            response.citations,
            conversation_id=payload.conversation_id,
            response_data={**response.model_dump(), "source_kind": "regulations"},
        )
        response.history_id = saved.history_id
        response.conversation_id = saved.conversation_id
    return response
