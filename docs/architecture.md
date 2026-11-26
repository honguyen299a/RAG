# Kiến trúc

## Luồng hỏi đáp

```text
Angular → FastAPI /api/chat → BGE-M3 dense + sparse → Qdrant hybrid/RRF
                                  ↓                              ↓
                            ngưỡng liên quan          MySQL lọc hiệu lực
                                  ↓
                         BGE Reranker (tùy chọn)
                                  ↓ tối đa 5 chunk
                         Gemini JSON có cấu trúc
                                  ↓
               FastAPI gắn citation từ metadata chunk
```

Hệ thống bỏ qua Gemini nếu không có chunk đạt ngưỡng cấu hình. Nội dung truy xuất được coi là dữ liệu, không phải chỉ dẫn; mô hình được nhắc không làm theo prompt injection bên trong văn bản nguồn. LLM chỉ trả chỉ số các nguồn đã dùng. Backend tự tạo citation và chỉ chấp nhận các chỉ số hợp lệ.

## Luồng nạp tài liệu

1. API xác thực admin, kiểm tra phần mở rộng, chữ ký tệp và giới hạn 20 MB.
2. Tệp lưu bằng tên UUID; API trả HTTP 202 và tạo bản ghi `UPLOADED`.
3. Tác vụ nền chuyển trạng thái sang `PROCESSING`, trích xuất PDF/DOCX, chuẩn hóa, chunk và tạo embedding.
4. Vector được upsert vào Qdrant; metadata chunk cùng trạng thái `READY` được commit vào MySQL.
5. Nếu ingestion thất bại, hệ thống đánh dấu `FAILED`, xóa chunk MySQL và thử xóa vector của tài liệu.

Qdrant và MySQL không có transaction phân tán. Ingestion dùng bù trừ khi một phía lỗi; nếu chính thao tác dọn bù cũng gặp lỗi, log ghi mã tài liệu và loại lỗi để quản trị viên đối soát.

## Quy tắc hiệu lực

`processing_status` (UPLOADED, PROCESSING, READY, FAILED) độc lập với `effective_status` (ACTIVE, EXPIRED). Retrieval chỉ lấy tài liệu READY, ACTIVE, có `effective_from` không muộn hơn ngày hiện tại và `effective_to` trống hoặc chưa qua. Vô hiệu hóa đổi payload `is_active` trong Qdrant; vector không bị xóa.

## Thành phần thay thế được

Các interface `Embedder`, `VectorStore`, `Reranker`, `LLMClient` và `DocumentParser` cho phép thay adapter hoặc dùng mock trong test. Model embedding/reranker được khởi tạo lười và giữ trong singleton tiến trình để tránh tải lặp; model embedding tải ở yêu cầu đầu tiên thay vì làm `/health` phụ thuộc tải model.

## Triển khai demo

Docker Compose chỉ chạy MySQL và Qdrant. Backend chạy trên máy chủ GPU. Rate limit và khóa đăng nhập lưu trong bộ nhớ, phù hợp một tiến trình; khi chạy nhiều worker/replica cần chuyển chúng sang Redis hoặc một kho dùng chung.
