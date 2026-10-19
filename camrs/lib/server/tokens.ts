type Provider = "spotify" | "google";

type TokenState = {
  accessToken: string;
  refreshToken: string;
  expiresAt: number; // ms epoch
};

const BUFFER_MS = 5 * 60 * 1000;

const state: Partial<Record<Provider, TokenState>> = {};
const inflight: Partial<Record<Provider, Promise<TokenState>>> = {};

const initialRefresh = (p: Provider): string =>
  p === "spotify"
    ? process.env.SPOTIFY_REFRESH_TOKEN!
    : process.env.GOOGLE_HEALTH_REFRESH_TOKEN!;

const refresh = async (p: Provider): Promise<TokenState> => {
  const refreshToken = state[p]?.refreshToken ?? initialRefresh(p);
  let res: Response;

  if (p === "spotify") {
    const basic = Buffer.from(
      `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
    ).toString("base64");
    res = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${basic}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refreshToken,
      }),
    });
  } else {
    res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refreshToken,
        client_id: process.env.GOOGLE_HEALTH_CLIENT_ID!,
        client_secret: process.env.GOOGLE_HEALTH_CLIENT_SECRET!,
      }),
    });
  }

  if (!res.ok) {
    throw new Error(`${p} refresh failed: ${res.status} ${await res.text()}`);
  }
  const data = await res.json();

  return {
    accessToken: data.access_token,
    // Spotify may rotate; Google usually doesn't, so keep the old one
    refreshToken: data.refresh_token ?? refreshToken,
    expiresAt: Date.now() + data.expires_in * 1000,
  };
};

export const getAccessToken = async (
  p: Provider,
  force = false
): Promise<string> => {
  const s = state[p];
  if (!force && s && Date.now() < s.expiresAt - BUFFER_MS) return s.accessToken;

  // dedupe: parallel callers share one refresh request
  inflight[p] ??= refresh(p)
    .then((t) => (state[p] = t))
    .finally(() => delete inflight[p]);

  return (await inflight[p]!).accessToken;
};

// Use this instead of raw fetch for Spotify / Google Health calls
export const authFetch = async (
  p: Provider,
  url: string,
  init: RequestInit = {}
): Promise<Response> => {
  const call = async (token: string) =>
    fetch(url, {
      ...init,
      headers: { ...init.headers, Authorization: `Bearer ${token}` },
    });

  let res = await call(await getAccessToken(p));
  if (res.status === 401) res = await call(await getAccessToken(p, true));
  return res;
};