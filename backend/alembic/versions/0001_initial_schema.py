"""Initial MediCare normalized schema (SQLite & MySQL compatible).

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-12-11
"""

from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = "0001_initial_schema"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("email", sa.String(length=255), nullable=False, unique=True),
        sa.Column("full_name", sa.String(length=120), nullable=False),
        sa.Column("password_hash", sa.String(length=255), nullable=False),
        sa.Column("preferred_emergency_region", sa.String(length=8), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_users_email", "users", ["email"], unique=True)

    op.create_table(
        "user_sessions",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("token_hash", sa.String(length=128), nullable=False, unique=True),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("ix_user_sessions_user_id", "user_sessions", ["user_id"])
    op.create_index("ix_user_sessions_token_hash", "user_sessions", ["token_hash"], unique=True)

    op.create_table(
        "symptom_catalog",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("slug", sa.String(length=160), nullable=False, unique=True),
        sa.Column("display_name", sa.String(length=180), nullable=False),
        sa.Column("dataset_column", sa.String(length=180), nullable=False, unique=True),
        sa.Column("category", sa.String(length=64), nullable=False),
        sa.Column("is_red_flag", sa.Boolean(), nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_symptom_catalog_category", "symptom_catalog", ["category"])

    op.create_table(
        "disease_catalog",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("slug", sa.String(length=160), nullable=False, unique=True),
        sa.Column("name", sa.String(length=200), nullable=False),
        sa.Column("category", sa.String(length=80), nullable=False),
        sa.Column("overview", sa.Text(), nullable=False),
        sa.Column("common_symptoms_json", sa.Text(), nullable=False),
        sa.Column("causes_json", sa.Text(), nullable=False),
        sa.Column("risk_factors_json", sa.Text(), nullable=False),
        sa.Column("when_to_seek_care", sa.Text(), nullable=False),
        sa.Column("references_json", sa.Text(), nullable=False),
        sa.Column("last_reviewed_at", sa.String(length=32), nullable=False),
        sa.Column("in_ml_model", sa.Boolean(), nullable=False),
    )
    op.create_index("ix_disease_catalog_category", "disease_catalog", ["category"])

    op.create_table(
        "model_versions",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("version_tag", sa.String(length=64), nullable=False, unique=True),
        sa.Column("algorithm_name", sa.String(length=100), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.Column("dataset_version", sa.String(length=120), nullable=False),
        sa.Column("feature_count", sa.Integer(), nullable=False),
        sa.Column("class_count", sa.Integer(), nullable=False),
        sa.Column("trained_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("artifact_path", sa.String(length=255), nullable=False),
        sa.Column("metadata_json", sa.Text(), nullable=False),
    )

    op.create_table(
        "model_metrics",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("model_version_id", sa.Integer(), sa.ForeignKey("model_versions.id", ondelete="CASCADE"), nullable=False),
        sa.Column("split_type", sa.String(length=40), nullable=False),
        sa.Column("accuracy", sa.Float(), nullable=False),
        sa.Column("precision_macro", sa.Float(), nullable=False),
        sa.Column("recall_macro", sa.Float(), nullable=False),
        sa.Column("f1_macro", sa.Float(), nullable=False),
        sa.Column("precision_weighted", sa.Float(), nullable=False),
        sa.Column("recall_weighted", sa.Float(), nullable=False),
        sa.Column("f1_weighted", sa.Float(), nullable=False),
        sa.Column("metrics_payload_json", sa.Text(), nullable=False),
        sa.Column("evaluated_at", sa.DateTime(timezone=True), nullable=False),
        sa.UniqueConstraint("model_version_id", "split_type", name="uq_model_split"),
    )

    op.create_table(
        "prediction_sessions",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("session_uuid", sa.String(length=64), nullable=False, unique=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("model_version_id", sa.Integer(), sa.ForeignKey("model_versions.id", ondelete="SET NULL"), nullable=True),
        sa.Column("selected_symptoms_json", sa.Text(), nullable=False),
        sa.Column("context_metadata_json", sa.Text(), nullable=False),
        sa.Column("emergency_triggered", sa.Boolean(), nullable=False),
        sa.Column("abstention_triggered", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_prediction_sessions_user_id", "prediction_sessions", ["user_id"])

    op.create_table(
        "prediction_results",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("prediction_session_id", sa.Integer(), sa.ForeignKey("prediction_sessions.id", ondelete="CASCADE"), nullable=False),
        sa.Column("rank", sa.Integer(), nullable=False),
        sa.Column("disease_name", sa.String(length=200), nullable=False),
        sa.Column("disease_slug", sa.String(length=160), nullable=True),
        sa.Column("model_score", sa.Float(), nullable=False),
        sa.Column("matched_symptoms_json", sa.Text(), nullable=False),
        sa.Column("explanation", sa.Text(), nullable=False),
    )

    op.create_table(
        "feedback",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("category", sa.String(length=64), nullable=False),
        sa.Column("subject", sa.String(length=140), nullable=False),
        sa.Column("message", sa.Text(), nullable=False),
        sa.Column("rating", sa.Integer(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )


def downgrade() -> None:
    op.drop_table("feedback")
    op.drop_table("prediction_results")
    op.drop_table("prediction_sessions")
    op.drop_table("model_metrics")
    op.drop_table("model_versions")
    op.drop_table("disease_catalog")
    op.drop_table("symptom_catalog")
    op.drop_table("user_sessions")
    op.drop_table("users")
