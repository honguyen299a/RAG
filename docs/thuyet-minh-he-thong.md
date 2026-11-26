# Thuyết minh công nghệ, mã nguồn và luồng hệ thống

Tài liệu mô tả mã nguồn hiện có; đường dẫn tính từ thư mục gốc dự án. Cấu hình thực tế có thể khác giá trị mặc định. Sơ đồ tổng quan nằm trong [uml-kien-truc.puml](uml-kien-truc.puml), mở bằng tiện ích hỗ trợ PlantUML. Mô tả mã không đồng nghĩa tất cả luồng đã được kiểm thử end-to-end.

## 1. Hệ thống làm gì?

Hệ thống sử dụng RAG: quản trị viên đưa tài liệu vào kho; hệ thống trích xuất, chia tài liệu thành đoạn (chunk), mã hóa và lập chỉ mục. Khi nhận câu hỏi, hệ thống tìm các đoạn liên quan, đưa chúng cho mô hình ngôn ngữ tạo câu trả lời và gắn nguồn. Sinh viên đăng nhập còn có thể hỏi về PDF hoặc ảnh cá nhân trong một yêu cầu riêng.

## 2. Ngôn ngữ, công cụ và thư viện

| Thành phần | Công nghệ | Vai trò |
|---|---|---|
| Ngôn ngữ | Python 3.11+, TypeScript, HTML, SCSS | Python cho backend và đánh giá; TypeScript/HTML/SCSS cho giao diện. |
| Định dạng | JSON/JSONL, YAML, Markdown, SQL | Dữ liệu API/đánh giá, cấu hình Compose, tài liệu và cơ sở dữ liệu. |
| Giao diện | Angular 21, Angular Material/CDK, RxJS, Node.js/npm | Giao diện, route, component, HTTP và công cụ build. |
| API | FastAPI, Uvicorn, python-multipart | Định nghĩa API, chạy server và nhận biểu mẫu/tệp multipart. |
| Cấu hình | Pydantic, pydantic-settings | Kiểm tra schema dữ liệu, đọc và xác thực cấu hình. |
| Dữ liệu quan hệ | MySQL 8, SQLAlchemy, Alembic, aiomysql/PyMySQL | Lưu dữ liệu nghiệp vụ, kết nối, ORM và migration schema. |
| Cơ sở dữ liệu vector | Qdrant, qdrant-client | Lưu vector và payload chunk, tìm kiếm hybrid. |
| Đọc tài liệu | PyMuPDF, pdfplumber, python-docx | Lấy văn bản/trang PDF, bảng PDF và nội dung DOCX. |
| OCR | Tesseract và dữ liệu ngôn ngữ, qua PyMuPDF | Đọc chữ ảnh/PDF scan trong luồng tệp cá nhân khi cần. |
| Hạ tầng | Docker Desktop, Docker Compose | Chạy MySQL và Qdrant bằng container; backend và frontend chạy riêng. |
| Bảo mật | python-jose, passlib/bcrypt | JWT, băm và xác minh mật khẩu. |
| Khác | httpx, structlog, pytest, pytest-asyncio, pytest-cov, Ruff, mypy | Gọi HTTP, log, kiểm thử và công cụ phân tích mã. |

Phiên bản cụ thể xem `backend/requirements.txt`, `frontend/package.json` và `docker-compose.yml`. Việc một thư viện có trong dependency không có nghĩa mọi luồng đều sử dụng nó.

## 3. Các mô hình AI

| Mô hình/dịch vụ | Vai trò |
|---|---|
| `BAAI/bge-m3` | FlagEmbedding/PyTorch tạo dense vector biểu diễn ngữ nghĩa và sparse vector hỗ trợ khớp từ, cho cả đoạn tài liệu lẫn câu hỏi. |
| `BAAI/bge-reranker-v2-m3` | Xếp hạng lại các đoạn đã tìm theo câu hỏi; có thể bật/tắt và chọn thiết bị. |
| Ollama, mặc định `qwen3:4b-instruct` | Chạy mô hình sinh câu trả lời cục bộ; cấu hình mặc định dùng `LLM_PROVIDER=ollama`. |
| Gemini | Nhà cung cấp LLM tùy chọn cho kho chung; dùng thư viện `google-genai`, API key và tên model cấu hình. |

