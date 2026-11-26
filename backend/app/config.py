"""
config.py — Cấu hình ứng dụng toàn cục.

Dùng pydantic-settings để nạp từ biến môi trường hoặc file .env.
Mọi tham số có thể thay đổi mà không cần sửa logic nghiệp vụ.
"""
from __future__ import annotations

from functools import lru_cache
from pathlib import Path
from typing import Literal
from urllib.parse import quote

from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

PROJECT_ENV_FILE = Path(__file__).resolve().parents[2] / ".env"


class Settings(BaseSettings):
    """Toàn bộ cấu hình nạp từ biến môi trường / file .env."""

    model_config = SettingsConfigDict(
        env_file=PROJECT_ENV_FILE,
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # ------------------------------------------------------------------
    # Chung
    # ------------------------------------------------------------------
    app_env: Literal["development", "production"] = "development"
    app_debug: bool = False
    app_secret_key: str = Field(..., min_length=32)

    # ------------------------------------------------------------------
    # MySQL
    # ------------------------------------------------------------------
    mysql_host: str = "localhost"
    mysql_port: int = 3306
    mysql_database: str = "student_rag_db"
    mysql_user: str = "rag_user"
    mysql_password: str = Field(..., min_length=1)
    mysql_root_password: str = Field(..., min_length=1)
    # URL đầy đủ — được tổng hợp tự động trong validator
    database_url: str = ""

    @model_validator(mode="after")
    def _build_database_url(self) -> "Settings":
        """Tổng hợp DATABASE_URL nếu chưa được đặt tường minh."""
        if self.llm_provider == "gemini" and (not self.gemini_api_key or not self.gemini_model_name):
            raise ValueError("Cần GEMINI_API_KEY và GEMINI_MODEL_NAME khi LLM_PROVIDER=gemini")
        if not self.database_url:
            self.database_url = (
                f"mysql+aiomysql://{quote(self.mysql_user, safe='')}:{quote(self.mysql_password, safe='')}"
                f"@{self.mysql_host}:{self.mysql_port}/{quote(self.mysql_database, safe='')}"
                "?charset=utf8mb4"
            )
        return self

    # URL đồng bộ dùng cho Alembic
    @property
    def sync_database_url(self) -> str:
        """URL đồng bộ dành cho Alembic (dùng pymysql)."""
        if self.database_url.startswith("mysql+aiomysql://"):
            return self.database_url.replace("mysql+aiomysql://", "mysql+pymysql://", 1)
        return (
            f"mysql+pymysql://{quote(self.mysql_user, safe='')}:{quote(self.mysql_password, safe='')}"
            f"@{self.mysql_host}:{self.mysql_port}/{quote(self.mysql_database, safe='')}"
            "?charset=utf8mb4"
        )

    # ------------------------------------------------------------------
    # Qdrant
    # ------------------------------------------------------------------
    qdrant_host: str = "localhost"
    qdrant_port: int = 6333
    qdrant_collection_name: str = "student_regulations"
    qdrant_api_key: str | None = None  # Chỉ dùng với Qdrant Cloud

    # ------------------------------------------------------------------
    # Embedding (BGE-M3)
    # ------------------------------------------------------------------
    embedding_model_name: str = "BAAI/bge-m3"
    embedding_device: Literal["cuda", "cpu"] = "cuda"
    embedding_fp16: bool = True
    embedding_batch_size: int = 8  # Giảm khi VRAM ít (RTX 3050 4 GB)
    embedding_cpu_threads: int = Field(default=2, ge=1, le=16)
    hf_cache_dir: str = "data/model-cache"
    hf_hub_offline: bool = False

    # ------------------------------------------------------------------
    # Reranker (BGE-Reranker-v2-M3)
    # ------------------------------------------------------------------
    reranker_enabled: bool = True
    reranker_model_name: str = "BAAI/bge-reranker-v2-m3"
    reranker_device: Literal["cuda", "cpu"] = "cuda"
    reranker_fp16: bool = True

    # ------------------------------------------------------------------
    # Gemini LLM — tên model đọc từ biến môi trường, không viết cứng
    # ------------------------------------------------------------------
    llm_provider: Literal["gemini", "ollama"] = "ollama"
    ollama_base_url: str = "http://localhost:11434"
    ollama_model_name: str = "qwen3:4b-instruct"
    ollama_timeout_seconds: int = 120
    ollama_num_ctx: int = 4096
    gemini_api_key: str | None = Field(default=None, min_length=1)
    gemini_model_name: str = ""
    gemini_timeout_seconds: int = 15
    gemini_max_retries: int = 2

    # ------------------------------------------------------------------
    # RAG
    # ------------------------------------------------------------------
    retrieval_top_k: int = 20
    retrieval_relevance_threshold: float = 0.35
    llm_max_context_chunks: int = 5
    chunk_target_tokens: int = 512
    chunk_overlap_tokens: int = 80

    # ------------------------------------------------------------------
    # Xác thực & JWT
    # ------------------------------------------------------------------
    jwt_secret_key: str = Field(..., min_length=32)
    jwt_algorithm: str = "HS256"
    jwt_access_token_expire_minutes: int = 30
    auth_max_failed_attempts: int = 5
    auth_lockout_minutes: int = 15

    # ------------------------------------------------------------------
    # Tài khoản quản trị khởi tạo
    # ------------------------------------------------------------------
    admin_username: str = "admin"
    admin_password: str = Field(..., min_length=8)

    # ------------------------------------------------------------------
    # Upload
    # ------------------------------------------------------------------
    max_upload_size_mb: int = 20
    student_upload_max_pages: int = Field(default=150, ge=1, le=500)
    ocr_languages: str = "vie+eng"
    tesseract_cmd: str = "tesseract"
    tessdata_dir: str | None = None

    @property
    def max_upload_size_bytes(self) -> int:
        """Giới hạn kích thước file upload tính bằng byte."""
        return self.max_upload_size_mb * 1024 * 1024

    # ------------------------------------------------------------------
    # Rate limiting
    # ------------------------------------------------------------------
    rate_limit_requests_per_minute: int = 10

    # ------------------------------------------------------------------
    # Lịch sử hỏi đáp
    # ------------------------------------------------------------------
    history_enabled: bool = True
    history_retention_days: int = 90

    # ------------------------------------------------------------------
    # Log
    # ------------------------------------------------------------------
    log_level: str = "INFO"
    log_file: str = "logs/app.log"

    # ------------------------------------------------------------------
    # Đường dẫn lưu file
    # ------------------------------------------------------------------
    upload_dir: str = "data/uploads"
    processed_dir: str = "data/processed"


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """
    Trả về instance Settings được cache (singleton).

    Dùng lru_cache để tránh đọc lại file .env nhiều lần.
    Trong test, dùng get_settings.cache_clear() để reset.
    """
    return Settings()  # type: ignore[call-arg]

