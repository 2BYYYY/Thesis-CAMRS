import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    # Database — "postgres" is the Docker Compose service name, not localhost.
    # Swap this env var's value when deploying to a managed Postgres instance.
    DATABASE_URL: str = os.getenv("DATABASE_URL", "")
    SPOTIFY_ACCESS_TOKEN: str = os.getenv("SPOTIFY_ACCESS_TOKEN", "")
    GOOGLE_HEALTH_ACCESS_TOKEN: str = os.getenv("GOOGLE_HEALTH_ACCESS_TOKEN", "")
    OPEN_WEATHER_KEY: str = os.getenv("OPEN_WEATHER_KEY", "")

    LAT: float = 10.6713
    LON: float = 122.9511

    # Polling / trigger tuning (from your prototype script)
    TRIGGER_THRESHOLD_MS: int = 30_000
    POLL_INTERVAL_FAR_SEC: int = 15
    POLL_INTERVAL_NEAR_SEC: int = 2
    NEAR_THRESHOLD_MS: int = 35_000

    # CORS — add your deployed frontend domain here later
    ALLOWED_ORIGINS: list[str] = [
        "http://localhost:3000",
    ]


settings = Settings()
