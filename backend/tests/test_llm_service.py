"""Kiểm thử Gemini schema response qua client giả."""
from __future__ import annotations

from types import SimpleNamespace

from app.config import Settings
from app.services.llm_service import GeminiLLMService, OllamaLLMService


class FakeModels:
    """Bề mặt models của SDK giả."""

    def __init__(self) -> None:
        self.kwargs: dict[str, object] = {}

    def generate_content(self, **kwargs: object) -> SimpleNamespace:
        """Ghi tham số gọi và trả JSON hợp lệ."""
        self.kwargs = kwargs
        return SimpleNamespace(text='{"found":true,"answer":"Đáp án","used_sources":[1]}')


def test_gemini_uses_environment_model_and_json_schema() -> None:
    """Tên model cấu hình được truyền vào SDK cùng định dạng JSON."""
    settings = Settings(
        app_secret_key="a" * 32, mysql_password="p", mysql_root_password="r", gemini_api_key="g",
        gemini_model_name="configured-model", jwt_secret_key="j" * 32, admin_password="admin-pass",
    )
    models = FakeModels()
    service = GeminiLLMService(settings, SimpleNamespace(models=models))

    answer = service.generate("Câu hỏi", ["Nguồn"])

    assert answer.found is True
    assert answer.used_sources == [1]
    assert models.kwargs["model"] == "configured-model"
    assert models.kwargs["config"].response_mime_type == "application/json"


class FakeOllamaResponse:
    """Phản hồi HTTP giả từ Ollama."""

    def raise_for_status(self) -> None:
        """Mô phỏng mã HTTP thành công."""

    def json(self) -> dict[str, str]:
        """Trả kết quả JSON theo schema LLM."""
        return {"response": '{"found":true,"answer":"Có căn cứ","used_sources":[1]}'}


class FakeOllamaHTTPClient:
    """HTTP client giả để kiểm tra request mà không cần model đang chạy."""

    def __init__(self) -> None:
        self.url = ""
        self.body: dict[str, object] = {}

    def post(self, url: str, json: dict[str, object]) -> FakeOllamaResponse:
        """Ghi lại endpoint và payload gửi tới Ollama."""
        self.url = url
        self.body = json
        return FakeOllamaResponse()


def test_ollama_uses_configured_model_and_json_schema() -> None:
    """Client local gửi schema JSON và phân tích câu trả lời có cấu trúc."""
    settings = Settings(
        app_secret_key="a" * 32, mysql_password="p", mysql_root_password="r", gemini_api_key=None,
        jwt_secret_key="j" * 32, admin_password="admin-pass", ollama_model_name="qwen-local",
    )
    client = FakeOllamaHTTPClient()
    answer = OllamaLLMService(settings, client).generate("Câu hỏi", ["Nguồn"])

    assert client.url.endswith("/api/generate")
    assert client.body["model"] == "qwen-local"
    assert client.body["format"]["properties"]["used_sources"]["type"] == "array"  # type: ignore[index]
    assert client.body["options"]["num_ctx"] == settings.ollama_num_ctx  # type: ignore[index]
    assert answer.found is True
    assert answer.used_sources == [1]
