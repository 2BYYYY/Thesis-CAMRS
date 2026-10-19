import useSWR from "swr";
import { localFetcher, LOCAL_ENDPOINTS } from "@/lib/api";
import type { Song } from "@/types/camrs";

export const useNowPlaying = (enabled: boolean = true) => {
  const { data, error, mutate } = useSWR<Song | null> ( /*Sets the type of the data fetched (SWR adds `| undefined` while loading)*/
    LOCAL_ENDPOINTS.nowPlaying,
    localFetcher,
    {
      refreshInterval: enabled ? 5_000 : 0,
      // don’t refetch when you switch back to the tab, because we have the poLling
      revalidateOnFocus: false,
      // keep pooling even when the tab is in the background
      refreshWhenHidden: true,
    }
  );
  return { song: data ?? undefined, error, refresh: mutate };
}