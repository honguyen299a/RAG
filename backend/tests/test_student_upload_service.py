"""Kiểm thử luồng hỏi đáp tạm thời từ file sinh viên."""
from __future__ import annotations

from pathlib import Path
from io import BytesIO
import zipfile
from typing import Any

import pytest

from app.config import Settings
from app.core.exceptions import LLMServiceError, OCRServiceError, UnsupportedFileTypeError
from app.ingestion.extractor import ExtractedBlock
from app.schemas.chat import ChatResponse
from app.services.contracts import EncodedText
from app.services.llm_service import LLMAnswer
from app.services.student_upload_service import StudentUploadQAService


def test_reads_real_docx_text_and_tables_and_cleans_temporary_file() -> None:
    """Đọc Word thật qua parser hiện tại; không cần OCR và không giữ file gốc."""
    from docx import Document
    from app.ingestion.extractor import DocumentParser

    document = Document()
    document.add_heading("Quy định học phí", level=1)
    document.add_paragraph("Học phí áp dụng theo số tín chỉ đăng ký.")
    document.add_table(rows=1, cols=1).cell(0, 0).text = "Học phí theo tín chỉ"
    buffer = BytesIO()
    document.save(buffer)

    class TrackingParser(DocumentParser):
        path: Path | None = None

        def parse(self, file_path, **kwargs):
            self.path = Path(file_path)
            blocks = super().parse(file_path, **kwargs)
            assert any("Học phí áp dụng" in block.content for block in blocks)
            assert any(block.block_type == "table" for block in blocks)
            return blocks

    parser = TrackingParser()
    result = StudentUploadQAService(_settings(), parser, FakeEmbedder(), FakeLLM()).answer(
        "Học phí tính như thế nào?", "quy-che.DOCX", buffer.getvalue(),
    )
    assert result.found is True
    assert result.citations[0].document_name == "quy-che.DOCX"
    assert result.citations[0].page_number is None  # DOCX không có số trang cố định.
    assert parser.path is not None and not parser.path.exists()


def test_rejects_zip_renamed_to_docx_and_legacy_doc() -> None:
    """ZIP bất kỳ không được chấp nhận như Word; .doc có hướng dẫn chuyển đổi."""
    service = StudentUploadQAService(_settings(), FakeParser(), FakeEmbedder(), FakeLLM())
    buffer = BytesIO()
    with zipfile.ZipFile(buffer, "w") as archive:
        archive.writestr("readme.txt", "not a Word document")
    for content in (b"not a zip", b"%PDF-test", buffer.getvalue()):
        with pytest.raises(UnsupportedFileTypeError):
            service.answer("Câu hỏi hợp lệ", "file.docx", content)
    with pytest.raises(UnsupportedFileTypeError, match=r"\.docx"):
        service.answer("Câu hỏi hợp lệ", "file.doc", b"legacy Word")


def _settings(**overrides: Any) -> Settings:
    """Tạo cấu hình dùng riêng cho test, không đọc file môi trường."""
    values: dict[str, Any] = {
        "_env_file": None,
        "app_secret_key": "s" * 32,
        "mysql_password": "mysql-test",
        "mysql_root_password": "root-test",
        "jwt_secret_key": "j" * 32,
        "admin_password": "admin-test-password",
        "llm_provider": "ollama",
        "embedding_device": "cpu",
        "retrieval_relevance_threshold": 0.35,
    }
    values.update(overrides)
    return Settings(**values)


class FakeParser:
    """Parser giả trả một đoạn trích ở trang đã biết."""

    def __init__(self, fail: bool = False) -> None:
        """Cho phép mô phỏng lỗi OCR."""
        self.fail = fail
        self.arguments: dict[str, Any] = {}

    def parse(self, file_path: Path, **kwargs: Any) -> list[ExtractedBlock]:
        """Ghi nhận cấu hình và trả đoạn thử."""
        self.arguments = kwargs
        if self.fail:
            raise RuntimeError("Không tìm thấy Tesseract OCR")
        return [ExtractedBlock("Quy định học phí áp dụng theo số tín chỉ.", page_number=3)]


class FakeEmbedder:
    """Embedder giả cho phép điều khiển độ liên quan dense."""

    def __init__(self, query_vector: list[float] | None = None) -> None:
        """Nhận vector câu hỏi giả."""
        self.query_vector = query_vector or [1.0, 0.0]

    def encode(self, texts: list[str]) -> list[EncodedText]:
        """Trả vector chunk và query theo đúng số lượng."""
        return [
            EncodedText(dense=([1.0, 0.0] if index == 0 else self.query_vector), sparse_indices=[1], sparse_values=[1.0])
            for index, _ in enumerate(texts)
        ]


class FakeLLM:
    """LLM giả trả lời có nguồn thứ nhất."""

    def __init__(self, found: bool = True) -> None:
        """Lưu trạng thái có căn cứ giả."""
        self.found = found
        self.calls = 0

    def generate(self, question: str, contexts: list[str]) -> LLMAnswer:
        """Đếm lần gọi và trả câu trả lời cấu trúc."""
        del question
        self.calls += 1
        assert contexts
        return LLMAnswer(found=self.found, answer="Theo file tải lên.", used_sources=[1])


def test_answers_from_upload_with_filename_and_page_citation() -> None:
    """Nguồn trích dẫn phải là file tải lên và số trang parser cung cấp."""
    parser = FakeParser()
    service = StudentUploadQAService(_settings(), parser, FakeEmbedder(), FakeLLM())

    result = service.answer("Học phí tính thế nào?", "quy-che.pdf", b"%PDF-test")

    assert result.found is True
    assert result.citations[0].document_name == "quy-che.pdf"
    assert result.citations[0].page_number == 3
    assert parser.arguments["ocr_enabled"] is True
    assert result.citations[0].document_id == "student-upload"


def test_rejects_mismatched_extension_and_file_signature() -> None:
    """Không tin phần mở rộng khi chữ ký nội dung không tương ứng."""
    service = StudentUploadQAService(_settings(), FakeParser(), FakeEmbedder(), FakeLLM())

    with pytest.raises(UnsupportedFileTypeError):
        service.answer("Câu hỏi hợp lệ", "image.png", b"%PDF-test")


def test_requires_local_llm_for_student_files() -> None:
    """Tệp riêng tư không được gửi đến provider bên ngoài."""
    service = StudentUploadQAService(
        _settings(llm_provider="gemini"), FakeParser(), FakeEmbedder(), FakeLLM()
    )

    with pytest.raises(LLMServiceError):
        service.answer("Câu hỏi hợp lệ", "file.pdf", b"%PDF-test")


def test_reports_missing_ocr_as_service_error() -> None:
    """Lỗi thiếu Tesseract được trả thành lỗi OCR có hướng xử lý."""
    service = StudentUploadQAService(_settings(), FakeParser(fail=True), FakeEmbedder(), FakeLLM())

    with pytest.raises(OCRServiceError, match="Tesseract"):
        service.answer("Câu hỏi hợp lệ", "scan.pdf", b"%PDF-test")


def test_rejects_unrelated_file_without_calling_llm() -> None:
    """Không gọi LLM khi điểm liên quan thấp hơn ngưỡng."""
    llm = FakeLLM()
    service = StudentUploadQAService(
        _settings(), FakeParser(), FakeEmbedder([0.0, 1.0]), llm
    )

    result: ChatResponse = service.answer("Câu hỏi khác nội dung", "file.pdf", b"%PDF-test")

    assert result.found is False
    assert result.citations == []
    assert llm.calls == 0
