"""initial schema

Revision ID: 001
Revises:
Create Date: 2026-05-18

"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "triage_sessions",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("selected_region", sa.String(64), nullable=True),
        sa.Column("selected_side", sa.String(32), nullable=True),
        sa.Column("symptoms_json", sa.JSON(), nullable=True),
        sa.Column("image_metadata_json", sa.JSON(), nullable=True),
        sa.Column("report_json", sa.JSON(), nullable=True),
        sa.Column("has_urgent_red_flags", sa.Boolean(), server_default="false"),
    )


def downgrade() -> None:
    op.drop_table("triage_sessions")
