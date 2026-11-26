"""Chuẩn hóa văn bản trích xuất trước khi phân đoạn."""
from __future__ import annotations

import re
import unicodedata
from collections import defaultdict

from app.ingestion.extractor import ExtractedBlock


_PAGE_NUMBER = re.compile(r"^\s*(?:trang\s+)?\d+(?:\s*/\s*\d+)?\s*$", re.IGNORECASE)


def clean_blocks(blocks: list[ExtractedBlock]) -> list[ExtractedBlock]:
    """Chuẩn hóa Unicode, bỏ số trang và dòng đầu/cuối lặp giữa các trang."""
    normalized: list[ExtractedBlock] = []
    edge_pages: dict[tuple[str, str], set[int]] = defaultdict(set)
    for block in blocks:
        lines = [unicodedata.normalize("NFC", line).strip() for line in block.content.splitlines()]
        lines = [line for line in lines if line]
        if block.page_number is not None and block.block_type == "text" and lines:
            edge_pages[("first", lines[0].casefold())].add(block.page_number)
            edge_pages[("last", lines[-1].casefold())].add(block.page_number)
        normalized.append(ExtractedBlock("\n".join(lines), block.page_number, block.section, block.clause, block.block_type))
    repeated = {key for key, pages in edge_pages.items() if len(pages) > 1}
    cleaned: list[ExtractedBlock] = []
    for block in normalized:
        lines = block.content.splitlines()
        if block.page_number is not None and block.block_type == "text" and lines:
            last_index = len(lines) - 1
            lines = [
                line for index, line in enumerate(lines)
                if not (
                    (index == 0 and (("first", line.casefold()) in repeated or _PAGE_NUMBER.fullmatch(line)))
                    or (index == last_index and (("last", line.casefold()) in repeated or _PAGE_NUMBER.fullmatch(line)))
                )
            ]
        content = re.sub(r"[ \t]+", " ", "\n".join(lines)).strip()
        if content:
            cleaned.append(ExtractedBlock(content, block.page_number, block.section, block.clause, block.block_type))
    return cleaned
