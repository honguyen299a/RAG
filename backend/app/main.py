"""
main.py — Điểm khởi động ứng dụng FastAPI.

Khởi tạo theo thứ tự:
1. Logging (trước mọi thứ khác)
2. Settings validation
3. App FastAPI + middleware
4. Exception handlers toàn cục
5. Routers
"""
from __future__ import annotations

import time
import uuid
import asyncio
from contextlib import asynccontextmanager
from typing import Any, AsyncGenerator

import structlog
from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import get_settings
from app.core.exceptions import AppError, RateLimitError
from app.core.logging import setup_logging

# ------------------------------------------------------------------
# Khởi tạo logging ngay khi import (trước mọi thứ)
# ------------------------------------------------------------------
_settings = get_settings()
setup_logging(log_level=_settings.log_level, log_file=_settings.log_file)
logger = structlog.get_logger(__name__)


# ------------------------------------------------------------------
# Lifespan (startup / shutdown)
# ------------------------------------------------------------------
@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Xử lý sự kiện khởi động và tắt ứng dụng."""
    logger.info(
        "Ứng dụng khởi động",
        env=_settings.app_env,
        debug=_settings.app_debug,
        gemini_model=_settings.gemini_model_name,
        embedding_model=_settings.embedding_model_name,
        reranker_enabled=_settings.reranker_enabled,
    )

    # Kiểm tra GPU khi khởi động
    try:
        import torch

        cuda_ok = torch.cuda.is_available()
        if cuda_ok:
            vram = torch.cuda.get_device_properties(0).total_memory // (1024**2)
            logger.info(
                "GPU sẵn sàng",
                device=torch.cuda.get_device_name(0),
                vram_mb=vram,
            )
            if vram < 2000:  # Cảnh báo khi VRAM thấp
                logger.warning(
                    "VRAM thấp — có thể không đủ cho model embedding fp16",
                    vram_mb=vram,
                )
        else:
            logger.warning(
                "CUDA không khả dụng — sẽ dùng CPU (chậm hơn đáng kể)"
            )
    except ImportError:
        logger.warning("PyTorch chưa cài — bỏ qua kiểm tra GPU")

    cleanup_task = asyncio.create_task(_history_retention_loop())
    try:
        yield  # Ứng dụng đang chạy
    finally:
        cleanup_task.cancel()
        try:
            await cleanup_task
        except asyncio.CancelledError:
            pass
        logger.info("Ứng dụng tắt")


async def _history_retention_loop() -> None:
    """Dọn lịch sử quá hạn mỗi ngày mà không chặn event loop."""
    while True:
        if _settings.history_enabled:
            try:
                await asyncio.to_thread(_cleanup_expired_history)
            except Exception as exc:
                logger.warning("Không thể dọn lịch sử quá hạn", error_type=type(exc).__name__)
        await asyncio.sleep(24 * 60 * 60)


def _cleanup_expired_history() -> None:
    """Mở session ngắn để xóa history quá thời hạn cấu hình."""
    from app.database.history_repository import HistoryRepository
    from app.database.mysql import SessionLocal

    with SessionLocal() as db:
        HistoryRepository(db).delete_expired(_settings.history_retention_days)


# ------------------------------------------------------------------
# Tạo app
# ------------------------------------------------------------------
def create_app() -> FastAPI:
    """
    Factory tạo FastAPI app — dễ test và mở rộng.

    Returns:
        Instance FastAPI đã cấu hình đầy đủ.
    """
    app = FastAPI(
        title="Hệ thống hỏi đáp quy chế sinh viên — Trường ĐH Quy Nhơn",
        description=(
            "API RAG hỗ trợ sinh viên tra cứu quy chế đào tạo, học phí, "
            "học bổng và điểm rèn luyện. "
            "**Lưu ý:** Thông tin chỉ mang tính tham khảo; "
            "vui lòng đối chiếu văn bản chính thức hoặc liên hệ đơn vị phụ trách."
        ),
        version="0.1.0",
        docs_url="/docs",
        redoc_url="/redoc",
        openapi_url="/openapi.json",
        lifespan=lifespan,
    )

    # --- CORS ---
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "http://localhost:4200", "http://127.0.0.1:4200",
            "http://localhost:4201", "http://127.0.0.1:4201",
        ],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # --- Middleware gắn request_id và đo thời gian ---
    @app.middleware("http")
    async def request_context_middleware(
        request: Request, call_next: Any
    ) -> Response:
        """Gắn request_id vào mọi log và đo latency."""
        request_id = str(uuid.uuid4())
        start = time.perf_counter()

        structlog.contextvars.clear_contextvars()
        structlog.contextvars.bind_contextvars(
            request_id=request_id,
            method=request.method,
            path=request.url.path,
            client_ip=request.client.host if request.client else "unknown",
        )

        response = await call_next(request)
        elapsed_ms = (time.perf_counter() - start) * 1000

        logger.info(
            "HTTP request",
            status_code=response.status_code,
            elapsed_ms=round(elapsed_ms, 1),
        )

        response.headers["X-Request-ID"] = request_id
        return response

    # --- Exception handlers ---
    @app.exception_handler(AppError)
    async def app_error_handler(request: Request, exc: AppError) -> JSONResponse:
        """Chuyển AppError thành JSON response chuẩn."""
        log_fn = logger.warning if exc.http_status < 500 else logger.error
        log_fn(
            "AppError",
            error_code=exc.error_code,
            message=exc.message,
            http_status=exc.http_status,
        )
        return JSONResponse(
            status_code=exc.http_status,
            content={
                "error_code": exc.error_code,
                "message": exc.message,
                "detail": exc.detail,
            },
            headers=(
                {"Retry-After": str(exc.detail.get("retry_after_seconds", 60))}
                if isinstance(exc, RateLimitError) and isinstance(exc.detail, dict)
                else {}
            ),
        )

    @app.exception_handler(Exception)
    async def generic_error_handler(request: Request, exc: Exception) -> JSONResponse:
        """Bắt mọi exception không mong đợi, không lộ chi tiết ra client."""
        logger.exception("Lỗi không xác định", exc_info=exc)
        return JSONResponse(
            status_code=500,
            content={
                "error_code": "INTERNAL_ERROR",
                "message": "Đã xảy ra lỗi nội bộ. Vui lòng thử lại sau.",
                "detail": None,
            },
        )

    # --- Routers ---
    from app.api.health import router as health_router
    from app.api.chat import router as chat_router
    from app.api.auth import router as auth_router
    from app.api.documents import router as documents_router
    from app.api.history import router as history_router
    from app.api.feedback import router as feedback_router
    from app.api.student_files import router as student_files_router

    app.include_router(health_router)
    app.include_router(chat_router)
    app.include_router(auth_router)
    app.include_router(documents_router)
    app.include_router(history_router)
    app.include_router(feedback_router)
    app.include_router(student_files_router)
    from app.api.reference_documents import router as reference_documents_router
    app.include_router(reference_documents_router)

    # Các router sẽ được thêm ở giai đoạn sau

    return app


app = create_app()

