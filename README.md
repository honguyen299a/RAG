# Hệ thống Hỏi đáp Quy chế Sinh viên — Trường ĐH Quy Nhơn

> **Lưu ý:** Thông tin chỉ mang tính tham khảo; vui lòng đối chiếu văn bản chính thức hoặc liên hệ đơn vị phụ trách.

## Giới thiệu

Hệ thống RAG (Retrieval-Augmented Generation) hỗ trợ sinh viên hỏi đáp về:
- Quy chế đào tạo
- Học phí, học bổng
- Điểm rèn luyện
- Các quy định liên quan

## Kiến trúc tổng quan

```
Frontend (Angular) ──► Backend (FastAPI) ──► Qdrant (Vector DB)
                              │                    │
                              └──► MySQL (Metadata) ◄──┘
                              │
                              └──► Gemini API (LLM)
                              │
                      BGE-M3 (Embedding + Sparse)
                      BGE-Reranker-v2-M3 (Reranker)
```

## Yêu cầu hệ thống

| Thành phần | Yêu cầu tối thiểu |
|------------|-------------------|
| Python | 3.11+ |
| GPU | NVIDIA RTX 3050 4 GB VRAM (fp16) |
| RAM | 16 GB |
| Docker | 24+ |
| Node.js | Phiên bản được Angular 21 hỗ trợ |

## Cài đặt nhanh

### AI chạy cục bộ với Ollama

Mặc định backend dùng Ollama để tạo câu trả lời. Khi Ollama và model đã được cài, không cần điền Gemini API key và câu hỏi không dùng quota Gemini.

```powershell
ollama list
ollama run qwen3:4b-instruct
```

Trong `.env`, cấu hình `LLM_PROVIDER=ollama`, `OLLAMA_BASE_URL=http://localhost:11434` và `OLLAMA_MODEL_NAME=qwen3:4b-instruct`. Model embedding BGE-M3 là thành phần riêng của RAG; lần đầu cần tải model và có thể mất vài phút.

Để dùng Gemini, đổi `LLM_PROVIDER=gemini`, điền `GEMINI_API_KEY` và `GEMINI_MODEL_NAME`.

### 1. Clone và cấu hình

```bash
git clone <repo-url>
cd student-regulations-rag
cp .env.example .env
# Chỉnh sửa .env — đặc biệt: GEMINI_API_KEY, MYSQL_PASSWORD, JWT_SECRET_KEY
```

### 2. Khởi động cơ sở dữ liệu (Docker)

```bash
docker compose up -d
# Kiểm tra:
docker compose ps
```

### 3. Cài đặt backend

```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# Linux/macOS:
source .venv/bin/activate

# Cài PyTorch trước (CUDA 12.1):
pip install torch --index-url https://download.pytorch.org/whl/cu121

# Cài các thư viện còn lại:
pip install -r requirements.txt

# Tạo schema và tài khoản quản trị (sau khi database sẵn sàng):
python -m alembic upgrade head
python -m app.scripts.create_admin
```

### 4. Chạy backend

```bash
cd backend
python run.py
# Mở: http://localhost:8000/docs
```

### 5. Kiểm tra GPU

```python
# Trong terminal Python:
import torch
print(torch.cuda.is_available())       # True nếu GPU sẵn sàng
print(torch.cuda.get_device_name(0))   # Tên GPU
```

### 6. Chạy test

```bash
cd backend
pytest tests/ -v --tb=short
```

## Cấu trúc thư mục

```
student-regulations-rag/
├── backend/
│   ├── app/
│   │   ├── main.py          # Điểm khởi động FastAPI
│   │   ├── config.py        # Cấu hình (pydantic-settings)
│   │   ├── core/            # security, rate_limit, logging, exceptions
│   │   ├── api/             # Routers: health, auth, documents, chat, feedback
│   │   ├── schemas/         # Pydantic schemas (request/response)
│   │   ├── models/          # SQLAlchemy models
│   │   ├── database/        # MySQL + Qdrant repositories
│   │   ├── ingestion/       # Trích xuất và phân đoạn tài liệu
│   │   ├── services/        # Logic nghiệp vụ
│   │   └── prompts/         # Prompt templates
│   ├── alembic/             # Database migrations
│   ├── tests/               # Pytest tests
│   └── requirements.txt
├── frontend/                # Angular app
├── eval/                    # Bộ câu hỏi đánh giá + script
├── data/                    # Tài liệu upload (gitignore)
├── docs/                    # Tài liệu kỹ thuật
├── docker-compose.yml
├── .env.example
└── README.md
```

