import { API_URL } from "./env";
import type { DashboardContext, Song } from "@/types/camrs";

// Generic fetcher SWR calls for every GET hook. Throwing on !res.ok is what
// makes SWR treat the response as an error and populate the `error` field.
export async function fetcher<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`);
  if (!res.ok) {
    throw new Error(`${path} responded with ${res.status}`);
  }
  return res.json() as Promise<T>;
}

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

// Re-exported so hooks can import a single typed path constant instead of
// hardcoding strings, and so the endpoint list is visible in one place.
export const ENDPOINTS = {
  context: "/api/context",
  nowPlaying: "/api/now-playing",
  nextUp: "/api/queue/next",
} as const;

export type { DashboardContext, Song };
