# API

Swagger UI: `http://localhost:8000/docs`.

## Hội thoại và hỏi tiếp

- `GET /api/history/conversations` (student): tối đa 50 hội thoại gần đây, gồm conversation_id, title, updated_at, turn_count.
- `GET /api/history/conversations/{conversation_id}` (student): các lượt hỏi đáp theo thứ tự, kèm result (ChatResponse), source_kind. Hội thoại không có/không thuộc tài khoản trả 404.
- `POST /api/chat`: nhận thêm conversation_id tùy chọn; bỏ trống để tạo hội thoại mới. Backend kiểm tra sở hữu rồi sử dụng tối đa 4 lượt gần nhất, không nhận lịch sử do client tự gửi. Không dùng nội dung hỏi file riêng làm ngữ cảnh cho kho quy chế.
- `POST /api/chat/file`: multipart nhận thêm conversation_id tùy chọn; phải đính kèm lại file khi hỏi tiếp nội dung file.
- ChatResponse bổ sung conversation_id khi có lưu lịch sử. Muốn dùng các API mới cần chạy `python -m alembic upgrade head` và khởi động lại backend.

| Method | Endpoint | Xác thực | Tóm tắt |
|---|---|---|---|
| GET | `/health` | Không | Liveness, phiên bản Python và CUDA |
| POST | `/api/auth/login` | Không | Đăng nhập admin/sinh viên, JWT; lỗi sai thông tin dùng cùng thông báo |
| POST | `/api/auth/register` | Không | Đăng ký student, 201; tối đa 5 yêu cầu/phút/IP |
| POST | `/api/documents` | Admin | Upload PDF/DOCX, tối đa 20 MB; trả 202 và `document_id` |
| GET | `/api/documents` | Admin | Danh sách và trạng thái xử lý/hiệu lực |
| GET | `/api/documents/{id}` | Admin | Metadata tài liệu |
| PATCH | `/api/documents/{id}` | Admin | Cập nhật metadata hoặc liên kết văn bản thay thế |
| POST | `/api/documents/{id}/deactivate` | Admin | Đánh dấu hết hiệu lực và lọc vector khỏi truy xuất |
| POST | `/api/chat` | Không bắt buộc | Hỏi đáp; tối đa 10 request/phút/IP |
| GET | `/api/history` | Bearer | Lịch sử chỉ của tài khoản hiện tại, nếu bật |
| POST | `/api/feedback` | Không | Gửi rating 0/1 gắn `answer_id` |

## Đăng ký sinh viên

`POST /api/auth/register` nhận JSON:

```json
{"username":"sv20260001","password":"your-password-123","password_confirmation":"your-password-123"}
```

Tên đăng nhập được trim/chuyển chữ thường, dài 3–120 ký tự ASCII gồm chữ, số và `. _ @ -`, bắt đầu bằng chữ/số. Mật khẩu 12–72 ký tự và không quá 72 byte UTF-8, xác nhận phải khớp. Không nhận `role` hay trường ngoài schema. Server băm bcrypt và lưu MySQL với role student; không tự cấp token sau đăng ký. Response 201: `{"username":"sv20260001","role":"student"}`. Trùng tên trả 409, dữ liệu sai trả 422, quá giới hạn trả 429 với Retry-After. Limiter nằm trong RAM, tách khỏi chat. Chưa có xác minh danh tính sinh viên qua email hoặc hệ thống nhà trường.

## Hỏi đáp

Request:

```json
{"question":"Điều kiện xét học bổng là gì?"}
```

Response tìm được căn cứ có `found`, `answer`, `citations`, `answer_id` và `history_id` tùy chọn. Mỗi citation chứa `document_name`, `page_number`, `section`, `clause`, `rank` và `score`. Khi thiếu căn cứ, API trả HTTP 200 với `found: false`, câu trả lời thông báo chưa đủ căn cứ và danh sách citation rỗng. Lỗi giới hạn trả HTTP 429 kèm `Retry-After`.

## Upload

`multipart/form-data`: `file`, `title` (bắt buộc), `version`, `issue_date`, `effective_from`, `effective_to`, `replaces_document_id`, `issuing_authority`. Phản hồi 202: `document_id`, `processing_status`. Gọi `GET /api/documents/{id}` để theo dõi đến READY hoặc FAILED.

## Lỗi

Lỗi ứng dụng có cấu trúc `{ "error_code", "message", "detail" }`. Lỗi nội bộ không trả stack trace hoặc thông tin bí mật. Mỗi phản hồi có `X-Request-ID` để đối chiếu log.
