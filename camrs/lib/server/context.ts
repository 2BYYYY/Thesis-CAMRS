import "server-only";
import type { DashboardContext, Song } from "@/types/camrs";
import { getActivity } from "@/lib/server/activityState";
import { authFetch } from "@/lib/server/tokens";

// ****************************************************************************************
// SPOTIFY
// https://developer.spotify.com/documentation/web-api/concepts/api-calls
// ****************************************************************************************
export const getNowPlaying = async(): Promise<Song | null> => {
  const resp = await authFetch(
    "spotify",
    "https://api.spotify.com/v1/me/player/currently-playing",
    { 
      method: "GET",
      // because we are polling, this ensures that fetch never reuse a saved response
      cache: "no-store"
    }
  );
  // if spotify is playing nothing, so basically this is the one that makes it gray
  if (resp.status === 204) return null; 
  if (!resp.ok) throw new Error(`Spotify error ${resp.status}`);

  const data = await resp.json();
  const item = data.item;
  if (!item) return null;

  return {
    id: item.id,
    title: item.name,
    artist:
      item.artists?.map((a: { name: string }) => a.name).join(", ") ?? "",
    album_art: item.album?.images?.[0]?.url,
    duration_ms: item.duration_ms,
    progress_ms: data.progress_ms,
    is_playing: data.is_playing,
  };
}

export const queueTrack = async (trackId: string): Promise<boolean> => {
  const uri = encodeURIComponent(`spotify:track:${trackId}`);
  const res = await authFetch(
    "spotify",
    `https://api.spotify.com/v1/me/player/queue?uri=${uri}`,
    {
      method: "POST",
      // this changes the user's queue, so it must never be cached
      cache: "no-store",
    }
  );
  if (!res.ok) {
    console.error("Spotify queue failed:", res.status, await res.text().catch(() => ""));
  }
  return res.ok;
};

// ****************************************************************************************
// GOOGLE HEALTH
// https://developers.google.com/health/reference/rest
// ****************************************************************************************
const getHeartRateAndTime = async (): Promise<{ bpm: number; time: string }> => {
  const resp = await authFetch(
    "google",
    "https://health.googleapis.com/v4/users/me/dataTypes/heart-rate/dataPoints",
    {
      method: "GET",
      // heart rate changes constantly, so never reuse a saved response
      cache: "no-store",
    }
  );
  if (!resp.ok) throw new Error(`Google Health error ${resp.status}`);
 
  const data = await resp.json();
  const hr = data.dataPoints[0].heartRate;
  const t = hr.sampleTime.civilTime.time;
  const pad = (n: number) => String(n).padStart(2, "0");
 
  return {
    bpm: Number(hr.beatsPerMinute),
    time: `${pad(t.hours)}:${pad(t.minutes)}`,
  };
};

const getActivityLevel = async (): Promise<string> => {
  const resp = await authFetch(
    "google",
    "https://health.googleapis.com/v4/users/me/dataTypes/activity-level/dataPoints",
    {
      method: "GET",
      // activity level changes constantly, so never reuse a saved response
      cache: "no-store",
    }
  );
  if (!resp.ok) throw new Error(`Google Health error ${resp.status}`);
 
  const data = await resp.json();
  const raw: string = data.dataPoints[0].activityLevel.activityLevelType;
 
  // "MODERATELY_ACTIVE" -> "Moderately Active"
  return raw
    .toLowerCase()
    .split("_")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

// ****************************************************************************************
// OPENWEATHER
// https://openweathermap.org/api/one-call-4?collection=one_call_api#current
// ****************************************************************************************
const getWeather = async (): Promise<string> => {
  const params = new URLSearchParams({
    lat: process.env.LAT ?? "",
    lon: process.env.LON ?? "",
    appid: process.env.OPEN_WEATHER_KEY ?? "",
    units: "metric",
  });
  // No need auth fetch because OpenWeather does not have a refresh token
  const resp = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?${params}`,
    {
      method: "GET",
      // we want the current weather, so never reuse a saved response
      cache: "no-store",
    }
  );
  if (!resp.ok) throw new Error(`OpenWeather error ${resp.status}`);

  const data = await resp.json();
  const w = data.weather[0];

  // treat light rain (500) as clear
  if (w.id === 500) {
    return "Clear: clear sky";
  }

  return `${w.main}: ${w.description}`;
};

// Basically this function exist because we want to output the value as null
const valueOrNull = <T>(r: PromiseSettledResult<T>): T | null => {
  return r.status === "fulfilled" ? r.value : null;
};

export const gatherContext = async (): Promise<DashboardContext> => {
  const [hr, level, weather] = await Promise.allSettled([
    getHeartRateAndTime(),
    getActivityLevel(),
    getWeather(),
  ]);
 
  const heart = valueOrNull(hr);
 
  return {
    googlehealth_B: heart?.bpm ?? null,
    googlehealth_T: heart?.time ?? null,
    googlehealth_AL: valueOrNull(level),
    openweather_W: valueOrNull(weather),
    camrs_A: getActivity(),
    // Degraded is just a true/false flag
    degraded: [hr, level, weather].some((r) => r.status === "rejected"),
  };
};
