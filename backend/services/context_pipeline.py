import asyncio
from typing import Any

import httpx
from core.config import settings
from services import external_apis, queue_state

_latest_context: dict = {}


async def run_context_pipeline(client: httpx.AsyncClient) -> dict:
    """
    Gathers heart rate, activity level, weather, and named activity
    concurrently. Any individual failure is caught so the whole pipeline
    doesn't fail — it just records that field as unavailable and flags
    'degraded'.
    """
    print("pulling contextual factors...")

    # implemented this because it rasied an error with mypy, [any] is a type hint that means "this could be literally any type"
    results: list[Any] = await asyncio.gather(
        external_apis.get_heart_rate_and_time(client),
        external_apis.get_activity_level(client),
        external_apis.get_weather(client),
        external_apis.get_activity(),
        return_exceptions=True,
    )
    heart_rate_and_time, activity_level, weather, activity = results

    # checks if a specific object is an instance of an exception. Thank you Sir iCE!!
    hr_and_time_ok = not isinstance(heart_rate_and_time, Exception)
    activity_level_ok = not isinstance(activity_level, Exception)
    weather_ok = not isinstance(weather, Exception)
    activity_ok = not isinstance(activity, Exception)
    degraded = not (hr_and_time_ok and activity_level_ok and weather_ok and activity)
    if not hr_and_time_ok:
        print(f"heart rate fetch failed: {heart_rate_and_time}")
    if not activity_level_ok:
        print(f"activity level fetch failed: {activity_level}")
    if not weather_ok:
        print(f"weather fetch failed: {weather}")
    if not activity_ok:
        print(f"weather fetch failed: {activity}")

    snapshot_data = {
        "googlehealth_B": heart_rate_and_time["googlehealth_B"] if hr_and_time_ok else None,
        "googlehealth_T": heart_rate_and_time["googlehealth_T"] if hr_and_time_ok else None,
        "googlehealth_AL": activity_level["googlehealth_AL"] if activity_level_ok else None,
        "openweather_W": weather["openweather_W"] if weather_ok else None,
        "camrs_A": activity["camrs_A"] if activity_ok else None, 
        "degraded": degraded
    }

    global _latest_context
    _latest_context = snapshot_data

    print("Context collected:")
    for k, v in snapshot_data.items():
        print(f"  {k}: {v}")

    return snapshot_data


def get_latest_context() -> dict:
    """Read side for GET /api/context — no network call, just the cache."""
    return _latest_context


def select_next_track(context: dict) -> str | None:
    print("returning placeholder URI")
    return "spotify:track:4iV5W9uYEdYUVa79Axb7Rh"  # placeholder — swap for real RF+cosine pipeline


async def listen_for_song_ending():
    """
    Background task: polls Spotify's currently-playing endpoint.
    Tightens polling interval as the song nears its end, and triggers
    run_context_pipeline() once per track inside the trigger window.
    """
    triggered_for_track = None

    async with httpx.AsyncClient(timeout=10.0) as client:
        while True:
            try:
                data = await external_apis.get_currently_playing(client)
            except Exception as e:
                print(f"Spotify poll failed: {e}")
                await asyncio.sleep(settings.POLL_INTERVAL_FAR_SEC)
                continue

            if data is None or not data.get("item"):
                await asyncio.sleep(settings.POLL_INTERVAL_FAR_SEC)
                continue

            track_id = data["item"]["id"]
            duration_ms = data["item"]["duration_ms"]
            progress_ms = data["progress_ms"]
            remaining_ms = duration_ms - progress_ms

            if remaining_ms <= settings.TRIGGER_THRESHOLD_MS and track_id != triggered_for_track and queue_state.get_toggle_state():
                try:
                    context = await run_context_pipeline(client)
                    next_track_uri = select_next_track(context)
                    if next_track_uri:
                        queued = await external_apis.queue_track(client, next_track_uri)
                        print(f"Queued: {next_track_uri} -> success={queued}")
                except Exception:
                    import traceback
                    print("Context pipeline failed — see traceback below:")
                    traceback.print_exc()
                finally:
                    triggered_for_track = track_id

            if remaining_ms > settings.NEAR_THRESHOLD_MS:
                sleep_sec = min(
                    (remaining_ms - settings.NEAR_THRESHOLD_MS) / 1000,
                    settings.POLL_INTERVAL_FAR_SEC,
                )
            else:
                sleep_sec = settings.POLL_INTERVAL_NEAR_SEC

            await asyncio.sleep(max(sleep_sec, 1))