"""Initial schema: sync_state, sync_revisions, feedback_reports.

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-12-22 09:00:00
"""
from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = '0001_initial_schema'
down_revision: str | Sequence[str] | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        'sync_state',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('updated_at_ms', sa.BigInteger(), nullable=False),
        sa.Column('device', sa.String(length=128), nullable=False),
        sa.Column('client_id', sa.String(length=128), nullable=False),
        sa.Column('payload_sha256', sa.String(length=64), nullable=False),
        sa.Column('bundle_json', sa.Text(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint('id', name=op.f('pk_sync_state')),
    )

    op.create_table(
        'sync_revisions',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('created_at_ms', sa.BigInteger(), nullable=False),
        sa.Column('device', sa.String(length=128), nullable=False),
        sa.Column('client_id', sa.String(length=128), nullable=False),
        sa.Column('base_updated_at_ms', sa.BigInteger(), nullable=False),
        sa.Column('status', sa.String(length=32), nullable=False),
        sa.Column('payload_sha256', sa.String(length=64), nullable=False),
        sa.Column('bundle_json', sa.Text(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint('id', name=op.f('pk_sync_revisions')),
    )
    op.create_index(op.f('ix_sync_revisions_created_at_ms'), 'sync_revisions', ['created_at_ms'], unique=False)

    op.create_table(
        'feedback_reports',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('context', sa.String(length=500), nullable=False),
        sa.Column('text', sa.Text(), nullable=False),
        sa.Column('user_agent', sa.String(length=512), nullable=True),
        sa.Column('timestamp', sa.String(length=64), nullable=False),
        sa.Column('created_at_display', sa.String(length=64), nullable=False),
        sa.Column('meta_json', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint('id', name=op.f('pk_feedback_reports')),
    )


def downgrade() -> None:
    op.drop_table('feedback_reports')
    op.drop_index(op.f('ix_sync_revisions_created_at_ms'), table_name='sync_revisions')
    op.drop_table('sync_revisions')
    op.drop_table('sync_state')
