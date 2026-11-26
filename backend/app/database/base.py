"""Metadata SQLAlchemy dùng chung cho các model."""
from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """Lớp cơ sở khai báo model theo SQLAlchemy 2."""

