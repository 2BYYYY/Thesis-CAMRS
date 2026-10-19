// Next.js
export const LOCAL_ENDPOINTS = {
  context: "/api/context",
  nowPlaying: "/api/now-playing",
  activity: "/api/activity",
  toggle: "/api/toggle",
} as const;

// local only
export async function localFetcher<T>(path: string): Promise<T> {
  const res = await fetch(path,
    { 
      method: "GET"
    }
  );
  if (!res.ok) throw new Error(`${path} responded with ${res.status}`);

  return res.json() as Promise<T>;
}

export async function postActivity(activity: string): Promise<void> {
  const res = await fetch(LOCAL_ENDPOINTS.activity, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ activity }),
  });
  if (!res.ok) throw new Error(`activity responded with ${res.status}`);
}

export async function postToggle(enabled: boolean): Promise<void> {
  const res = await fetch(LOCAL_ENDPOINTS.toggle, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ enabled }),
  });
  if (!res.ok) throw new Error(`toggle responded with ${res.status}`);
}

// Pick the next song for the current context and queue it on Spotify.
// trackId = the song that is playing now (stops the server from queueing twice for the same song)
export async function postRecommend(trackId: string) {
  const res = await fetch(LOCAL_ENDPOINTS.context, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ trackId }),
  });
  if (!res.ok) throw new Error(`recommend responded with ${res.status}`);
  return res.json();
}
