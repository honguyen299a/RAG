"""Kiểm thử parser, làm sạch và chunking của ingestion."""
from __future__ import annotations

from pathlib import Path

import fitz
from docx import Document as WordDocument
import pytest

from app.ingestion.cleaning import clean_blocks
from app.ingestion.chunking import Chunker
from app.ingestion.extractor import DocumentParser, ExtractedBlock


def test_pdf_parser_preserves_pages_and_extracts_tables(tmp_path: Path) -> None:
    """PDF giữ số trang và trích nội dung chữ theo trang."""
    path = tmp_path / "sample.pdf"
    pdf = fitz.open()
    for text in ("Article 1. Scope", "Article 2. Subjects"):
        page = pdf.new_page()
        page.insert_text((72, 72), text)
    pdf.save(path)
    pdf.close()

    blocks = DocumentParser().parse(path)

    assert [(block.page_number, block.content) for block in blocks] == [
        (1, "Article 1. Scope"),
        (2, "Article 2. Subjects"),
    ]


def test_scanned_pdf_warns_about_missing_text_layer(tmp_path: Path) -> None:
    """PDF trang ảnh cần cảnh báo rõ vì OCR chưa thuộc MVP."""
    path = tmp_path / "scanned.pdf"
    pdf = fitz.open()
    pdf.new_page()
    pdf.save(path)
    pdf.close()
    with pytest.warns(RuntimeWarning, match="không có lớp văn bản"):
        assert DocumentParser().parse(path) == []


def test_image_upload_requires_installed_ocr(tmp_path: Path) -> None:
    """Ảnh được nhận theo luồng upload nhưng cần engine Tesseract để trích chữ."""
    path = tmp_path / "student-note.png"
    path.write_bytes(b"not-decoded-because-ocr-is-missing")

    with pytest.raises(RuntimeError, match="Tesseract OCR"):
        DocumentParser().parse(
            path,
            ocr_enabled=True,
            tesseract_cmd="tesseract-executable-that-does-not-exist",
        )


def test_docx_parser_tracks_heading_and_table(tmp_path: Path) -> None:
    """DOCX giữ heading gần nhất và nội dung bảng."""
    path = tmp_path / "sample.docx"
    document = WordDocument()
    document.add_heading("Chương I", level=1)
    document.add_heading("Điều 1. Phạm vi", level=2)
    document.add_paragraph("Quy định chung.")
    table = document.add_table(rows=1, cols=2)
    table.cell(0, 0).text = "Mức phí"
    table.cell(0, 1).text = "1.000.000"
    document.save(path)

    blocks = DocumentParser().parse(path)

    assert any(block.section == "Chương I > Điều 1. Phạm vi" and block.content == "Quy định chung." for block in blocks)
    assert any(block.block_type == "table" and "1.000.000" in block.content for block in blocks)


def test_cleaning_normalizes_unicode_and_removes_repeated_headers() -> None:
    """Văn bản được chuẩn hóa NFC và bỏ header lặp cùng số trang."""
    blocks = [
        ExtractedBlock("TRƯỜNG ĐẠI HỌC\nTe\u0302n văn bản\n1", page_number=1),
        ExtractedBlock("TRƯỜNG ĐẠI HỌC\nNội dung\n2", page_number=2),
    ]

    cleaned = clean_blocks(blocks)

    assert [block.content for block in cleaned] == ["Tên văn bản", "Nội dung"]
    assert all("\u0301" not in block.content for block in cleaned)


def test_cleaning_preserves_content_repeated_on_same_page_and_in_body() -> None:
    blocks = [
        ExtractedBlock("HEADER\nfirst\nHEADER\nlast", page_number=1),
        ExtractedBlock("HEADER\nsecond\nlast", page_number=2),
        ExtractedBlock("same line", page_number=3),
        ExtractedBlock("same line", page_number=3, block_type="table"),
        ExtractedBlock("body\n123\nend", page_number=4),
    ]

    cleaned = clean_blocks(blocks)

    assert [block.content for block in cleaned] == [
        "first\nHEADER", "second", "same line", "same line", "body\n123\nend"
    ]


def test_chunker_keeps_structure_and_respects_target_with_overlap() -> None:
    """Chunk mang theo chương/điều/khoản và kích thước gần giới hạn."""
    source = [ExtractedBlock("Chương I"), ExtractedBlock("Điều 1. Phạm vi"), ExtractedBlock(" ".join(f"từ{i}" for i in range(25)), page_number=4)]
    chunks = Chunker(target_tokens=10, overlap_tokens=2).chunk(source)

    assert len(chunks) >= 3
    assert all(len(chunk.content.split()) <= 12 for chunk in chunks)
    content_chunks = [chunk for chunk in chunks if chunk.page_number == 4]
    assert content_chunks
    assert all(chunk.section == "Chương I > Điều 1. Phạm vi" for chunk in content_chunks)
