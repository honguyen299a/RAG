"""Embedding BGE-M3 dense và sparse với tải model một lần."""
from __future__ import annotations

import os
from pathlib import Path
from typing import Any

from app.config import Settings, get_settings
from app.core.exceptions import EmbeddingServiceError
from app.services.contracts import EncodedText


class EmbeddingService:
    """Bộ mã hóa lười khởi tạo để app không tải model khi import."""

    def __init__(self, settings: Settings | None = None, model: Any | None = None) -> None:
        """Nhận cấu hình và tùy chọn model giả cho kiểm thử."""
        self.settings = settings or get_settings()
        self._model = model

    def load(self) -> None:
        """Tải BGE-M3 đúng một lần và báo lỗi cấu hình có thể hiểu được."""
        if self._model is not None:
            return
        try:
            cache_dir = Path(self.settings.hf_cache_dir)
            if not cache_dir.is_absolute():
                cache_dir = Path(__file__).resolve().parents[3] / cache_dir
            cache_dir.mkdir(parents=True, exist_ok=True)
            os.environ["HF_HOME"] = str(cache_dir)
            cpu_threads = str(self.settings.embedding_cpu_threads)
            os.environ["OMP_NUM_THREADS"] = cpu_threads
            os.environ["MKL_NUM_THREADS"] = cpu_threads
            os.environ["OPENBLAS_NUM_THREADS"] = cpu_threads
            if self.settings.hf_hub_offline:
                os.environ["HF_HUB_OFFLINE"] = "1"
            import torch
            from FlagEmbedding import BGEM3FlagModel

            torch.set_num_threads(self.settings.embedding_cpu_threads)
            if self.settings.embedding_device == "cuda" and not torch.cuda.is_available():
                raise RuntimeError("Đã chọn CUDA nhưng PyTorch không nhận thấy GPU")
            device = ["cuda:0"] if self.settings.embedding_device == "cuda" else ["cpu"]
            self._model = BGEM3FlagModel(
                self.settings.embedding_model_name,
                use_fp16=self.settings.embedding_fp16 and self.settings.embedding_device == "cuda",
                devices=device,
            )
        except Exception as exc:
            raise EmbeddingServiceError(
                "Không thể khởi tạo BGE-M3; kiểm tra thiết bị, VRAM và cấu hình model.",
                detail={"reason": type(exc).__name__},
            ) from exc

    def encode(self, texts: list[str]) -> list[EncodedText]:
        """Trả về dense vector và lexical weights tương ứng từng văn bản."""
        if not texts:
            return []
        self.load()
        try:
            output = self._model.encode(
                texts,
                batch_size=self.settings.embedding_batch_size,
                return_dense=True,
                return_sparse=True,
                return_colbert_vecs=False,
            )
            results: list[EncodedText] = []
            for dense, lexical in zip(output["dense_vecs"], output["lexical_weights"], strict=True):
                pairs = sorted((int(index), float(value)) for index, value in lexical.items())
                results.append(
                    EncodedText(
                        dense=[float(value) for value in dense.tolist()],
                        sparse_indices=[pair[0] for pair in pairs],
                        sparse_values=[pair[1] for pair in pairs],
                    )
                )
            return results
        except Exception as exc:
            raise EmbeddingServiceError(
                "BGE-M3 không mã hóa được văn bản.", detail={"reason": type(exc).__name__}
            ) from exc
