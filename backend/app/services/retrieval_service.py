"""Truy xuất hybrid và lọc bằng chứng theo điểm liên quan."""
from __future__ import annotations

from app.config import Settings, get_settings
from app.services.contracts import Embedder, RetrievedChunk, Reranker, VectorStore


class RetrievalService:
    """Điều phối embedding, tìm kiếm top-k và reranking tùy chọn."""

    def __init__(
        self,
        embedder: Embedder,
        vector_store: VectorStore,
        reranker: Reranker | None = None,
        settings: Settings | None = None,
        allowed_documents: object | None = None,
    ) -> None:
        """Nhận các interface cần thiết để dễ thay bằng mock."""
        self.embedder = embedder
        self.vector_store = vector_store
        self.reranker = reranker
        self.settings = settings or get_settings()
        self.allowed_documents = allowed_documents

    def retrieve(self, question: str) -> list[RetrievedChunk]:
        """Trả về chunk vượt ngưỡng; rerank trước khi giới hạn top-k."""
        encoded = self.embedder.encode([question])
        if not encoded:
            return []
        allowed_ids = self.allowed_documents() if callable(self.allowed_documents) else None
        chunks = self.vector_store.search(
            encoded[0], limit=self.settings.retrieval_top_k, active_only=True,
            allowed_document_ids=allowed_ids,
        )
        chunks = [chunk for chunk in chunks if chunk.score >= self.settings.retrieval_relevance_threshold]
        if self.reranker is not None:
            chunks = self.reranker.rerank(question, chunks)
        return chunks[: self.settings.retrieval_top_k]
