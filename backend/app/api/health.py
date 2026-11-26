"""
health.py — Endpoint kiểm tra sức khỏe hệ thống.

GET /health
  - Luôn trả HTTP 200 nếu backend khởi động thành công.
  - Trả thêm trạng thái GPU (CUDA) để xác nhận môi trường.
  - Không cần xác thực.
"""
from __future__ import annotations

import platform
import sys
from typing import Any

from fastapi import APIRouter

router = APIRouter(tags=["Health"])


def _get_gpu_info() -> dict[str, Any]:
    """
    Kiểm tra trạng thái GPU/CUDA.

    Returns:
        Dict chứa thông tin GPU, trả về cờ available=False nếu không có CUDA.
    """
    try:
        import torch

        cuda_available = torch.cuda.is_available()
        if cuda_available:
            device_count = torch.cuda.device_count()
            device_name = torch.cuda.get_device_name(0) if device_count > 0 else None
            vram_total = (
                torch.cuda.get_device_properties(0).total_memory // (1024**2)
                if device_count > 0
                else None
            )
            return {
                "available": True,
                "device_count": device_count,
                "device_name": device_name,
                "vram_total_mb": vram_total,
            }
        return {"available": False, "reason": "CUDA không khả dụng"}
    except ImportError:
        return {"available": False, "reason": "PyTorch chưa được cài đặt"}
    except Exception as exc:  # noqa: BLE001
        return {"available": False, "reason": str(exc)}


@router.get("/health", summary="Kiểm tra sức khỏe hệ thống")
async def health_check() -> dict[str, Any]:
    """
    Kiểm tra ứng dụng backend đang chạy.

    Trả về:
    - status: "ok" nếu bình thường.
    - python_version: Phiên bản Python.
    - gpu: Thông tin GPU (CUDA).
    - platform: Hệ điều hành.
    """
    return {
        "status": "ok",
        "python_version": sys.version,
        "platform": platform.platform(),
        "gpu": _get_gpu_info(),
    }

