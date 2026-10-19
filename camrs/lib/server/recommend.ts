import "server-only";
import type { DashboardContext } from "@/types/camrs";

const FASTAPI_URL = process.env.FASTAPI_URL ?? "http://localhost:8000";
// Fast API
const ML_RECOMMEND = "/recommender";


export const toClassifierInput = (ctx: DashboardContext) => {
  // "90" -> "Light"
  const bpm = ctx.googlehealth_B ?? 0;
  const hr_zone =
    bpm >= 160 ? "Peak" : bpm >= 135 ? "Vigorous" : bpm >= 114 ? "Moderate" : "Light";

  // "14:05" -> 14
  const cleanedHour = Number(ctx.googlehealth_T?.split(":")[0]);
  const hour = Number.isNaN(cleanedHour) ? new Date().getHours() : cleanedHour ;
  const time_of_day = hour < 12 ? "Morning" : hour < 18 ? "Afternoon" : "Evening";

  // "Rain: moderate rain" -> "Rain"
  const weather = ctx.openweather_W?.split(":")[0] ?? "";

  return {
    hr_zone,
    time_of_day,
    weather,
    activity: ctx.camrs_A,
    activity_level: ctx.googlehealth_AL,
  };
};

export const getSong = async (input: object, playedIds: string[]) => {
  const url = `${FASTAPI_URL}${ML_RECOMMEND}`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...input, played_ids: playedIds }),
    });
    if (!res.ok) {
      console.error("[recommend] FastAPI", res.status, await res.text().catch(() => ""));
      return null;
    }
    return await res.json();
  } catch (err) {
    console.error(`[recommend] could not reach FastAPI at ${url}:`, err);
    return null;
  }
};