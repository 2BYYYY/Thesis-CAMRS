import useSWR from "swr";
import { fetcher, ENDPOINTS } from "@/lib/api";
import type { DashboardContext } from "@/types/camrs";

const POLL_INTERVAL_MS = 5000;

export function useCurrentContext() {
  const { data, error, isLoading } = useSWR<DashboardContext>(
    ENDPOINTS.context,
    fetcher,
    { refreshInterval: POLL_INTERVAL_MS }
  );

  const notCollectedYet = error?.message?.includes("404");

  return {
    context: data,
    isLoading,
    error: notCollectedYet ? undefined : error,
    notCollectedYet,
  };
}