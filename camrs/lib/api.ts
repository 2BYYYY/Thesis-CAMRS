// lib/api.ts
import { API_URL } from "./env";
import type { DashboardContext } from "@/types/camrs";

export async function fetcher<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`);
  if (!res.ok) {
    throw new Error(`${path} responded with ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function postActivity(activity: string): Promise<void> {
  const res = await fetch(`${API_URL}${ENDPOINTS.activity}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ activity }),
  });
  if (!res.ok) {
    throw new Error(`activity responded with ${res.status}`);
  }
}

// NOTE: /api/toggle, /api/now-playing, /api/queue/next don't exist on the
// backend yet. These are kept here only so the frontend compiles — calling
// them will 404 at runtime until those backend routes are built.
export async function postToggle(enabled: boolean): Promise<void> {
  const res = await fetch(`${API_URL}/api/toggle`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ enabled }),
  });
  if (!res.ok) {
    throw new Error(`toggle responded with ${res.status}`);
  }
}

export const ENDPOINTS = {
  context: "/api/context",
  activity: "/api/activity",
  nowPlaying: "/api/now-playing",
  nextUp: "/api/queue/next",
} as const;

export type { DashboardContext };