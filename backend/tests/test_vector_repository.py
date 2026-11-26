"""Kiểm thử adapter Qdrant bằng local in-memory client."""
from __future__ import annotations

from uuid import uuid4

from qdrant_client import QdrantClient

from app.config import Settings
from app.database.vector_repository import QdrantVectorRepository
from app.services.contracts import EncodedText


def test_hybrid_search_active_filter_and_document_delete() -> None:
    """Dense/sparse fusion trả nguồn, cờ active lọc và xóa theo document."""
    settings = Settings(
        app_secret_key="a" * 32, mysql_password="p", mysql_root_password="r", gemini_api_key="g",
        gemini_model_name="test-model", jwt_secret_key="j" * 32, admin_password="admin-pass",
        qdrant_collection_name="test_collection",
    )
    client = QdrantClient(":memory:")
    repository = QdrantVectorRepository(settings, client)
    repository.ensure_collection(2)
    active_id = str(uuid4())
    inactive_id = str(uuid4())
    repository.upsert([
        {
            "chunk_id": active_id, "document_id": "doc-active", "content": "quy chế học phí",
            "page_number": 2, "clause": "Điều 4", "source_title": "Quy chế A", "is_active": True,
            "embedding": EncodedText([1.0, 0.0], [10, 11], [0.8, 0.3]),
        },
        {
            "chunk_id": inactive_id, "document_id": "doc-old", "content": "quy định cũ",
            "page_number": 3, "clause": "Điều 2", "source_title": "Quy chế cũ", "is_active": False,
            "embedding": EncodedText([0.9, 0.1], [10, 12], [0.5, 0.2]),
        },
    ])

    hits = repository.search(EncodedText([1.0, 0.0], [10, 11], [0.8, 0.3]), limit=2)
    assert [hit.document_id for hit in hits] == ["doc-active"]
    assert hits[0].source_title == "Quy chế A"
    assert hits[0].page_number == 2

    repository.set_document_active("doc-active", False)
    assert repository.search(EncodedText([1.0, 0.0], [10, 11], [0.8, 0.3]), limit=2) == []
    repository.delete_document("doc-old")
    assert client.count(settings.qdrant_collection_name).count == 1
