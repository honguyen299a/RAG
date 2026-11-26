"""Lưu tệp cá nhân và ghim hội thoại."""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import mysql

revision = "0003_student_library"
down_revision = "0002_chat_conversations"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table("student_files",
        sa.Column("file_id", sa.String(36), primary_key=True),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("app_users.user_id", ondelete="CASCADE"), nullable=False),
        sa.Column("name", sa.String(255), nullable=False),
        sa.Column("size", sa.Integer(), nullable=False),
        sa.Column("content", sa.LargeBinary().with_variant(mysql.LONGBLOB(), "mysql"), nullable=False),
        sa.Column("created_at", sa.DateTime(), server_default=sa.func.now(), nullable=False))
    op.create_index("ix_student_files_user_id", "student_files", ["user_id"])
    op.create_table("pinned_conversations",
        sa.Column("user_id", sa.String(36), sa.ForeignKey("app_users.user_id", ondelete="CASCADE"), primary_key=True),
        sa.Column("conversation_id", sa.String(36), primary_key=True))


def downgrade():
    op.drop_table("pinned_conversations")
    op.drop_index("ix_student_files_user_id", table_name="student_files")
    op.drop_table("student_files")
