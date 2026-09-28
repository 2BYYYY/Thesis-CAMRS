from fastapi import APIRouter
from schemas.context_schemas import (
    ActivityInput,
    ActivityResponse,
    ContextResponse,
    ToggleRequest,
    ToggleResponse,
)
from services import context_pipeline, external_apis, queue_state

router = APIRouter(prefix="/api", tags=["context"])


@router.get("/context", response_model=ContextResponse)
async def get_context():
    """Reads the last collected context snapshot — no live API calls here."""
    return context_pipeline.get_latest_context()

@router.get("/toggle_state", response_model=ToggleResponse)
async def get_toggle():
    return {"enabled": queue_state.get_toggle_state()}

@router.post("/activity", response_model=ActivityResponse)
async def set_activity(payload: ActivityInput):
    """User-selected activity from the webapp. Held in memory and included in the next GET /api/context."""
    external_apis.set_activity(payload.activity)
    return {"activity": payload.activity}

@router.post("/toggle", response_model=ToggleResponse)
async def toggle_queue(payload: ToggleRequest):
    enabled = queue_state.set_toggle_state(payload.enabled)
    return ToggleResponse(enabled=enabled)