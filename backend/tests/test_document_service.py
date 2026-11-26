"""Kiểm thử kiểm tra upload an toàn trước khi lưu file."""
from __future__ import annotations

import pytest

from app.config import Settings
from app.core.exceptions import FileTooLargeError, UnsupportedFileTypeError
from app.schemas.document import DocumentMetadata
from app.services.document_service import DocumentService


def _settings() -> Settings:
    """Tạo cấu hình tối thiểu cho dịch vụ upload."""
    return Settings(
        app_secret_key="a" * 32, mysql_password="p", mysql_root_password="r", gemini_api_key="g",
        jwt_secret_key="j" * 32, admin_password="admin-pass", max_upload_size_mb=1,
    )


def test_upload_rejects_non_document_extension_before_writing() -> None:
    """Tệp không được hỗ trợ bị từ chối trước khi tạo bản ghi."""
    with pytest.raises(UnsupportedFileTypeError):
        DocumentService(settings=_settings()).queue_upload(None, DocumentMetadata(title="X"), "notes.txt", b"x")  # type: ignore[arg-type]


def test_upload_rejects_oversized_file() -> None:
    """Tệp lớn hơn giới hạn 1 MB bị từ chối."""
    with pytest.raises(FileTooLargeError):
        DocumentService(settings=_settings()).queue_upload(None, DocumentMetadata(title="X"), "rules.pdf", b"%PDF-" + b"0" * (1024 * 1024))  # type: ignore[arg-type]
