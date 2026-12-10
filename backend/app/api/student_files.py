"""Kho tệp cá nhân, mỗi thao tác đều kiểm tra chủ sở hữu."""
from pathlib import Path
from uuid import uuid4
from fastapi import APIRouter, Depends, File, UploadFile
from fastapi.responses import Response
from sqlalchemy import select
from sqlalchemy.orm import Session, defer
from app.api.auth import get_current_student
from app.config import get_settings
from app.core.exceptions import FileTooLargeError, NotFoundError, UnsupportedFileTypeError, ValidationError
from app.database.mysql import get_db
from app.models.student_library import StudentFile
from app.models.user import User
from app.services.student_upload_service import StudentUploadQAService

router = APIRouter(prefix="/api/student-files", tags=["Student files"])


def metadata(row):
    return {"file_id": row.file_id, "name": row.name, "size": row.size, "created_at": row.created_at}


def owned(db, user, file_id):
    row = db.scalar(select(StudentFile).where(StudentFile.file_id == file_id, StudentFile.user_id == user.user_id))
    if row is None:
        raise NotFoundError("Không tìm thấy tệp hoặc bạn không có quyền truy cập.")
    return row


@router.get("")
def list_files(db: Session = Depends(get_db), user: User = Depends(get_current_student)):
    rows = db.scalars(select(StudentFile).options(defer(StudentFile.content)).where(StudentFile.user_id == user.user_id).order_by(StudentFile.created_at.desc()))
    return [metadata(row) for row in rows]


# Personal file uploads are no longer exposed.
async def upload_file(file: UploadFile = File(...), db: Session = Depends(get_db), user: User = Depends(get_current_student)):
    settings = get_settings()
    content = await file.read(settings.max_upload_size_bytes + 1)
    if len(content) > settings.max_upload_size_bytes:
        raise FileTooLargeError("Tệp vượt quá giới hạn cho phép.")
    if not content:
        raise ValidationError("Tệp tải lên đang trống.")
    name = Path((file.filename or "upload").replace("\\", "/")).name[:255]
    suffix = Path(name).suffix.lower()
    if not StudentUploadQAService._matches_signature(suffix, content):
        raise UnsupportedFileTypeError("Chỉ nhận PDF, DOCX hoặc ảnh hợp lệ.")
    row = StudentFile(file_id=str(uuid4()), user_id=user.user_id, name=name, size=len(content), content=content)
    db.add(row)
    db.commit()
    db.refresh(row)
    return metadata(row)


@router.get("/{file_id}/content")
def file_content(file_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_student)):
    return Response(content=owned(db, user, file_id).content, media_type="application/octet-stream", headers={"Cache-Control": "no-store"})


@router.delete("/{file_id}", status_code=204)
def delete_file(file_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_student)):
    db.delete(owned(db, user, file_id))
    db.commit()
    return Response(status_code=204)
