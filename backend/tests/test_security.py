"""
test_security.py — Test hash mật khẩu và JWT.
"""
from __future__ import annotations

import pytest

from app.core.exceptions import AuthenticationError
from app.core.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)


class TestPasswordHashing:
    """Kiểm tra bcrypt hash/verify."""

    def test_hash_password_returns_hash(self) -> None:
        """hash_password phải trả chuỗi khác mật khẩu gốc."""
        plain = "my_secure_password"
        hashed = hash_password(plain)
        assert hashed != plain
        assert len(hashed) > 20

    def test_verify_password_correct(self) -> None:
        """verify_password phải trả True khi mật khẩu đúng."""
        plain = "correct_password"
        hashed = hash_password(plain)
        assert verify_password(plain, hashed) is True

    def test_verify_password_wrong(self) -> None:
        """verify_password phải trả False khi mật khẩu sai."""
        hashed = hash_password("correct_password")
        assert verify_password("wrong_password", hashed) is False

    def test_same_password_produces_different_hashes(self) -> None:
        """Hai lần hash cùng mật khẩu phải cho kết quả khác nhau (salt)."""
        plain = "same_password"
        hash1 = hash_password(plain)
        hash2 = hash_password(plain)
        assert hash1 != hash2


class TestJWT:
    """Kiểm tra tạo và xác minh JWT."""

    def test_create_token_returns_string(self) -> None:
        """create_access_token phải trả chuỗi JWT."""
        token = create_access_token("user123")
        assert isinstance(token, str)
        assert len(token.split(".")) == 3  # header.payload.signature

    def test_decode_valid_token(self) -> None:
        """decode_access_token phải giải mã token hợp lệ."""
        token = create_access_token("user123", extra_claims={"role": "admin"})
        payload = decode_access_token(token)
        assert payload["sub"] == "user123"
        assert payload["role"] == "admin"

    def test_decode_invalid_token_raises_error(self) -> None:
        """Token giả mạo phải raise AuthenticationError."""
        with pytest.raises(AuthenticationError):
            decode_access_token("invalid.token.here")

    def test_token_contains_expiry(self) -> None:
        """Token phải có trường 'exp'."""
        token = create_access_token("user456")
        payload = decode_access_token(token)
        assert "exp" in payload

    def test_extra_claims_included(self) -> None:
        """Extra claims phải xuất hiện trong payload."""
        token = create_access_token("admin", extra_claims={"role": "admin", "user_id": 1})
        payload = decode_access_token(token)
        assert payload["role"] == "admin"
        assert payload["user_id"] == 1

