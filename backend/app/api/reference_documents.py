"""Read-only access to published regulations."""
from pathlib import Path
from html import escape
from fastapi import APIRouter, Depends
from fastapi.responses import FileResponse, HTMLResponse
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.core.exceptions import NotFoundError
from app.database.mysql import get_db
from app.models.document import Document

router = APIRouter(prefix="/api/reference-documents", tags=["Reference documents"])


def published():
    return select(Document).where(Document.processing_status == "READY", Document.effective_status == "ACTIVE")


@router.get("")
def list_documents(db: Session = Depends(get_db)):
    rows = db.scalars(published().order_by(Document.created_at.desc()))
    return [dict(document_id=r.document_id, title=r.title, type=r.type, version=r.version,
                 effective_from=r.effective_from, effective_to=r.effective_to) for r in rows]


@router.get("/{document_id}/content")
def content(document_id: str, db: Session = Depends(get_db)):
    row = db.scalar(published().where(Document.document_id == document_id))
    if row is None or not Path(row.file_path).is_file():
        raise NotFoundError("Tài liệu chưa sẵn sàng hoặc đã được vô hiệu hóa.")
    if row.type.upper() == "PDF":
        return FileResponse(row.file_path, media_type="application/pdf",
                            filename=row.title + ".pdf", content_disposition_type="inline")
    from docx import Document as WordDocument
    word = WordDocument(row.file_path)
    body = "".join("<p>" + escape(p.text) + "</p>" for p in word.paragraphs)
    body += "".join("<table>" + "".join("<tr>" + "".join("<td>" + escape(c.text) + "</td>" for c in r.cells) + "</tr>" for r in t.rows) + "</table>" for t in word.tables)
    return HTMLResponse('<!doctype html><html lang="vi"><meta charset="utf-8"><title>' +
                        escape(row.title) + '</title><style>body{max-width:900px;margin:40px auto;padding:20px;font:18px/1.7 Arial}td{border:1px solid #ccc;padding:8px}table{border-collapse:collapse}</style><h1>' +
                        escape(row.title) + '</h1>' + body + '</html>',
                        headers={"Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'"})
