"""
test_exceptions.py — Test cấu trúc ngoại lệ AppError.
"""
from __future__ import annotations

import pytest

from app.core.exceptions import (
    AccountLockedError,
    AppError,
    AuthenticationError,
    FileTooLargeError,
    ForbiddenError,
    InvalidCredentialsError,
    LLMServiceError,
    NotFoundError,
    RateLimitError,
    UnsupportedFileTypeError,
    ValidationError,
)


class TestAppErrorHierarchy:
    """Kiểm tra HTTP status code và error_code của từng exception."""

    @pytest.mark.parametrize(
        "exc_class, expected_status, expected_code",
        [
            (ValidationError, 400, "VALIDATION_ERROR"),
            (UnsupportedFileTypeError, 400, "UNSUPPORTED_FILE_TYPE"),
            (FileTooLargeError, 400, "FILE_TOO_LARGE"),
            (AuthenticationError, 401, "AUTHENTICATION_ERROR"),
            (InvalidCredentialsError, 401, "INVALID_CREDENTIALS"),
            (ForbiddenError, 403, "FORBIDDEN"),
            (AccountLockedError, 403, "ACCOUNT_LOCKED"),
            (NotFoundError, 404, "NOT_FOUND"),
            (RateLimitError, 429, "RATE_LIMIT_EXCEEDED"),
            (LLMServiceError, 503, "LLM_SERVICE_ERROR"),
        ],
    )
    def test_exception_attributes(
        self,
        exc_class: type[AppError],
        expected_status: int,
        expected_code: str,
    ) -> None:
        """Mỗi exception phải có đúng http_status và error_code."""
        exc = exc_class("test message")
        assert exc.http_status == expected_status
        assert exc.error_code == expected_code
        assert exc.message == "test message"

    def test_app_error_is_exception(self) -> None:
        """AppError phải kế thừa từ Exception."""
        exc = AppError("test")
        assert isinstance(exc, Exception)

    def test_detail_stored(self) -> None:
        """detail phải được lưu trong exception."""
        exc = RateLimitError("vượt giới hạn", detail={"retry_after_seconds": 30})
        assert exc.detail["retry_after_seconds"] == 30

    def test_custom_error_code_override(self) -> None:
        """error_code có thể ghi đè trong constructor."""
        exc = AppError("test", error_code="CUSTOM_CODE")
        assert exc.error_code == "CUSTOM_CODE"

