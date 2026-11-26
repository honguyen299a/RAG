"""
test_config.py — Test cấu hình và validation Settings.
"""
from __future__ import annotations

import os
from unittest.mock import patch

import pytest


class TestSettings:
    """Kiểm tra logic nạp và validation cấu hình."""

    def test_settings_loaded_successfully(self) -> None:
        """Settings phải nạp thành công với biến môi trường test."""
        from app.config import get_settings

        settings = get_settings()
        assert settings is not None
        assert settings.app_env == "development"

    def test_database_url_auto_generated(self) -> None:
        """DATABASE_URL phải được tổng hợp tự động từ các biến thành phần."""
        from app.config import get_settings

        settings = get_settings()
        assert "mysql+aiomysql" in settings.database_url
        assert settings.mysql_database in settings.database_url

    def test_sync_database_url_uses_pymysql(self) -> None:
        """sync_database_url phải dùng pymysql (cho Alembic)."""
        from app.config import get_settings

        settings = get_settings()
        assert "mysql+pymysql" in settings.sync_database_url

    def test_max_upload_size_bytes(self) -> None:
        """max_upload_size_bytes phải bằng max_upload_size_mb * 1024^2."""
        from app.config import get_settings

        settings = get_settings()
        expected = settings.max_upload_size_mb * 1024 * 1024
        assert settings.max_upload_size_bytes == expected

    def test_local_provider_does_not_require_gemini_key(self) -> None:
        """Nhà cung cấp Ollama local không cần thông tin Gemini."""
        from app.config import get_settings

        get_settings.cache_clear()
        with patch.dict(os.environ, {}, clear=True):
            minimal_env = {
                "APP_SECRET_KEY": "a" * 32,
                "MYSQL_PASSWORD": "pw",
                "MYSQL_ROOT_PASSWORD": "rpw",
                "JWT_SECRET_KEY": "j" * 32,
                "ADMIN_PASSWORD": "admin1234",
                "LLM_PROVIDER": "ollama",
            }
            with patch.dict(os.environ, minimal_env, clear=True):
                from app.config import Settings

                settings = Settings(_env_file=None)  # type: ignore[call-arg]
                assert settings.llm_provider == "ollama"
                assert settings.gemini_api_key is None

        with patch.dict(os.environ, {}, clear=True):
            gemini_env = {
                "APP_SECRET_KEY": "a" * 32,
                "MYSQL_PASSWORD": "pw",
                "MYSQL_ROOT_PASSWORD": "rpw",
                "JWT_SECRET_KEY": "j" * 32,
                "ADMIN_PASSWORD": "admin1234",
                "LLM_PROVIDER": "gemini",
            }
            with patch.dict(os.environ, gemini_env, clear=True):
                from pydantic import ValidationError
                from app.config import Settings

                with pytest.raises(ValidationError):
                    Settings(_env_file=None)  # type: ignore[call-arg]

        get_settings.cache_clear()

