from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from database.session import get_db
from schemas.context_schemas import ContextResponse, ActivityInput, ActivityResponse
from services.context_store import (
    get_latest_context_snapshot,
    set_current_activity,
)

router = APIRouter(prefix="/api", tags=["context"])


@router.get("/context", response_model=ContextResponse)
async def get_context(db: AsyncSession = Depends(get_db)):
    """
    Returns the most recently collected contextual factors.
    Reads from storage — does NOT call Spotify/Google Health/OpenWeatherMap
    directly, since that collection happens on its own cadence in the
    background polling task (see services/context_pipeline.py).
    """
    snapshot = await get_latest_context_snapshot(db)
    if snapshot is None:
        raise HTTPException(
            status_code=404,
            detail="No context collected yet. The background pipeline hasn't run.",
        )
    return snapshot


@router.post("/activity", response_model=ActivityResponse)
async def set_activity(payload: ActivityInput, db: AsyncSession = Depends(get_db)):
    """
    User-selected activity from the webapp. Persisted to Postgres so it
    survives restarts and is picked up on the next GET /api/context.
    """
    log_entry = await set_current_activity(db, payload.activity)
    return log_entry