## Biến môi trường quan trọng

| Biến | Mô tả | Bắt buộc |
|------|--------|----------|
| `GEMINI_API_KEY` | API key Gemini | ✅ |
| `GEMINI_MODEL_NAME` | Tên model Gemini cần dùng | ✅ |
| `MYSQL_PASSWORD` | Mật khẩu MySQL | ✅ |
| `JWT_SECRET_KEY` | Khóa ký JWT (≥32 ký tự) | ✅ |
| `APP_SECRET_KEY` | Khóa bí mật app (≥32 ký tự) | ✅ |
| `ADMIN_PASSWORD` | Mật khẩu tài khoản admin khởi tạo | ✅ |
| `EMBEDDING_DEVICE` | cuda hoặc cpu | - |
| `RERANKER_ENABLED` | true/false | - |

Xem `.env.example` để biết đầy đủ các biến.

## API Endpoints

| Method | URL | Mô tả | Auth |
|--------|-----|--------|------|
| GET | `/health` | Kiểm tra sức khỏe | Không |
| POST | `/api/auth/login` | Đăng nhập quản trị | Không |
| POST | `/api/documents` | Upload tài liệu | Admin |
| GET | `/api/documents` | Danh sách tài liệu | Admin |
| GET | `/api/documents/{id}` | Chi tiết tài liệu | Admin |
| PATCH | `/api/documents/{id}` | Cập nhật metadata | Admin |
| POST | `/api/documents/{id}/deactivate` | Vô hiệu hóa | Admin |
| POST | `/api/chat` | Hỏi đáp RAG | Không |
| GET | `/api/history` | Lịch sử hỏi đáp | Người dùng |
| POST | `/api/feedback` | Gửi phản hồi | Không |

Tài liệu Swagger: http://localhost:8000/docs

## Giới hạn

- Chỉ hỗ trợ PDF có lớp văn bản và DOCX (không OCR)
- Tối đa 20 MB mỗi file
- Giới hạn 10 yêu cầu hỏi đáp/phút/IP
- Admin được khởi tạo qua script từ `.env`, lưu trong MySQL; không có đăng ký admin công khai.
- Sinh viên tự đăng ký tại `/student/register`, sau đó đăng nhập để dùng lịch sử và hỏi tệp cá nhân. Đăng ký chưa xác minh danh tính với hệ thống nhà trường.

## Lịch sử phát triển

| Giai đoạn | Nội dung | Trạng thái |
|-----------|----------|------------|
| 0 | Khung dự án, /health, cấu hình, logging | ✅ |
| 1 | Ingestion PDF/DOCX, làm sạch và chunking | ✅ |
| 2 | BGE-M3 dense/sparse, Qdrant hybrid/RRF, reranker tùy chọn | ✅ |
| 3 | Gemini JSON, ngưỡng căn cứ, citation backend, API chat | ✅ |
| 4 | MySQL/Alembic, admin/JWT, ingestion nền, metadata hiệu lực, history/feedback | ✅ |
| 5 | Angular chat/admin, interceptor và route guard | ✅ |
| 6 | Eval runner và tài liệu | 🟡 Bộ ground truth 50 câu chờ tài liệu quy chế chính thức |

Model embedding/reranker được tải lười ở lần sử dụng đầu tiên và giữ lại trong tiến trình để tránh tải lặp; liveness `/health` vẫn hoạt động khi model chưa tải. Xem [docs/implementation-progress.md](docs/implementation-progress.md) để biết các kiểm tra đã chạy và giới hạn môi trường.

### Frontend Angular

```powershell
cd frontend
npm install
npm start
```

Giao diện phát triển tại `http://localhost:4200`; production dùng API cùng origin ở `/api`.

## Liên hệ

Đồ án học phần — Trường Đại học Quy Nhơn

