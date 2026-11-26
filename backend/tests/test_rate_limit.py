"""
test_rate_limit.py — Test InMemoryRateLimiter.
"""
from __future__ import annotations

import time

import pytest

from app.core.exceptions import RateLimitError
from app.core.rate_limit import InMemoryRateLimiter


class TestInMemoryRateLimiter:
    """Kiểm tra logic sliding window rate limiter."""

    def test_allows_requests_under_limit(self) -> None:
        """Các yêu cầu dưới giới hạn phải được chấp nhận."""
        limiter = InMemoryRateLimiter(max_requests=5, window_seconds=60)
        for _ in range(5):
            limiter.check_and_record("192.168.1.1")  # Không được raise

    def test_blocks_request_over_limit(self) -> None:
        """Yêu cầu thứ N+1 phải bị từ chối."""
        limiter = InMemoryRateLimiter(max_requests=3, window_seconds=60)
        for _ in range(3):
            limiter.check_and_record("10.0.0.1")
        with pytest.raises(RateLimitError):
            limiter.check_and_record("10.0.0.1")

    def test_different_ips_have_separate_limits(self) -> None:
        """Mỗi IP có cửa sổ giới hạn riêng."""
        limiter = InMemoryRateLimiter(max_requests=2, window_seconds=60)
        limiter.check_and_record("1.1.1.1")
        limiter.check_and_record("1.1.1.1")
        # IP khác vẫn được phép
        limiter.check_and_record("2.2.2.2")

    def test_window_resets_after_time(self) -> None:
        """Sau khi hết cửa sổ, counter phải reset."""
        limiter = InMemoryRateLimiter(max_requests=1, window_seconds=1)
        limiter.check_and_record("3.3.3.3")
        # Chờ cửa sổ hết hạn
        time.sleep(1.1)
        # Phải được phép lại
        limiter.check_and_record("3.3.3.3")

    def test_get_remaining_decreases(self) -> None:
        """get_remaining phải giảm sau mỗi yêu cầu."""
        limiter = InMemoryRateLimiter(max_requests=5, window_seconds=60)
        assert limiter.get_remaining("5.5.5.5") == 5
        limiter.check_and_record("5.5.5.5")
        assert limiter.get_remaining("5.5.5.5") == 4

    def test_rate_limit_error_has_retry_after(self) -> None:
        """RateLimitError phải chứa retry_after_seconds."""
        limiter = InMemoryRateLimiter(max_requests=1, window_seconds=60)
        limiter.check_and_record("6.6.6.6")
        with pytest.raises(RateLimitError) as exc_info:
            limiter.check_and_record("6.6.6.6")
        assert "retry_after_seconds" in exc_info.value.detail

