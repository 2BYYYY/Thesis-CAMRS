import { NextResponse } from "next/server";
import { gatherContext, queueTrack } from "@/lib/server/context";
import { setLatestContext, getLatestContext } from "@/lib/server/contextStore";
import { getToggleEnabled } from "@/lib/server/toggleState";
import { toClassifierInput, getSong } from "@/lib/server/recommend";

export const dynamic = "force-dynamic";

// remembered on the server between requests
let lastTriggerTrackId: string | null = null;
const playedIds: string[] = [];

// GET: gather the factors, save them, and return them to the dashboard
export const GET = async () => {
  const ctx = await gatherContext();
  setLatestContext(ctx);
  return NextResponse.json(ctx);
};

// POST: reuse the saved factors, get a song from FastAPI, and queue it
export const POST = async (request: Request) => {
  console.log("[route] POST hit");

  if (!getToggleEnabled()) {
    console.log("[route] skipped: toggle is off");
    return NextResponse.json({ skipped: "toggle off" });
  }

  let trackId: string | undefined;
  try {
    ({ trackId } = await request.json());
  } catch (err) {
    console.error("[route] bad request body:", err);
  }
  console.log("[route] trackId =", trackId);

  if (trackId && trackId === lastTriggerTrackId) {
    console.log("[route] skipped: already queued for", trackId);
    return NextResponse.json({ skipped: "already queued for this song" });
  }

  //context
  const ctx = getLatestContext() ?? setLatestContext(await gatherContext());
  const input = toClassifierInput(ctx);
  console.log("[route] classifier input:", input);

  const song = await getSong(input, playedIds);
  console.log("[route] FastAPI returned:", song);
  if (!song) {
    return NextResponse.json({ error: "classifier failed" }, { status: 502 });
  }

  const queued = await queueTrack(song.track_id);
  console.log("[route] queued:", queued, song.track_id);
  if (!queued) {
    return NextResponse.json({ error: "could not queue", song, context: input }, { status: 502 });
  }

  lastTriggerTrackId = trackId ?? null;
  playedIds.push(song.track_id);

  return NextResponse.json({ song, context: input });
};