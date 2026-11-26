"""Kiểm thử endpoint hỏi đáp với tệp tạm thời."""
from __future__ import annotations

from typing import Any

from app.api.auth import get_current_student
from app.database.mysql import get_db
from app.models.user import User
from app.schemas.chat import ChatResponse


class FakeUploadService:
    """Dịch vụ giả giúp kiểm tra ánh xạ multipart API."""

    def __init__(self) -> None:
        """Khởi tạo bộ nhớ tham số đầu vào."""
        self.arguments: tuple[str, str, bytes] | None = None

    def answer(self, question: str, filename: str, content: bytes) -> ChatResponse:
        """Lưu request để kiểm tra, rồi trả response hợp lệ."""
        self.arguments = (question, filename, content)
        return ChatResponse(
            found=False,
            answer="Chưa đủ căn cứ trong tệp.",
            citations=[],
            answer_id="answer-test",
        )


def test_file_chat_accepts_multipart_upload(test_client: Any, monkeypatch: Any) -> None:
    """API nhận câu hỏi cùng file và trả cấu trúc ChatResponse."""
    from app.api import chat as chat_api

    service = FakeUploadService()
    monkeypatch.setattr(chat_api, "get_student_upload_service", lambda: service)
    settings = chat_api.get_settings()
    monkeypatch.setattr(chat_api, "get_settings", lambda: settings.model_copy(update={"history_enabled": False}))

    def override_db():
        yield None

    test_client.app.dependency_overrides[get_db] = override_db
    test_client.app.dependency_overrides[get_current_student] = lambda: User(
        user_id="student-test", username="student", password_hash="unused", role="student"
    )
    try:
        response = test_client.post(
            "/api/chat/file",
            data={"question": "Giải thích nội dung file"},
            files={"file": ("quy-che.pdf", b"%PDF-test", "application/pdf")},
        )
    finally:
        test_client.app.dependency_overrides.pop(get_db, None)
        test_client.app.dependency_overrides.pop(get_current_student, None)

    assert response.status_code == 200
    assert response.json()["found"] is False
    assert service.arguments == ("Giải thích nội dung file", "quy-che.pdf", b"%PDF-test")


def test_file_chat_requires_student_login(test_client: Any) -> None:
    """Khách không được gọi API hỏi đáp bằng tệp."""
    def override_db():
        yield None

    test_client.app.dependency_overrides[get_db] = override_db
    try:
        response = test_client.post(
            "/api/chat/file",
            data={"question": "What is in this document?"},
            files={"file": ("rules.pdf", b"%PDF-test", "application/pdf")},
        )
    finally:
        test_client.app.dependency_overrides.pop(get_db, None)
    assert response.status_code == 401
