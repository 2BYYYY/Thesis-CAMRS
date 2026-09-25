from pydantic import BaseModel


class ContextResponse(BaseModel):
    heart_rate: int | None = None
    time: str | None = None
    activity_level: str | None = None
    weather: str | None = None
    activity: str | None = None


class ActivityInput(BaseModel):
    activity: str


class ActivityResponse(BaseModel):
    activity: str