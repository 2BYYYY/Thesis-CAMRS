from pydantic import BaseModel


class ContextResponse(BaseModel):
    googlehealth_B: int | None = None
    googlehealth_T: str | None = None
    googlehealth_AL: str | None = None
    openweather_W: str | None = None
    camrs_A: str | None = None
    degraded: bool = False


class ActivityInput(BaseModel):
    activity: str


class ActivityResponse(BaseModel):
    activity: str