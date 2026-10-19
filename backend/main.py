"""CAMRS ML service: takes a context, returns the song to play next."""
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from services.recommendation_service import load_ml, recommend_for_context


@asynccontextmanager
async def lifespan(app: FastAPI):
    load_ml()          # load the models and songs once, before serving requests
    yield


app = FastAPI(title="CAMRS ML service", lifespan=lifespan)


class Context(BaseModel):
    hr_zone: str
    time_of_day: str
    weather: str
    activity: str
    activity_level: str


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/recommender")
def recommend_song(ctx: Context):
    try:
        song = recommend_for_context(ctx.model_dump())
    except ValueError as e:                
        raise HTTPException(status_code=422, detail=str(e))
    if song is None:
        raise HTTPException(status_code=404, detail="No songs left for this cluster")
    return song