Model embedding/reranker tải khi cần, có thể chạy CPU hoặc CUDA; lần đầu có thể cần tải model. Luồng tệp cá nhân yêu cầu Ollama. Tên model và ngưỡng có thể đổi trong `.env`; không đưa secret vào tài liệu.

## 4. Cấu trúc dự án

```text
rag-version1/
├── .env.example                Mẫu cấu hình; .env chứa cấu hình thực tế
├── docker-compose.yml          MySQL, Qdrant, volume, mạng
├── docker/mysql/init/          Khởi tạo MySQL container
├── backend/
│   ├── run.py                  Khởi động Uvicorn
│   ├── requirements.txt        Phụ thuộc Python
│   ├── alembic.ini, alembic/   Cấu hình và migration schema
│   ├── app/
│   │   ├── main.py, config.py  FastAPI và cấu hình
│   │   ├── api/                Các endpoint HTTP
│   │   ├── core/               Bảo mật, rate limit, log, lỗi
│   │   ├── database/           Session và repository MySQL/Qdrant
│   │   ├── ingestion/          Trích xuất, làm sạch, chia chunk
│   │   ├── models/             Mô hình bảng SQLAlchemy
│   │   ├── schemas/            Schema Pydantic cho API
│   │   ├── services/           Nghiệp vụ, RAG, model, factory
│   │   ├── prompts/            Prompt RAG
│   │   └── scripts/            Tạo tài khoản admin và sinh viên
│   └── tests/                  Kiểm thử
├── frontend/
│   ├── package.json, angular.json  Phụ thuộc và build Angular
│   └── src/                    Giao diện, route, service, style
├── data/                       Dữ liệu và cache tùy cấu hình
├── logs/                       Log tùy cấu hình
├── eval/                       Bộ câu hỏi, công cụ, báo cáo đánh giá
└── docs/                       Tài liệu hệ thống
```

### Xử lý và chia tài liệu

- `backend/app/ingestion/extractor.py`: `DocumentParser` chuyển PDF/DOCX hoặc ảnh (ở luồng hỗ trợ OCR) thành các `ExtractedBlock`, giữ thông tin nguồn như trang và cấu trúc nếu có.
- `backend/app/ingestion/cleaning.py`: `clean_blocks` chuẩn hóa nội dung, xử lý các dòng đầu/cuối lặp và số trang.
- `backend/app/ingestion/chunking.py`: `Chunker` nhận diện dòng bắt đầu bằng **Chương**, **Điều**, **Khoản** hoặc số thứ tự dạng `1.`/`1)`. Khi đổi cấu trúc, nhóm được tách; nhóm dài tiếp tục được chia theo số từ gần đúng với phần chồng lấp. Mặc định mục tiêu 512 và overlap 80, có thể cấu hình. Đây là ước lượng theo từ, không phải tokenizer chính xác; nhận diện bằng biểu thức chính quy nên phụ thuộc cách trình bày. Chunk giữ nội dung, trang đầu, section và clause; không bảo đảm mọi văn bản pháp quy được tách hoàn hảo.

Ví dụ: với dòng `Điều 5. Học phí` rồi `1. Mức thu` và phần nội dung, chunker theo dõi điều và khoản tương ứng; khi gặp khoản tiếp theo, nó tạo nhóm cấu trúc mới. Nếu nội dung quá dài, nhóm tiếp tục chia theo kích thước. Metadata giúp hiển thị nguồn sau truy xuất.

### Các file giao diện

