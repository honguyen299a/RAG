"""Gọi Gemini theo cấu hình, đầu ra JSON và xử lý lỗi tạm thời."""
from __future__ import annotations

import time
from typing import Any

from pydantic import BaseModel, Field

from app.config import Settings, get_settings
from app.core.exceptions import LLMServiceError
from app.prompts.rag_prompt import SYSTEM_INSTRUCTION, build_rag_prompt


class LLMAnswer(BaseModel):
    """Cấu trúc đầu ra Gemini; chỉ số nguồn bắt đầu từ 1."""

    found: bool
    answer: str = Field(min_length=1)
    used_sources: list[int] = Field(default_factory=list)


class LLMClient:
    """Interface gọi LLM để có thể thay bằng mock."""

    def generate(self, question: str, contexts: list[str]) -> LLMAnswer:
        """Sinh câu trả lời JSON theo ngữ cảnh."""
        raise NotImplementedError


class GeminiLLMService(LLMClient):
    """Client Gemini chính thức với retry giới hạn cho lỗi 429/5xx."""

    def __init__(self, settings: Settings | None = None, client: Any | None = None) -> None:
        """Nhận cấu hình và client giả tùy chọn."""
        self.settings = settings or get_settings()
        self._client = client

    def _get_client(self) -> Any:
        """Tạo client một lần, đặt timeout từ cấu hình."""
        if self._client is None:
            try:
                from google import genai
                from google.genai import types

                self._client = genai.Client(
                    api_key=self.settings.gemini_api_key or "",
                    http_options=types.HttpOptions(timeout=self.settings.gemini_timeout_seconds * 1000),
                )
            except Exception as exc:
                raise LLMServiceError("Không thể khởi tạo Gemini.", detail={"reason": type(exc).__name__}) from exc
        return self._client

    def generate(self, question: str, contexts: list[str]) -> LLMAnswer:
        """Gọi Gemini với schema cấuț trúc và số lần thử tối đa đã cấu hình."""
        try:
            from google.genai import types

            client = self._get_client()
            last_error: Exception | None = None
            for attempt in range(self.settings.gemini_max_retries + 1):
                try:
                    response = client.models.generate_content(
                        model=self.settings.gemini_model_name,
                        contents=build_rag_prompt(question, contexts),
                        config=types.GenerateContentConfig(
                            system_instruction=SYSTEM_INSTRUCTION,
                            response_mime_type="application/json",
                            response_schema=LLMAnswer,
                            temperature=0.1,
                        ),
                    )
                    if not response.text:
                        raise ValueError("Gemini trả về nội dung rỗng")
                    return LLMAnswer.model_validate_json(response.text)
                except Exception as exc:
                    last_error = exc
                    status_code = getattr(exc, "status_code", None) or getattr(exc, "code", None)
                    retryable = status_code == 429 or (isinstance(status_code, int) and status_code >= 500)
                    if not retryable or attempt >= self.settings.gemini_max_retries:
                        raise
                    time.sleep(min(2**attempt, 4))
            raise last_error or RuntimeError("Gemini không trả kết quả")
        except Exception as exc:
            raise LLMServiceError(
                "Dịch vụ trả lời tạm thời không khả dụng.", detail={"reason": type(exc).__name__}
            ) from exc


class OllamaLLMService(LLMClient):
    """Client LLM cục bộ dùng API Ollama và đầu ra JSON theo schema."""

    def __init__(self, settings: Settings | None = None, client: Any | None = None) -> None:
        """Nhận cấu hình và HTTP client có thể thay bằng mock khi kiểm thử."""
        self.settings = settings or get_settings()
        self._client = client

    def generate(self, question: str, contexts: list[str]) -> LLMAnswer:
        """Gửi prompt đến Ollama và xác thực kết quả theo schema câu trả lời."""
        try:
            import httpx

            client = self._client or httpx.Client(timeout=self.settings.ollama_timeout_seconds)
            response = client.post(
                f"{self.settings.ollama_base_url.rstrip('/')}/api/generate",
                json={
                    "model": self.settings.ollama_model_name,
                    "system": SYSTEM_INSTRUCTION,
                    "prompt": build_rag_prompt(question, contexts),
                    "format": LLMAnswer.model_json_schema(),
                    "stream": False,
                    "options": {"temperature": 0.1, "num_ctx": self.settings.ollama_num_ctx},
                },
            )
            response.raise_for_status()
            body = response.json()
            generated = body.get("response")
            if not isinstance(generated, str) or not generated.strip():
                raise ValueError("Ollama trả về nội dung rỗng")
            return LLMAnswer.model_validate_json(generated)
        except Exception as exc:
            raise LLMServiceError(
                "Dịch vụ LLM cục bộ tạm thời không khả dụng.", detail={"reason": type(exc).__name__}
            ) from exc
