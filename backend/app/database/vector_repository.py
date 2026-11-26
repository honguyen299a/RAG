"""Kho vector Qdrant với tìm kiếm dense, sparse và RRF."""
from __future__ import annotations

from typing import Any
from uuid import UUID, uuid5, NAMESPACE_URL

from qdrant_client import QdrantClient, models

from app.config import Settings, get_settings
from app.core.exceptions import VectorStoreError
from app.services.contracts import EncodedText, RetrievedChunk


class QdrantVectorRepository:
    """Thao tác vector qua Qdrant; hỗ trợ mock client trong test."""

    def __init__(self, settings: Settings | None = None, client: Any | None = None) -> None:
        """Tạo client Qdrant từ cấu hình nếu chưa được truyền vào."""
        self.settings = settings or get_settings()
        self.client = client or QdrantClient(
            host=self.settings.qdrant_host,
            port=self.settings.qdrant_port,
            api_key=self.settings.qdrant_api_key,
            timeout=10,
        )
        self.collection = self.settings.qdrant_collection_name

    def ensure_collection(self, vector_size: int) -> None:
        """Tạo collection dense/sparse nếu chưa tồn tại."""
        try:
            if self.client.collection_exists(self.collection):
                return
            self.client.create_collection(
                collection_name=self.collection,
                vectors_config={"dense": models.VectorParams(size=vector_size, distance=models.Distance.COSINE)},
                sparse_vectors_config={"sparse": models.SparseVectorParams(index=models.SparseIndexParams(on_disk=False))},
            )
            self.client.create_payload_index(
                self.collection, "is_active", field_schema=models.PayloadSchemaType.BOOL
            )
            self.client.create_payload_index(
                self.collection, "document_id", field_schema=models.PayloadSchemaType.KEYWORD
            )
        except Exception as exc:
            raise VectorStoreError("Không thể khởi tạo collection Qdrant.", detail={"reason": type(exc).__name__}) from exc

    def upsert(self, points: list[dict[str, Any]]) -> None:
        """Ghi vector và metadata chunk theo lô."""
        if not points:
            return
        try:
            records = []
            for item in points:
                encoded: EncodedText = item["embedding"]
                payload = {key: value for key, value in item.items() if key != "embedding"}
                point_id = item.get("chunk_id") or str(uuid5(NAMESPACE_URL, f"{item['document_id']}:{item['content']}"))
                records.append(
                    models.PointStruct(
                        id=point_id if self._is_uuid(point_id) else str(uuid5(NAMESPACE_URL, point_id)),
                        vector={
                            "dense": encoded.dense,
                            "sparse": models.SparseVector(indices=encoded.sparse_indices, values=encoded.sparse_values),
                        },
                        payload=payload,
                    )
                )
            self.client.upsert(collection_name=self.collection, points=records, wait=True)
        except Exception as exc:
            raise VectorStoreError("Không thể lưu vector vào Qdrant.", detail={"reason": type(exc).__name__}) from exc

    def search(
        self, query: EncodedText, limit: int, active_only: bool = True,
        allowed_document_ids: set[str] | None = None,
    ) -> list[RetrievedChunk]:
        """Hợp nhất dense và sparse bằng RRF, giữ dense score làm ngưỡng liên quan."""
        try:
            must = []
            if active_only:
                must.append(models.FieldCondition(key="is_active", match=models.MatchValue(value=True)))
            if allowed_document_ids is not None:
                if not allowed_document_ids:
                    return []
                must.append(models.FieldCondition(key="document_id", match=models.MatchAny(any=list(allowed_document_ids))))
            query_filter = models.Filter(must=must) if must else None
            dense = models.Prefetch(query=query.dense, using="dense", limit=limit, filter=query_filter)
            sparse = models.Prefetch(
                query=models.SparseVector(indices=query.sparse_indices, values=query.sparse_values),
                using="sparse", limit=limit, filter=query_filter,
            )
            fused = self.client.query_points(
                collection_name=self.collection,
                prefetch=[dense, sparse],
                query=models.FusionQuery(fusion=models.Fusion.RRF),
                query_filter=query_filter,
                limit=limit,
                with_payload=True,
            ).points
            dense_hits = self.client.query_points(
                collection_name=self.collection, query=query.dense, using="dense", query_filter=query_filter,
                limit=limit, with_payload=False,
            ).points
            dense_scores = {str(hit.id): float(hit.score) for hit in dense_hits}
            results: list[RetrievedChunk] = []
            for hit in fused:
                payload = hit.payload or {}
                dense_score = dense_scores.get(str(hit.id), 0.0)
                results.append(
                    RetrievedChunk(
                        chunk_id=str(hit.id), document_id=str(payload.get("document_id", "")),
                        content=str(payload.get("content", "")), score=dense_score,
                        page_number=payload.get("page_number"), section=payload.get("section"),
                        clause=payload.get("clause"), source_title=payload.get("source_title"),
                        metadata={"rrf_score": float(hit.score), **payload},
                    )
                )
            return results
        except Exception as exc:
            raise VectorStoreError("Không thể tìm kiếm Qdrant.", detail={"reason": type(exc).__name__}) from exc

    def set_document_active(self, document_id: str, is_active: bool) -> None:
        """Đổi cờ is_active trên các vector của tài liệu."""
        try:
            self.client.set_payload(
                collection_name=self.collection,
                payload={"is_active": is_active},
                points=models.Filter(must=[models.FieldCondition(key="document_id", match=models.MatchValue(value=document_id))]),
                wait=True,
            )
        except Exception as exc:
            raise VectorStoreError("Không thể cập nhật trạng thái vector.", detail={"reason": type(exc).__name__}) from exc

    def set_document_payload(self, document_id: str, payload: dict[str, Any]) -> None:
        """Cập nhật các trường payload trên toàn bộ vector tài liệu."""
        try:
            self.client.set_payload(
                collection_name=self.collection,
                payload=payload,
                points=models.Filter(must=[models.FieldCondition(key="document_id", match=models.MatchValue(value=document_id))]),
                wait=True,
            )
        except Exception as exc:
            raise VectorStoreError("Không thể cập nhật metadata vector.", detail={"reason": type(exc).__name__}) from exc

    def delete_document(self, document_id: str) -> None:
        """Xóa tất cả vector có document_id tương ứng."""
        try:
            self.client.delete(
                collection_name=self.collection,
                points_selector=models.FilterSelector(
                    filter=models.Filter(must=[models.FieldCondition(key="document_id", match=models.MatchValue(value=document_id))])
                ),
                wait=True,
            )
        except Exception as exc:
            raise VectorStoreError("Không thể xóa vector tài liệu.", detail={"reason": type(exc).__name__}) from exc

    @staticmethod
    def _is_uuid(value: str) -> bool:
        """Kiểm tra point id đã là UUID hợp lệ chưa."""
        try:
            UUID(value)
            return True
        except ValueError:
            return False