`frontend/src/main.ts` bootstrap ứng dụng; `app/app.component.ts` là khung chung; `app/app.routes.ts` định tuyến; `styles.scss` là style chung. `core/api.service.ts` gọi API; `auth.service.ts` quản lý đăng nhập/session; `auth.interceptor.ts` gắn token; `auth.guard.ts` bảo vệ route theo role. `features/chat/chat.component.ts` xử lý hỏi đáp và feedback; `features/admin/` gồm đăng nhập và quản lý tài liệu; `features/student/` gồm đăng nhập và lịch sử. `environments/` chứa URL API theo môi trường.

## 5. Các luồng từ giao diện đến từng file

Các mục tiếp theo mô tả thứ tự xử lý, nơi lưu dữ liệu, điều kiện và tình huống lỗi chính.

## 1. Tổng quan

```mermaid
flowchart LR
    U[Người dùng] --> FE[Angular frontend]
    FE --> API[FastAPI backend]
    API --> DB[(MySQL: tài khoản, tài liệu, lịch sử)]
    API --> Q[(Qdrant: vector và nội dung chunk)]
    API --> EMB[BGE-M3: embedding]
    API --> LLM[Ollama hoặc Gemini]
    API --> FILE[Tệp tài liệu trên đĩa]
```

Hai luồng xử lý tài liệu khác nhau:

| Luồng | Điểm vào | Nơi lưu | Mục đích |
|---|---|---|---|
| Quản trị | `POST /api/documents` | File trên đĩa, metadata/chunk trong MySQL, vector và payload trong Qdrant | Xây dựng kho tài liệu để phục vụ nhiều câu hỏi. |
| Tệp cá nhân | `POST /api/chat/file` | Thư mục tạm trong lúc parse; chunk/vector trong bộ nhớ request | Trả lời từ một PDF/ảnh riêng; không nhập vào kho quản trị. |

## 2. Khởi động và cấu hình

### Hạ tầng

1. `docker-compose.yml` định nghĩa MySQL 8 và Qdrant, cổng, volume, healthcheck và mạng. Volume giữ dữ liệu giữa các lần khởi động container.
2. `.env` ở thư mục gốc cung cấp cấu hình cho backend và thường được Compose dùng để thay biến. `.env.example` là mẫu; `.env.compose.local` có thể dùng bằng tùy chọn `--env-file` của Compose. Không đưa mật khẩu vào tài liệu hay mã nguồn.
3. `backend/alembic.ini` → `backend/alembic/env.py` → `backend/alembic/versions/0001_initial_schema.py`: Alembic đọc kết nối và tạo/cập nhật schema MySQL khi chạy `python -m alembic upgrade head`.
4. `backend/app/scripts/create_admin.py` → `config.py` → `core/security.py` → `database/user_repository.py`: tạo admin nếu username chưa tồn tại. Script không đổi mật khẩu tài khoản đã có.

### Backend

`backend/run.py` → `backend/app/config.py` → Uvicorn → `backend/app/main.py`:

- `run.py` đọc cấu hình, chạy cổng 8000 và bật reload theo `APP_DEBUG`.
- `config.py` dùng Pydantic Settings đọc biến môi trường/`.env`, kiểm tra cấu hình, tạo URL MySQL và cache settings trong tiến trình.
- `main.py` thiết lập logging, FastAPI, CORS, middleware request ID/thời gian, xử lý lỗi, đăng ký router và vòng dọn lịch sử. Khi khởi động, ứng dụng kiểm tra CUDA; model được tải khi cần.
- `api/health.py` phục vụ `GET /health`, báo ứng dụng và GPU; endpoint này không xác nhận MySQL, Qdrant hoặc LLM sẵn sàng.
- `database/mysql.py` tạo engine và cấp session SQLAlchemy cho request. `database/base.py` cung cấp base cho models.

### Frontend

`frontend/src/index.html` → `frontend/src/main.ts` → `app/app.component.ts` → `app/app.routes.ts` → component theo URL.

