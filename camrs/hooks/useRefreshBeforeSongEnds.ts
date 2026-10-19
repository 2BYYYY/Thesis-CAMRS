import { useEffect, useRef } from "react";
import type { Song } from "@/types/camrs";

const LEAD_MS = 30_000;

export function useRefreshBeforeSongEnds(
  song: Song | undefined,
  onRefresh: () => void
) {
  const refreshedFor = useRef<string | null>(null);

  useEffect(() => {
    if (!song?.is_playing || song.duration_ms == null || song.progress_ms == null) {
      return;
    }

    const msLeft = song.duration_ms - song.progress_ms;

    if (msLeft > LEAD_MS + 10_000) {
      refreshedFor.current = null;
    }

    if (refreshedFor.current === song.id) return;

    const wait = Math.max(msLeft - LEAD_MS, 0);

    const timer = setTimeout(() => {
      refreshedFor.current = song.id ?? null;
      onRefresh();
    }, wait);

    return () => clearTimeout(timer);
  }, [song, onRefresh]);
}