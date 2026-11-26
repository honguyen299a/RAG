"""Tạo bảng MVP đầu tiên."""
from alembic import op
import sqlalchemy as sa

revision = "0001_initial_schema"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    """Tạo tài khoản, tài liệu, chunk, lịch sử, citation và feedback."""
    op.create_table(
        "app_users",
        sa.Column("user_id", sa.String(36), primary_key=True),
        sa.Column("username", sa.String(120), nullable=False),
        sa.Column("password_hash", sa.String(255), nullable=False),
        sa.Column("role", sa.String(24), nullable=False, server_default="admin"),
        sa.Column("created_at", sa.DateTime(), server_default=sa.func.now(), nullable=False),
    )
    op.create_index("ix_app_users_username", "app_users", ["username"], unique=True)
    op.create_table(
        "documents",
        sa.Column("document_id", sa.String(36), primary_key=True),
        sa.Column("title", sa.String(500), nullable=False),
        sa.Column("type", sa.String(20), nullable=False),
        sa.Column("version", sa.String(100)),
        sa.Column("issue_date", sa.Date()),
        sa.Column("effective_from", sa.Date()),
        sa.Column("effective_to", sa.Date()),
        sa.Column("effective_status", sa.String(20), nullable=False, server_default="ACTIVE"),
        sa.Column("processing_status", sa.String(20), nullable=False, server_default="UPLOADED"),
        sa.Column("replaces_document_id", sa.String(36), sa.ForeignKey("documents.document_id")),
        sa.Column("issuing_authority", sa.String(255)),
        sa.Column("file_path", sa.Text(), nullable=False),
        sa.Column("created_at", sa.DateTime(), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), server_default=sa.func.now(), nullable=False),
    )
    for field in ("effective_from", "effective_to", "effective_status", "processing_status"):
        op.create_index(f"ix_documents_{field}", "documents", [field])
    op.create_table(
        "chunks",
        sa.Column("chunk_id", sa.String(36), primary_key=True),
        sa.Column("document_id", sa.String(36), sa.ForeignKey("documents.document_id", ondelete="CASCADE"), nullable=False),
        sa.Column("page_number", sa.Integer()),
        sa.Column("section", sa.String(500)),
        sa.Column("clause", sa.String(500)),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column("vector_id", sa.String(36), nullable=False, unique=True),
    )
    op.create_index("ix_chunks_document_id", "chunks", ["document_id"])
    op.create_table(
        "qa_history",
        sa.Column("history_id", sa.String(36), primary_key=True),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("app_users.user_id", ondelete="CASCADE"), nullable=False),
        sa.Column("answer_id", sa.String(36), nullable=False),
        sa.Column("question", sa.Text(), nullable=False),
        sa.Column("answer", sa.Text(), nullable=False),
        sa.Column("created_at", sa.DateTime(), server_default=sa.func.now(), nullable=False),
    )
    op.create_index("ix_qa_history_user_id", "qa_history", ["user_id"])
    op.create_index("ix_qa_history_answer_id", "qa_history", ["answer_id"], unique=True)
    op.create_index("ix_qa_history_created_at", "qa_history", ["created_at"])
    op.create_table(
        "citations",
        sa.Column("citation_id", sa.String(36), primary_key=True),
        sa.Column("answer_id", sa.String(36), nullable=False),
        sa.Column("history_id", sa.String(36), sa.ForeignKey("qa_history.history_id", ondelete="CASCADE")),
        sa.Column("chunk_id", sa.String(36), sa.ForeignKey("chunks.chunk_id", ondelete="CASCADE"), nullable=False),
        sa.Column("rank", sa.Integer(), nullable=False),
        sa.Column("score", sa.Float(), nullable=False),
    )
    op.create_index("ix_citations_answer_id", "citations", ["answer_id"])
    op.create_index("ix_citations_chunk_id", "citations", ["chunk_id"])
    op.create_table(
        "feedback",
        sa.Column("feedback_id", sa.String(36), primary_key=True),
        sa.Column("history_id", sa.String(36), sa.ForeignKey("qa_history.history_id", ondelete="SET NULL")),
        sa.Column("answer_id", sa.String(36), nullable=False),
        sa.Column("rating", sa.Integer(), nullable=False),
        sa.Column("comment", sa.Text()),
        sa.Column("created_at", sa.DateTime(), server_default=sa.func.now(), nullable=False),
    )
    op.create_index("ix_feedback_answer_id", "feedback", ["answer_id"])


def downgrade() -> None:
    """Xóa các bảng theo thứ tự phụ thuộc."""
    op.drop_table("feedback")
    op.drop_table("citations")
    op.drop_table("qa_history")
    op.drop_table("chunks")
    op.drop_table("documents")
    op.drop_table("app_users")
