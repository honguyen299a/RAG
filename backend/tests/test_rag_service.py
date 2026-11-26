"""Kiểm thử chọn ngữ cảnh và citation do backend gắn."""
from __future__ import annotations

from app.schemas.chat import ChatResponse
from app.services.contracts import RetrievedChunk
from app.services.llm_service import LLMAnswer
from app.services.rag_service import RAGService


class FakeRetrieval:
    """Retriever giả trả chunk đã lọc."""

    def __init__(self, chunks: list[RetrievedChunk]) -> None:
        self.chunks = chunks

    def retrieve(self, question: str) -> list[RetrievedChunk]:
        """Trả kết quả cố định."""
        return self.chunks


class FakeLLM:
    """LLM giả ghi nhận context và trả chỉ số nguồn."""

    def __init__(self, answer: LLMAnswer) -> None:
        self.answer = answer
        self.contexts: list[str] = []

    def generate(self, question: str, contexts: list[str]) -> LLMAnswer:
        """Trả JSON đã kiểm tra schema."""
        self.contexts = contexts
        return self.answer


def test_no_evidence_does_not_call_llm() -> None:
    """Khi không có nguồn, pipeline trả found=false mà không gọi LLM."""
    llm = FakeLLM(LLMAnswer(found=True, answer="x", used_sources=[1]))
    result = RAGService(FakeRetrieval([]), llm).answer("câu hỏi")

    assert result.found is False
    assert result.citations == []
    assert llm.contexts == []


def test_citation_is_built_from_chunk_and_invalid_indices_are_ignored() -> None:
    """Citation chứa metadata nguồn và bỏ chỉ số ngoài danh sách."""
    chunk = RetrievedChunk("c1", "d1", "nội dung", 0.9, 3, "Chương I", "Điều 2", "Quy chế")
    llm = FakeLLM(LLMAnswer(found=True, answer="Đáp án", used_sources=[1, 99]))
    result: ChatResponse = RAGService(FakeRetrieval([chunk]), llm).answer("câu hỏi")

    assert result.found is True
    assert len(result.citations) == 1
    assert result.citations[0].document_name == "Quy chế"
    assert result.citations[0].page_number == 3
    assert "Điều 2" in llm.contexts[0]


def test_claim_without_valid_source_is_withheld() -> None:
    """Không hiển thị câu trả lời khẳng định nếu LLM không nêu nguồn hợp lệ."""
    chunk = RetrievedChunk("c1", "d1", "nội dung", 0.9)
    llm = FakeLLM(LLMAnswer(found=True, answer="khẳng định", used_sources=[4]))
    result = RAGService(FakeRetrieval([chunk]), llm).answer("câu hỏi")

    assert result.found is False
    assert result.citations == []
