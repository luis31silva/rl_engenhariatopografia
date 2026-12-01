"""data_marcacao no trabalho item

Revision ID: a7c3e91b4d20
Revises: f16050410dff
Create Date: 2026-10-13 10:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'a7c3e91b4d20'
down_revision: Union[str, None] = 'f16050410dff'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    with op.batch_alter_table('trabalho_itens', schema=None) as batch_op:
        batch_op.add_column(sa.Column('data_marcacao', sa.DateTime(), nullable=True))


def downgrade() -> None:
    with op.batch_alter_table('trabalho_itens', schema=None) as batch_op:
        batch_op.drop_column('data_marcacao')
