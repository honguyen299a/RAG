"""Record the account name at upload time."""
from alembic import op
import sqlalchemy as sa

revision = "0004_document_uploader"
down_revision = "0003_student_library"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("documents", sa.Column("uploaded_by", sa.String(120), nullable=True))


def downgrade():
    op.drop_column("documents", "uploaded_by")
