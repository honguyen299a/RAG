# Hướng dẫn sử dụng

## Tài liệu cá nhân và ghim cuộc trò chuyện

Đăng nhập sinh viên, nhấn dấu **+** trong ô nhập câu hỏi rồi chọn tệp PDF, Word hoặc ảnh. Tệp được lưu trong MySQL theo tài khoản. Chọn **Tài liệu của tôi** trên thanh bên để mở trang danh sách, chọn **Hỏi về tệp** để đặt câu hỏi hoặc dùng nút thùng rác để xóa. Mỗi tệp tối đa 20 MB theo cấu hình mặc định. Tệp đã tải trong các phiên cũ trước khi có tính năng này không tự xuất hiện trong kho.

Ở **Trò chuyện gần đây**, nhấn dấu ba chấm bên phải cuộc trò chuyện để ghim, bỏ ghim hoặc xóa. Lịch sử, kể cả cuộc trò chuyện đã ghim, vẫn chịu thời hạn lưu lịch sử đã cấu hình. Việc xóa tệp không xóa lịch sử câu hỏi và câu trả lời đã lưu.

Tệp cá nhân không được đưa vào kho quy chế chung hoặc Qdrant; khi hỏi, hệ thống xử lý tệp bằng Ollama local. Nội dung tệp được lưu lâu dài trong cơ sở dữ liệu cho đến khi người dùng xóa; cần bảo vệ và sao lưu MySQL phù hợp.

## Khởi động demo

1. Cài Python 3.11, Node.js 20 trở lên và Docker Desktop.
2. Sao chép `.env.example` thành `.env`; thay các mật khẩu/secret mẫu, điền Gemini API key và chọn thiết bị embedding phù hợp.
3. Từ thư mục gốc chạy `docker compose up -d`.
4. Trong terminal backend: `cd backend`, tạo và kích hoạt môi trường ảo, cài PyTorch theo thiết bị/CUDA của máy rồi `pip install -r requirements.txt`.
5. Chạy `python -m alembic upgrade head`, sau đó `python -m app.scripts.create_admin`.
6. Khởi động API bằng `python run.py`; mở `http://localhost:8000/docs` để kiểm tra API.
7. Trong terminal khác chạy `cd frontend`, `npm install`, `npm start`; mở `http://localhost:4200`.

`/health` là endpoint liveness. BGE-M3 được tải ở lần hỏi đầu; GPU/VRAM, cấu hình model, kết nối Qdrant và Gemini cần sẵn sàng để chat hoạt động. Có thể đặt `EMBEDDING_DEVICE=cpu` và `RERANKER_DEVICE=cpu` để chạy thử khi không có CUDA, đổi lại tốc độ thấp hơn.

## Sinh viên

Trang hỏi đáp vừa chiều cao màn hình; ô nhập luôn nằm ở đáy vùng chat, hội thoại cuộn độc lập phía trên. Phần chào và câu hỏi gợi ý chỉ xuất hiện khi bắt đầu cuộc trò chuyện mới và tự ẩn ngay khi bạn gửi câu hỏi đầu tiên. Không cần cuộn trang để tìm ô nhập.

Sinh viên đã đăng nhập sẽ thấy **Trò chuyện gần đây** trong sidebar. Bấm một cuộc trò chuyện để xem lại câu hỏi, câu trả lời và nguồn đã lưu, rồi nhập câu hỏi tiếp theo. Các lượt mới được lưu vào cùng cuộc trò chuyện; câu hỏi đầu tiên dùng làm tiêu đề. Chọn **Cuộc trò chuyện mới** để bắt đầu chủ đề khác. Có thể mở lại từ liên kết **Mở cuộc trò chuyện và hỏi tiếp** ở trang Lịch sử. Chỉ tài khoản sở hữu mới được đọc và tiếp tục hội thoại.

