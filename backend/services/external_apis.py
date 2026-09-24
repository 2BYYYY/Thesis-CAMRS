import httpx

from core.config import settings


async def get_currently_playing(client: httpx.AsyncClient) -> dict | None:
    resp = await client.get(
        "https://api.spotify.com/v1/me/player/currently-playing",
        headers={"Authorization": f"Bearer {settings.SPOTIFY_ACCESS_TOKEN}"},
    )
    if resp.status_code == 204 or not resp.text:
        return None
    resp.raise_for_status()
    return resp.json()


async def get_heart_rate(client: httpx.AsyncClient) -> dict:
    url = "https://health.googleapis.com/v4/users/me/dataTypes/heart-rate/dataPoints"
    resp = await client.get(
        url, headers={"Authorization": f"Bearer {settings.GOOGLE_HEALTH_ACCESS_TOKEN}"}
    )
    resp.raise_for_status()
    data = resp.json()

    first_point = data["dataPoints"][0]
    hr = first_point["heartRate"]
    civil = hr["sampleTime"]["civilTime"]
    civil_date = civil["date"]
    civil_time = civil["time"]

    from datetime import datetime
    recorded_at = datetime(
        civil_date["year"],
        civil_date["month"],
        civil_date["day"],
        civil_time["hours"],
        civil_time["minutes"],
        civil_time.get("seconds", 0),
    )

    return {
        "bpm": int(hr["beatsPerMinute"]),
        "time": f"{civil_time['hours']:02d}:{civil_time['minutes']:02d}:{civil_time.get('seconds', 0):02d}",
        "recorded_at": recorded_at,
    }


async def get_activity_level(client: httpx.AsyncClient) -> dict:
    url = "https://health.googleapis.com/v4/users/me/dataTypes/activity-level/dataPoints"
    resp = await client.get(
        url, headers={"Authorization": f"Bearer {settings.GOOGLE_HEALTH_ACCESS_TOKEN}"}
    )
    resp.raise_for_status()
    data = resp.json()

    first_point = data["dataPoints"][0]
    return {"level": first_point["activityLevel"]["activityLevelType"]}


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
    return {"condition": data["weather"][0]["main"]}


async def queue_track(client: httpx.AsyncClient, track_uri: str) -> bool:
    resp = await client.post(
        "https://api.spotify.com/v1/me/player/queue",
        params={"uri": track_uri},
        headers={"Authorization": f"Bearer {settings.SPOTIFY_ACCESS_TOKEN}"},
    )
    # 200 and 204 are both success — known Spotify API quirk
    return resp.status_code in (200, 204)
