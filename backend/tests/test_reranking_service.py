"""Kiểm thử reranking tùy chọn."""
from __future__ import annotations

from app.config import Settings
from app.services.contracts import RetrievedChunk
from app.services.reranking_service import RerankingService


class FakeReranker:
    """Model giả trả điểm theo cặp input."""

    def compute_score(self, pairs: list[tuple[str, str]]) -> list[float]:
        """Trả điểm làm đảo thứ tự."""
        return [0.2, 0.9]


def _settings(enabled: bool) -> Settings:
    """Tạo settings tối thiểu cho test."""
    return Settings(
        app_secret_key="a" * 32, mysql_password="p", mysql_root_password="r", gemini_api_key="g",
        jwt_secret_key="j" * 32, admin_password="admin-pass", reranker_enabled=enabled,
    )


def test_reranker_sorts_by_model_scores() -> None:
    """Bật reranker sẽ sắp xếp theo điểm model."""
    chunks = [RetrievedChunk("1", "d", "một", 0.8), RetrievedChunk("2", "d", "hai", 0.7)]
    ranked = RerankingService(_settings(True), FakeReranker()).rerank("q", chunks)

    assert [chunk.chunk_id for chunk in ranked] == ["2", "1"]


def test_disabled_reranker_returns_original_order() -> None:
    """Tắt reranker giữ nguyên thứ tự truy xuất."""
    chunks = [RetrievedChunk("1", "d", "một", 0.8), RetrievedChunk("2", "d", "hai", 0.7)]
    assert RerankingService(_settings(False)).rerank("q", chunks) == chunks
