"""Các kiểu dữ liệu và giao diện thay thế cho dịch vụ RAG."""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Protocol


@dataclass(frozen=True)
class EncodedText:
    """Biểu diễn dense và sparse của một văn bản."""

    dense: list[float]
    sparse_indices: list[int]
    sparse_values: list[float]


@dataclass(frozen=True)
class RetrievedChunk:
    """Chunk truy xuất cùng điểm và metadata nguồn."""

    chunk_id: str
    document_id: str
    content: str
    score: float
    page_number: int | None = None
    section: str | None = None
    clause: str | None = None
    source_title: str | None = None
    metadata: dict[str, Any] | None = None


class Embedder(Protocol):
    """Giao diện mã hóa dense và sparse."""

    def encode(self, texts: list[str]) -> list[EncodedText]:
        """Mã hóa danh sách văn bản."""


class VectorStore(Protocol):
    """Giao diện lưu trữ vector."""

    def ensure_collection(self, vector_size: int) -> None:
        """Đảm bảo collection tồn tại."""

    def upsert(self, points: list[dict[str, Any]]) -> None:
        """Lưu các point đã có embedding và payload."""

    def search(
        self, query: EncodedText, limit: int, active_only: bool = True,
        allowed_document_ids: set[str] | None = None,
    ) -> list[RetrievedChunk]:
        """Tìm kiếm hybrid và hợp nhất thứ hạng."""

    def set_document_active(self, document_id: str, is_active: bool) -> None:
        """Cập nhật cờ hiệu lực trong payload."""

    def delete_document(self, document_id: str) -> None:
        """Xóa vector của một tài liệu."""


class Reranker(Protocol):
    """Giao diện xếp hạng lại kết quả."""

    def rerank(self, query: str, chunks: list[RetrievedChunk]) -> list[RetrievedChunk]:
        """Xếp hạng lại danh sách chunk."""
