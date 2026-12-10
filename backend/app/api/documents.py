"""API upload và quản lý tài liệu, chỉ dành cho admin."""
from __future__ import annotations

from datetime import date

from fastapi import APIRouter, BackgroundTasks, Depends, File, Form, UploadFile, status
from sqlalchemy.orm import Session

from app.api.auth import get_current_admin
from app.database.document_repository import DocumentRepository
from app.database.mysql import get_db
from app.models.document import Document
from app.models.user import User
from app.schemas.document import DocumentPatch, DocumentResponse, DocumentMetadata
from app.services.document_factory import get_document_service

router = APIRouter(prefix="/api/documents", tags=["Documents"], dependencies=[Depends(get_current_admin)])


@router.post("", status_code=status.HTTP_202_ACCEPTED)
def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    title: str = Form(..., min_length=1, max_length=500),
    version: str | None = Form(default=None),
    issue_date: date | None = Form(default=None),
    effective_from: date | None = Form(default=None),
    effective_to: date | None = Form(default=None),
    replaces_document_id: str | None = Form(default=None),
    issuing_authority: str | None = Form(default=None),
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
) -> dict[str, str]:
    """Lưu file, trả 202 và xử lý ingestion ở background task."""
    settings = get_document_service().settings
    content = file.file.read(settings.max_upload_size_bytes + 1)
    metadata = DocumentMetadata(
        title=title, version=version, issue_date=issue_date, effective_from=effective_from,
        effective_to=effective_to, replaces_document_id=replaces_document_id,
        issuing_authority=issuing_authority,
    )
    document = get_document_service().queue_upload(db, metadata, file.filename or "", content, uploaded_by=admin.username)
    background_tasks.add_task(get_document_service().process, document.document_id)
    return {"document_id": document.document_id, "processing_status": "UPLOADED"}


@router.get("", response_model=list[DocumentResponse])
def list_documents(offset: int = 0, limit: int = 100, db: Session = Depends(get_db)) -> list[Document]:
    """Liệt kê tài liệu cho trang quản trị."""
    return DocumentRepository(db).list(offset=max(0, offset), limit=min(max(limit, 1), 200))


@router.get("/{document_id}", response_model=DocumentResponse)
def get_document(document_id: str, db: Session = Depends(get_db)) -> Document:
    """Lấy trạng thái và metadata chi tiết."""
    return get_document_service().get(db, document_id)


@router.patch("/{document_id}", response_model=DocumentResponse)
def update_document(document_id: str, patch: DocumentPatch, db: Session = Depends(get_db)) -> Document:
    """Cập nhật metadata và liên kết văn bản thay thế nếu có."""
    return get_document_service().update(db, document_id, patch)


@router.post("/{document_id}/deactivate", response_model=DocumentResponse)
def deactivate_document(document_id: str, db: Session = Depends(get_db)) -> Document:
    """Vô hiệu hóa payload vector mà không xóa vector lịch sử."""
    return get_document_service().deactivate(db, document_id)