- `main.ts` bootstrap Angular, router, HTTP interceptor và animation.
- `app.component.ts` là khung giao diện chung; `src/styles.scss` là kiểu dùng chung.
- `app.routes.ts`: `/chat`, `/admin`, `/admin/manage`, `/student/login` và `/history`; guard bảo vệ trang quản trị và lịch sử theo vai trò; URL khác chuyển về chat.
- `src/environments/environment.ts` trỏ API development tới `http://localhost:8000/api`; `environment.prod.ts` dùng `/api` cùng origin. `frontend/angular.json` chọn file môi trường khi build.
- `app/core/api.service.ts` gom các HTTP request chat, feedback và quản lý tài liệu; `auth.service.ts` thực hiện login.

## 3. Đăng nhập và bảo vệ trang quản trị

`features/admin/admin-login.component.ts` → `core/auth.service.ts` → `POST /api/auth/login` → `backend/app/api/auth.py` → `services/auth_service.py` → `database/user_repository.py` → MySQL.

1. Giao diện gửi username/password. `AuthService.login()` ở backend kiểm tra số lần sai theo username trong bộ nhớ tiến trình, tìm user và dùng `core/security.py` xác minh mật khẩu, tạo JWT khi hợp lệ.
2. Frontend lưu access token trong `sessionStorage`; điều hướng đến `/admin/manage`.
3. `core/auth.guard.ts` kiểm tra có token trước khi mở route; đây là kiểm tra phía giao diện. `core/auth.interceptor.ts` đính kèm Bearer token vào HTTP request.
4. Mọi route tài liệu dùng `get_current_admin` trong `api/auth.py`: giải mã JWT qua `core/security.py`, tải user qua repository và kiểm tra role admin. Quyền thực sự được kiểm tra ở backend.
5. Đăng xuất ở `features/admin/admin.component.ts` gọi `auth.service.ts` xóa token rồi chuyển về trang đăng nhập.

## 4. Quản trị thêm tài liệu và lập chỉ mục

```mermaid
flowchart TD
    A[admin.component.ts: chọn file + metadata] --> B[api.service.ts: POST /api/documents]
    B --> C[api/documents.py: kiểm tra quyền, tạo background task]
    C --> D[document_service.py: queue_upload]
    D --> E[(File + MySQL: UPLOADED)]
    C --> F[document_service.py: process]
    F --> G[extractor.py → cleaning.py → chunking.py]
    G --> H[embedding_service.py: BGE-M3]
    H --> I[(Qdrant: vector + payload)]
    I --> J[(MySQL: chunks + READY)]
```

1. `frontend/src/app/features/admin/admin.component.ts` tạo form, chọn PDF/DOCX và metadata; `core/api.service.ts` gửi multipart.
2. `backend/app/api/documents.py::upload_document` nhận request, kiểm tra admin, gọi `services/document_factory.py` lấy `DocumentService`, rồi gọi `queue_upload`.
3. `services/document_service.py::queue_upload` kiểm tra đuôi, kích thước và chữ ký/nội dung PDF hoặc DOCX; ghi file với tên UUID vào `upload_dir`; tạo bản ghi `Document` trạng thái `UPLOADED`. Nếu lưu DB thất bại, file vừa ghi được dọn.
4. API trả HTTP 202 và lên lịch `DocumentService.process` bằng FastAPI BackgroundTasks trong cùng ứng dụng. `202` chỉ xác nhận nhận file, chưa có nghĩa xử lý xong.
5. `process` đổi trạng thái `PROCESSING`, sau đó gọi lần lượt:
   - `ingestion/extractor.py::DocumentParser`: PDF dùng PyMuPDF lấy chữ theo trang, pdfplumber lấy bảng; DOCX đọc đoạn, heading và bảng. Luồng upload quản trị gọi parser không bật OCR.
   - `ingestion/cleaning.py::clean_blocks`: chuẩn hóa Unicode, xử lý dòng đầu/cuối lặp và số trang.
   - `ingestion/chunking.py::Chunker`: nhận diện cấu trúc chương/điều/khoản, chia đoạn với overlap và giữ metadata nguồn. Kích thước dựa gần đúng trên từ, không phải tokenizer chính xác.
   - `services/embedding_service.py::EmbeddingService`: tải BGE-M3 khi cần, mã hóa chunk thành dense và sparse.
