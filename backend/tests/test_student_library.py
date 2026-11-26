"""Kiểm tra cách ly tệp và ghim hội thoại giữa các tài khoản."""
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

import app.models  # noqa: F401
from app.api.auth import get_current_student
from app.api.history import router as history_router
from app.api.student_files import router as files_router
from app.database.base import Base
from app.database.mysql import get_db
from app.core.exceptions import NotFoundError
from app.models.history import QAHistory
from app.models.user import User


@pytest.fixture
def library():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    session = Session(engine, expire_on_commit=False)
    alice = User(user_id="alice", username="alice", password_hash="x", role="student")
    bob = User(user_id="bob", username="bob", password_hash="x", role="student")
    session.add_all([alice, bob, QAHistory(history_id="h1", user_id="alice", answer_id="a1", question="Câu hỏi", answer="Trả lời", conversation_id="h1")])
    session.commit()
    app = FastAPI()
    app.include_router(files_router)
    app.include_router(history_router)
    app.dependency_overrides[get_db] = lambda: session
    app.dependency_overrides[get_current_student] = lambda: alice
    with TestClient(app) as client:
        yield client, app, alice, bob
    session.close()
    engine.dispose()


def test_file_upload_reuse_and_owner_isolation(library):
    client, app, alice, bob = library
    upload = client.post('/api/student-files', files={'file': ('note.pdf', b'%PDF-example', 'application/pdf')})
    assert upload.status_code == 201
    file_id = upload.json()['file_id']
    assert client.get('/api/student-files').json()[0]['name'] == 'note.pdf'
    assert client.get(f'/api/student-files/{file_id}/content').content == b'%PDF-example'
    app.dependency_overrides[get_current_student] = lambda: bob
    assert client.get('/api/student-files').json() == []
    with pytest.raises(NotFoundError):
        client.get(f'/api/student-files/{file_id}/content')
    with pytest.raises(NotFoundError):
        client.delete(f'/api/student-files/{file_id}')
    app.dependency_overrides[get_current_student] = lambda: alice
    assert client.delete(f'/api/student-files/{file_id}').status_code == 204
    assert client.get('/api/student-files').json() == []


def test_pin_requires_ownership_and_can_be_removed(library):
    client, app, alice, bob = library
    assert client.put('/api/history/conversations/h1/pin', json={'pinned': True}).status_code == 200
    assert client.get('/api/history/conversations').json()[0]['pinned'] is True
    app.dependency_overrides[get_current_student] = lambda: bob
    with pytest.raises(NotFoundError):
        client.put('/api/history/conversations/h1/pin', json={'pinned': False})
    app.dependency_overrides[get_current_student] = lambda: alice
    assert client.put('/api/history/conversations/h1/pin', json={'pinned': False}).status_code == 200
    assert client.get('/api/history/conversations').json()[0]['pinned'] is False


def test_delete_conversation_checks_owner_and_deletes_all_turns(library):
    client, app, alice, bob = library
    assert client.put('/api/history/conversations/h1/pin', json={'pinned': True}).status_code == 200
    app.dependency_overrides[get_current_student] = lambda: bob
    with pytest.raises(NotFoundError):
        client.delete('/api/history/conversations/h1')
    app.dependency_overrides[get_current_student] = lambda: alice
    assert len(client.get('/api/history/conversations/h1').json()) == 1
    assert client.delete('/api/history/conversations/h1').status_code == 204
    assert client.get('/api/history/conversations').json() == []
    with pytest.raises(NotFoundError):
        client.get('/api/history/conversations/h1')
