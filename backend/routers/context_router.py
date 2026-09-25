# routers/context.py
import asyncio
from datetime import datetime, timezone

from fastapi import APIRouter, Request

from schemas.context_schemas import ContextResponse, ActivityInput, ActivityResponse
from services.context_store import get_current_named_activity, set_current_activity
from services.external_apis import get_heart_rate, get_activity_level, get_weather

router = APIRouter(prefix="/api", tags=["context"])



@router.get("/context", response_model=ContextResponse)
async def get_context(request: Request):
    client = request.app.state.http
    heart_rate_and_time, activity_level, weather, acivity = await asyncio.gather(
        get_heart_rate(client),
        get_activity_level(client),
        get_weather(client),
        get_current_named_activity(),
        return_exceptions=True,
    )

    return {
        "heart_rate": heart_rate_and_time["bpm"] if heart_rate_and_time else None,
        "time": heart_rate_and_time["time"] if heart_rate_and_time else None,
        "activity_level": activity_level["level"] if activity_level else None,
        "weather": weather["condition"] if weather else None,
        "activity":acivity["condition"] if acivity else None,
    }


@router.post("/activity", response_model=ActivityResponse)
async def set_activity(payload: ActivityInput):
    """User-selected activity from the webapp. Held in memory and included in the next GET /api/context."""
    set_current_activity(payload.activity)
    return {"activity": payload.activity}