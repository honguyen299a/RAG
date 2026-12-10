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


def test_extension_reactivates_vector_and_document(monkeypatch):
    from datetime import date, timedelta
    from unittest.mock import Mock
    from app.models.document import Document
    from app.schemas.document import DocumentPatch
    from app.database.document_repository import DocumentRepository

    document = Document(document_id="doc", title="Rules", type="PDF", file_path="rules.pdf",
                        effective_status="EXPIRED", processing_status="READY",
                        effective_from=date.today() - timedelta(days=30),
                        effective_to=date.today() - timedelta(days=1))
    monkeypatch.setattr(DocumentRepository, "get", lambda self, document_id: document)
    vector = Mock()
    service = DocumentService(settings=_settings(), vector_store=vector)
    db = Mock()
    service.update(db, "doc", DocumentPatch(effective_to=date.today() + timedelta(days=30),
                                           effective_status="ACTIVE"))
    assert document.effective_status == "ACTIVE"
    vector.set_document_active.assert_called_once_with("doc", True)
    db.commit.assert_called_once()


def test_extension_restores_vector_when_commit_fails(monkeypatch):
    from datetime import date, timedelta
    from unittest.mock import Mock, call
    from app.models.document import Document
    from app.schemas.document import DocumentPatch
    from app.database.document_repository import DocumentRepository

    document = Document(document_id="doc", title="Rules", type="PDF", file_path="rules.pdf",
                        effective_status="EXPIRED", processing_status="READY",
                        effective_from=date.today() - timedelta(days=30),
                        effective_to=date.today() - timedelta(days=1))
    monkeypatch.setattr(DocumentRepository, "get", lambda self, document_id: document)
    vector = Mock()
    service = DocumentService(settings=_settings(), vector_store=vector)
    db = Mock()
    db.commit.side_effect = RuntimeError("Database unavailable")
    with pytest.raises(RuntimeError):
        service.update(db, "doc", DocumentPatch(effective_to=date.today() + timedelta(days=30),
                                               effective_status="ACTIVE"))
    assert vector.set_document_active.call_args_list == [call("doc", True), call("doc", False)]
    db.rollback.assert_called_once()


def test_resaving_extended_dates_reactivates_expired_document(monkeypatch):
    from datetime import date, timedelta
    from unittest.mock import Mock
    from app.models.document import Document
    from app.schemas.document import DocumentPatch
    from app.database.document_repository import DocumentRepository
    end = date.today() + timedelta(days=365)
    document = Document(document_id="doc", title="Rules", type="PDF", file_path="rules.pdf",
                        effective_status="EXPIRED", processing_status="READY",
                        effective_from=date.today() - timedelta(days=30), effective_to=end)
    monkeypatch.setattr(DocumentRepository, "get", lambda self, document_id: document)
    vector = Mock()
    service = DocumentService(settings=_settings(), vector_store=vector)
    service.update(Mock(), "doc", DocumentPatch(effective_from=document.effective_from, effective_to=end))
    assert document.effective_status == "ACTIVE"
    vector.set_document_active.assert_called_once_with("doc", True)
