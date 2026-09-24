import asyncio
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from core.config import settings
from database.session import init_db
from routers.context_router import router as context_router
from services.context_pipeline import listen_for_song_ending


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await init_db()  # creates tables if they don't exist yet
    polling_task = asyncio.create_task(listen_for_song_ending())
    print("Background context-polling task started.")

    yield

    # Shutdown
    polling_task.cancel()
    try:
        await polling_task
    except asyncio.CancelledError:
        print("Background context-polling task stopped.")


app = FastAPI(title="AlJaToGi-CAMRS API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(context_router)


@app.get("/health")
async def health():
    return {"status": "ok"}
