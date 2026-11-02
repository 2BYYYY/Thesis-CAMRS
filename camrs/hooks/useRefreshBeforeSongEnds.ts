// useEffect this basically runs if there is a render
// useref is basically a let (variable declaration) para indi mag re-render. THIS IS AN OBJECT HA! not a variable
import { useEffect, useRef } from "react";
import type { Song } from "@/types/camrs";
const LEAD_MS = 45_000;

export function useRefreshBeforeSongEnds(
  song: Song | undefined,
  onRefresh: () => void
) {
  // so that we it does not repeat the song
  const refreshedFor = useRef<string | null>(null);

  useEffect(() => {
    // guard clause so if nag re-render or nag refresh it gets out immediately 
    if (!song?.is_playing || song.duration_ms == null || song.progress_ms == null) {
      return;
    }

    // Time remaining in the current song
    const msLeft = song.duration_ms - song.progress_ms;

    // resets the REF around 40 seconds in
    if (msLeft > LEAD_MS + 10_000) {
      refreshedFor.current = null;
    }

    // another guard clause kung ang queued song id and the song id (from ml) sa REF is the same so that it does not queue the song
    if (refreshedFor.current === song.id) return;

    // Delay before the end; 0 if already inside that window it runs
    const wait = Math.max(msLeft - LEAD_MS, 0);

    const timer = setTimeout(() => {
      console.log("TIMER FIRED, msLeft at schedule time ~", msLeft);
      refreshedFor.current = song.id ?? null;
      onRefresh();
    }, wait);

    // The effect re-runs and reschedules using fresh progress_ms.
    return () => clearTimeout(timer);
  }, [song, onRefresh]);
}