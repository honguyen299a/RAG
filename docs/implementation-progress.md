# Tiến độ triển khai

## Đính kèm Word trong chat — 2026-11-15

- Bổ sung DOCX vào bộ chọn tệp và validation frontend/backend của hỏi đáp sinh viên; giữ PDF, PNG/JPG/JPEG/TIFF/BMP và giới hạn 20 MB. Word .doc cũ cần chuyển sang .docx.
- Kiểm tra cấu trúc gói DOCX, dùng DocumentParser hiện có để đọc đoạn văn/heading/bảng, dọn file tạm sau xử lý. DOCX không có số trang cố định; chưa OCR ảnh nhúng trong Word.
- Thêm kiểm thử dùng DOCX thật với nội dung văn bản và bảng; xác minh nguồn/tên file và dọn file tạm, từ chối ZIP giả DOCX. Frontend production build thành công.

## Thu gọn màn hình chat — 2026-11-15

- Bỏ nút “Lướt xuống”, tiêu đề lớn, các nhãn tính năng và thẻ giới thiệu bên phải; giữ lời chào ngắn cùng gợi ý khi chưa có lượt hỏi.
- Vùng chat dùng chiều cao viewport (100dvh), composer là phần không cuộn ở đáy; chỉ danh sách tin nhắn cuộn. Mobile trừ chiều cao thanh điều hướng 60px, có safe-area padding.
- Lời chào/gợi ý ẩn ngay khi gửi câu hỏi hoặc mở hội thoại đã lưu. Cuộn tự động chỉ tác động vùng tin nhắn, không kéo cả trang.
- Frontend production build thành công; cảnh báo NG8011 của nút upload admin vẫn là cảnh báo cũ.
- Đã render và kiểm tra ở desktop 1440×900 và mobile 390×844. Với câu trả lời dài giả lập (không gửi backend), body giữ đúng chiều cao viewport, vùng tin nhắn cuộn riêng và textarea vẫn nằm trọn màn hình; lời chào/gợi ý ẩn sau khi gửi.

## Sidebar hội thoại và hỏi tiếp — 2026-11-15

- Thêm nút cuộn đến ô nhập khi ô nhập chưa nhìn thấy, sidebar hội thoại gần đây và nút tạo cuộc trò chuyện mới; mở lại từ sidebar/trang lịch sử và hỏi tiếp trong cùng nhóm.
- Thêm migration `0002_chat_conversations`: conversation_id và response_data JSON. Đã áp dụng trên MySQL hiện tại, giữ lịch sử cũ. Thêm API danh sách/chi tiết hội thoại, kiểm tra quyền sở hữu khi mở hoặc hỏi tiếp.
- Ngữ cảnh tối đa 4 lượt; nguồn mới vẫn lấy từ retrieval. Lưu snapshot citation của tệp tạm thay vì FK không tồn tại; tệp gốc không được giữ. Không tự gửi ngữ cảnh file riêng sang provider của kho quy chế.
- Kiểm tra: 97 test backend đạt, Ruff đạt; frontend production build thành công (còn cảnh báo NG8011 có sẵn ở nút upload admin). Kiểm tra truy vấn nhóm hội thoại trên MySQL thành công.

## Đăng ký sinh viên — 2026-11-15

- Thêm `/student/register`, liên kết từ trang đăng nhập sinh viên và thông báo thành công sau đăng ký. Form kiểm tra tên đăng nhập, mật khẩu tối thiểu 12 ký tự / tối đa 72 byte UTF-8 và xác nhận mật khẩu.
- Thêm `POST /api/auth/register`: lưu tài khoản vào MySQL, băm bcrypt, chỉ tạo role student, từ chối trường role do client gửi, xử lý trùng tên và giới hạn 5 yêu cầu/phút/IP trong RAM. Dùng bảng app_users hiện có, không cần migration.
- Giữ cơ chế admin: script tạo từ .env nếu chưa tồn tại; đăng nhập kiểm tra hash trong MySQL. Không thêm form đăng ký admin. Đăng ký sinh viên chưa xác minh danh tính với hệ thống nhà trường.
- Kiểm tra riêng đăng ký/xác thực: 14 test đạt trên SQLite biệt lập; toàn bộ backend: 91 test đạt; Ruff đạt; frontend production build thành công. Angular còn cảnh báo NG8011 ở nút upload trang admin có từ trước. Chưa kiểm thử tương tác trình duyệt hoặc tạo tài khoản thử trong MySQL thật trong lượt này.

## Kiểm tra và cập nhật ngày 2026-11-07

- Bước làm sạch chỉ xét dòng đầu/cuối của block văn bản trên các trang khác nhau; giữ nguyên dòng trùng ở giữa nội dung và block bảng. Đã bổ sung kiểm thử chống xóa nhầm; toàn bộ backend đạt 77 test.
- PDF sổ tay sinh viên 2024 hiện có trong `data/uploads`: 123 trang, 122 trang có lớp chữ. Bộ `eval/questions.jsonl` vẫn trống. Xem `eval/draft-questions.md` để đối chiếu các câu hỏi dự thảo; chưa xác minh tính hiện hành và chưa có UUID tài liệu được nạp.
- Ollama phản hồi và đã có model `qwen3:4b-instruct`. Docker Desktop chưa kết nối được engine trong lần kiểm tra, nên chưa xác minh được MySQL, Qdrant và luồng RAG end-to-end.
- Backend `/health` và `/docs` hoạt động khi chạy không bật reload. Frontend build thành công. CUDA không khả dụng trong lần kiểm tra; cấu hình embedding đang dùng CPU.
- Các mục kiểm chứng và giới hạn bên dưới là ghi nhận lịch sử ngày 2026-11-05, không nhất thiết phản ánh trạng thái hiện tại. Mã hiện có hỗ trợ OCR tùy chọn qua Tesseract; chưa kiểm tra OCR thực tế trong lượt này.

