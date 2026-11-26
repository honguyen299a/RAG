"""API đăng nhập quản trị và kiểm tra quyền."""
from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.exceptions import AuthenticationError, ForbiddenError
from app.core.security import decode_access_token
from app.core.rate_limit import InMemoryRateLimiter
from app.database.mysql import get_db
from app.database.user_repository import UserRepository
from app.models.user import User
from app.schemas.auth import LoginRequest, TokenResponse, StudentRegistrationRequest, StudentRegistrationResponse
from app.services.auth_service import AuthService

router = APIRouter(prefix="/api/auth", tags=["Auth"])
bearer = HTTPBearer(auto_error=False)
registration_limiter = InMemoryRateLimiter(max_requests=5)


@router.post("/register", response_model=StudentRegistrationResponse, status_code=201)
def register_student(
    payload: StudentRegistrationRequest, request: Request, db: Session = Depends(get_db),
) -> StudentRegistrationResponse:
    """Đăng ký tài khoản student trong MySQL; không có đăng ký admin."""
    ip = request.client.host if request.client else "unknown"
    registration_limiter.check_and_record(ip)
    user = AuthService(db).register_student(payload.username, payload.password)
    return StudentRegistrationResponse(username=user.username)


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, request: Request, db: Session = Depends(get_db)) -> TokenResponse:
    """Đăng nhập quản trị và trả lỗi chung khi thông tin không đúng."""
    ip = request.client.host if request.client else "unknown"
    token, expires_in, role = AuthService(db).login(payload.username, payload.password, ip)
    return TokenResponse(access_token=token, expires_in=expires_in, role=role)


def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
    db: Session = Depends(get_db),
) -> User:
    """Xác minh JWT và tải user hiện còn tồn tại trong DB."""
    if credentials is None:
        raise AuthenticationError("Cần đăng nhập để tiếp tục.")
    claims = decode_access_token(credentials.credentials)
    user = UserRepository(db).get_by_id(str(claims.get("sub", "")))
    if user is None:
        raise AuthenticationError("Token không hợp lệ hoặc đã hết hạn.")
    return user


def get_current_admin(user: User = Depends(get_current_user)) -> User:
    """Chỉ cho phép tài khoản admin truy cập API quản trị."""
    if user.role != "admin":
        raise ForbiddenError("Bạn không có quyền thực hiện thao tác này.")
    return user


def get_current_student(user: User = Depends(get_current_user)) -> User:
    """Chỉ cho phép tài khoản sinh viên truy cập tính năng cá nhân."""
    if user.role != "student":
        raise ForbiddenError("Tính năng này chỉ dành cho tài khoản sinh viên.")
    return user


def get_optional_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
    db: Session = Depends(get_db),
) -> User | None:
    """Tải người dùng khi request có bearer hợp lệ; khách được phép tiếp tục."""
    if credentials is None:
        return None
    claims = decode_access_token(credentials.credentials)
    return UserRepository(db).get_by_id(str(claims.get("sub", "")))
