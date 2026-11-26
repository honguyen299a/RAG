"""
run.py — Script khởi động backend (thay thế uvicorn từ command line).

Dùng: python run.py
Hỗ trợ hot-reload trong môi trường development.
"""
from __future__ import annotations

import sys

import uvicorn


def main() -> None:
    """Khởi động uvicorn với cấu hình phù hợp môi trường."""
    # Nạp settings để lấy log_level và app_debug
    # Import ở đây để tránh import circular
    try:
        from app.config import get_settings

        settings = get_settings()
        reload = settings.app_debug
        log_level = settings.log_level.lower()
    except Exception as exc:
        print(f"[FATAL] Không thể nạp cấu hình: {exc}", file=sys.stderr)
        print("Hãy chắc chắn file .env tồn tại và đầy đủ biến.", file=sys.stderr)
        sys.exit(1)

    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=reload,
        log_level=log_level,
        # Dùng workers=1 để tránh nhiều process tải model vào GPU
        workers=1,
    )


if __name__ == "__main__":
    main()

