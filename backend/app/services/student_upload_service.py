"""Hỏi đáp tạm thời từ tệp do sinh viên tải lên."""
from __future__ import annotations

import math
import io
import zipfile
import tempfile
from functools import lru_cache
from pathlib import Path
from typing import Any
from uuid import uuid4

from docx.opc.exceptions import PackageNotFoundError
from lxml.etree import XMLSyntaxError

from app.config import Settings, get_settings
from app.core.exceptions import (
    EmbeddingServiceError,
    FileTooLargeError,
    LLMServiceError,
    OCRServiceError,
    UnsupportedFileTypeError,
    ValidationError,
)
from app.ingestion.cleaning import clean_blocks
from app.ingestion.chunking import Chunker
from app.ingestion.extractor import DocumentParser
from app.schemas.chat import ChatResponse
from app.services.contracts import Embedder, RetrievedChunk
from app.services.embedding_service import EmbeddingService
from app.services.llm_service import LLMClient, OllamaLLMService
from app.services.rag_service import RAGService


_IMAGE_SUFFIXES = {".png", ".jpg", ".jpeg", ".tif", ".tiff", ".bmp"}


class _PreparedRetrieval:
    """Cung cấp các chunk đã xếp hạng cho RAG mà không ghi vào Qdrant."""

    def __init__(self, chunks: list[RetrievedChunk]) -> None:
        """Lưu danh sách chunk tạm thời trong phạm vi một request."""
        self.chunks = chunks

    def retrieve(self, question: str) -> list[RetrievedChunk]:
        """Trả các chunk đã chuẩn bị; câu hỏi đã được dùng để xếp hạng trước đó."""
        del question
        return self.chunks


