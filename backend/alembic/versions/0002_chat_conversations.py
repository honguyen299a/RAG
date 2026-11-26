"""Nhóm các lượt hỏi đáp và giữ bản chụp câu trả lời/nguồn để mở lại."""
from alembic import op
import sqlalchemy as sa

revision = "0002_chat_conversations"
down_revision = "0001_initial_schema"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("qa_history", sa.Column("conversation_id", sa.String(36), nullable=True))
    op.add_column("qa_history", sa.Column("response_data", sa.JSON(), nullable=True))
    op.execute("UPDATE qa_history SET conversation_id = history_id WHERE conversation_id IS NULL")
    op.create_index("ix_qa_history_conversation_id", "qa_history", ["conversation_id"])


def downgrade() -> None:
    op.drop_index("ix_qa_history_conversation_id", table_name="qa_history")
    op.drop_column("qa_history", "response_data")
    op.drop_column("qa_history", "conversation_id")
