import { NextResponse } from "next/server";
import { getNowPlaying } from "@/lib/server/context";

export const dynamic = "force-dynamic";

export const GET = async() => {
  try {
    return NextResponse.json(await getNowPlaying()); 
  } catch (err) {
    console.error("[now-playing]", err);
    // code is server-side, and the data it returns is public
    // that is why only pass a custom error not the passed err
    return NextResponse.json({ error: "spotify_unavailable" }, { status: 502 });
  }
}