6. `database/vector_repository.py::QdrantVectorRepository` tạo collection khi cần và upsert vector cùng nội dung/metadata. `database/document_repository.py` ghi `models/chunk.py` vào MySQL; `Document` chuyển sang `READY`.
7. Nếu thất bại, `process` rollback MySQL, cố xóa vector vừa ghi/khôi phục vector cũ và đánh dấu `FAILED`. Vì MySQL và Qdrant không chung transaction, cơ chế bù trừ không bảo đảm khôi phục nếu chính bước bù trừ lỗi.

Chỉ đặt PDF vào `data/uploads` không tự tạo bản ghi hoặc vector. Cần upload qua API/giao diện để xử lý. Tài liệu `READY` vẫn phải có `effective_from` đã đến, `effective_status=ACTIVE` và chưa quá `effective_to` thì mới được truy xuất.

## 5. Xem, cập nhật, thay thế và vô hiệu hóa tài liệu

`admin.component.ts` → `api.service.ts` → `api/documents.py`:

| Thao tác | API | File xử lý và tác dụng |
|---|---|---|
| Danh sách | `GET /api/documents` | `database/document_repository.py::list` lấy metadata MySQL; giao diện gọi làm mới danh sách. |
| Chi tiết | `GET /api/documents/{id}` | `document_service.py::get` tìm tài liệu, báo 404 nếu thiếu. API có dù giao diện hiện chủ yếu hiển thị danh sách. |
| Sửa metadata | `PATCH /api/documents/{id}` | `document_service.py::update` kiểm tra ngày, liên kết thay thế, đồng bộ tiêu đề Qdrant khi cần; giao diện hiện có thao tác đổi tên. |
| Vô hiệu hóa | `POST /api/documents/{id}/deactivate` | `document_service.py::deactivate` cập nhật trạng thái MySQL và cờ vector Qdrant; không xóa vector lịch sử. |
| Thay thế | ID tài liệu cũ trong metadata upload/PATCH | `document_service.py` xử lý quan hệ thay thế, cập nhật trạng thái tài liệu cũ và vector tương ứng; upload mới xử lý việc thay thế sau khi ingestion thành công. |

`models/document.py` mô tả bản ghi tài liệu; `models/chunk.py` mô tả các đoạn lưu MySQL. `schemas/document.py` kiểm tra và định dạng dữ liệu API.

## 6. Hỏi đáp trên kho tài liệu

```mermaid
flowchart TD
    A[chat.component.ts] --> B[api.service.ts: POST /api/chat]
    B --> C[api/chat.py: rate limit + user tùy chọn]
    C --> D[chat_factory.py: tạo RAG service]
    D --> E[rag_service.py: answer]
    E --> F[retrieval_service.py]
    F --> G[embedding_service.py: vector câu hỏi]
    F --> H[document_repository.py: ID READY và còn hiệu lực]
    F --> I[vector_repository.py: Qdrant hybrid dense + sparse / RRF]
    I --> J[reranking_service.py: tùy chọn]
    J --> E
    E --> K[rag_prompt.py + llm_service.py]
    K --> L[Ollama hoặc Gemini]
    L --> M[rag_service.py: tạo citation từ chunk đã chọn]
    M --> N[ChatResponse → giao diện]
```

