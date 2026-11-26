"""Kiểm thử bộ chuyển đổi BGE-M3 với model giả."""
from __future__ import annotations

from app.config import Settings
from app.services.embedding_service import EmbeddingService


class FakeArray:
    """Đối tượng có tolist như vector NumPy."""

    def tolist(self) -> list[float]:
        """Trả vector giả."""
        return [0.1, 0.2]


class FakeModel:
    """Model giả lưu tham số gọi."""

    def __init__(self) -> None:
        self.arguments: dict[str, object] = {}

    def encode(self, texts: list[str], **kwargs: object) -> dict[str, object]:
        """Trả một dense và sparse representation cho mỗi văn bản."""
        self.arguments = kwargs
        return {"dense_vecs": [FakeArray() for _ in texts], "lexical_weights": [{3: 0.7} for _ in texts]}


def test_embedding_converts_dense_and_sparse_outputs() -> None:
    """BGE-M3 trả đủ vector và lexical weights cho Qdrant."""
    settings = Settings(
        app_secret_key="a" * 32, mysql_password="p", mysql_root_password="r", gemini_api_key="g",
        jwt_secret_key="j" * 32, admin_password="admin-pass", embedding_device="cpu",
    )
    model = FakeModel()
    result = EmbeddingService(settings, model).encode(["câu hỏi"])

    assert result[0].dense == [0.1, 0.2]
    assert result[0].sparse_indices == [3]
    assert result[0].sparse_values == [0.7]
    assert model.arguments["return_sparse"] is True
