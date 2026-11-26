"""Đo Recall@20, citation, refusal và p95 từ bộ câu hỏi JSONL."""
from __future__ import annotations

import argparse
import csv
import json
import math
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))


def percentile_95(values: list[float]) -> float:
    """Tính p95 nearest-rank; trả 0 với tập rỗng."""
    if not values:
        return 0.0
    ordered = sorted(values)
    return ordered[max(0, math.ceil(0.95 * len(ordered)) - 1)]


def evaluate_record(service: Any, record: dict[str, Any]) -> dict[str, Any]:
    """Đánh giá một câu hỏi so với tài liệu, Điều/Khoản kỳ vọng."""
    import time

    started = time.perf_counter()
    retrieved = service.retrieval.retrieve(record["question"])
    response = service.answer(record["question"])
    latency_ms = (time.perf_counter() - started) * 1000
    expected_documents = set(record.get("expected_document_ids", []))
    retrieved_documents = {chunk.document_id for chunk in retrieved}
    cited_documents = {citation.document_id for citation in response.citations}
    expected_found = bool(record.get("expected_found", True))
    recall = (len(expected_documents & retrieved_documents) / len(expected_documents)) if expected_documents else None
    citation_ok = None
    if expected_found and expected_documents:
        citation_ok = bool(expected_documents & cited_documents)
        expected_clause = record.get("expected_clause")
        if expected_clause:
            citation_ok = citation_ok and any(
                expected_clause.casefold() in " ".join(filter(None, (citation.clause, citation.section))).casefold()
                for citation in response.citations
            )
    return {
        "question": record["question"], "expected_found": expected_found,
        "actual_found": response.found, "recall_at_20": recall,
        "citation_correct": citation_ok, "refusal_correct": response.found == expected_found,
        "latency_ms": round(latency_ms, 2),
    }


def summarize(rows: list[dict[str, Any]]) -> dict[str, float | int | None]:
    """Tổng hợp Recall@20, citation accuracy, refusal accuracy và p95."""
    recall_values = [row["recall_at_20"] for row in rows if row["recall_at_20"] is not None]
    citation_values = [row["citation_correct"] for row in rows if row["citation_correct"] is not None]
    refusals = [row["refusal_correct"] for row in rows]
    return {
        "questions": len(rows),
        "recall_at_20": round(sum(recall_values) / len(recall_values), 4) if recall_values else None,
        "citation_accuracy": round(sum(citation_values) / len(citation_values), 4) if citation_values else None,
        "refusal_accuracy": round(sum(refusals) / len(refusals), 4) if refusals else None,
        "p95_latency_ms": round(percentile_95([float(row["latency_ms"]) for row in rows]), 2),
    }


def load_dataset(path: Path) -> list[dict[str, Any]]:
    """Đọc JSONL, bỏ dòng trắng và kiểm tra trường question."""
    rows = []
    for line_number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), start=1):
        if not line.strip():
            continue
        record = json.loads(line)
        if not isinstance(record.get("question"), str) or not record["question"].strip():
            raise ValueError(f"Dòng {line_number} thiếu question hợp lệ")
        rows.append(record)
    if not rows:
        raise ValueError("Bộ câu hỏi đang rỗng; cần dữ liệu chuẩn hóa từ tài liệu chính thức")
    return rows


def write_reports(rows: list[dict[str, Any]], output_dir: Path) -> tuple[Path, Path]:
    """Ghi CSV chi tiết và báo cáo Markdown có timestamp."""
    output_dir.mkdir(parents=True, exist_ok=True)
    timestamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    csv_path = output_dir / f"eval-{timestamp}.csv"
    md_path = output_dir / f"eval-{timestamp}.md"
    fields = list(rows[0].keys())
    with csv_path.open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)
    summary = summarize(rows)
    md_path.write_text(
        "# Báo cáo đánh giá RAG\n\n"
        f"- Thời điểm UTC: {timestamp}\n"
        f"- Số câu: {summary['questions']}\n"
        f"- Recall@20: {summary['recall_at_20']}\n"
        f"- Độ đúng citation: {summary['citation_accuracy']}\n"
        f"- Độ đúng từ chối: {summary['refusal_accuracy']}\n"
        f"- p95 latency (ms): {summary['p95_latency_ms']}\n\n"
        "Các chỉ số phụ thuộc bộ câu hỏi và tài liệu đã nạp; không dùng làm bảo đảm chất lượng ngoài tập đánh giá.\n",
        encoding="utf-8",
    )
    return csv_path, md_path


def main() -> int:
    """Chạy đánh giá local; cần cấu hình model và dịch vụ đã khởi động."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dataset", type=Path, default=ROOT / "eval" / "questions.jsonl")
    parser.add_argument("--output", type=Path, default=ROOT / "eval" / "reports")
    args = parser.parse_args()
    try:
        records = load_dataset(args.dataset)
        from app.services.chat_factory import get_rag_service

        service = get_rag_service()
        rows = [evaluate_record(service, record) for record in records]
        csv_path, md_path = write_reports(rows, args.output)
        print(f"Đã ghi {csv_path} và {md_path}")
        print(json.dumps(summarize(rows), ensure_ascii=False, indent=2))
        return 0
    except Exception as exc:
        print(f"Đánh giá thất bại: {type(exc).__name__}: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