1. `features/chat/chat.component.ts` nhận câu hỏi, gọi `core/api.service.ts::chat` và hiển thị câu trả lời, nguồn, lỗi.
2. `api/chat.py::chat` kiểm tra giới hạn theo IP qua `core/rate_limit.py`, lấy user tùy chọn qua `api/auth.py`, gọi service và có thể lưu lịch sử.
3. `services/chat_factory.py` lắp các thành phần: embedder, vector repository, reranker, truy vấn ID tài liệu đang có hiệu lực và LLM theo cấu hình.
4. `services/retrieval_service.py` mã hóa câu hỏi; `database/document_repository.py::get_retrievable_ids` chỉ chọn tài liệu `READY`, `ACTIVE`, có `effective_from` không sau hôm nay và `effective_to` chưa qua.
5. `database/vector_repository.py::search` tìm dense và sparse trong Qdrant, kết hợp bằng RRF; điểm dense được dùng cho ngưỡng liên quan. `services/reranking_service.py` xếp lại nếu được bật.
6. `services/rag_service.py` từ chối nếu không có chunk; nếu có, chọn tối đa số chunk cấu hình. `prompts/rag_prompt.py` xây dựng prompt; `services/llm_service.py` gọi Ollama hoặc Gemini và kiểm tra kết quả JSON.
7. Backend chỉ tạo citation từ các chỉ số nguồn hợp lệ được LLM trả về; nếu LLM không chọn nguồn hợp lệ, trả không đủ căn cứ. `schemas/chat.py` định nghĩa request, response và citation. Phản hồi quay về frontend qua API.

`services/contracts.py` định nghĩa các kiểu/interface cho embedding, vector store, reranker và chunk truy xuất, giúp thay bằng mock khi kiểm thử.

## 7. Hỏi đáp từ PDF/ảnh cá nhân

`chat.component.ts` → `api.service.ts::chatWithFile` → `api/chat.py::chat_with_file` → `services/student_upload_service.py::StudentUploadQAService.answer` → `extractor.py` → `cleaning.py` → `chunking.py` → `embedding_service.py` → `rag_service.py` → `llm_service.py` → response.

1. Giao diện gửi câu hỏi và tệp dạng multipart. Backend kiểm tra rate limit, kích thước, phần mở rộng và chữ ký tệp.
2. Service chỉ cho luồng này hoạt động với Ollama. Nó ghi tệp trong `TemporaryDirectory`, parse PDF hoặc ảnh; OCR được bật khi cần qua PyMuPDF/Tesseract, sau đó thư mục tạm được dọn.
3. Sau khi làm sạch/chunk, service mã hóa cả chunk và câu hỏi, tính điểm kết hợp dense cosine và sparse, lọc ngưỡng, chọn top-k trong bộ nhớ.
4. `_PreparedRetrieval` cung cấp các chunk đã chọn cho `RAGService`, từ đó gọi LLM và tạo citation cùng tên file/số trang. Không ghi tệp này vào kho tài liệu quản trị hoặc Qdrant.
5. Nếu lịch sử bật và request có user hợp lệ, `api/chat.py` vẫn gọi repository lưu câu hỏi, câu trả lời và citation; cần lưu ý luồng citation tệp tạm khi kiểm thử DB thật. Xem thêm `docs/student-private-file-qa.md`.

## 8. Lịch sử và phản hồi

- **Lưu lịch sử:** `api/chat.py` → `database/history_repository.py::save_answer` → `models/history.py` → MySQL, chỉ khi bật history và có user hợp lệ. Chat ẩn danh không được lưu qua nhánh này.
- **Đọc lịch sử:** `GET /api/history` → `api/history.py` → `services/history_service.py` → `database/history_repository.py` → MySQL; yêu cầu xác thực và lọc theo user. `features/student/history.component.ts` gọi `api.service.ts::history` để hiển thị lịch sử.
- **Dọn lịch sử:** `main.py::_history_retention_loop` gọi repository định kỳ; `HistoryService` cũng dọn khi đọc. Thời gian giữ được cấu hình trong `config.py`.
- **Feedback:** `chat.component.ts` → `api.service.ts::feedback` → `POST /api/feedback` → `api/feedback.py` → `database/history_repository.py::add_feedback` → `models/feedback.py` → MySQL. Nếu request có `history_id`, API kiểm tra tương ứng `answer_id`.

