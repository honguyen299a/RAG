"""
security.py — Tiện ích bảo mật: băm mật khẩu, tạo/xác minh JWT.

- Băm mật khẩu: bcrypt (passlib).
- JWT: HS256 với thời gian hết hạn từ cấu hình.
- Không ghi token hay password hash vào log.
"""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Any

from jose import JWTError, jwt
from passlib.context import CryptContext

from app.config import get_settings
from app.core.exceptions import AuthenticationError

# Ngữ cảnh băm mật khẩu — bcrypt với tự động nâng cấp
_pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


# ------------------------------------------------------------------
# Mật khẩu
# ------------------------------------------------------------------


def hash_password(plain_password: str) -> str:
    """
    Băm mật khẩu thô thành chuỗi bcrypt.

    Args:
        plain_password: Mật khẩu người dùng nhập.

    Returns:
        Chuỗi hash bcrypt an toàn để lưu DB.
    """
    return _pwd_context.hash(plain_password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Xác minh mật khẩu thô so với hash đã lưu.

    Args:
        plain_password: Mật khẩu người dùng nhập.
        hashed_password: Hash đã lưu trong DB.

    Returns:
        True nếu khớp, False nếu không.
    """
    return _pwd_context.verify(plain_password, hashed_password)


# ------------------------------------------------------------------
# JWT
# ------------------------------------------------------------------


def create_access_token(
    subject: str,
    extra_claims: dict[str, Any] | None = None,
) -> str:
    """
    Tạo JWT access token.

    Args:
        subject: Định danh người dùng (username hoặc user_id dưới dạng str).
        extra_claims: Claims bổ sung (vd: role).

    Returns:
        Chuỗi JWT đã ký.
    """
    settings = get_settings()
    now = datetime.now(tz=timezone.utc)
    expire = now + timedelta(minutes=settings.jwt_access_token_expire_minutes)

    payload: dict[str, Any] = {
        "sub": subject,
        "iat": now,
        "exp": expire,
    }
    if extra_claims:
        payload.update(extra_claims)

    return jwt.encode(
        payload,
        settings.jwt_secret_key,
        algorithm=settings.jwt_algorithm,
    )


def decode_access_token(token: str) -> dict[str, Any]:
    """
    Giải mã và xác minh JWT access token.

    Args:
        token: Chuỗi JWT từ header Authorization.

    Returns:
        Payload đã giải mã.

    Raises:
        AuthenticationError: Token không hợp lệ hoặc hết hạn.
    """
    settings = get_settings()
    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret_key,
            algorithms=[settings.jwt_algorithm],
        )
        return payload
    except JWTError as exc:
        raise AuthenticationError(
            message="Token không hợp lệ hoặc đã hết hạn.",
            error_code="INVALID_TOKEN",
        ) from exc

