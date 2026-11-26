"""Schema đăng nhập và access token."""
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class LoginRequest(BaseModel):
    """Thông tin đăng nhập quản trị."""

    username: str = Field(min_length=1, max_length=120)
    password: str = Field(min_length=1, max_length=256)


class TokenResponse(BaseModel):
    """JWT access token."""

    access_token: str
    token_type: str = "bearer"
    expires_in: int
    role: str


class StudentRegistrationRequest(BaseModel):
    """Đăng ký công khai chỉ nhận thông tin sinh viên, không nhận role."""

    model_config = ConfigDict(extra="forbid")

    username: str = Field(min_length=3, max_length=120, pattern=r"^[a-zA-Z0-9][a-zA-Z0-9_.@-]*$")
    password: str = Field(min_length=12, max_length=72)
    password_confirmation: str = Field(min_length=12, max_length=72)

    @field_validator("username", mode="before")
    @classmethod
    def normalize_username(cls, value: object) -> object:
        """Loại khoảng trắng ngoài và thống nhất chữ thường cho tài khoản mới."""
        return value.strip().lower() if isinstance(value, str) else value

    @field_validator("password", "password_confirmation")
    @classmethod
    def validate_password_bytes(cls, value: str) -> str:
        """Không để bcrypt cắt ngầm mật khẩu Unicode dài hơn 72 byte."""
        if len(value.encode("utf-8")) > 72:
            raise ValueError("Mật khẩu không được vượt quá 72 byte UTF-8.")
        return value

    @model_validator(mode="after")
    def passwords_match(self) -> "StudentRegistrationRequest":
        """Kiểm tra xác nhận mật khẩu tại server."""
        if self.password != self.password_confirmation:
            raise ValueError("Mật khẩu xác nhận không khớp.")
        return self


class StudentRegistrationResponse(BaseModel):
    """Không trả password/hash hoặc tự đăng nhập sau đăng ký."""

    username: str
    role: str = "student"