## 9. Các lớp dữ liệu và hỗ trợ dùng chung

| Nhóm file | Vai trò |
|---|---|
| `backend/app/models/user.py`, `document.py`, `chunk.py`, `history.py`, `feedback.py` | Các bảng SQLAlchemy: người dùng, tài liệu, chunk, lịch sử/citation và phản hồi. |
| `backend/app/schemas/auth.py`, `chat.py`, `document.py`, `history.py`, `feedback.py` | Schema Pydantic cho dữ liệu vào/ra API. |
| `backend/app/database/user_repository.py`, `document_repository.py`, `history_repository.py` | Truy vấn và ghi dữ liệu nghiệp vụ MySQL. |
| `backend/app/database/vector_repository.py` | Collection, vector, payload, tìm kiếm và trạng thái tài liệu trong Qdrant. |
| `backend/app/core/security.py` | Băm/xác minh mật khẩu và JWT. |
| `backend/app/core/rate_limit.py` | Giới hạn chat theo IP trong bộ nhớ tiến trình. |
| `backend/app/core/exceptions.py` | Các loại lỗi nghiệp vụ; `main.py` chuyển thành HTTP response. |
| `backend/app/core/logging.py` | Cấu hình structured logging và xử lý thông tin nhạy cảm trong log. |
| `backend/app/services/embedding_service.py`, `reranking_service.py` | Tải model khi dùng; thiết bị, cache và bật/tắt lấy từ settings. |

## 10. Đánh giá và kiểm thử

- `eval/questions.jsonl`: dữ liệu đầu vào đánh giá; cần document ID thực tế và đáp án đã đối chiếu. `eval/draft-questions.md` là bản nháp, không tự động được runner đọc.
- `eval/run_eval.py`: đọc dataset → `services/chat_factory.py` → retrieval và `RAGService.answer` → xuất CSV/Markdown trong `eval/reports`; các chỉ số gồm recall theo document, citation, khớp found/refusal và p95.
- Lưu ý runner gọi retrieval riêng rồi gọi `answer`, mà `answer` lại retrieval lần nữa; latency hiện bao gồm cả hai lần truy xuất và tên Recall@20 phụ thuộc `retrieval_top_k` trong cấu hình. Đây không phải phép đo trực tiếp latency một request chat.
- `backend/tests/` chứa pytest cho ingestion, dịch vụ, API, bảo mật và chỉ số; nhiều kiểm thử dùng mock, vì vậy test đạt không thay thế kiểm tra end-to-end với MySQL/Qdrant/model và tài liệu thật.
- `docs/architecture.md`, `database-design.md`, `api-documentation.md`, `user-guide.md`, `student-private-file-qa.md` mô tả các phần chuyên sâu; `implementation-progress.md` ghi tiến độ và giới hạn tại thời điểm cập nhật.

## 11. Điểm cần nhớ khi lần lỗi

1. Giao diện không gọi được API: xem `environment.ts`, cổng Uvicorn, CORS trong `main.py` và interceptor.
2. Tài liệu hiển thị nhưng chat không tìm thấy: kiểm tra `processing_status`, hiệu lực/ngày bắt đầu, Qdrant và log ingestion; file nằm trên đĩa chưa đồng nghĩa đã được lập chỉ mục.
3. Đã nhận HTTP 202 nhưng tài liệu lỗi: xem `FAILED` và log backend; xử lý thực tế chạy sau response.
4. `/health` trả OK nhưng chat lỗi: kiểm tra MySQL, Qdrant, embedding và Ollama/Gemini riêng.
5. Tệp cá nhân scan/ảnh không đọc được: kiểm tra Tesseract, ngôn ngữ OCR và log; luồng này tách biệt với kho quản trị.
6. Rate limit và khóa đăng nhập lưu trong bộ nhớ từng tiến trình; không được chia sẻ giữa nhiều worker hoặc khi khởi động lại.
