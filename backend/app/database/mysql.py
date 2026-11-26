"""Engine và session MySQL đồng bộ cho API và Alembic."""
from __future__ import annotations

from collections.abc import Generator
from functools import lru_cache

from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.config import get_settings

@lru_cache(maxsize=1)
def get_engine():
    """Tạo engine lười để module có thể được import trước khi nạp cấu hình test."""
    return create_engine(get_settings().sync_database_url, pool_pre_ping=True, pool_recycle=1800)


@lru_cache(maxsize=1)
def _get_session_factory() -> sessionmaker[Session]:
    """Cache session factory theo engine duy nhất của tiến trình."""
    return sessionmaker(bind=get_engine(), autoflush=False, expire_on_commit=False)


def SessionLocal() -> Session:
    """Tạo session mới; tương thích cách gọi SessionLocal() của repository."""
    return _get_session_factory()()


def get_db() -> Generator[Session, None, None]:
    """Cấp session và luôn đóng sau request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
