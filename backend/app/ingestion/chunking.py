"""Phân đoạn văn bản theo cấu trúc chương, điều, khoản."""
from __future__ import annotations

import re
from dataclasses import dataclass

from app.ingestion.extractor import ExtractedBlock


_STRUCTURE = re.compile(
    r"^\s*(Chương\s+[^\n]+|Điều\s+\d+[^\n]*|Khoản\s+\d+[^\n]*|\d+[.)]\s+[^\n]*)\s*$",
    re.IGNORECASE,
)
_WORD = re.compile(r"\S+")


@dataclass(frozen=True)
class TextChunk:
    """Chunk dùng ở các bước embedding và lưu nguồn."""

    content: str
    page_number: int | None
    section: str | None
    clause: str | None


class Chunker:
    """Tách nội dung theo giới hạn token gần đúng, giữ metadata nguồn."""

    def __init__(self, target_tokens: int = 512, overlap_tokens: int = 80) -> None:
        """Khởi tạo với giới hạn và phần chồng lấp tính theo từ gần đúng."""
        if target_tokens < 1 or overlap_tokens < 0 or overlap_tokens >= target_tokens:
            raise ValueError("Cần target_tokens > overlap_tokens >= 0")
        self.target_tokens = target_tokens
        self.overlap_tokens = overlap_tokens

    def chunk(self, blocks: list[ExtractedBlock]) -> list[TextChunk]:
        """Tách các khối; heading Chương/Điều/Khoản được gắn vào chunk kế tiếp."""
        chunks: list[TextChunk] = []
        current_chapter: str | None = None
        current_article: str | None = None
        current_clause: str | None = None
        pending: list[tuple[str, ExtractedBlock, str | None, str | None]] = []
        for block in blocks:
            for paragraph in block.content.split("\n"):
                text = paragraph.strip()
                if not text:
                    continue
                match = _STRUCTURE.match(text)
                if match:
                    label = match.group(1).strip()
                    lowered = label.casefold()
                    if lowered.startswith("chương"):
                        current_chapter, current_article, current_clause = label, None, None
                    elif lowered.startswith("điều"):
                        current_article, current_clause = label, None
                    else:
                        current_clause = label
                structure = " > ".join(value for value in (current_chapter, current_article) if value)
                pending.append((text, block, structure or block.section, current_clause or block.clause))
        group: list[tuple[str, ExtractedBlock, str | None, str | None]] = []
        for item in pending:
            if group and item[2:] != group[-1][2:]:
                chunks.extend(self._split_group(group))
                group = []
            candidate = " ".join(entry[0] for entry in group + [item])
            if group and len(_WORD.findall(candidate)) > self.target_tokens:
                chunks.extend(self._split_group(group))
                # Overlap giữ nguyên ngữ cảnh và metadata từ phần cuối nhóm trước.
                overlap: list[tuple[str, ExtractedBlock, str | None, str | None]] = []
                for entry in reversed(group):
                    overlap.insert(0, entry)
                    if sum(len(_WORD.findall(part[0])) for part in overlap) >= self.overlap_tokens:
                        break
                group = overlap
            group.append(item)
        if group:
            chunks.extend(self._split_group(group))
        return chunks

    def _split_group(self, group: list[tuple[str, ExtractedBlock, str | None, str | None]]) -> list[TextChunk]:
        """Tạo chunk giới hạn kích thước và chọn trang đầu làm vị trí trích dẫn."""
        chunks: list[TextChunk] = []
        window: list[tuple[str, ExtractedBlock, str | None, str | None]] = []
        for text, block, section, clause in group:
            words = text.split()
            for start in range(0, len(words), self.target_tokens):
                part = " ".join(words[start : start + self.target_tokens])
                candidate = window + [(part, block, section, clause)]
                if window and sum(len(_WORD.findall(item[0])) for item in candidate) > self.target_tokens:
                    chunks.append(self._make_chunk(window))
                    overlap_text = " ".join(window[-1][0].split()[-self.overlap_tokens :]) if self.overlap_tokens else ""
                    window = [(overlap_text, window[-1][1], window[-1][2], window[-1][3])] if overlap_text else []
                window.append((part, block, section, clause))
        if window:
            chunks.append(self._make_chunk(window))
        return chunks

    @staticmethod
    def _make_chunk(group: list[tuple[str, ExtractedBlock, str | None, str | None]]) -> TextChunk:
        """Tạo một chunk với metadata lấy từ các khối nguồn."""
        pages = [item[1].page_number for item in group if item[1].page_number is not None]
        section = next((item[2] for item in reversed(group) if item[2]), None)
        clause = next((item[3] for item in reversed(group) if item[3]), None)
        return TextChunk(" ".join(item[0] for item in group), pages[0] if pages else None, section, clause)
