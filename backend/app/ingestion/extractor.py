"""Trích xuất nội dung PDF và DOCX, giữ lại vị trí nguồn."""
from __future__ import annotations

import re
import os
import shutil
import warnings
from dataclasses import dataclass
from pathlib import Path

import fitz
import pdfplumber
from docx import Document as WordDocument
from docx.table import Table
from docx.text.paragraph import Paragraph


@dataclass(frozen=True)
class ExtractedBlock:
    """Một đoạn trích xuất cùng thông tin trang và cấu trúc nguồn."""

    content: str
    page_number: int | None = None
    section: str | None = None
    clause: str | None = None
    block_type: str = "text"


class DocumentParser:
    """Giao diện parser tài liệu; có thể thay thế hoặc mock khi kiểm thử."""

    def parse(
        self,
        file_path: str | Path,
        *,
        ocr_enabled: bool = False,
        ocr_languages: str = "vie+eng",
        tesseract_cmd: str = "tesseract",
        tessdata_dir: str | None = None,
        max_pages: int | None = None,
    ) -> list[ExtractedBlock]:
        """Đọc PDF hoặc DOCX và trả về các khối theo thứ tự tài liệu."""
        path = Path(file_path)
        suffix = path.suffix.lower()
        if suffix == ".pdf":
            return self._parse_pdf(
                path, ocr_enabled, ocr_languages, tesseract_cmd, tessdata_dir, max_pages
            )
        if suffix in {".png", ".jpg", ".jpeg", ".tif", ".tiff", ".bmp"}:
            return self._parse_image(
                path, ocr_enabled, ocr_languages, tesseract_cmd, tessdata_dir
            )
        if suffix == ".docx":
            return self._parse_docx(path)
        raise ValueError("Chỉ hỗ trợ tệp PDF, DOCX và ảnh raster được hỗ trợ")

    def _parse_pdf(
        self,
        path: Path,
        ocr_enabled: bool = False,
        ocr_languages: str = "vie+eng",
        tesseract_cmd: str = "tesseract",
        tessdata_dir: str | None = None,
        max_pages: int | None = None,
    ) -> list[ExtractedBlock]:
        """Trích văn bản theo trang và bảng PDF cơ bản."""
        blocks: list[ExtractedBlock] = []
        with fitz.open(path) as pdf:
            page_count = len(pdf)
            if max_pages is not None and page_count > max_pages:
                raise ValueError(f"Tệp PDF vượt quá giới hạn {max_pages} trang")
            for page_index, page in enumerate(pdf):
                page_number = page_index + 1
                text = page.get_text("text").strip()
                if not text and ocr_enabled:
                    self._configure_tesseract(tesseract_cmd)
                    text_page = self._ocr_page(page, ocr_languages, tessdata_dir)
                    text = page.get_text("text", textpage=text_page).strip()
                if text:
                    blocks.append(ExtractedBlock(text, page_number))
                if not text and page_count:
                    # Báo trang vẫn trống sau khi đã thử OCR hoặc OCR không được bật.
                    warnings.warn(
                        f"Trang {page_number} trong {path.name} không có lớp văn bản hoặc không trích xuất được văn bản",
                        RuntimeWarning,
                        stacklevel=2,
                    )
                    continue

        with pdfplumber.open(path) as pdf:
            for page_index, page in enumerate(pdf.pages):
                for table in page.extract_tables() or []:
                    rows = [[cell.strip() if cell else "" for cell in row] for row in table]
                    rows = [row for row in rows if any(row)]
                    if rows:
                        table_text = "\n".join(" | ".join(row) for row in rows)
                        blocks.append(ExtractedBlock(table_text, page_index + 1, block_type="table"))
        # Giữ thứ tự trang và đặt phần văn bản trước bảng cùng trang.
        return sorted(blocks, key=lambda block: (block.page_number or 0, block.block_type == "table"))

    def _parse_image(
        self,
        path: Path,
        ocr_enabled: bool,
        ocr_languages: str,
        tesseract_cmd: str,
        tessdata_dir: str | None,
    ) -> list[ExtractedBlock]:
        """Nhận dạng nội dung ảnh và gán ảnh thành trang 1 để dẫn nguồn."""
        if not ocr_enabled:
            raise ValueError("Ảnh cần OCR; hãy bật OCR cho luồng upload sinh viên")
        self._configure_tesseract(tesseract_cmd)
        try:
            with fitz.open(path) as document:
                if len(document) != 1:
                    raise ValueError("Tệp ảnh không hợp lệ")
                page = document[0]
                text_page = self._ocr_page(page, ocr_languages, tessdata_dir)
                text = page.get_text("text", textpage=text_page).strip()
        except Exception as exc:
            if isinstance(exc, ValueError):
                raise
            raise RuntimeError("Không thể mở hoặc OCR ảnh đã tải lên") from exc
        return [ExtractedBlock(text, page_number=1)] if text else []

    @staticmethod
    def _configure_tesseract(tesseract_cmd: str) -> None:
        """Đảm bảo tiến trình Tesseract có thể được tìm thấy qua PATH."""
        executable = Path(tesseract_cmd)
        if not executable.is_absolute():
            project_root = Path(__file__).resolve().parents[3]
            project_executable = project_root / executable
            if project_executable.is_file():
                executable = project_executable
        if executable.is_file():
            parent = str(executable.parent.resolve())
            current = os.environ.get("PATH", "")
            if parent.casefold() not in {entry.casefold() for entry in current.split(os.pathsep)}:
                os.environ["PATH"] = parent + os.pathsep + current
            return
        if shutil.which(tesseract_cmd) is None:
            raise RuntimeError("Không tìm thấy Tesseract OCR. Cài Tesseract và dữ liệu ngôn ngữ vie.")

    @staticmethod
    def _ocr_page(page: fitz.Page, languages: str, tessdata_dir: str | None) -> fitz.TextPage:
        """Dùng Tesseract qua PyMuPDF để OCR một trang tại một thời điểm."""
        if tessdata_dir and not Path(tessdata_dir).is_absolute():
            tessdata_dir = str(Path(__file__).resolve().parents[3] / tessdata_dir)
        try:
            return page.get_textpage_ocr(
                language=languages,
                dpi=200,
                full=True,
                tessdata=tessdata_dir or None,
            )
        except Exception as exc:
            raise RuntimeError(
                "OCR thất bại; kiểm tra Tesseract và các gói ngôn ngữ đã cấu hình"
            ) from exc

    def _parse_docx(self, path: Path) -> list[ExtractedBlock]:
        """Trích đoạn DOCX và duy trì heading gần nhất làm ngữ cảnh."""
        document = WordDocument(path)
        blocks: list[ExtractedBlock] = []
        headings: list[str] = []
        for item in document.iter_inner_content():
            if isinstance(item, Paragraph):
                text = item.text.strip()
                if not text:
                    continue
                style = item.style.name if item.style else ""
                match = re.match(r"Heading\s+(\d+)", style, re.IGNORECASE)
                if match:
                    level = max(1, int(match.group(1)))
                    headings = headings[: level - 1] + [text]
                    blocks.append(ExtractedBlock(text, section=" > ".join(headings), block_type="heading"))
                else:
                    blocks.append(ExtractedBlock(text, section=" > ".join(headings) or None))
            elif isinstance(item, Table):
                rows = [" | ".join(cell.text.strip() for cell in row.cells) for row in item.rows]
                if rows:
                    blocks.append(ExtractedBlock("\n".join(rows), section=" > ".join(headings) or None, block_type="table"))
        return blocks
