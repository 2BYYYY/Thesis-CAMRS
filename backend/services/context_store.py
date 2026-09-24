from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from models.context_snapshot import ContextSnapshot, ActivityLog


async def upsert_context_snapshot(db: AsyncSession, data: dict) -> ContextSnapshot:
    """Overwrites the single context_snapshots row (id=1)."""
    result = await db.execute(select(ContextSnapshot).where(ContextSnapshot.id == 1))
    snapshot = result.scalar_one_or_none()

    if snapshot is None:
        snapshot = ContextSnapshot(id=1, **data)
        db.add(snapshot)
    else:
        for key, value in data.items():
            setattr(snapshot, key, value)

    await db.commit()
    await db.refresh(snapshot)
    return snapshot


async def get_latest_context_snapshot(db: AsyncSession) -> ContextSnapshot | None:
    result = await db.execute(select(ContextSnapshot).where(ContextSnapshot.id == 1))
    return result.scalar_one_or_none()


async def get_current_named_activity(db: AsyncSession) -> str:
    snapshot = await get_latest_context_snapshot(db)
    return snapshot.named_activity if snapshot else "No Activity"


async def set_current_activity(db: AsyncSession, activity: str) -> ActivityLog:
    """
    Writes to the append-only activity_logs history AND updates the
    named_activity field on the current context snapshot, so /api/context
    reflects it immediately on the next GET.
    """
    log_entry = ActivityLog(activity=activity, created_at=datetime.now(timezone.utc))
    db.add(log_entry)

    snapshot = await get_latest_context_snapshot(db)
    if snapshot is None:
        snapshot = ContextSnapshot(id=1, named_activity=activity)
        db.add(snapshot)
    else:
        snapshot.named_activity = activity

    await db.commit()
    await db.refresh(log_entry)
    return log_entry
