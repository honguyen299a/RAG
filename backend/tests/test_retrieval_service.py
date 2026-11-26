"""Kiểm thử luồng truy xuất hybrid bằng dependency giả."""
from __future__ import annotations

from app.services.contracts import EncodedText, RetrievedChunk
from app.services.retrieval_service import RetrievalService


class FakeEmbedder:
    """Embedder giả để không tải model trong test."""

    def encode(self, texts: list[str]) -> list[EncodedText]:
        """Trả biểu diễn ổn định."""
        return [EncodedText([1.0], [2], [0.4]) for _ in texts]


class FakeStore:
    """Vector store giả có kết quả điểm khác nhau."""

    def search(self, query: EncodedText, limit: int, active_only: bool = True, allowed_document_ids: set[str] | None = None) -> list[RetrievedChunk]:
        """Trả hai chunk để kiểm tra ngưỡng."""
        return [
            RetrievedChunk("a", "d1", "đạt", 0.8),
            RetrievedChunk("b", "d2", "không đạt", 0.2),
        ]


def test_retrieve_filters_low_relevance_and_uses_active_filter() -> None:
    """Chỉ chunk đạt ngưỡng được trả lại."""
    from app.config import Settings

    settings = Settings(
        app_secret_key="a" * 32, mysql_password="p", mysql_root_password="r",
        gemini_api_key="g", jwt_secret_key="j" * 32, admin_password="admin-pass",
        retrieval_relevance_threshold=0.35,
    )
    chunks = RetrievalService(FakeEmbedder(), FakeStore(), settings=settings).retrieve("câu hỏi")

    assert [chunk.chunk_id for chunk in chunks] == ["a"]
