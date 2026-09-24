from datetime import datetime
from pydantic import BaseModel


class ContextResponse(BaseModel):
    heart_rate: int | None = None
    heart_rate_time: str | None = None
    activity_level: str | None = None
    weather: str | None = None
    named_activity: str = "No Activity"
    degraded: bool = False
    updated_at: datetime | None = None

    class Config:
        from_attributes = True  # lets this build directly from the ORM model


class ActivityInput(BaseModel):
    activity: str


class ActivityResponse(BaseModel):
    activity: str
    created_at: datetime

    class Config:
        from_attributes = True
