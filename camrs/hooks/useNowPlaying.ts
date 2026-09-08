import useSWR from "swr";
import { fetcher, ENDPOINTS } from "@/lib/api";
import type { Song } from "@/types/camrs";

const POLL_INTERVAL_MS = 5000;

export function useNowPlaying() {
  const { data, error, isLoading } = useSWR<Song>(
    ENDPOINTS.nowPlaying,
    fetcher,
    { refreshInterval: POLL_INTERVAL_MS }
  );

  return { song: data, isLoading, error };
}
