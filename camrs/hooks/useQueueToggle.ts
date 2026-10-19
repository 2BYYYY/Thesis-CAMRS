import useSWR from "swr";
import { localFetcher, LOCAL_ENDPOINTS, postToggle } from "@/lib/api";

export function useQueueToggle() {
  const { data, error, mutate } = useSWR<{ enabled: boolean }>(
    LOCAL_ENDPOINTS.toggle,
    localFetcher
  );

  async function setEnabled(enabled: boolean) {
    await mutate(
      async () => {
        await postToggle(enabled);
        return { enabled };
      },
      { optimisticData: { enabled }, rollbackOnError: true, revalidate: false }
    );
  }

  return {
    enabled: data?.enabled,
    isLoading: data === undefined && !error,
    error,
    setEnabled,
  };
}