"""Kiểm thử phép tổng hợp chỉ số đánh giá RAG."""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from eval.run_eval import percentile_95, summarize


def test_percentile_95_uses_nearest_rank() -> None:
    """p95 lấy phần tử thứ hạng gần nhất phía trên."""
    assert percentile_95([10, 20, 30, 40]) == 40
    assert percentile_95([]) == 0


def test_summary_skips_unavailable_ground_truth_metrics() -> None:
    """Chỉ tính citation/recall khi mẫu có ground truth tương ứng."""
    summary = summarize([
        {"recall_at_20": 1.0, "citation_correct": True, "refusal_correct": True, "latency_ms": 10},
        {"recall_at_20": None, "citation_correct": None, "refusal_correct": False, "latency_ms": 20},
    ])

    assert summary["questions"] == 2
    assert summary["recall_at_20"] == 1.0
    assert summary["citation_accuracy"] == 1.0
    assert summary["refusal_accuracy"] == 0.5
