"""
logging.py — Cấu hình logging toàn ứng dụng.

Dùng structlog cho log có cấu trúc (JSON ở production, văn bản màu ở dev).
KHÔNG ghi API key, mật khẩu, hay dữ liệu cá nhân vào log.
"""
from __future__ import annotations

import logging
import logging.handlers
import sys
from pathlib import Path
from typing import Any

import structlog


# Danh sách trường cần che khi log — bảo mật
_SENSITIVE_KEYS = frozenset(
    {
        "password",
        "password_hash",
        "api_key",
        "gemini_api_key",
        "jwt_secret_key",
        "app_secret_key",
        "mysql_password",
        "mysql_root_password",
        "token",
        "access_token",
        "authorization",
    }
)


def _redact_sensitive(
    logger: Any, method: str, event_dict: dict[str, Any]
) -> dict[str, Any]:
    """
    Processor của structlog: che giấu trường nhạy cảm trước khi ghi log.

    Args:
        logger: Logger instance (không dùng).
        method: Tên phương thức log (không dùng).
        event_dict: Từ điển sự kiện log cần lọc.

    Returns:
        event_dict sau khi che giấu các trường nhạy cảm.
    """
    for key in list(event_dict.keys()):
        if key.lower() in _SENSITIVE_KEYS:
            event_dict[key] = "***REDACTED***"
    return event_dict


def setup_logging(log_level: str = "INFO", log_file: str | None = None) -> None:
    """
    Khởi tạo hệ thống logging cho toàn ứng dụng.

    Args:
        log_level: Mức độ log (DEBUG/INFO/WARNING/ERROR).
        log_file: Đường dẫn file log; None thì chỉ ghi ra stdout.
    """
    level = getattr(logging, log_level.upper(), logging.INFO)

    # --- Handler stdout ---
    handlers: list[logging.Handler] = [logging.StreamHandler(sys.stdout)]

    # --- Handler file (xoay vòng hằng ngày) ---
    if log_file:
        log_path = Path(log_file)
        log_path.parent.mkdir(parents=True, exist_ok=True)
        file_handler = logging.handlers.TimedRotatingFileHandler(
            filename=log_file,
            when="midnight",
            backupCount=30,
            encoding="utf-8",
        )
        handlers.append(file_handler)

    logging.basicConfig(
        format="%(message)s",
        level=level,
        handlers=handlers,
        force=True,
    )

    # Giảm bớt log thư viện bên thứ ba
    for noisy_logger in ("uvicorn.access", "sqlalchemy.engine", "httpx"):
        logging.getLogger(noisy_logger).setLevel(logging.WARNING)

    # --- Cấu hình structlog ---
    structlog.configure(
        processors=[
            structlog.contextvars.merge_contextvars,
            structlog.stdlib.add_log_level,
            structlog.stdlib.add_logger_name,
            structlog.processors.TimeStamper(fmt="iso"),
            _redact_sensitive,
            structlog.processors.StackInfoRenderer(),
            structlog.processors.format_exc_info,
            structlog.processors.UnicodeDecoder(),
            structlog.dev.ConsoleRenderer()
            if log_level.upper() == "DEBUG"
            else structlog.processors.JSONRenderer(),
        ],
        wrapper_class=structlog.make_filtering_bound_logger(level),
        context_class=dict,
        logger_factory=structlog.stdlib.LoggerFactory(),
        cache_logger_on_first_use=True,
    )


def get_logger(name: str = __name__) -> structlog.BoundLogger:
    """
    Lấy logger đã cấu hình.

    Args:
        name: Tên module/logger.

    Returns:
        BoundLogger của structlog.
    """
    return structlog.get_logger(name)

