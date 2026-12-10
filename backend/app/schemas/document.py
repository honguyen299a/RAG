"""Schema quản lý tài liệu và metadata hiệu lực."""
from __future__ import annotations

from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, Field, model_validator


class DocumentMetadata(BaseModel):
    """Metadata văn bản có thể nhập khi tải lên hoặc cập nhật."""

    title: str = Field(min_length=1, max_length=500)
    version: str | None = Field(default=None, max_length=100)
    issue_date: date | None = None
    effective_from: date | None = None
    effective_to: date | None = None
    replaces_document_id: str | None = None
    issuing_authority: str | None = Field(default=None, max_length=255)

    @model_validator(mode="after")
    def validate_effective_range(self) -> "DocumentMetadata":
        """Không cho phép ngày hết hiệu lực đứng trước ngày bắt đầu."""
        if self.effective_from and self.effective_to and self.effective_to < self.effective_from:
            raise ValueError("Ngày hết hiệu lực phải sau hoặc bằng ngày hiệu lực")
        return self


class DocumentPatch(BaseModel):
    """Các metadata được phép thay đổi từng phần."""

    title: str | None = Field(default=None, min_length=1, max_length=500)
    effective_status: Literal["ACTIVE", "EXPIRED"] | None = None
    version: str | None = Field(default=None, max_length=100)
    issue_date: date | None = None
    effective_from: date | None = None
    effective_to: date | None = None
    replaces_document_id: str | None = None
    issuing_authority: str | None = Field(default=None, max_length=255)

    @model_validator(mode="after")
    def validate_effective_range(self) -> "DocumentPatch":
        """Kiểm tra ngày khi cả hai đầu của khoảng cùng được gửi."""
        if self.effective_from and self.effective_to and self.effective_to < self.effective_from:
            raise ValueError("Ngày hết hiệu lực phải sau hoặc bằng ngày hiệu lực")
        return self


class DocumentResponse(BaseModel):
    """Metadata tài liệu cho giao diện quản trị."""

    document_id: str
    title: str
    type: str
    version: str | None
    issue_date: date | None
    effective_from: date | None
    effective_to: date | None
    effective_status: str
    processing_status: str
    replaces_document_id: str | None
    issuing_authority: str | None
    created_at: datetime | None
    uploaded_by: str | None = None

    model_config = {"from_attributes": True}
