"""Kiểm tra mở lại hội thoại, phân quyền và ngữ cảnh hỏi tiếp."""
from __future__ import annotations

from uuid import uuid4
from types import SimpleNamespace

import pytest
from sqlalchemy import create_engine, event, select
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.database.base import Base
from app.database.history_repository import HistoryRepository
from app.models.history import Citation
from app.models.user import User
from app.schemas.chat import ChatResponse, CitationResponse


@pytest.fixture
def conversation_client(test_client, monkeypatch):
    from app.api import chat
    from app.api.auth import get_current_student, get_optional_user
    from app.core.rate_limit import InMemoryRateLimiter
    from app.database.mysql import get_db

    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    event.listen(engine, "connect", lambda connection, _: connection.execute("PRAGMA foreign_keys=ON"))
    Base.metadata.create_all(engine)
    with Session(engine) as db:
        student = User(user_id="u1", username="student1", password_hash="unused", role="student")
        other = User(user_id="u2", username="student2", password_hash="unused", role="student")
        db.add_all([student, other])
        db.commit()
        current = [student]
        test_client.app.dependency_overrides[get_db] = lambda: db
        test_client.app.dependency_overrides[get_current_student] = lambda: current[0]
        test_client.app.dependency_overrides[get_optional_user] = lambda: current[0]
        calls = []

        class Service:
            def answer(self, question, conversation=None):
                calls.append((question, conversation))
                return ChatResponse(found=False, answer="Chưa đủ căn cứ.", answer_id=str(uuid4()))

        monkeypatch.setattr(chat, "get_rag_service", lambda: Service())
        monkeypatch.setattr(chat, "get_rate_limiter", lambda: InMemoryRateLimiter(100))
        try:
            yield test_client, db, current, calls
        finally:
            for dependency in (get_db, get_current_student, get_optional_user):
                test_client.app.dependency_overrides.pop(dependency, None)
    engine.dispose()


def test_follow_up_reopens_same_thread_and_receives_context(conversation_client):
    client, db, _, calls = conversation_client
    first = client.post("/api/chat", json={"question": "Điều kiện học bổng?"})
    assert first.status_code == 200
    conversation_id = first.json()["conversation_id"]
    assert conversation_id
    second = client.post("/api/chat", json={"question": "Còn năm nhất thì sao?", "conversation_id": conversation_id})
    assert second.status_code == 200
    assert second.json()["conversation_id"] == conversation_id
    assert calls[-1][1] == [{"question": "Điều kiện học bổng?", "answer": "Chưa đủ căn cứ."}]
    summaries = client.get("/api/history/conversations").json()
    assert len(summaries) == 1
    assert summaries[0]["turn_count"] == 2
    assert summaries[0]["title"] == "Điều kiện học bổng?"
    turns = client.get(f"/api/history/conversations/{conversation_id}").json()
    assert [turn["question"] for turn in turns] == ["Điều kiện học bổng?", "Còn năm nhất thì sao?"]
    assert turns[0]["result"]["found"] is False
    assert turns[1]["result"]["answer"] == "Chưa đủ căn cứ."


def test_other_users_cannot_read_or_continue_thread(conversation_client):
    client, db, current, calls = conversation_client
    first = client.post("/api/chat", json={"question": "Học phí bao nhiêu?"}).json()
    current[0] = db.get(User, "u2")
    assert client.get("/api/history/conversations").json() == []
    assert client.get(f"/api/history/conversations/{first['conversation_id']}").status_code == 404
    assert client.post("/api/chat", json={"question": "Hỏi tiếp", "conversation_id": first["conversation_id"]}).status_code == 404
    assert len(calls) == 1


def test_guest_cannot_continue_saved_thread(conversation_client):
    client, _, current, calls = conversation_client
    current[0] = None
    assert client.post("/api/chat", json={"question": "Hỏi tiếp", "conversation_id": "private-id"}).status_code == 401
    assert not calls


def test_legacy_history_can_be_reopened(conversation_client):
    client, db, _, _ = conversation_client
    row = HistoryRepository(db).save_answer("u1", "legacy-answer", "Câu hỏi cũ", "Trả lời cũ", [])
    row.conversation_id = None
    db.commit()
    summaries = client.get("/api/history/conversations").json()
    assert summaries[0]["conversation_id"] == row.history_id
    assert client.get(f"/api/history/conversations/{row.history_id}").json()[0]["answer"] == "Trả lời cũ"


def test_private_file_snapshot_survives_without_invalid_chunk_fk(conversation_client, monkeypatch):
    from app.api import chat
    client, db, _, calls = conversation_client
    source = CitationResponse(chunk_id=str(uuid4()), document_id="student-upload", document_name="private.pdf", rank=1, score=.9)
    response = ChatResponse(found=True, answer="Nội dung riêng", answer_id=str(uuid4()), citations=[source])
    monkeypatch.setattr(chat, "get_student_upload_service", lambda: SimpleNamespace(answer=lambda *args: response))
    first = client.post("/api/chat/file", data={"question": "Trong tệp có gì?"}, files={"file": ("private.pdf", b"%PDF-test")})
    assert first.status_code == 200
    assert db.scalar(select(Citation)) is None
    conversation_id = first.json()["conversation_id"]
    turns = client.get(f"/api/history/conversations/{conversation_id}").json()
    assert turns[0]["result"]["citations"][0]["document_name"] == "private.pdf"
    assert turns[0]["source_kind"] == "file"
    assert client.post("/api/chat", json={"question": "Hỏi quy chế chung", "conversation_id": conversation_id}).status_code == 200
    assert calls[-1][1] is None  # Không gửi câu hỏi/câu trả lời của tệp riêng sang provider khác.


def test_rag_uses_prior_question_for_retrieval_but_current_evidence_for_answer():
    from app.services.contracts import RetrievedChunk
    from app.services.llm_service import LLMAnswer
    from app.services.rag_service import RAGService

    queries = []
    prompts = []
    chunk = RetrievedChunk("c1", "d1", "Điều kiện học bổng theo văn bản", .9)
    retrieval = SimpleNamespace(retrieve=lambda query: queries.append(query) or [chunk])
    llm = SimpleNamespace(generate=lambda question, contexts: prompts.append((question, contexts)) or LLMAnswer(found=True, answer="Trả lời theo nguồn", used_sources=[1]))
    result = RAGService(retrieval, llm).answer("Năm nhất thì sao?", conversation=[{"question": "Học bổng?", "answer": "Nội dung trước"}])
    assert "Học bổng?" in queries[0] and "Năm nhất thì sao?" in queries[0]
    assert "previous_turns" in prompts[0][0]
    assert "Nội dung trước" not in prompts[0][1][0]
    assert result.citations[0].chunk_id == "c1"
