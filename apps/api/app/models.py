import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, String, func
from sqlalchemy.dialects.postgresql import JSON
from sqlalchemy.orm import Mapped, mapped_column

from app.db import Base


class TriageSession(Base):
    __tablename__ = "triage_sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
    selected_region: Mapped[str | None] = mapped_column(String(64), nullable=True)
    selected_side: Mapped[str | None] = mapped_column(String(32), nullable=True)
    symptoms_json: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    image_metadata_json: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    report_json: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    has_urgent_red_flags: Mapped[bool] = mapped_column(Boolean, default=False)
