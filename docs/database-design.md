# Thiết kế cơ sở dữ liệu

## Bổ sung hội thoại — 15/11/2026

Migration `0002_chat_conversations` thêm `qa_history.conversation_id` (VARCHAR(36), nullable, có index) và `response_data` (JSON, nullable). Dữ liệu cũ được backfill conversation_id = history_id; mỗi câu hỏi cũ trở thành một hội thoại riêng, không bị xóa. Các lượt hỏi tiếp dùng chung conversation_id. Đây là định danh nhóm, chưa phải FK tới một bảng conversations riêng.

response_data giữ snapshot found/answer/citations, source_kind và thời điểm saved_at để khôi phục câu trả lời, nguồn và thứ tự trong cùng giây. Citation file cá nhân chỉ giữ trong snapshot vì chunk tạm không có trong bảng chunks; không tạo FK không hợp lệ. Không lưu lại file gốc. Quyền truy cập hội thoại luôn lọc user_id từ user đã xác thực; retention tiếp tục áp dụng theo thời điểm từng lượt hỏi.

Các thay đổi schema được quản lý bằng Alembic trong `backend/alembic/versions`.

| Bảng | Trường chính | Mục đích |
|---|---|---|
| `app_users` | `user_id`, `username`, `password_hash`, `role` | Admin khởi tạo qua script; sinh viên tự đăng ký, mật khẩu băm bcrypt |
| `documents` | `document_id`, metadata văn bản, `effective_status`, `processing_status`, `replaces_document_id` | Metadata nghiệp vụ và hai trạng thái độc lập |
| `chunks` | `chunk_id`, `document_id`, trang, section, clause, nội dung, `vector_id` | Metadata có thể trích dẫn trong MySQL |
| `qa_history` | `history_id`, `user_id`, `answer_id`, question, answer, `created_at` | Lịch sử riêng của người dùng đã xác thực |
| `citations` | `answer_id`, tùy chọn `history_id`, `chunk_id`, rank, score | Nguồn đã gắn cho câu trả lời |
| `feedback` | `feedback_id`, `answer_id`, tùy chọn `history_id`, rating, comment | Đánh giá câu trả lời kể cả câu hỏi khách |

Vector dense/sparse và payload tìm kiếm nằm trong Qdrant. Payload chứa `document_id`, `chunk_id`, nội dung, nguồn, trang, Điều/Khoản và `is_active`; metadata pháp lý đầy đủ vẫn nằm trong MySQL.

## Cài đặt schema và admin

Từ thư mục `backend` sau khi tạo `.env` ở thư mục gốc:

```powershell
python -m alembic upgrade head
python -m app.scripts.create_admin
```

Script admin lấy `ADMIN_USERNAME` và `ADMIN_PASSWORD` từ cấu hình, chỉ tạo nếu username chưa có và không ghi mật khẩu ra log.

## Sao lưu và khôi phục demo

Sao lưu hàng ngày:

```powershell
docker compose exec -T mysql sh -c 'exec mysqldump -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE"' > backup.sql
```

Khôi phục vào database demo đã chọn:

```powershell
Get-Content backup.sql | docker compose exec -T mysql sh -c 'exec mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE"'
```

Không lưu file backup trong Git; cần bảo vệ backup như dữ liệu quản trị.