class StudentUploadQAService:
    """Trích xuất, xếp hạng và hỏi đáp từ file tạm thời chỉ trong một request."""

    def __init__(
        self,
        settings: Settings | None = None,
        parser: Any | None = None,
        embedder: Embedder | None = None,
        llm: LLMClient | None = None,
    ) -> None:
        """Nhận parser, embedder và LLM có thể thay bằng mock khi kiểm thử."""
        self.settings = settings or get_settings()
        self.parser = parser or DocumentParser()
        self.embedder = embedder or EmbeddingService(self.settings)
        self.llm = llm or OllamaLLMService(self.settings)

    def answer(
        self, question: str, filename: str, content: bytes,
        conversation: list[dict[str, str]] | None = None,
    ) -> ChatResponse:
        """Trả lời theo PDF/DOCX/ảnh rồi xóa bản tạm sau khi xử lý."""
        if self.settings.llm_provider != "ollama":
            raise LLMServiceError(
                "Hỏi đáp từ file riêng tư chỉ dùng Ollama local để không gửi nội dung file ra ngoài."
            )
        if len(content) > self.settings.max_upload_size_bytes:
            raise FileTooLargeError(
                f"Tệp không được vượt quá {self.settings.max_upload_size_mb} MB."
            )
        if not content:
            raise ValidationError("Tệp tải lên đang trống.")

        safe_name = Path(filename.replace("\\", "/")).name
        suffix = Path(safe_name).suffix.lower()
        if suffix not in {".pdf", ".docx"} and suffix not in _IMAGE_SUFFIXES:
            raise UnsupportedFileTypeError("Chỉ chấp nhận PDF, Word (.docx) hoặc ảnh PNG/JPG/TIFF/BMP. Tệp .doc cần lưu lại thành .docx.")
        if not self._matches_signature(suffix, content):
            raise UnsupportedFileTypeError("Định dạng nội dung tệp không khớp phần mở rộng.")

        try:
            with tempfile.TemporaryDirectory(prefix="student-file-qa-") as temporary_dir:
                path = Path(temporary_dir) / f"upload{suffix}"
                path.write_bytes(content)
                blocks = self.parser.parse(
                    path,
                    ocr_enabled=True,
                    ocr_languages=self.settings.ocr_languages,
                    tesseract_cmd=self.settings.tesseract_cmd,
                    tessdata_dir=self.settings.tessdata_dir,
                    max_pages=self.settings.student_upload_max_pages,
                )
        except RuntimeError as exc:
            raise OCRServiceError(str(exc)) from exc
        except (OSError, ValueError, zipfile.BadZipFile, PackageNotFoundError, XMLSyntaxError, KeyError) as exc:
            raise ValidationError(str(exc)) from exc
        cleaned = clean_blocks(blocks)
        text_chunks = Chunker(
            target_tokens=self.settings.chunk_target_tokens,
            overlap_tokens=self.settings.chunk_overlap_tokens,
        ).chunk(cleaned)
        if not text_chunks:
            raise ValidationError("Không trích xuất được chữ trong tệp; hãy dùng Word/PDF có nội dung văn bản hoặc ảnh rõ chữ.")

        recent = (conversation or [])[-4:]
        query = question if not recent else "\n".join([turn["question"][:1000] for turn in recent[-2:]] + [question])
        vectors = self.embedder.encode([chunk.content for chunk in text_chunks] + [query])
        if len(vectors) != len(text_chunks) + 1:
            raise EmbeddingServiceError("Model embedding không trả đủ vector cho tệp.")
        query_vector = vectors[-1]
        scored: list[RetrievedChunk] = []
        for index, (chunk, vector) in enumerate(zip(text_chunks, vectors[:-1], strict=True)):
            dense_score = self._cosine(query_vector.dense, vector.dense)
            sparse_score = self._sparse_dot(query_vector, vector)
            score = 0.85 * max(0.0, dense_score) + 0.15 * sparse_score
            scored.append(
                RetrievedChunk(
                    chunk_id=str(uuid4()),
                    document_id="student-upload",
                    content=chunk.content,
                    score=score,
                    page_number=chunk.page_number,
                    section=chunk.section,
                    clause=chunk.clause,
                    source_title=safe_name,
                    metadata={"ephemeral_rank": index},
                )
            )

        selected = [
            chunk for chunk in sorted(scored, key=lambda item: item.score, reverse=True)
            if chunk.score >= self.settings.retrieval_relevance_threshold
        ][: self.settings.retrieval_top_k]
        rag = RAGService(_PreparedRetrieval(selected), self.llm, self.settings)
        return rag.answer(question, conversation=recent)

    @staticmethod
    def _matches_signature(suffix: str, content: bytes) -> bool:
        """Kiểm tra chữ ký tệp cơ bản thay vì tin MIME do trình duyệt gửi."""
        if suffix == ".docx":
            try:
                with zipfile.ZipFile(io.BytesIO(content)) as archive:
                    return {"[Content_Types].xml", "_rels/.rels", "word/document.xml"}.issubset(archive.namelist())
            except (zipfile.BadZipFile, ValueError):
                return False
        signatures = {
            ".pdf": content.startswith(b"%PDF-"),
            ".png": content.startswith(b"\x89PNG\r\n\x1a\n"),
            ".jpg": content.startswith(b"\xff\xd8\xff"),
            ".jpeg": content.startswith(b"\xff\xd8\xff"),
            ".tif": content.startswith((b"II*\x00", b"MM\x00*")),
            ".tiff": content.startswith((b"II*\x00", b"MM\x00*")),
            ".bmp": content.startswith(b"BM"),
        }
        return signatures.get(suffix, False)

    @staticmethod
    def _cosine(left: list[float], right: list[float]) -> float:
        """Tính cosine similarity dense mà không cần tạo mảng lớn."""
        if len(left) != len(right) or not left:
            return 0.0
        dot = sum(a * b for a, b in zip(left, right, strict=True))
        left_norm = math.sqrt(sum(value * value for value in left))
        right_norm = math.sqrt(sum(value * value for value in right))
        return dot / (left_norm * right_norm) if left_norm and right_norm else 0.0

    @staticmethod
    def _sparse_dot(left: Any, right: Any) -> float:
        """Tính tích lexical weights và chuẩn hóa về khoảng 0–1."""
        left_values = dict(zip(left.sparse_indices, left.sparse_values, strict=True))
        right_values = dict(zip(right.sparse_indices, right.sparse_values, strict=True))
        shared = set(left_values).intersection(right_values)
        if not shared:
            return 0.0
        dot = sum(left_values[index] * right_values[index] for index in shared)
        left_norm = math.sqrt(sum(value * value for value in left_values.values()))
        right_norm = math.sqrt(sum(value * value for value in right_values.values()))
        return min(1.0, dot / (left_norm * right_norm)) if left_norm and right_norm else 0.0


@lru_cache(maxsize=1)
def get_student_upload_service() -> StudentUploadQAService:
    """Tạo client dùng chung; nội dung file không được giữ trong service."""
    return StudentUploadQAService()