Ngữ cảnh hỏi tiếp sử dụng tối đa 4 lượt gần nhất. Lịch sử trước bản cập nhật được giữ và mỗi câu hỏi cũ là một cuộc trò chuyện riêng. Nguồn của câu trả lời cũ có trước bản cập nhật có thể chưa được khôi phục đầy đủ. File cá nhân không lưu lại: cần đính kèm lại để hỏi tiếp về file; nội dung hỏi file cũ không được tự gửi sang LLM của kho quy chế.

1. Mở trang Tra cứu, nhập câu hỏi hoặc chọn gợi ý.
2. Đọc câu trả lời và mở thông tin tài liệu/trang/Điều/Khoản ở phần Nguồn tham khảo.
3. Nếu hệ thống báo chưa đủ căn cứ, hãy tra văn bản chính thức hoặc liên hệ đơn vị phụ trách.
4. Có thể gửi đánh giá hữu ích/chưa hữu ích. Câu hỏi không yêu cầu đăng nhập.

Thông tin chỉ mang tính tham khảo; vui lòng đối chiếu văn bản chính thức hoặc liên hệ đơn vị phụ trách.

## Quản trị viên

1. Chọn **Đăng nhập**, dùng tài khoản admin đã khởi tạo qua script. Hệ thống tự chuyển vào trang quản lý tài liệu. Mục quản lý chỉ xuất hiện trên thanh điều hướng sau khi đăng nhập admin.
2. Tải PDF có lớp văn bản hoặc DOCX (tối đa 20 MB), nhập tiêu đề và ngày hiệu lực.
3. Theo dõi trạng thái UPLOADED → PROCESSING → READY hoặc FAILED trong danh sách.
4. Cập nhật tên hoặc vô hiệu hóa văn bản. Văn bản bị vô hiệu hóa được giữ lại nhưng không còn dùng cho truy xuất hiện hành.

PDF scan được cảnh báo vì OCR không nằm trong MVP. Hãy dùng bản PDF có lớp văn bản hoặc DOCX.

## Bảo trì

Chạy `python -m pytest tests/ -v --tb=short` từ thư mục `backend`. Lịch sử hỏi đáp được dọn định kỳ sau 90 ngày khi tính năng lịch sử bật. Sao lưu MySQL hàng ngày và giữ backup ngoài Git.

## Tài khoản sinh viên

Khách truy cập vẫn có thể hỏi đáp bằng văn bản nhưng không thấy nút tải tệp và không xem được lịch sử. Tài khoản sinh viên đã đăng nhập mới được dùng PDF/ảnh trong câu hỏi và mở mục Lịch sử. Tệp chỉ xử lý tạm thời theo hướng dẫn ở `student-private-file-qa.md`.

Chọn **Đăng nhập → Đăng ký sinh viên** hoặc mở `/student/register`. Nhập tên đăng nhập 3–120 ký tự (chữ không dấu, số và `. _ @ -`), mật khẩu ít nhất 12 ký tự, tối đa 72 byte UTF-8 và xác nhận mật khẩu. Tên đăng nhập mới được chuyển về chữ thường. Đăng ký thành công sẽ chuyển về trang đăng nhập chung `/login`. Tài khoản sinh viên đăng nhập sẽ vào trang hỏi đáp; tài khoản admin sẽ vào trang quản lý tài liệu. Tài khoản được lưu trong MySQL với vai trò `student`; đăng ký chưa xác minh mã sinh viên với hệ thống nhà trường.

Admin không có form đăng ký công khai. `ADMIN_USERNAME` và `ADMIN_PASSWORD` trong `.env` chỉ được script `python -m app.scripts.create_admin` dùng để khởi tạo tài khoản trong MySQL nếu chưa tồn tại. Đăng nhập luôn đọc tài khoản và hash mật khẩu từ MySQL; sửa `.env` không tự đổi mật khẩu admin đã có. Script `python -m app.scripts.create_student` vẫn dùng được khi cần tạo tài khoản từ terminal.