Ngày cập nhật: 2026-11-05

## Đã thực hiện

| Giai đoạn | Phần đã hoàn thành |
|---|---|
| 0 | Khung backend, cấu hình môi trường, logging có che thông tin nhạy cảm, exception handler, `/health`, Docker Compose cho MySQL/Qdrant và hướng dẫn chạy. |
| 1 | Trích xuất PDF theo trang, bảng PDF cơ bản, DOCX, cảnh báo PDF scan, chuẩn hóa NFC và dọn header/số trang; chunking theo Chương/Điều/Khoản. |
| 2 | Interface embedder/vector/reranker; BGE-M3 dense+sparse, Qdrant upsert/hybrid RRF/active filter, reranker tùy chọn, top-k và ngưỡng truy xuất. |
| 3 | Gemini JSON có cấu trúc, timeout/retry, prompt coi tài liệu là dữ liệu không tin cậy, chat API, từ chối khi thiếu căn cứ và citation do backend tạo. |
| 4 | SQLAlchemy models, Alembic migration chạy trên MySQL, repository, JWT/admin, khóa đăng nhập, upload nền 202, thay thế/vô hiệu hóa, hiệu lực theo ngày, lịch sử 90 ngày và feedback. |
| 5 | Angular standalone/Material: chat, citation, feedback, đăng nhập/quản lý tài liệu, interceptor và route guard. Build production đã chạy thành công. |
| 6 | Tài liệu kiến trúc, database, API, hướng dẫn; eval runner xuất CSV/Markdown cho Recall@20, citation, refusal và p95. |

## Kiểm chứng

- Backend: `68 passed`; Ruff: `All checks passed`; Python compileall: đạt. Có 10 trường hợp prompt injection trong bộ test.
- Frontend: `npm install` hoàn tất; `npm run build` thành công, bundle production tại `frontend/dist/student-regulations-rag-ui`.
- CSDL: `alembic upgrade head` chạy thành công trên MySQL 8; container MySQL healthy ở `localhost:3307`.
- Vector DB: Qdrant healthy ở `localhost:6333`; `GET /healthz` trả HTTP 200. Healthcheck Compose dùng TCP REST vì image Qdrant không có `curl`.
- `docker compose --env-file .env.compose.local config --quiet`: đạt.
- Bộ test pytest có 5 cảnh báo deprecation từ PyMuPDF/SWIG; không có test thất bại.

## Dữ liệu đánh giá còn thiếu

`data/uploads` chỉ chứa `.gitkeep`, nên `eval/questions.jsonl` hiện để trống. Chưa thể lập bộ chuẩn tối thiểu 50 câu có đáp án, tài liệu, trang và Điều/Khoản; không tự tạo dữ liệu quy chế giả. Eval runner đã có nhưng chưa thể đo các chỉ số chất lượng trên bộ chuẩn.

## Giới hạn và việc cần làm khi có dữ liệu thật

- Nạp 2–3 quy chế chính thức vào `data/uploads`, sau đó tạo bộ câu hỏi chuẩn có đối chiếu người dùng và chạy eval.
- Chưa chạy end-to-end với Gemini thật hoặc tải BGE-M3/reranker vào RTX 3050; cần API key hợp lệ và cài model dependencies/weights để xác minh VRAM, latency, ngưỡng 0.35 và mục tiêu p95.
- Chunk size hiện ước lượng theo số từ, không theo tokenizer BGE-M3.
- Lịch sử, rate limit và khóa đăng nhập hiện lưu trong bộ nhớ, phù hợp một backend worker; triển khai nhiều worker cần Redis/kho chia sẻ.
- OCR chưa thuộc MVP. MySQL và Qdrant không có transaction phân tán; ingestion dùng bù trừ và log lỗi khi bù trừ thất bại.
- HTTPS, backup MySQL định kỳ và khôi phục backup cần cấu hình khi triển khai môi trường demo/công khai.

## Tệp được cập nhật trong lượt hoàn thiện

- `docker-compose.yml`: healthcheck Qdrant không còn phụ thuộc `curl` không có trong image.
- `frontend/angular.json`: thêm trường phiên bản workspace bắt buộc để Angular CLI đọc cấu hình.
- `frontend/package-lock.json`: khóa dependency sau cài đặt thành công.
- `backend/app/prompts/rag_prompt.py`, `backend/tests/test_prompt_injection.py`: đóng gói câu hỏi/nguồn bằng JSON và kiểm tra 10 mẫu prompt injection như dữ liệu không đáng tin.
- `README.md`: cập nhật yêu cầu biến tên model Gemini và phiên bản Node tương thích.
- `docs/implementation-progress.md`: cập nhật kết quả kiểm chứng và giới hạn còn lại.
