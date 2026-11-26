"""Singleton điều phối upload và ingestion nền."""
from functools import lru_cache

from app.services.document_service import DocumentService


@lru_cache(maxsize=1)
def get_document_service() -> DocumentService:
    """Trả cùng một document service trong tiến trình."""
    return DocumentService()
