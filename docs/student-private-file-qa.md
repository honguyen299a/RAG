# Hỏi đáp từ tệp cá nhân của sinh viên

## Mục tiêu

Khách vẫn hỏi đáp bằng văn bản không cần đăng nhập. Chỉ tài khoản sinh viên đã đăng nhập mới được đính kèm PDF, Word (.docx) hoặc ảnh. Hệ thống đọc nội dung tệp, truy xuất đoạn phù hợp, trả lời kèm tên tệp và vị trí nguồn khi có, rồi xóa bản tạm. Tệp không được nhập vào kho văn bản quản trị.

## Sử dụng

1. Đăng nhập bằng tài khoản sinh viên đã được cấp.
2. Chọn **Đính kèm PDF, Word hoặc ảnh** ở giao diện chat.
3. Nhập câu hỏi về nội dung tệp, gửi và xem câu trả lời cùng nguồn.

Hỗ trợ PDF, Word DOCX và ảnh PNG, JPG/JPEG, TIFF, BMP; tối đa 20 MB mỗi tệp. PDF giới hạn 150 trang. Ảnh được ghi nguồn là trang 1; PDF giữ số trang gốc. DOCX đọc đoạn văn, heading và bảng nhưng không có số trang cố định. Với Word .doc cũ, hãy dùng Save As để lưu thành .docx; ảnh nhúng trong DOCX chưa được OCR.

## API và riêng tư

`POST /api/chat/file` yêu cầu bearer token của tài khoản có role `student`. Khách vẫn dùng `POST /api/chat` để hỏi bằng văn bản; `GET /api/history` cũng chỉ dành cho sinh viên đăng nhập. Tài khoản admin không truy cập được các endpoint riêng của sinh viên.

Tệp được lưu trong thư mục tạm của hệ điều hành và xóa sau request, kể cả khi xử lý lỗi. Nội dung và vector chỉ nằm trong bộ nhớ của request, không tạo bản ghi tài liệu/chunk hay vector Qdrant. Hỏi đáp file chỉ dùng Ollama local.

Ảnh và PDF scan cần cài Tesseract OCR cùng dữ liệu tiếng Việt `vie` và tiếng Anh `eng`. Xem phần OCR bên dưới để cấu hình.

## Tạo tài khoản sinh viên

Sinh viên có thể đăng ký tại `/student/register`, sau đó đăng nhập ở `/login`. Người vận hành cũng có thể chạy `python -m app.scripts.create_student` từ thư mục `backend`; mật khẩu nhập kín, tối thiểu 12 ký tự.

## OCR ảnh và PDF scan

Cài Tesseract OCR và dữ liệu ngôn ngữ tiếng Việt/Anh rồi cấu hình `.env`:

```env
OCR_LANGUAGES=vie+eng
TESSERACT_CMD=tesseract
TESSDATA_DIR=
```

Nếu `tesseract.exe` không nằm trong `PATH`, đặt `TESSERACT_CMD` thành đường dẫn đầy đủ. Tài liệu: [Tesseract](https://tesseract-ocr.github.io/tessdoc/Installation.html), [PyMuPDF OCR](https://pymupdf.readthedocs.io/en/latest/ocr/index.html).
