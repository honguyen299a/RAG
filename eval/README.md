# Bộ đánh giá

Đặt câu hỏi chuẩn hóa trong `questions.jsonl`, mỗi dòng là một object:

```json
{"question":"Câu hỏi chuẩn","expected_found":true,"expected_document_ids":["UUID tài liệu"],"expected_clause":"Điều 5","reference_answer":"Đáp án được đối chiếu với văn bản"}
```

Với câu ngoài phạm vi hoặc thiếu căn cứ, đặt `expected_found:false` và `expected_document_ids:[]`. Với câu về phiên bản, ghi ID tài liệu đang hiệu lực và Điều/Khoản đúng. Chỉ thêm ground truth sau khi người đánh giá đối chiếu PDF/DOCX chính thức. Không điền dữ liệu quy chế suy đoán.

Chạy từ thư mục gốc sau khi môi trường backend, MySQL, Qdrant, model và Gemini sẵn sàng:

```powershell
cd backend
python ..\eval\run_eval.py
```

Script tạo CSV chi tiết và báo cáo Markdown trong `eval/reports`. Mục tiêu theo yêu cầu dự án là tối thiểu 50 câu: 30 có căn cứ, 10 ngoài phạm vi, 10 về phiên bản/bảng. Đã có PDF sổ tay sinh viên 2024 và một số câu hỏi đối chiếu dự thảo trong `draft-questions.md`. Cần xác minh tính hiện hành và nhập tài liệu để lấy UUID trước khi hoàn thiện ground truth.
