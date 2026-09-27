import httpx
from core.config import settings

_current_activity: str = "No Activity"

async def get_currently_playing(client: httpx.AsyncClient) -> dict | None:
    resp = await client.get(
        "https://api.spotify.com/v1/me/player/currently-playing",
        headers={"Authorization": f"Bearer {settings.SPOTIFY_ACCESS_TOKEN}"},
    )
    if resp.status_code == 204 or not resp.text:
        return None
    resp.raise_for_status()
    return resp.json()


async def get_heart_rate_and_time(client: httpx.AsyncClient) -> dict:
    url = "https://health.googleapis.com/v4/users/me/dataTypes/heart-rate/dataPoints"
    resp = await client.get(
        url, headers={"Authorization": f"Bearer {settings.GOOGLE_HEALTH_ACCESS_TOKEN}"}
    )
    resp.raise_for_status()
    data = resp.json()

    first_point = data["dataPoints"][0]
    hr = first_point["heartRate"]

    civil = hr["sampleTime"]["civilTime"]
    civil_time = civil["time"]


    return {
        "googlehealth_B": int(hr["beatsPerMinute"]),
        "googlehealth_T": f"{civil_time['hours']:02d}:{civil_time['minutes']:02d}",
    }


async def get_activity_level(client: httpx.AsyncClient) -> dict:
    url = "https://health.googleapis.com/v4/users/me/dataTypes/activity-level/dataPoints"
    resp = await client.get(
        url, headers={"Authorization": f"Bearer {settings.GOOGLE_HEALTH_ACCESS_TOKEN}"}
    )
    resp.raise_for_status()
    data = resp.json()

    first_point = data["dataPoints"][0]
    return {"googlehealth_AL": first_point["activityLevel"]["activityLevelType"]}


async def get_weather(client: httpx.AsyncClient) -> dict:
    resp = await client.get(
        "https://api.openweathermap.org/data/2.5/weather",
        params={
            "lat": settings.LAT,
            "lon": settings.LON,
            "appid": settings.OPEN_WEATHER_KEY,
            "units": "metric",
        },
    )
    resp.raise_for_status()
    data = resp.json()
    return {"openweather_W": f"{data["weather"][0]["main"]}:{data["weather"][0]["description"]}"}

def set_activity(activity: str) -> None:
    global _current_activity
    _current_activity = activity

async def get_activity() -> dict:
    return {"camrs_A": _current_activity}

async def queue_track(client: httpx.AsyncClient, track_uri: str) -> bool:
    resp = await client.post(
        "https://api.spotify.com/v1/me/player/queue",
        params={"uri": track_uri},
        headers={"Authorization": f"Bearer {settings.SPOTIFY_ACCESS_TOKEN}"},
    )
    # 200 and 204 are both success — known Spotify API quirk
    return resp.status_code in (200, 204)
