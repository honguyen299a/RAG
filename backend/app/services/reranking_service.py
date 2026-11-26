"""Xếp hạng lại các chunk truy xuất bằng BGE Reranker."""
from __future__ import annotations

from typing import Any

from app.config import Settings, get_settings
from app.core.exceptions import EmbeddingServiceError
from app.services.contracts import RetrievedChunk


class RerankingService:
    """Reranker tùy chọn, chỉ tải model khi được bật."""

    def __init__(self, settings: Settings | None = None, model: Any | None = None) -> None:
        """Nhận cấu hình và model giả tùy chọn."""
        self.settings = settings or get_settings()
        self._model = model

    def rerank(self, query: str, chunks: list[RetrievedChunk]) -> list[RetrievedChunk]:
        """Sắp xếp lại kết quả theo điểm cặp truy vấn và chunk."""
        if not self.settings.reranker_enabled or not chunks:
            return chunks
        if self._model is None:
            try:
                from FlagEmbedding import FlagReranker

                devices = ["cuda:0"] if self.settings.reranker_device == "cuda" else ["cpu"]
                self._model = FlagReranker(
                    self.settings.reranker_model_name,
                    use_fp16=self.settings.reranker_fp16 and self.settings.reranker_device == "cuda",
                    devices=devices,
                )
            except Exception as exc:
                raise EmbeddingServiceError(
                    "Không thể khởi tạo reranker.", detail={"reason": type(exc).__name__}
                ) from exc
        try:
            scores = self._model.compute_score([(query, chunk.content) for chunk in chunks])
            if isinstance(scores, (int, float)):
                scores = [scores]
            ranked = [
                RetrievedChunk(
                    chunk_id=chunk.chunk_id, document_id=chunk.document_id, content=chunk.content,
                    score=float(score), page_number=chunk.page_number, section=chunk.section,
                    clause=chunk.clause, source_title=chunk.source_title, metadata=chunk.metadata,
                )
                for chunk, score in zip(chunks, scores, strict=True)
            ]
            return sorted(ranked, key=lambda chunk: chunk.score, reverse=True)
        except Exception as exc:
            raise EmbeddingServiceError("Không thể xếp hạng lại chunk.", detail={"reason": type(exc).__name__}) from exc
