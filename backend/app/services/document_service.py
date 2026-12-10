"""Quản lý upload, ingestion nền và đồng bộ MySQL/Qdrant."""
from __future__ import annotations

import io
import zipfile
from datetime import date
from pathlib import Path
from typing import Any
from uuid import uuid4

import structlog
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.core.exceptions import ConflictError, FileTooLargeError, NotFoundError, UnsupportedFileTypeError
from app.database.document_repository import DocumentRepository
from app.database.mysql import SessionLocal
from app.database.vector_repository import QdrantVectorRepository
from app.ingestion.cleaning import clean_blocks
from app.ingestion.chunking import Chunker
from app.ingestion.extractor import DocumentParser
from app.models.chunk import Chunk
from app.models.document import Document
from app.schemas.document import DocumentMetadata, DocumentPatch
from app.services.embedding_service import EmbeddingService

logger = structlog.get_logger(__name__)
PROJECT_ROOT = Path(__file__).resolve().parents[3]


class DocumentService:
    """Luồng tài liệu có bù trừ khi một hệ thống lưu thất bại."""

    def __init__(
        self,
        settings: Settings | None = None,
        parser: Any | None = None,
        embedder: Any | None = None,
        vector_store: Any | None = None,
        session_factory: Any = SessionLocal,
    ) -> None:
        """Cho phép thay parser, embedder, vector store và session bằng mock."""
        self.settings = settings or get_settings()
        self.parser = parser or DocumentParser()
        self.embedder = embedder or EmbeddingService(self.settings)
        self.vector_store = vector_store or QdrantVectorRepository(self.settings)
        self.session_factory = session_factory

    def queue_upload(self, db: Session, metadata: DocumentMetadata, filename: str, content: bytes,
                     *, uploaded_by: str | None = None) -> Document:
        """Kiểm tra file, lưu dưới tên ngẫu nhiên và tạo bản ghi UPLOADED."""
        suffix = Path(filename).suffix.lower()
        if suffix not in {".pdf", ".docx"}:
            raise UnsupportedFileTypeError("Chỉ chấp nhận tài liệu PDF hoặc DOCX.")
        if len(content) > self.settings.max_upload_size_bytes:
            raise FileTooLargeError(f"Kích thước tệp không được vượt quá {self.settings.max_upload_size_mb} MB.")
        if suffix == ".pdf" and not content.startswith(b"%PDF-"):
            raise UnsupportedFileTypeError("Nội dung tệp không phải PDF hợp lệ.")
        if suffix == ".docx":
            try:
                with zipfile.ZipFile(io.BytesIO(content)) as archive:
                    if "word/document.xml" not in archive.namelist():
                        raise ValueError("Thiếu nội dung DOCX")
            except (zipfile.BadZipFile, ValueError) as exc:
                raise UnsupportedFileTypeError("Nội dung tệp không phải DOCX hợp lệ.") from exc

        document_id = str(uuid4())
        upload_dir = PROJECT_ROOT / self.settings.upload_dir
        upload_dir.mkdir(parents=True, exist_ok=True)
        stored_path = upload_dir / f"{document_id}{suffix}"
        stored_path.write_bytes(content)
        document = Document(
            document_id=document_id, title=metadata.title, type=suffix[1:].upper(),
            uploaded_by=uploaded_by,
            version=metadata.version, issue_date=metadata.issue_date,
            effective_from=metadata.effective_from, effective_to=metadata.effective_to,
            effective_status="ACTIVE", processing_status="UPLOADED",
            replaces_document_id=metadata.replaces_document_id,
            issuing_authority=metadata.issuing_authority, file_path=str(stored_path),
        )
        try:
            if metadata.replaces_document_id and not DocumentRepository(db).get(metadata.replaces_document_id):
                raise NotFoundError("Không tìm thấy văn bản được thay thế.")
            db.add(document)
            db.commit()
            db.refresh(document)
        except Exception:
            db.rollback()
            stored_path.unlink(missing_ok=True)
            raise
        return document

    def process(self, document_id: str) -> None:
        """Trích xuất, chia chunk, ghi Qdrant/MySQL rồi đánh dấu READY."""
        db: Session = self.session_factory()
        vector_write_attempted = False
        old_document_deactivated = False
        old_document_id: str | None = None
        try:
            document = DocumentRepository(db).get(document_id)
            if document is None:
                return
            document.processing_status = "PROCESSING"
            db.commit()
            blocks = clean_blocks(self.parser.parse(document.file_path))
            chunks = Chunker(self.settings.chunk_target_tokens, self.settings.chunk_overlap_tokens).chunk(blocks)
            if not chunks:
                raise ValueError("Tài liệu không có nội dung văn bản để lập chỉ mục")
            embeddings = self.embedder.encode([chunk.content for chunk in chunks])
            self.vector_store.ensure_collection(len(embeddings[0].dense))
            chunk_rows: list[Chunk] = []
            point_rows: list[dict[str, Any]] = []
            for chunk, embedding in zip(chunks, embeddings, strict=True):
                chunk_id = str(uuid4())
                chunk_rows.append(
                    Chunk(
                        chunk_id=chunk_id, document_id=document_id,
                        page_number=chunk.page_number, section=chunk.section, clause=chunk.clause,
                        content=chunk.content, vector_id=chunk_id,
                    )
                )
                point_rows.append(
                    {
                        "chunk_id": chunk_id, "document_id": document_id, "content": chunk.content,
                        "page_number": chunk.page_number, "section": chunk.section, "clause": chunk.clause,
                        "source_title": document.title, "is_active": document.effective_status == "ACTIVE",
                        "embedding": embedding,
                    }
                )
            vector_write_attempted = True
            self.vector_store.upsert(point_rows)
            if document.replaces_document_id:
                old_document = DocumentRepository(db).get(document.replaces_document_id)
                if old_document and old_document.effective_status == "ACTIVE":
                    if old_document.processing_status == "READY":
                        self.vector_store.set_document_active(old_document.document_id, False)
                        old_document_deactivated = True
                        old_document_id = old_document.document_id
                    old_document.effective_status = "EXPIRED"
                    old_document.effective_to = old_document.effective_to or date.today()
            repository = DocumentRepository(db)
            repository.replace_chunks(document_id, chunk_rows)
            document.processing_status = "READY"
            db.commit()
            logger.info("Ingestion hoàn tất", document_id=document_id, chunk_count=len(chunk_rows))
        except Exception as exc:
            db.rollback()
            if vector_write_attempted:
                try:
                    self.vector_store.delete_document(document_id)
                except Exception as cleanup_error:
                    logger.error("Không thể dọn vector sau lỗi ingestion", document_id=document_id, error_type=type(cleanup_error).__name__)
            if old_document_deactivated and old_document_id:
                try:
                    self.vector_store.set_document_active(old_document_id, True)
                except Exception as cleanup_error:
                    logger.error("Không thể khôi phục trạng thái vector văn bản cũ", document_id=old_document_id, error_type=type(cleanup_error).__name__)
            try:
                document = DocumentRepository(db).get(document_id)
                if document:
                    db.query(Chunk).filter(Chunk.document_id == document_id).delete(synchronize_session=False)
                    document.processing_status = "FAILED"
                    db.commit()
            except Exception:
                db.rollback()
            logger.error("Ingestion thất bại", document_id=document_id, error_type=type(exc).__name__)
        finally:
            db.close()

    def update(self, db: Session, document_id: str, patch: DocumentPatch) -> Document:
        """Cập nhật metadata và liên kết văn bản bị thay thế."""
        document = DocumentRepository(db).get(document_id)
        if document is None:
            raise NotFoundError("Không tìm thấy tài liệu.")
        changes = patch.model_dump(exclude_unset=True)
        replacement_id = changes.get("replaces_document_id")
        if replacement_id == document_id:
            raise ConflictError("Một văn bản không thể tự thay thế chính nó.")
        old_document = DocumentRepository(db).get(replacement_id) if replacement_id else None
        if replacement_id and old_document is None:
            raise NotFoundError("Không tìm thấy văn bản được thay thế.")
        proposed_from = changes.get("effective_from", document.effective_from)
        proposed_to = changes.get("effective_to", document.effective_to)
        if (
            "effective_status" not in changes
            and document.effective_status == "EXPIRED"
            and ("effective_from" in changes or "effective_to" in changes)
            and proposed_from and (not proposed_to or proposed_to >= date.today())
        ):
            changes["effective_status"] = "ACTIVE"
        if proposed_from and proposed_to and proposed_to < proposed_from:
            raise ConflictError("Ngày hết hiệu lực phải sau hoặc bằng ngày hiệu lực.")
        if "effective_status" in changes and changes["effective_status"] is None:
            raise ConflictError("Trạng thái hiệu lực không được để trống.")
        if changes.get("effective_status") == "ACTIVE" and (
            not proposed_from or (proposed_to and proposed_to < date.today())
        ):
            raise ConflictError("Chọn ngày bắt đầu và ngày hết hiệu lực từ hôm nay trở đi để kích hoạt văn bản.")
        cursor = old_document
        while cursor is not None:
            if cursor.document_id == document_id:
                raise ConflictError("Liên kết thay thế sẽ tạo thành vòng lặp.")
            cursor = DocumentRepository(db).get(cursor.replaces_document_id) if cursor.replaces_document_id else None
        deactivated_old = False
        if old_document and old_document.effective_status != "EXPIRED" and old_document.processing_status == "READY":
            self.vector_store.set_document_active(old_document.document_id, False)
            deactivated_old = True
        old_title = document.title
        title_changed = "title" in changes and changes["title"] != old_title
        payload_changed = False
        old_status = document.effective_status
        status_changed = "effective_status" in changes and changes["effective_status"] != old_status
        active_payload_changed = False
        try:
            if status_changed and document.processing_status == "READY":
                self.vector_store.set_document_active(document_id, changes["effective_status"] == "ACTIVE")
                active_payload_changed = True
            if title_changed and document.processing_status == "READY":
                self.vector_store.set_document_payload(document_id, {"source_title": changes["title"]})
                payload_changed = True
            for key, value in changes.items():
                setattr(document, key, value)
            if old_document:
                old_document.effective_status = "EXPIRED"
            db.commit()
            return document
        except Exception:
            db.rollback()
            if active_payload_changed:
                self.vector_store.set_document_active(document_id, old_status == "ACTIVE")
            if payload_changed:
                self.vector_store.set_document_payload(document_id, {"source_title": old_title})
            if deactivated_old:
                self.vector_store.set_document_active(old_document.document_id, True)
            raise

    def get(self, db: Session, document_id: str) -> Document:
        """Lấy tài liệu hoặc trả lỗi 404."""
        document = DocumentRepository(db).get(document_id)
        if document is None:
            raise NotFoundError("Không tìm thấy tài liệu.")
        return document

    def deactivate(self, db: Session, document_id: str) -> Document:
        """Đánh dấu hết hiệu lực và loại vector khỏi truy xuất hiện hành."""
        document = DocumentRepository(db).get(document_id)
        if document is None:
            raise NotFoundError("Không tìm thấy tài liệu.")
        if document.processing_status == "READY":
            self.vector_store.set_document_active(document_id, False)
        try:
            document.effective_status = "EXPIRED"
            document.effective_to = document.effective_to or date.today()
            db.commit()
            return document
        except Exception:
            db.rollback()
            if document.processing_status == "READY":
                self.vector_store.set_document_active(document_id, True)
            raise
