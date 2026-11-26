"""
rate_limit.py — Giới hạn tần suất yêu cầu hỏi đáp.

Dùng in-memory sliding window per IP.
Giới hạn: RATE_LIMIT_REQUESTS_PER_MINUTE yêu cầu mỗi phút mỗi IP.
Khi vượt: HTTP 429 với thông báo thử lại.
"""
from __future__ import annotations

import time
from collections import defaultdict, deque
from threading import Lock

from app.core.exceptions import RateLimitError


class InMemoryRateLimiter:
    """
    Sliding window rate limiter lưu trong bộ nhớ.

    Thread-safe nhờ Lock. Phù hợp cho MVP một tiến trình.
    Môi trường multi-process cần chuyển sang Redis.
    """

    def __init__(self, max_requests: int, window_seconds: int = 60) -> None:
        """
        Args:
            max_requests: Số yêu cầu tối đa trong cửa sổ thời gian.
            window_seconds: Kích thước cửa sổ trượt (giây).
        """
        self._max_requests = max_requests
        self._window = window_seconds
        # ip -> deque của timestamps
        self._requests: dict[str, deque[float]] = defaultdict(deque)
        self._lock = Lock()

    def check_and_record(self, ip: str) -> None:
        """
        Kiểm tra giới hạn và ghi nhận yêu cầu mới.

        Args:
            ip: Địa chỉ IP của client.

        Raises:
            RateLimitError: Nếu IP đã vượt giới hạn trong cửa sổ hiện tại.
        """
        now = time.monotonic()
        cutoff = now - self._window

        with self._lock:
            dq = self._requests[ip]
            # Loại bỏ timestamp cũ ngoài cửa sổ
            while dq and dq[0] < cutoff:
                dq.popleft()

            if len(dq) >= self._max_requests:
                retry_after = int(self._window - (now - dq[0])) + 1
                raise RateLimitError(
                    message=(
                        f"Vượt quá {self._max_requests} yêu cầu/phút. "
                        f"Vui lòng thử lại sau {retry_after} giây."
                    ),
                    detail={"retry_after_seconds": retry_after},
                )

            dq.append(now)

    def get_remaining(self, ip: str) -> int:
        """
        Số yêu cầu còn lại trong cửa sổ hiện tại.

        Args:
            ip: Địa chỉ IP của client.

        Returns:
            Số yêu cầu còn được phép.
        """
        now = time.monotonic()
        cutoff = now - self._window
        with self._lock:
            dq = self._requests[ip]
            current = sum(1 for t in dq if t >= cutoff)
            return max(0, self._max_requests - current)


# --- Singleton được khởi tạo khi import ---
# Sẽ được khởi tạo lại trong main.py sau khi nạp settings
_limiter: InMemoryRateLimiter | None = None


def get_rate_limiter() -> InMemoryRateLimiter:
    """Trả về rate limiter singleton (lazy init)."""
    global _limiter
    if _limiter is None:
        from app.config import get_settings

        s = get_settings()
        _limiter = InMemoryRateLimiter(
            max_requests=s.rate_limit_requests_per_minute,
            window_seconds=60,
        )
    return _limiter

