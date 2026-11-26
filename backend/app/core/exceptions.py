"""
exceptions.py — Ngoại lệ tùy chỉnh toàn ứng dụng.

Mỗi ngoại lệ mang HTTP status code và mã lỗi để frontend xử lý.
Handler toàn cục trong main.py sẽ chuyển đổi thành JSON response.
"""
from __future__ import annotations

from typing import Any


class AppError(Exception):
    """Lớp cơ sở cho mọi ngoại lệ nghiệp vụ."""

    http_status: int = 500
    error_code: str = "INTERNAL_ERROR"

    def __init__(
        self,
        message: str,
        detail: Any = None,
        error_code: str | None = None,
    ) -> None:
        """
        Args:
            message: Thông báo ngắn gọn (ghi vào log và trả về client).
            detail: Thông tin bổ sung tùy chọn (không ghi log nếu nhạy cảm).
            error_code: Ghi đè mã lỗi mặc định của lớp.
        """
        super().__init__(message)
        self.message = message
        self.detail = detail
        if error_code:
            self.error_code = error_code


# ------------------------------------------------------------------
# 400 — Yêu cầu không hợp lệ
# ------------------------------------------------------------------
class ValidationError(AppError):
    """Dữ liệu đầu vào không đúng định dạng hoặc vi phạm ràng buộc."""

    http_status = 400
    error_code = "VALIDATION_ERROR"


class UnsupportedFileTypeError(AppError):
    """Loại file không được hỗ trợ (chỉ chấp nhận PDF/DOCX)."""

    http_status = 400
    error_code = "UNSUPPORTED_FILE_TYPE"


class FileTooLargeError(AppError):
    """File vượt quá giới hạn kích thước cho phép."""

    http_status = 400
    error_code = "FILE_TOO_LARGE"


# ------------------------------------------------------------------
# 401 — Chưa xác thực
# ------------------------------------------------------------------
class AuthenticationError(AppError):
    """Token thiếu, hết hạn hoặc không hợp lệ."""

    http_status = 401
    error_code = "AUTHENTICATION_ERROR"


class InvalidCredentialsError(AppError):
    """Thông tin đăng nhập sai (trả lỗi chung, không tiết lộ chi tiết)."""

    http_status = 401
    error_code = "INVALID_CREDENTIALS"


# ------------------------------------------------------------------
# 403 — Không có quyền
# ------------------------------------------------------------------
class ForbiddenError(AppError):
    """Tài khoản không có quyền truy cập tài nguyên này."""

    http_status = 403
    error_code = "FORBIDDEN"


class AccountLockedError(AppError):
    """Tài khoản bị khóa do sai mật khẩu nhiều lần."""

    http_status = 403
    error_code = "ACCOUNT_LOCKED"


# ------------------------------------------------------------------
# 404 — Không tìm thấy
# ------------------------------------------------------------------
class NotFoundError(AppError):
    """Tài nguyên không tồn tại."""

    http_status = 404
    error_code = "NOT_FOUND"


# ------------------------------------------------------------------
# 409 — Xung đột trạng thái
# ------------------------------------------------------------------
class ConflictError(AppError):
    """Thao tác xung đột với trạng thái hiện tại (vd: tài liệu đang xử lý)."""

    http_status = 409
    error_code = "CONFLICT"


# ------------------------------------------------------------------
# 429 — Vượt giới hạn tần suất
# ------------------------------------------------------------------
class RateLimitError(AppError):
    """Vượt quá giới hạn yêu cầu cho phép."""

    http_status = 429
    error_code = "RATE_LIMIT_EXCEEDED"


# ------------------------------------------------------------------
# 503 — Dịch vụ bên ngoài lỗi
# ------------------------------------------------------------------
class LLMServiceError(AppError):
    """Gemini API lỗi hoặc timeout."""

    http_status = 503
    error_code = "LLM_SERVICE_ERROR"


class VectorStoreError(AppError):
    """Qdrant lỗi hoặc không khả dụng."""

    http_status = 503
    error_code = "VECTOR_STORE_ERROR"


class DatabaseError(AppError):
    """MySQL lỗi không phục hồi được trong ngữ cảnh yêu cầu hiện tại."""

    http_status = 503
    error_code = "DATABASE_ERROR"


class EmbeddingServiceError(AppError):
    """Model embedding lỗi khi mã hóa câu hỏi hoặc chunk."""

    http_status = 503
    error_code = "EMBEDDING_SERVICE_ERROR"


class OCRServiceError(AppError):
    """OCR chưa được cài hoặc không thể nhận dạng nội dung ảnh."""

    http_status = 503
    error_code = "OCR_SERVICE_ERROR"


# ------------------------------------------------------------------
# Lỗi nghiệp vụ đặc thù
# ------------------------------------------------------------------
class InsufficientEvidenceError(AppError):
    """
    Không có chunk nào đạt ngưỡng liên quan.

    Trả HTTP 200 kèm cờ found=False thay vì lỗi thực sự;
    exception này chỉ dùng nội bộ để kiểm soát luồng.
    """

    http_status = 200
    error_code = "INSUFFICIENT_EVIDENCE"


class DocumentProcessingError(AppError):
    """Lỗi trong quá trình trích xuất hoặc chunk tài liệu."""

    http_status = 500
    error_code = "DOCUMENT_PROCESSING_ERROR"


class InconsistentStateError(AppError):
    """
    Trạng thái không nhất quán giữa MySQL và Qdrant.

    Xảy ra khi một nơi lưu thành công nhưng nơi kia lỗi.
    """

    http_status = 500
    error_code = "INCONSISTENT_STATE"

