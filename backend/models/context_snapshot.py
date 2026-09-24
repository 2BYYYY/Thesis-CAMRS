from datetime import datetime
from sqlalchemy import Integer, String, DateTime, Boolean
from sqlalchemy.orm import Mapped, mapped_column

from database.session import Base


class ContextSnapshot(Base):
    """
    Single-row table holding the most recently collected contextual factors.
    id is always 1 — this table is overwritten (upserted), never appended to.
    """
    __tablename__ = "context_snapshots"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, default=1)
    heart_rate: Mapped[int | None] = mapped_column(Integer, nullable=True)
    heart_rate_time: Mapped[str | None] = mapped_column(String, nullable=True)
    activity_level: Mapped[str | None] = mapped_column(String, nullable=True)
    weather: Mapped[str | None] = mapped_column(String, nullable=True)
    named_activity: Mapped[str] = mapped_column(String, default="No Activity")
    degraded: Mapped[bool] = mapped_column(Boolean, default=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, nullable=True)


class ActivityLog(Base):
    """
    Append-only history of user-selected activities.
    Useful later for UAT analysis / training data — separate from the
    single-row snapshot table above.
    """
    __tablename__ = "activity_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    activity: Mapped[str] = mapped_column(String)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=True)
