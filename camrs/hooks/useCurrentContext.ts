import useSWR from "swr";
import { localFetcher, LOCAL_ENDPOINTS } from "@/lib/api";
import type { DashboardContext } from "@/types/camrs";

export function useCurrentContext() {
  const { data, error, isLoading, mutate } = useSWR<DashboardContext>(
    LOCAL_ENDPOINTS.context,
    localFetcher,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
    }
  );

  return { context: data, isLoading, error, refresh: mutate };
}