"""Khởi tạo singleton các thành phần RAG khi API chat được dùng."""
from __future__ import annotations

from functools import lru_cache

from app.config import get_settings
from app.database.vector_repository import QdrantVectorRepository
from app.database.document_repository import DocumentRepository
from app.database.mysql import SessionLocal
from app.services.embedding_service import EmbeddingService
from app.services.llm_service import GeminiLLMService, OllamaLLMService
from app.services.rag_service import RAGService
from app.services.reranking_service import RerankingService
from app.services.retrieval_service import RetrievalService


@lru_cache(maxsize=1)
def get_rag_service() -> RAGService:
    """Tạo và cache pipeline, model được tải một lần khi cần."""
    settings = get_settings()
    embedding = EmbeddingService(settings)
    vectors = QdrantVectorRepository(settings)
    reranker = RerankingService(settings)
    def active_documents() -> set[str]:
        """Đọc tập tài liệu READY và đang hiệu lực từ MySQL."""
        with SessionLocal() as db:
            return DocumentRepository(db).get_retrievable_ids()

    retrieval = RetrievalService(embedding, vectors, reranker, settings, active_documents)
    llm = OllamaLLMService(settings) if settings.llm_provider == "ollama" else GeminiLLMService(settings)
    return RAGService(retrieval, llm, settings)
